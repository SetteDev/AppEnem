# Brief de telas — Fase 1.4

Hierarquia e ação principal de cada tela, aprovado pelo dono em 2026-12-08. Decisão de composição e comportamento, sem direção visual nova e sem código. Tokens, estados e regras de componente vêm de `DESIGN.md` e `docs/componentes-base.md`; o comportamento de sessão vem de `docs/sessoes.md`.

Formato: para cada tela — quem chega e em que situação, tarefa principal, hierarquia, ação principal, estados e limites. As telas densas (questões, alternativas, listas, filtros) usam contêineres regulares e alinhados; no máximo um destaque orgânico por tela.

## 1. Início

- **Quem chega:** dono ou pessoa cadastrada, no celular Android, frequentemente off-line. Modo de visita: retomar onde parou ou iniciar algo novo.
- **Tarefa principal:** decidir o que fazer agora — continuar uma sessão aberta, iniciar estudo ou acessar revisões vencidas.
- **Topo (decisão do dono, 2026-12-10):** controle segmentado **Normal ↔ Sobrevivência** à esquerda, dividindo a linha com a engrenagem de Configurações à direita, com altura aparente equivalente à do segmento — a pílula visível do switch tem 40 dp dentro de um alvo de toque de 48 dp e o glifo da engrenagem tem 24 px (quinta rodada: o dono pediu o switch um pouco menor e a engrenagem de volta a 24 px, centrada no alvo). No modo Sobrevivência, a pílula ativa ganha fogo na base (componente `Flame`) e o topo da tela recebe o véu damasco. Abaixo, saudação **grande em destaque** pelo relógio do aparelho (“Bom dia/Boa tarde/Boa noite, {nome}”), em Dongle (3,75rem em linha única, `line-height: 0.88` e `text-wrap: balance`, sétima rodada de 2026-12-11); o selo “Modo Sobrevivência” acima da saudação foi **removido** a pedido do dono, mantendo só a linha “5 questões por dia. Foco no essencial.”. Os atalhos de texto do rodapé foram removidos; as telas ficam na navegação principal.
- **Hierarquia:** bloco de revisões (destaque orgânico, único por tela), com o número, até duas linhas de revisão vencida — cada uma com o **ícone da área** ao lado da disciplina e os dias de atraso — e “+N revisões na fila”; **seção “Sessões em andamento”** em superfícies regulares, um card por sessão aberta (no máximo uma de estudo e uma de Prova Inteira); sem sessão, card vazio com “Nenhuma sessão aberta” e “Iniciar estudo” primário; no zero de revisões, “Abrir Caderno de Erros” é ação discreta alinhada à esquerda com seta.
- **Ação principal:** retomar ou iniciar uma sessão. O controle Normal ↔ Sobrevivência fica aqui (`docs/vinganca-de-erros.md`); o Modo Sobrevivência é um estado persistente, com identidade visual própria no topo do Início (véu damasco + fogo no segmento ativo).
- **Estados:** sem sessão aberta; uma ou duas sessões abertas (rascunho retomável); revisões vencidas; Modo Sobrevivência ativo.
- **Limite:** não é dashboard nem tela de estatísticas gerais.

## 2. Estudo

- **Quem chega:** pessoa que quer responder questões filtradas, com rascunho retomável.
- **Tarefa principal:** montar uma sessão escolhendo edições, disciplinas, tópicos, quantidade de questões e a opção Cola de Bolso, e responder questões, podendo deixar em rascunho ou confirmar imediatamente via **"Responder"** antes de concluir (`docs/sessoes.md`).
- **Hierarquia:**
  - **Nova sessão (montagem sem sessão aberta, atualização de 2026-12-16):** tela dedicada em tela cheia (`BottomNav` oculta) com header limpo contendo só **Voltar**; coluna única rolável com **Edição** (card regular `superellipse(1.3)`, grade de 5 colunas com as 5 edições mais recentes do acervo — 2026–2022 —, seleção múltipla e expansão "Ver/Ocultar edições anteriores (2021–2009)" exibindo a faixa de anos), **Disciplinas** (sem card, grade simétrica de 2 colunas com as 11 subáreas; chip ímpar final ocupa as duas colunas), **Tópicos** (card único clicável com contagem e resumo por subárea que abre o bottom sheet **Tópicos**: abas roláveis das subáreas selecionadas, itens com `gap: 4px` e lista de altura fixa 232 px com rolagem interna, rodapé com 16 px de respiro e **"Aplicar tópicos (N)"**), **Quantidade de questões** (sem card; valor em Dongle 30 px à direita e slider contínuo de 1 até o menor valor entre o total disponível e 60; a contagem de disponibilidade continua exibindo o total real) e **Cola de Bolso (opção única)** (card compacto `padding: 12px 16px` com ícone de livro, subtítulo em uma linha `Painel offline de fórmulas e resumos` e switch 42×24 px com alvo de 48 px, sem Cronômetro); rodapé fixo com `N questões disponíveis nos filtros` quando há pelo menos um filtro ou, sem nenhum ano/subárea/tópico, **"Selecione ao menos uma edição, disciplina ou tópico."**; botão primário **"Iniciar sessão"** (desabilitado quando não há questões).
  - **Resolução em sessão ativa (atualização de 2026-12-17):** modo **tela cheia** ocultando a barra de navegação inferior (`BottomNav`), com header de ponta a ponta contendo **Voltar** (40×40), pílula de posição `N de T` (o centro com `grid_view` abre o **Mapa da sessão**), botão da **Cola de Bolso** (quando ativada na sessão) e menu `⋯` com **Pausar sessão**, **Concluir sessão** e **Abandonar**. Com pelo menos uma resposta, abandonar apaga a sessão definitivamente e volta ao hub com toast de **Desfazer** por 5 s (`docs/sessoes.md`). Questão em foco com card de enunciado (metadados `ENEM {ano} · Q{pos} · {subarea}` e comando em negrito), alternativas A–E com círculo de 28 px centralizado na primeira linha, toggle **Chutei** e rodapé fixo com **Responder** / **Próxima questão**; depois de responder, **Questão Corrigida** trava as alternativas com gabarito em verde/vermelho e mostra **Motivo do erro** (múltipla seleção) quando o usuário erra. **Sessão pausada** cobre a tela com blur 9 px, congela o tempo decorrido e retoma por slider (preenchimento verde suave, fade do rótulo e limiar de 82%). O mapa embutido do rodapé foi removido: a grade de 5 colunas vive no **Mapa da sessão**, que mantém o mesmo cronômetro rodando, filtros `Todas/Em branco/Rascunho/Acertos/Erros`, legenda e seleção de questão com rodapé `Voltar à {atual}` / `Ir para questão {selecionada}`. A **Cola de Bolso** abre em sheet de 54vh com 3 níveis (pastas de tópicos → cards de fórmulas → modal de detalhes), chips das subáreas na ordem em que foram selecionadas e empilhamento do voltar do Android: modal → cards → pastas → fecha.
  - **Conclusão (`concluida` — Lote 4, 2026-12-17):** `BottomNav` continua oculta; a tela dedicada **Conclusão da sessão** (`ConclusaoSessao`) mostra anel SVG e placar `X/T` com 4 contadores mutuamente exclusivos (`Acertos`, `Chute certo`, `Erros`, `Em branco`), legenda única, tempo congelado e média por questão, cards por `subarea` com os mesmos 4 contadores e barra segmentada, `Revisão pós-sessão` (`Classificar erros` com pendências de erros sem marcação ou `Tudo classificado`), `← Voltar para a Aba Principal` e rodapé fixo `Ver mapa` / `Revisar questões`. A revisão reutiliza a questão corrigida e o mapa em modo `revelada`; sem TRI.
- **Ação principal:** montar e iniciar a sessão; durante a resolução, marcar/confirmar a questão atual, avançar e **Concluir** a sessão.
- **Estados:** Nova sessão com filtros vazios/preenchidos (estado inicial vazio = 0 questões e frase própria; a Cola de Bolso não conta como filtro), carregando (skeleton inline), 0 questões disponíveis (valor 0, slider e **"Iniciar sessão"** desabilitados) e sheet de Tópicos aberto; em sessão: em branco, resposta em rascunho, resposta confirmada na sessão ("Responder"), sessão concluída com classificação de motivo do erro.
- **Limite:** questões sem classificação confirmada não entram em sessões aleatórias nem no Modo Sobrevivência, mas podem aparecer na Prova Inteira (`docs/dados-e-acervo.md`).

## 3. Prova Inteira

- **Quem chega:** pessoa que simula o dia da prova, com tempo e ordem padrão do caderno azul.
- **Tarefa principal:** completar 90 questões do dia escolhido dentro do limite de tempo (330 min no 1º dia, 300 min no 2º dia), finalizando com o preenchido quando o tempo estourar.
- **Hierarquia:** cabeçalho com cronômetro e posição (ex.: 12/90); questão em contêiner regular; alternativas alinhadas; questões anuladas na posição original, com aviso e botão de avançar e sem tentativa de resposta.
- **Ação principal:** responder e avançar. A sessão encerra manualmente ou ao estourar o tempo.
- **Controles do cronômetro (decisão do dono):**
  - Opção para **esconder o cronômetro**, disponível na criação ou durante a prova.
  - Opção **escondida que pausa o cronômetro e bloqueia a questão**: enquanto pausada, o usuário não vê a questão até despausar.
- **Estados:** em andamento com tempo; cronômetro escondido; pausado com questão bloqueada; tempo esgotado; concluída; abandonada.
- **Limite:** só questões objetivas; a redação fica no módulo próprio.

## 4. Caderno de Erros

- **Quem chega:** pessoa que revisa erros classificados para estudo direcionado.
- **Tarefa principal:** ver a fila de revisão com carências (Atenção/Conta 10 dias; Conteúdo e Distrator/Interpretação 21 dias; intervalos 21 → 45 → 90 dias) e avançar até a questão sair da fila com 2 acertos consecutivos em sessões distintas (`docs/vinganca-de-erros.md`).
- **Hierarquia:** lista de itens de erro com marcações (várias por questão), próxima revisão e acertos consecutivos. Item de lista com `mergeDescendants` para ícone + texto + subtítulo.
- **Ação principal:** abrir a questão para revisar ou iniciar sessão de revisão. **A pessoa sempre marca o motivo do erro**; não há sugestão automática da IA sobre a origem da marcação.
- **Estados:** fila vazia; em revisão; fora da fila (2 acertos consecutivos); sem classificação.
- **Regra da carência:** com várias marcações, vale a maior carência; Chute Certo entra com 14 dias (o maior entre 14 dias e as carências das categorias marcadas).

## 5. Redação (Esqueleto Guiado e Completa)

- **Quem chega:** pessoa que escreve redação para correção por banca de IAs (correção entra em fase posterior; a tela existe na casca).
- **Tarefa principal:** escrever o texto, confirmar o envio e receber notas por competência (C1–C5), com parcial `x/600` no Esqueleto (só C2, C3 e C5) (`docs/ia-e-redacao.md`).
- **Hierarquia:** título da proposta (ou tema livre); área de texto longa com salvamento automático; painel de correções das IAs com notas por competência; aviso "n de m IAs"; aviso de divergência alta quando duas IAs diferem em mais de 80 pontos numa competência.
- **Ação principal:** enviar para correção. **Antes do envio, um aviso de confirmação — limpo, visualmente direto e com pouco texto — informa que a redação não poderá ser editada depois.** Depois de enviada, o texto fica bloqueado; escrever de novo sobre a mesma proposta cria outra redação.
- **Estados:** rascunho (editável, salvamento automático); enviada (bloqueada); corrigida (parcial ou final).
- **Limite:** apostila de redação (~70 propostas) e texto completo das propostas ficam fora da primeira versão (`docs/dados-e-acervo.md`).

## 6. Configurações

- **Quem chega:** pessoa que configura IA, preferências, sincronização e conta.
- **Tarefa principal:** configurar modelos de IA e preferências do app.
- **Hierarquia:** seções gerais **Preferências**, **Sincronização** e **Conta**, mais uma seção **IA** com duas subseções: **chat** (até 3 modelos) e **banca de redação** (até 4 modelos), cada uma com endpoint, chave, ID do modelo, nome de exibição, ativação e ordem (`docs/ia-e-redacao.md`). Em **Preferências** ficam o **idioma padrão** e a hora do lembrete (padrão 18h). O Modo Sobrevivência é um toggle. Em **Conta** ficam sair da conta, **Exportar meus dados** e **Excluir conta**, com confirmação (`docs/contas-e-sync.md`).
- **Ação principal:** salvar configuração de modelo e ativar/desativar.
- **Estados:** modelo configurado ou inativo; chave pendente no Keystore; sincronização com aviso discreto (salvo / pendente).
- **Limite:** as chaves nunca saem do aparelho (`chave_referencia` aponta ao Keystore); cadastro aberto no Supabase Auth com recuperação de senha por e-mail (`docs/contas-e-sync.md`).
