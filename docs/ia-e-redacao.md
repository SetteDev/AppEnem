# IA e redação

Arquitetura das chamadas de IA, tratamento de falhas, telemetria e regras de correção. Decisões da Fase 0 e de 2026-12-26.

## Arquitetura no servidor (versão única)
- Existe uma **versão única**, pública e gratuita, open source, com cadastro aberto. Não há versão completa com IA, chat, configuração de modelos pela pessoa, chaves próprias, Keystore, “Exportar Config” nem seção de IA nas Configurações.
- Toda chamada aos modelos sai de uma **Edge Function no Supabase**, com as chaves nos Secrets (nunca no APK). O app não chama provedor de IA diretamente nem conhece as chaves.
- A Edge Function aplica a trava de **1 correção por dia por usuário** no Postgres, o limite de tamanho do texto (**mínimo 8 linhas**, máximo **2400 caracteres / 30 linhas** — mesma regra do editor, `contarLinhas` por parágrafo `ceil((trimStart().length + 5) / 78)`) e a proteção contra *prompt injection*: texto delimitado em `<redacao>...</redacao>`, resposta validada com JSON estrito e notas múltiplas de 40. **Registro para a Fase 8:** ainda não há Edge Function implantada; quando for implementada, deve nascer direto com o gate de 8 linhas e o teto de 2400 caracteres / 30 linhas (sem validação de 450 caracteres). Nada a fazer no backend nesta etapa.

## Pool de modelos e estratégia de chamadas
- O pool no servidor reúne modelos gratuitos de qualquer API/provedor disponível. Os **dois principais usam modelos diferentes**; nenhum modelo se repete na mesma correção.
- A banca lógica continua **2 principais + 1 de desempate**. O desempate só é acionado com divergência **> 80 pontos** em alguma competência (C1–C5; notas de 40 em 40).
- **Toda nova chamada** — fallback por erro rápido, hedge por lentidão, retry de JSON inválido, desempate e `Tentar novamente` manual — usa **outro modelo ainda não usado naquela correção**, de qualquer API/provedor do pool.
- **Erro rápido** (rede, 401/403, 429/cota, 5xx, JSON inválido após repetição): chama o próximo modelo na hora.
- **Lentidão:** dispara uma reserva em paralelo e prefere o modelo original se ele responder no prazo.
- **JSON inválido** recebe 1 repetição automática antes de contar como falha; a repetição também é uma nova chamada e usa modelo ainda não usado.
- **Pool esgotado ou prazo estourado:** cai no fluxo parcial atual (`n de m`, `Sem resultado`, `Tentar novamente`, `Finalizar parcial`). Tentativas internas que falharam não aparecem como `n de m` se uma reserva fechou o slot; ficam registradas em `chamadas_ia`.

## Chamadas e dados enviados
- Às IAs de correção vai só o texto atual da redação e o contexto pedagógico necessário. Não são enviados nome, e-mail, ID da conta, redações anteriores nem estatísticas de desempenho.
- **Aviso de dados:** aviso único sobre uso de dados por provedores gratuitos fica nas telas de Intro da Redação (Telas 5 e 6), fora do `ConfirmDialog`, junto do aviso de limite de 1 correção/dia e do aviso para não incluir dados sensíveis.

## Proveniência e telemetria
- `correcoes_por_ia` guarda o resultado/proveniência de cada slot da banca (incluindo `nome_exibicao`, `provedor`, `modelo_id` e erro), sem chaves; a UI continua exibindo apenas `Corretor 1`, `Corretor 2` e `Corretor 3 · Desempate`.
- `chamadas_ia` registra cada chamada de modelo para análise futura via SQL/service role no Supabase: provedor, `modelo_id`, apelido da chave (nunca o segredo), etapa (`principal`, `desempate`, `fallback`, `hedge`, `retry_json`, `retry_manual`), início, `latencia_ms`, status HTTP, resultado (`sucesso`, `erro_rede`, `timeout`, `cota`, `auth`, `servidor`, `json_invalido`), tokens de entrada/saída quando houver e `correcao_id`. Não guarda o texto da redação nem dados pessoais sensíveis e não tem acesso pelo app.

## Rótulos de exibição dos corretores
- A UI usa **`Corretor 1`**, **`Corretor 2`** e **`Corretor 3 · Desempate`**. Nunca exibir `IA 1`/`IA 2`, nomes de modelos ou empresas na UI.

## Resultado e análise
- A tela dedicada `Ver análise` exibe a `Avaliação geral` (`correcoes_por_ia.feedback`) e o feedback por competência (`correcoes_por_ia.feedback_competencias`, opcional), alternando entre `Corretor 1`, `Corretor 2` e — quando há `Corretor 3 · Desempate` com resposta — `Corretor 3`; cada aba mostra apenas `competencias_avaliadas` do corretor.
- A Tela 9 (`Resultado: Normal`) mostra a nota global, a variação em pontos desde a última redação corrigida do mesmo tipo e as notas por competência; o carregamento inicial pós-envio e o carregamento do desempate compartilham o mesmo layout neutro.

## Falhas e resultados parciais
- Se uma IA falha ou estoura a cota, calcula-se provisoriamente com as que responderam, mostrando “n de m IAs” e quais falharam.
- **Falha na 3ª IA (`2 de 3`):** mantém as 2 notas visíveis com status parcial (`erro` preenchido no `Corretor 3 · Desempate`), selo de divergência alta e botão para tentar novamente apenas a 3ª IA.
- **Falha de 1 corretor principal (`1 de 2`):** competências sem resposta exibem **`Sem resultado`** (nunca `0`), com `Tentar novamente` e `Finalizar parcial`. Mesma regra em `1 de 2` e `2 de 3`; a ausência nunca vira nota zero.
- Carregamento inicial pós-envio e carregamento do desempate usam o mesmo layout neutro.
- É possível tentar novamente apenas as IAs que falharam, atualizando a mesma execução de correção; a correção pode ser finalizada parcialmente, mantendo o aviso “n de m IAs”. Na UI, `Finalizar parcial` preserva `status: 'parcial'` (sem inventar nota nas competências pendentes), fecha a tela de resultado voltando ao Hub com `Toast` de confirmação (`n de m corretores`) e deixa a linha do Hub marcada como `Parcial · n/m` (o clique na linha reabre a Tela 12 e permite tentar de novo). O banner de falha mostra só título e texto (sem selo `n de m`); em `1 de 2`, o card do corretor ausente exibe `Sem resposta` e um botão compacto `Tentar novamente` no mesmo estilo do `Ver análise`.
- O total só é calculado quando todas as competências têm nota; até lá, as notas disponíveis aparecem como parciais e a competência sem resposta fica pendente.
- Na fase de construção, um modo de depuração mostra o erro bruto.

## Esqueleto Guiado
- 5 campos estruturados: `tese` (`Tese`), `repertorio` (`Repertório sociocultural`), `argumento_1` (`Argumento 1`), `argumento_2` (`Argumento 2`) e `proposta` (`Proposta de intervenção`), salvos em `redacoes.blocos_esqueleto` (autosave sem JSON serializado dentro de `texto`).
- **Limites sugeridos por campo (indicativos, sem bloqueio):** Tese 200, Repertório 200, Argumento 1 300, Argumento 2 300, Proposta 400 caracteres. O editor mostra `{usados}/{sugerido}` no topo de cada card e destaca o contador em `--color-warning` ao ultrapassar.
- **Envio obrigatório dos 5 blocos:** `Enviar` só habilita com os cinco campos preenchidos (`trim().length > 0`, `5/5 blocos`).
- Avalia só C2, C3 e C5 (0–200 cada); mostra parcial `x/600`. C1 e C4 não recebem nota. O parcial não entra na média da Completa.
- Se faltar uma competência, mostra as recebidas, marca a ausente como pendente, permite repetir a IA e não calcula o parcial até as três estarem avaliadas.

## Redação Completa
- **Limites do texto:** mínimo **8 linhas** e máximo **2400** caracteres / **30 linhas**. Decisão do dono (2026-12-28): `Enviar` libera **somente por `contarLinhas(texto) >= 8`**, sem gate por caracteres nem por palavras; o máximo de caracteres continua aplicado no campo (`maxLength` e corte no estado, inclusive colagem). O rodapé mostra apenas `{linhas}/30 linhas` + contagem em **palavras** (singular `1 palavra`), sem contador de caracteres. *Backend:* ainda não existe Edge Function implantada; a criada na Fase 8.1 deve usar o mesmo critério de 8 linhas e o teto de 2400 caracteres / 30 linhas.
- **Recuo e linhas:** a redação nova (ou campo vazio ao focar) começa com 5 espaços e cursor no fim deles; quebra inserida (Enter ou colagem) vira `\n     `, com cursor reposicionado após os 5 espaços (Backspace pode apagá-los). Contagem por parágrafo: `ceil((parágrafo.trimStart().length + 5) / 78)` (78 por linha; `+5` repõe o recuo), somando todos.
- **Limite físico de 30 linhas:** se o texto com recuo passar de 30 linhas, a digitação que estouraria é descartada e a colagem é cortada no maior prefixo que ainda cabe, sem deixar quebra sem os 5 espaços; em 30/30 não se insere novo parágrafo (`\n`). A 30ª linha continua editável; digitar dentro dela só é bloqueado quando geraria a 31ª.
- **Banca:** 2 IAs principais com modelos diferentes + 1 de desempate, acionada só quando houver divergência **> 80 pontos** em alguma competência C1–C5; desempate, fallback, hedge e retry usam outro modelo ainda não usado naquela correção (`docs/ia-e-redacao.md`, seção do pool).
- **Notas individuais:** só múltiplos de **40 pontos** (`0, 40, 80, 120, 160, 200`) por competência; total = soma das competências (múltiplo de 40).
- **Sem divergência** (`|ia1 - ia2| <= 80` em todas): média exata das 2 notas (múltiplo de 20); a 3ª IA não é chamada.
- **Com divergência** (`|C1 - C2| > 80` em alguma): dispara o `Corretor 3 · Desempate`. Na competência divergente mantêm-se as **2 notas mais próximas** e descarta-se a mais distante, com média exata das duas; se a 3ª nota ficar exatamente no meio, prevalece o valor do meio.
- **Múltiplas divergências simultâneas:** o desempate avalia todas as competências divergentes usando a redação inteira como contexto (registrado em `correcoes.competencias_divergentes`); a UI repete o comparativo (`Descartada`/`Usada` + fórmula das 2 mais próximas) em cada competência divergente.
- Selo/aviso “divergência alta” quando duas IAs principais diferem em mais de 80 pontos em uma competência. O exemplo “810” do PDF original era inalcançável e sai do documento.

## Memória Dinâmica e Radar
- A Memória Dinâmica injetada nas IAs traz, para C2, C3 e C5, a média dos esqueletos e a média das redações completas separadas; para C1 e C4, só as completas. O Radar segue a mesma regra, com a origem marcada.
- **Radar dinâmico (Tela 14):** filtro `Ambas | Redação | Esqueleto` que atualiza o radar pentágono (em `Ambas`, polígono da Redação + triângulo tracejado da Esqueleto em `C2`/`C3`/`C5`), com a legenda abaixo do gráfico; os mini-cards `Ponto forte`/`Foco atual`; o gráfico `Evolução das notas` (série `Redação` em `/1000` em `Ambas`/`Redação`, série `Esqueleto` em `/600` em `Esqueleto`, nunca misturadas no mesmo eixo; com 1 ponto não há divisão por zero nem badge de delta) e as barras de `Média por competência` (em `Ambas`, barras duplas só em `C2`/`C3`/`C5` e nota `C1 e C4 usam apenas Redações.`). Médias de competência arredondadas para múltiplo de 10 — nenhuma nota exibida termina em algarismo diferente de 0. Cálculo dinâmico a partir de correções `status === 'final'`; aba sem dados mostra estado vazio próprio. Nada disso inclui identificadores pessoais.
- **Leitura bloqueada (Tela 13):** somente leitura do `texto` com o mesmo esquema de linhas do editor da Tela 7 (`repeating-linear-gradient` de 28px sobre `line-height: 28px`, `font-size: 0.9375rem`, `white-space: pre-wrap`, `justify` + `hyphens: auto`, recuos preservados, `background-origin: content-box`), sem edição, botões ou rodapé; meta `Enviada em dd/mm · X/30 linhas · N palavras`. No Esqueleto, 5 blocos de `blocos_esqueleto` (`X/5 blocos` preenchidos), com selo `Enviada` no cabeçalho; voltar retorna à tela de origem.

## Rascunho e envio
- Salvamento automático local imediato (Dexie); a versão atual vai ao Supabase em lotes/debounce pela `fila_sync` e sincroniza por `updated_at`, sem histórico de versões. Nova revisão só é criada ao enviar para correção.
- **Múltiplos rascunhos simultâneos** são permitidos. A exclusão do rascunho fica no menu `⋯` do Editor, sem lixeira na lista do Hub.
- O rascunho fica local e sincroniza por conta; ao voltar, a pessoa pode continuar ou excluir.
- **Confirmação pré-envio:** o `ConfirmDialog` é curto e só avisa que, após o envio, não será possível editar o texto (Completa) ou os blocos (Esqueleto), com `Enviar`/`Voltar`. Os avisos sobre o limite de **1 correção/dia**, o uso de dados por provedores gratuitos e não incluir dados sensíveis ficam nas telas de Intro (Telas 5 e 6), fora do dialog.
- A redação é editável **somente antes de enviar**; depois fica bloqueada e não pode ser reenviada para correção. Escrever de novo sobre a mesma proposta cria outra redação, com correção própria.
- Cada redação guarda proposta e edição/ano quando houver, e aceita tema livre com título informado pela pessoa. Propostas disponíveis em `docs/dados-e-acervo.md`.
