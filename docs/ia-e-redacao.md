# IA e redação

Configuração dos modelos, chamadas, tratamento de falhas e regras de correção. Decisões da Fase 0.

## Configuração dos modelos
- Sem provedores pré-definidos. Cada modelo é configurado manualmente nas Configurações com: endpoint, chave da API, ID do modelo e nome de exibição.
- Dois grupos independentes: **até 3 modelos para chat** e **até 3 modelos para a banca de redação (2 principais + 1 de desempate)**. A mesma configuração pode servir aos dois grupos.
- A pessoa ativa até três modelos para a banca e escolhe a ordem de apresentação; a ordem não muda a média.
- Chats usam um modelo padrão configurável.
- Remover uma configuração de IA não apaga resultados antigos: cada resultado guarda cópia do nome, provedor e ID do modelo usados (nunca a chave).

## Chamadas e dados enviados
- HTTP nativo do Capacitor (evita CORS). JSON de saída validado por schema; JSON inválido recebe 1 repetição automática antes de contar como falha.
- Às IAs de correção vai só o texto atual da redação e o contexto pedagógico necessário. Não são enviados nome, e-mail, ID da conta, redações anteriores nem estatísticas de desempenho.
- Aviso único nas Configurações: provedores gratuitos podem usar os dados enviados para treino.
- Chaves no armazenamento seguro do Android (Keystore). “Exportar Config .json” pergunta se inclui as chaves e, se incluir, pede senha para cifrar.
- **Versão pública gratuita:** chamada às IAs por **Edge Function no Supabase**, com as chaves nos Secrets (nunca no APK). Trava de **1 correção por dia por usuário** no Postgres, limite de tamanho do texto (ex.: `4000` caracteres) e proteção contra *prompt injection*: texto delimitado em `<redacao>...</redacao>`, resposta validada com JSON estrito e notas múltiplas de 40. Na versão com chaves próprias, o usuário configura as chaves no Keystore.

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
- **Limites do texto:** mínimo **450** e máximo **2400** caracteres. O mínimo é validado sobre `texto.trim()` e libera o envio a partir de 450; o máximo é aplicado no campo (`maxLength` e corte no estado, inclusive colagem). O rodapé mostra apenas `{linhas}/30 linhas` + contagem em **palavras** (singular `1 palavra`), sem contador de caracteres.
- **Recuo e linhas:** a redação nova (ou campo vazio ao focar) começa com 5 espaços e cursor no fim deles; quebra inserida (Enter ou colagem) vira `\n     `, com cursor reposicionado após os 5 espaços (Backspace pode apagá-los). Contagem por parágrafo: `ceil((parágrafo.trimStart().length + 5) / 78)` (78 por linha; `+5` repõe o recuo), somando todos.
- **Limite físico de 30 linhas:** se o texto com recuo passar de 30 linhas, a digitação que estouraria é descartada e a colagem é cortada no maior prefixo que ainda cabe, sem deixar quebra sem os 5 espaços; em 30/30 não se insere novo parágrafo (`\n`). A 30ª linha continua editável; digitar dentro dela só é bloqueado quando geraria a 31ª.
- **Banca:** 2 IAs principais + 1 de desempate, acionada só quando houver divergência **> 80 pontos** em alguma competência C1–C5. Máximo de **3 modelos**.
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
- **Confirmação pré-envio:** o `ConfirmDialog` é curto e só avisa que, após o envio, não será possível editar o texto (Completa) ou os blocos (Esqueleto), com `Enviar`/`Voltar`. Os avisos sobre o limite de **1 correção/dia** na versão pública gratuita e sobre não incluir dados sensíveis ficam nas telas de Intro (Telas 5 e 6), fora do dialog.
- A redação é editável **somente antes de enviar**; depois fica bloqueada e não pode ser reenviada para correção. Escrever de novo sobre a mesma proposta cria outra redação, com correção própria.
- Cada redação guarda proposta e edição/ano quando houver, e aceita tema livre com título informado pela pessoa. Propostas disponíveis em `docs/dados-e-acervo.md`.
