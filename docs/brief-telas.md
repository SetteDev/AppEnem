# Brief de telas — Fase 1.4

Hierarquia e ação principal de cada tela, aprovado pelo dono em 2026-12-08. Decisão de composição e comportamento, sem direção visual nova e sem código. Tokens, estados e regras de componente vêm de `DESIGN.md` e `docs/componentes-base.md`; o comportamento de sessão vem de `docs/sessoes.md`.

Formato: para cada tela — quem chega e em que situação, tarefa principal, hierarquia, ação principal, estados e limites. As telas densas (questões, alternativas, listas, filtros) usam contêineres regulares e alinhados; no máximo um destaque orgânico por tela.

## 1. Início

- **Quem chega:** dono ou pessoa cadastrada, no celular Android, frequentemente off-line. Modo de visita: retomar onde parou ou iniciar algo novo.
- **Tarefa principal:** decidir o que fazer agora — continuar uma sessão aberta, iniciar estudo ou acessar revisões vencidas.
- **Topo (decisão do dono, 2026-12-10):** controle segmentado **Normal ↔ Sobrevivência** à esquerda, dividindo a linha com a engrenagem de Configurações à direita, com altura aparente equivalente à do segmento — a pílula visível do switch tem 44 dp dentro de um alvo de toque de 48 dp e o glifo da engrenagem tem 36 px (quarta rodada: o dono pediu o switch um pouco menor e a engrenagem um pouco maior). No modo Sobrevivência, a pílula ativa ganha fogo na base (componente `Flame`) e o topo da tela recebe o véu damasco. Abaixo, saudação **grande em destaque** pelo relógio do aparelho (“Bom dia/Boa tarde/Boa noite, {nome}”), em Dongle (5rem), crescendo só para baixo; o selo “Modo Sobrevivência” acima da saudação foi **removido** a pedido do dono, mantendo só a linha “5 questões por dia. Foco no essencial.”. Os atalhos de texto do rodapé foram removidos; as telas ficam na navegação principal.
- **Hierarquia:** bloco de revisões (destaque orgânico, único por tela), com o número, até duas linhas de revisão vencida — cada uma com o **ícone da área** ao lado da disciplina e os dias de atraso — e “+N revisões na fila”; **seção “Sessões em andamento”** em superfícies regulares, um card por sessão aberta (no máximo uma de estudo e uma de Prova Inteira); sem sessão, card vazio com “Iniciar estudo”.
- **Ação principal:** retomar ou iniciar uma sessão. O controle Normal ↔ Sobrevivência fica aqui (`docs/vinganca-de-erros.md`); o Modo Sobrevivência é um estado persistente, com identidade visual própria no topo do Início (véu damasco + fogo no segmento ativo).
- **Estados:** sem sessão aberta; uma ou duas sessões abertas (rascunho retomável); revisões vencidas; Modo Sobrevivência ativo.
- **Limite:** não é dashboard nem tela de estatísticas gerais.

## 2. Estudo

- **Quem chega:** pessoa que quer responder questões filtradas, com rascunho retomável.
- **Tarefa principal:** escolher filtros (tipo, ano/edição, disciplinas, tópicos, idioma do texto, modo de seleção) e responder questões, podendo voltar e trocar respostas antes de concluir (`docs/sessoes.md`).
- **Hierarquia:** filtros no topo em contêiner regular e alinhado; lista de questões em item de lista (ícone opcional, texto principal `body`, auxiliar à direita, chevron apenas quando houver detalhe); enunciado da questão em destaque; alternativas alinhadas, sem arcos ao redor de cada item.
- **Ação principal:** responder a questão atual e avançar. Encerramento por três ações distintas: salvar e sair, concluir e abandonar.
- **Estados:** filtros vazios e preenchidos; carregando (skeleton inline); vazio (sem questão para os filtros); resposta em rascunho; resposta concluída; marcação de erro pendente.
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
- **Hierarquia:** seções gerais **Preferências**, **Sincronização** e **Conta**, mais uma seção **IA** com duas subseções: **chat** (até 3 modelos) e **banca de redação** (até 4 modelos), cada uma com endpoint, chave, ID do modelo, nome de exibição, ativação e ordem (`docs/ia-e-redacao.md`). Em **Preferências** ficam o **idioma padrão** e a hora do lembrete (padrão 18h). O Modo Sobrevivência é um toggle.
- **Ação principal:** salvar configuração de modelo e ativar/desativar.
- **Estados:** modelo configurado ou inativo; chave pendente no Keystore; sincronização com aviso discreto (salvo / pendente).
- **Limite:** as chaves nunca saem do aparelho (`chave_referencia` aponta ao Keystore); cadastro público desativado; contas criadas pelo dono (`docs/contas-e-sync.md`).
