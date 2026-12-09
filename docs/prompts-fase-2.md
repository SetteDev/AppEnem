# Prompts da Fase 2 — Casca visual

Prompts de execução para o agente de código, um por etapa, na ordem. Cada bloco é autocontido: começa com a leitura obrigatória e as skills da etapa, e termina com o relatório e a atualização de `docs/estado-atual.md`. Caveman ativo nas etapas; desligado para o relatório do dono e avisos de segurança.

**Como usar:** copie um bloco por vez, rode a etapa inteira, confira o relatório e só então passe para a próxima. Commit sempre com autorização do dono. Ao fim da Fase 2, revisar o diff antes da Fase 3 (`docs/fases.md`, regra 5).

## Modelo por etapa (decisão do dono, 2026-12-08)

| Etapa | Modelo sugerido |
| --- | --- |
| 2.1 Capacitor + APK | MiniMax M4 (bom) |
| 2.2 Repositório + dados falsos | M4 nas interfaces/tipos; DeepSeek V4.1 Flash 1017 (médio) nas fixtures |
| 2.3 casca + 6 telas | M4 em Início, Estudo e Prova Inteira; DeepSeek nas repetitivas (Caderno de Erros, Configurações) |
| 2.4 Feedback tátil | M4 |
| 2.5 Revisão no aparelho | premium (melhor modelo possível); M4 primeiro se o saldo apertar |

## Decisões registradas antes de rodar (2026-12-08)

1. **Local do código:** pasta `app/` na raiz do repositório (decisão do dono).
2. **Composição da navegação principal (decisão do dono):** barra inferior com **5 itens** — Início, Estudo, Prova, Erros e Redação — e **Configurações fora da barra**, acessível pelo atalho do Início. Rótulos curtos na barra (Prova, Erros) porque cada item tem ~86dp em 432dp de largura; os títulos de tela mantêm o nome completo (Prova Inteira, Caderno de Erros). Dentro do limite de 3–5 destinos da guideline (regra R2.1 de `android-design-guidelines`).

---

## Etapa 2.1 — Projeto Capacitor e APK de teste

**Modelo:** M4 · **Skills:** `capacitor-plugins`, `safe-area-handling` · **Leitura:** `PRODUCT.md`, `docs/interface-e-android.md`, `docs/fases.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md e
docs/interface-e-android.md. Aplique as skills desta etapa: capacitor-plugins (consultar
antes de editar capacitor.config.ts) e safe-area-handling, em .qoder/skills/. Se alguma
skill não existir no ambiente, avise antes de seguir. Uma decisão que não estiver em
docs/ não existe: pare e pergunte.

Etapa 2.1 — Criar o projeto Capacitor e gerar um APK de teste.
- Stack: React + Vite + TypeScript dentro do Capacitor (plataforma web, ver PRODUCT.md).
- Código em app/ (pasta nova na raiz do repositório).
- Gerar APK de debug e instalar no aparelho conectado (moto g35 5G, serial ZF525CJN7L).
- Conferir viewport-fit=cover e a área segura: inset superior/inferior, navegação por
  gestos e por três botões, com um retângulo de teste mostrando o conteúdo recuado das
  barras.
- Configurar live reload em desenvolvimento: adb reverse tcp:5173 tcp:5173 e server.url
  no capacitor.config.ts, só em desenvolvimento (docs/interface-e-android.md).
- Não reproduzir componente nativo em HTML; quando referência nativa conflitar com a
  WebView, vale a WebView.

Verificação obrigatória antes de dar por concluída: instalar o APK, adb exec-out
screencap -p, LER a imagem e corrigir o que aparecer; adb shell input keyevent 4 para o
botão voltar; adb logcat sem erros. O navegador do Qoder não substitui o aparelho.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.2 — Repositório com interface fixa e dados falsos

**Modelo:** M4 (interfaces/tipos) + DeepSeek (fixtures) · **Skills:** nenhuma obrigatória · **Leitura:** `docs/modelo-de-dados.md`, `docs/sessoes.md`, `docs/vinganca-de-erros.md`, `docs/ia-e-redacao.md`, `docs/contas-e-sync.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
docs/modelo-de-dados.md, docs/sessoes.md, docs/vinganca-de-erros.md, docs/ia-e-redacao.md
e docs/contas-e-sync.md. Uma decisão que não estiver em docs/ não existe: pare e pergunte.

Etapa 2.2 — Implementar o repositório com interface fixa e dados falsos, com os tipos
derivados do modelo de dados.
- Criar a camada de repositório com interface estável (ex.: getQuestoes(),
  registrarTentativa(), getRevisoes()) que a UI consome sem conhecer a implementação.
- Os tipos TypeScript derivam de docs/modelo-de-dados.md, sem divergir do banco:
  sessoes (uma aberta por tipo), rascunhos, tentativas (só inserção), marcacoes_questao,
  revisoes, redacoes, correcoes, configs_ia, preferencias, fila_sync, e o acervo
  compartilhado (questoes, cola_de_bolso, propostas_redacao) como pacote local.
- Dados falsos coerentes com a Fase 1: sessão aberta de estudo, revisões vencidas,
  fila do Caderno de Erros com carências, redação em rascunho e uma corrigida,
  configs de IA, preferências com idioma padrão e lembrete 18h.
- A implementação de hoje é falsa; depois é trocada pela real sem reescrever a UI.
- Não escrever UI nesta etapa; não alterar o modelo de dados.

Verificação: typecheck/build passando e os tipos exportados para a Fase 2.3.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.3a — Navegação principal, botão voltar e transições

**Modelo:** M4 · **Skills:** `android-design-guidelines` (só regras), `capacitor-keyboard`, `emil-design-eng` · **Leitura:** `DESIGN.md`, `docs/componentes-base.md`, `docs/brief-telas.md`, `docs/interface-e-android.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/brief-telas.md e docs/interface-e-android.md.
Aplique as skills desta etapa: android-design-guidelines (usar só as regras de botão
voltar, insets e alvo mínimo de 48dp; o código de exemplo é Compose e não se aplica),
capacitor-keyboard e emil-design-eng, em .qoder/skills/. Se alguma skill não existir no
ambiente, avise antes de seguir. Uma decisão que não estiver em docs/ não existe: pare e
pergunte.

Etapa 2.3a — Casca de navegação, sem conteúdo de tela (páginas placeholder com o título).
- Navegação principal: barra inferior com 5 itens — Início, Estudo, Prova, Erros e
  Redação; Configurações fora da barra, acessível pelo atalho do Início (decisão do
  dono em 2026-12-08). Rótulos curtos na barra; títulos de tela com o nome completo
  (Prova Inteira, Caderno de Erros). Seguir o componente "navegação principal" de
  docs/componentes-base.md: rótulos sempre visíveis, ícone cheio no selecionado,
  indicador ativo, alvo de toque ≥48dp por item e espaçamento ≥8dp entre alvos.
- Botão voltar do Android: primeiro fecha o que estiver aberto (modal, folha, painel);
  depois volta uma tela; só então sai do app. Confirmar saída apenas com entrada não
  salva (docs/interface-e-android.md).
- Transições por transform e opacity (emil-design-eng), respeitando
  prefers-reduced-motion; feedback de toque <100ms.
- Área segura: conteúdo sempre recuado das barras do sistema, com navegação por gestos
  e por três botões.
- Telas da Fase 1.4 entram nas etapas seguintes; aqui só a casca.

Verificação obrigatória: APK ou live reload no aparelho, adb exec-out screencap -p, LER
a imagem, corrigir layout; adb shell input keyevent 4 testando a ordem modal → tela →
sair; adb logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.3b — Tela Início

**Modelo:** M4 · **Skills:** `emil-design-eng` · **Leitura:** seção 1 do `docs/brief-telas.md`, `DESIGN.md`, `docs/componentes-base.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md e a seção 1 (Início) de docs/brief-telas.md — ela é
a especificação da tela: quem chega, tarefa principal, hierarquia, ação principal,
estados e limites. Aplique emil-design-eng (feedback de toque). Se uma decisão não
estiver em docs/, pare e pergunte.

Etapa 2.3b — Implementar a tela Início com os dados falsos do repositório (2.2).
- Hierarquia do brief: bloco de revisões como único destaque orgânico da tela
  (radius-organic de DESIGN.md); sessão em andamento em superfície simples e regular;
  atalhos de ação (Iniciar estudo, Prova Inteira, Caderno de Erros, Redação,
  Configurações) em alvos ≥48dp.
- Toggle Semana Tranquila ↔ Modo Sobrevivência conforme docs/componentes-base.md.
- Estados: sem sessão aberta, sessão aberta (rascunho retomável), revisões vencidas,
  Modo Sobrevivência ativo.
- Consumir só tokens semânticos de DESIGN.md; componente "card" e "botão" de
  docs/componentes-base.md. No máximo um destaque orgânico; não é dashboard.

Verificação obrigatória: APK ou live reload no aparelho, adb exec-out screencap -p, LER
a imagem e corrigir (texto cortado, toque <48dp, contraste, elemento sob a barra);
keyevent 4; logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.3c — Tela Estudo

**Modelo:** M4 · **Skills:** `emil-design-eng`, `react-best-practices` · **Leitura:** seção 2 do `docs/brief-telas.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/sessoes.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/sessoes.md e a seção 2 (Estudo) de
docs/brief-telas.md — especificação da tela. Aplique emil-design-eng e
react-best-practices (controle de re-renderização e bundle nas listas). Se uma decisão
não estiver em docs/, pare e pergunte.

Etapa 2.3c — Implementar a tela Estudo com dados falsos do repositório (2.2).
- Filtros no topo (tipo, ano/edição, disciplinas, tópicos, idioma do texto, modo de
  seleção) em contêiner regular e alinhado.
- Lista de questões em item de lista de docs/componentes-base.md (ícone opcional,
  texto principal, auxiliar à direita, chevron só com detalhe, dividor com border).
- Enunciado em destaque; alternativas alinhadas, SEM arcos ao redor de cada item —
  tela densa regular (One Clearing Rule: nesta tela, nenhum destaque orgânico).
- Estados: filtros vazios e preenchidos, carregando (skeleton inline), vazio, resposta
  em rascunho, resposta concluída, marcação de erro pendente.
- Encerramento: salvar e sair / concluir / abandonar (docs/sessoes.md).
- Alvos de toque ≥48dp; feedback de toque <100ms.

Verificação obrigatória: APK ou live reload no aparelho, adb exec-out screencap -p, LER
a imagem e corrigir; keyevent 4 (a sessão em rascunho deve continuar retomável);
logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.3d — Tela Prova Inteira

**Modelo:** M4 · **Skills:** `emil-design-eng` · **Leitura:** seção 3 do `docs/brief-telas.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/sessoes.md`, `docs/dados-e-acervo.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/sessoes.md, docs/dados-e-acervo.md e a seção 3
(Prova Inteira) de docs/brief-telas.md — especificação da tela. Aplique emil-design-eng.
Se uma decisão não estiver em docs/, pare e pergunte.

Etapa 2.3d — Implementar a tela Prova Inteira com dados falsos do repositório (2.2).
- Escolha do dia (1º: posições 1–90, 330 min; 2º: 91–180, 300 min) e cronômetro com
  posição (ex.: 12/90) no cabeçalho.
- Questão em contêiner regular, alternativas alinhadas — tela densa, sem destaque
  orgânico.
- Questões anuladas na posição original, com aviso e botão de avançar, sem tentativa
  de resposta (docs/dados-e-acervo.md).
- Controles do cronômetro (decisão do dono na 1.4): opção para esconder o cronômetro,
  disponível na criação ou durante a prova; opção escondida que pausa o cronômetro e
  bloqueia a questão — a questão não fica visível até despausar.
- Estados: em andamento com tempo, cronômetro escondido, pausado com questão
  bloqueada, tempo esgotado (finaliza com o preenchido), concluída, abandonada.
- Só questões objetivas.

Verificação obrigatória: APK ou live reload no aparelho, adb exec-out screencap -p, LER
a imagem e corrigir; testar ocultar/pausar/despausar no aparelho; keyevent 4; logcat
sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.3e — Tela Caderno de Erros

**Modelo:** DeepSeek V4.1 Flash 1017 · **Skills:** `emil-design-eng`, `react-best-practices` · **Leitura:** seção 4 do `docs/brief-telas.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/vinganca-de-erros.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/vinganca-de-erros.md e a seção 4 (Caderno de
Erros) de docs/brief-telas.md — especificação da tela. Aplique emil-design-eng e
react-best-practices (listas). Se uma decisão não estiver em docs/, pare e pergunte.

Etapa 2.3e — Implementar a tela Caderno de Erros com dados falsos do repositório (2.2).
- Lista de itens de erro: marcações (várias por questão), próxima revisão, acertos
  consecutivos; item de lista com mergeDescendants (ícone + texto + subtítulo em uma
  unidade de foco).
- A pessoa SEMPRE marca o motivo do erro (Atenção/Conta, Conteúdo,
  Distrator/Interpretação); não há sugestão automática da IA sobre a origem
  (docs/vinganca-de-erros.md: a IA sugere marcações na sessão, mas a origem é da
  pessoa).
- Estados: fila vazia, em revisão, fora da fila (2 acertos consecutivos em sessões
  distintas), sem classificação.
- Carências visíveis conforme docs/vinganca-de-erros.md (10d / 21d, intervalos
  21→45→90d, Chute Certo 14d; com várias marcações, a maior carência vale).
- Tela densa: contêineres regulares, sem destaque orgânico; alvos ≥48dp.

Verificação obrigatória: APK ou live reload no aparelho, adb exec-out screencap -p, LER
a imagem e corrigir; keyevent 4; logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.3f — Tela Redação

**Modelo:** M4 · **Skills:** `capacitor-keyboard`, `emil-design-eng` · **Leitura:** seção 5 do `docs/brief-telas.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/ia-e-redacao.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/ia-e-redacao.md e a seção 5 (Redação) de
docs/brief-telas.md — especificação da tela. Aplique capacitor-keyboard (campo longo
nunca escondido pelo teclado) e emil-design-eng. Se uma decisão não estiver em docs/,
pare e pergunte.

Etapa 2.3f — Implementar a tela Redação (Esqueleto Guiado e Completa) com dados falsos
do repositório (2.2).
- Título da proposta (ou tema livre); área de texto longa com salvamento automático,
  testada com o teclado virtual: o campo em edição nunca pode ficar escondido.
- Aviso de confirmação antes do enviar: limpo, visualmente direto, com pouco texto,
  informando que a redação não poderá ser editada depois (decisão do dono na 1.4).
- Após enviada: texto bloqueado; escrever de novo = criar outra redação.
- Painel de correções das IAs com notas por competência (C1–C5), aviso "n de m IAs",
  divergência alta quando duas IAs diferem >80 pontos numa competência; no Esqueleto,
  parcial x/600 só com C2, C3 e C5 (docs/ia-e-redacao.md).
- Estados: rascunho (editável), enviada (bloqueada), corrigida (parcial ou final).
- Dados falsos suficientes: um rascunho, uma enviada, uma corrigida.

Verificação obrigatória: APK ou live reload no aparelho, adb exec-out screencap -p, LER
a imagem e corrigir; abrir o teclado no campo longo e confirmar que não cobre o texto;
testar o aviso de confirmação; keyevent 4; logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.3g — Tela Configurações

**Modelo:** DeepSeek V4.1 Flash 1017 · **Skills:** `capacitor-keyboard`, `emil-design-eng` · **Leitura:** seção 6 do `docs/brief-telas.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/ia-e-redacao.md`, `docs/contas-e-sync.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/ia-e-redacao.md, docs/contas-e-sync.md e a
seção 6 (Configurações) de docs/brief-telas.md — especificação da tela. Aplique
capacitor-keyboard e emil-design-eng. Se uma decisão não estiver em docs/, pare e
pergunte.

Etapa 2.3g — Implementar a tela Configurações com dados falsos do repositório (2.2).
- Seções gerais: Preferências, Sincronização e Conta; mais a seção IA com duas
  subseções — chat (até 3 modelos) e banca de redação (até 4 modelos), cada uma com
  endpoint, chave, ID do modelo, nome de exibição, ativação e ordem
  (docs/ia-e-redacao.md).
- Em Preferências: idioma padrão e hora do lembrete (padrão 18h). Toggle Modo
  Sobrevivência (mesmo estado do Início, preferencias.modo_sobrevivencia).
- Conta: sair da conta, exclusão de dados com confirmação (docs/contas-e-sync.md).
  Campos com rótulo visível sempre (docs/componentes-base.md, campo).
- Estados: modelo configurado e inativo, chave pendente no Keystore, sincronização
  salvo/pendente.
- Tela densa: contêineres regulares, sem destaque orgânico; alvos ≥48dp.

Verificação obrigatória: APK ou live reload no aparelho, adb exec-out screencap -p, LER
a imagem e corrigir; testar teclado nos campos; keyevent 4; logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.4 — Feedback tátil

**Modelo:** M4 · **Skills:** `capacitor-plugins` (Haptics), `emil-design-eng`, `react-best-practices` · **Leitura:** `docs/interface-e-android.md`, `DESIGN.md`, `docs/componentes-base.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
docs/interface-e-android.md, DESIGN.md e docs/componentes-base.md. Aplique as skills
desta etapa: capacitor-plugins (consultar antes de editar capacitor.config.ts e para
Haptics), emil-design-eng e react-best-practices, em .qoder/skills/. Se alguma skill
não existir no ambiente, avise antes de seguir. Uma decisão que não estiver em docs/
não existe: pare e pergunte.

Etapa 2.4 — Implementar feedback tátil em toda a casca já construída (2.3a a 2.3g).
- Haptics: vibração discreta em confirmações relevantes (docs/interface-e-android.md);
  a troca Semana Tranquila ↔ Modo Sobrevivência já está no Início — adicionar o
  feedback nela.
- Atualização otimista: resposta, marcação de erro e salvar configuração refletem na
  hora, sem esperar a "rede" (falsada no repositório).
- Skeletons no lugar de spinners que bloqueiam a tela: usar o componente skeleton de
  docs/componentes-base.md nos pontos de carregamento das telas.
- Indicador discreto de sincronização: salvo / pendente, com ação "tentar sincronizar"
  (docs/contas-e-sync.md); nunca descartar dado local.
- Feedback de toque por transform/opacity, <100ms; hover só com (hover: hover);
  prefers-reduced-motion respeitado (emil-design-eng).
- Re-renderização: listas (Estudo, Caderno de Erros) controladas (react-best-practices).

Verificação obrigatória: APK no aparelho, adb exec-out screencap -p durante o
carregamento (Ler a imagem do skeleton), tocar nos controles e sentir a vibração,
adb logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.5 — Revisão da sensação no aparelho

**Modelo:** premium (melhor modelo possível) · **Skills:** `impeccable` — `/impeccable critique`, `/impeccable distill`, `/impeccable quieter` nas telas densas (Estudo, Prova Inteira) · **Leitura:** todos os arquivos da Fase 2

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
PRODUCT.md, DESIGN.md, docs/componentes-base.md, docs/brief-telas.md,
docs/interface-e-android.md e os demais arquivos da Fase 2 em docs/fases.md. Aplique a
skill impeccable com os comandos /impeccable critique, /impeccable distill e
/impeccable quieter nas telas densas (Estudo, Prova Inteira); se a skill não existir no
ambiente ou os comandos não rodarem, avise antes de seguir. Uma decisão que não estiver
em docs/ não existe: pare e pergunte.

Etapa 2.5 — Revisar a sensação de uso no aparelho real e ajustar.
- Testar no aparelho (moto g35 5G): área segura com navegação por gestos e por três
  botões; teclado em campos longos (Redação, Configurações) sem esconder o campo;
  botão voltar na ordem modal → tela → sair; transições e feedback de toque.
- Rodar o critique/quieter nas telas densas e ajustar o que a crítica indicar, sem
  reabrir direção visual nem criar tokens fora de DESIGN.md.
- Cobrir todas as telas da 2.3a a 2.3g com dados falsos.
- Verificação de cada ajuste: adb exec-out screencap -p, LER a imagem, corrigir;
  keyevent 4; logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md; revisar o diff da fase com o dono antes da
Fase 3. Não faça commit sem autorização.
```
