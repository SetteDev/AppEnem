# Prompts da Fase 2 — Casca visual (referência e fallback)

**Fluxo real desde a 2.3b:** o dono gera as telas por fora (design primeiro) e um chat externo (Gemini) gera o prompt de implementação a partir das telas + código. Os blocos abaixo são referência/fallback e checklist das regras de etapa — não são o prompt usado no dia a dia nem fonte de verdade. O prompt externo segue a mesma precedência: instrução explícita atual do dono (registrada em `docs/`) > `AGENTS.md` + docs canônicos em `docs/` + `DESIGN.md` > prompt. Telas geradas fora servem de referência visual, mas não atropelam regras de produto/dados nem tokens de `DESIGN.md`; o agente executor lê o código atual do repositório.

Blocos de execução de referência para o agente de código, um por etapa, na ordem. Cada bloco é autocontido. Caveman ativo nas etapas; desligado no relatório do dono e em avisos de segurança.

**Como usar:** se for acionar um destes blocos como fallback, copie um bloco por vez, rode a etapa inteira, confira o relatório e só então passe para a próxima. Commit sempre com autorização do dono. Prompts concluídos (2.1 a 2.3f) estão arquivados em `docs/historico/prompts-fase-2-concluidos.md` (inerte).

## Modelo por etapa

| Etapa | Modelo sugerido |
| --- | --- |
| 2.3g Configurações | DeepSeek V4.1 Flash (médio) nas partes repetitivas; M4 (bom) se tocar em lógica |
| 2.4a Microanimações e feedback visual | M4 (bom) |
| 2.4b Feedback tátil e estados de rede | M4 (bom) |
| 2.5 Revisão no aparelho + consistência entre telas | premium (melhor modelo possível); M4 primeiro se o saldo apertar |
| 2.6 Auditoria de lógica/bugs (2.6a a 2.6f) | premium (melhor modelo possível) na auditoria; M4 (bom) nas correções e no build-fix; dono testa no aparelho |
| 2.6g Casca nativa e fechamento da 2.6 | DeepSeek (médio) na limpeza mecânica; M4 se tocar em lógica nativa |

## Decisões registradas antes de rodar (2026-12-08)

1. **Local do código:** pasta `app/` na raiz do repositório (decisão do dono).
2. **Composição da navegação principal (decisão do dono):** barra inferior com **5 itens** — Início, Estudo, Prova, Erros e Redação — e **Configurações fora da barra**, acessível pelo atalho do Início. Rótulos curtos na barra (Prova, Erros) porque cada item tem ~86dp em 432dp de largura; os títulos de tela mantêm o nome completo (Prova Inteira, Caderno de Erros). Dentro do limite de 3–5 destinos da guideline (regra R2.1 de `android-design-guidelines`).

---

## Etapa 2.3g — Tela Configurações

**Modelo:** DeepSeek V4.1 Flash (médio) nas partes repetitivas · **Skills:** `capacitor-keyboard`, `emil-design-eng` · **Leitura:** seção 6 do `docs/brief-telas.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/contas-e-sync.md`, `docs/pendencias.md`, `docs/registro-telas.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/contas-e-sync.md,
docs/pendencias.md, docs/registro-telas.md e a seção 6 (Configurações) de
docs/brief-telas.md — especificação da tela. Aplique capacitor-keyboard e
emil-design-eng. Se alguma skill não existir no ambiente, avise antes de seguir. Uma
decisão que não estiver em docs/ não existe: pare e pergunte.

Etapa 2.3g — Implementar a tela Configurações com dados falsos do repositório (2.2).
- Seções gerais: Preferências, Sincronização e Conta, sem BottomNav. Sem seção de IA,
  chat ou configuração de modelos: a IA é servida pelo servidor na versão única.
- Em Preferências: idioma estrangeiro padrão (Inglês/Espanhol, en/es, padrão inicial en;
  vale para sessões novas) e hora do lembrete (HH:MM, padrão 18:00). Sem toggle do Modo
  Sobrevivência nas Configurações.
- Conta: identificação do perfil somente leitura e não clicável (sem edição de nome e sem
  e-mail nesta fase); ações na ordem sair da conta, Exportar meus dados (dispara direto
  com feedback) e Excluir conta (ConfirmDialog padrão, sem digitação reforçada). Campos
  com rótulo visível sempre (docs/componentes-base.md, campo).
- Substituir o placeholder de Configurações em Screen.tsx; manter os controles temporários
  de cenário (DevEstadoInicio, DevEstadoEstudo, DevEstadoErros, DevEstadoRedacao) agrupados
  sob “Testes temporários” (recolhido por padrão) no fim da tela, com remoção definitiva e
  helpers de simulação do mock-repository.ts na 2.6g (docs/pendencias.md).
- Estados: sincronização salvo/pendente; campos com rótulo visível e validações.
- Tela densa: contêineres regulares, sem destaque orgânico; alvos ≥48dp.
- Use a tela anterior **só como inspiração de engenharia** (organização de arquivos,
  carregamento de dados, tratamento de erro, acessibilidade, alvos de toque); não copie a
  composição visual dela. A hierarquia vem da seção 6 de docs/brief-telas.md. Reutilize
  componentes-base e tokens de docs/componentes-base.md; não reescreva a navegação da casca.
- Não repita as armadilhas consolidadas em docs/registro-telas.md.

Verificação obrigatória: APK ou live reload no aparelho, adb exec-out screencap -p, LER
a imagem e corrigir; testar teclado nos campos; keyevent 4; logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md e o mapa de docs/registro-telas.md. Não faça commit.
```

---

## Etapa 2.4a — Microanimações e feedback visual

**Modelo:** M4 · **Skills:** `emil-design-eng`, `android-design-guidelines` (regras de feedback de toque e alvo de 48dp), `react-best-practices` · **Leitura:** `DESIGN.md`, `docs/componentes-base.md`, `docs/registro-telas.md`, `docs/interface-e-android.md`, `docs/estado-atual.md`

Decisão do dono registrada em 2026-12-18 (commit `e155849`) e restaurada em 2026-12-25 após se perder na compactação de 2026-12-24. Ampliada por decisão do dono em 2026-12-25 (tokens, catálogo, SVG funcional, pílula do segmentado, contagem e até 2 lotes). Executar depois da 2.3g, quando as telas 2.3a–2.3g existirem. **Decisão do dono (2026-12-27):** executar em 4 partes na mesma etapa — Etapa 0 (conferir contrato, implementar tokens em `app/src/index.css` e inventariar), Lote 1 (Casca/componentes base, Configurações, Início, Estudo), Lote 2 (Prova Inteira, Caderno de Erros, Redação) e Etapa final (auditoria); cada lote em sessão isolada, lendo a base obrigatória + este bloco + tokens de `DESIGN.md` + §10 de `docs/componentes-base.md` + arquivos do grupo. A 2.3h do Início está validada e entra no código atual.

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md (Motion & Micro-interactions), docs/componentes-base.md (catálogo da seção 10),
docs/registro-telas.md e docs/interface-e-android.md. Aplique as skills desta etapa:
emil-design-eng (movimento e microinterações), android-design-guidelines (feedback de
toque e alvos) e react-best-practices, em .qoder/skills/. Se alguma skill não existir no
ambiente, avise antes de seguir. Uma decisão que não estiver em docs/ não existe: pare e
pergunte.

Etapa 2.4a — Microanimações e feedback visual em todas as telas já construídas
(2.3a a 2.3g, incluindo o Início atual). Executar em 4 partes na mesma etapa:
Etapa 0 (contrato e inventário), Lote 1, Lote 2 e Etapa final (auditoria).
Cada parte termina com relatório curto; a etapa só fecha na Etapa final.

Etapa 0 — Contrato de movimento e inventário (sem editar telas):
- Conferir DESIGN.md (Motion & Micro-interactions) e docs/componentes-base.md
  (§10) contra este bloco. Tokens e catálogo já existem: só completar lacuna
  real, sem duplicar nem sobrescrever decisão.
- Implementar em app/src/index.css os tokens de duração de DESIGN.md
  (--motion-press, --motion-fast, --motion-short, --motion-medium,
  --motion-long, --motion-skeleton, --motion-draw) reutilizando --ease-out,
  --ease-in-out e --ease-drawer. Sem novo easing.
- Inventário por tela/componente lendo o código atual: o que existe e o que
  falta — feedback de toque (:active), transições de estado por cor/contorno,
  abertura e fechamento de folhas/sheets/diálogos/lightbox/menus/toast via
  data-state, expansão/recolhimento, seleção de chips/alternativas/segmentos/
  toggles, barras de progresso, arcos/checks SVG funcionais e pulso de
  skeletons. Entregar o antes/depois e a cobertura contra a §10; não inventar
  padrões nem tokens.
- Não alterar telas nem componentes nesta parte.

Lote 1 — Casca/componentes base, Configurações, Início e Estudo (sessão
isolada; base obrigatória + este bloco + tokens de DESIGN.md + §10 +
docs/movimento-2.4a.md, Lote 1 + arquivos do grupo):
- Aplicar às telas/componentes do grupo: feedback de toque por
  transform/opacity em <100 ms (--motion-press, 90 ms); seleção/estado por
  cor/contorno em 120–160 ms; pílula do controle segmentado só por transform
  (translateX) em --motion-short; toggle/alavanca por transform; entrada e
  saída dos overlays do grupo via data-state; pulso de skeletons no
  --motion-skeleton.
- Gráficos funcionais do grupo (EvolucaoSemanal): traço one-shot por
  stroke-dashoffset (--motion-draw) e área/pontos/rótulos por opacity;
  one-shot ao abrir a tela, sem loop nem reanimar a cada atualização.
- Fallback explícito de prefers-reduced-motion em cada componente tocado.
- BottomNav sem screen__enter e sem fade (só cor/contorno).

Lote 2 — Prova Inteira, Caderno de Erros e Redação (sessão isolada; base
obrigatória + este bloco + tokens de DESIGN.md + §10 +
docs/movimento-2.4a.md, Lote 2 + arquivos do grupo):
- Aplicar os mesmos padrões às telas/componentes do grupo.
- Implementar expansão/recolhimento (só ícone + conteúdo, nunca height) e
  barras de progresso por transform: scaleX() com origem à esquerda.
- Exceção one-shot de stroke-dashoffset (--motion-draw, 300 ms) só em arcos e
  checks SVG funcionais e nos gráficos funcionais do grupo (Radar: polígono e
  evolução de notas), com área/pontos/rótulos por opacity e barras do radar
  por scaleX; one-shot ao abrir, sem loop.
- Contagem animada de nota/resultado opcional, limitada a --motion-long
  (300 ms), sem atrasar ação nem esconder o valor final de leitor de tela.
- Fallback explícito de prefers-reduced-motion em cada componente tocado.

Regras técnicas (valem para os dois lotes):
- Controles: não animar ação por teclado; foco por teclado é imediato; hover
  só em @media (hover: hover) and (pointer: fine).
- Overlays: entrada e saída por transform/opacity via data-state, nunca
  keyframe só de entrada; fechamento por X, toque fora, Escape/voltar e
  arrasto usa a saída animada antes de desmontar. Cobrir as camadas atuais
  (Sheet, ConfirmDialog, topics-sheet, caderno-sheet, ColaDeBolsoSheet/
  cola-modal, PropostaPrevia/lightbox, pause-overlay/pause-modal, menus de
  Estudo/Prova Inteira e RedacaoEditor, VerPropostaModal e Toast). Backdrop
  só opacity; painel com translate/scale(>=0.95); arrasto segue o dedo 1:1;
  entrada 300 ms/saída 220 ms em folhas/diálogos/lightbox, menus pequenos
  160/120 ms, toast 220/160 ms. Em movimento reduzido, sem deslocamento/
  escala e desmonte imediato.
- Feedback de questão e campo: alternativa/faixa de acerto/erro com
  cor/contorno e opacity + translateY(6–8px); check/ícone com escala 0.9→1;
  sem shake; sem animar height/width. Erro de campo entra em --motion-short.
- Expansão/recolhimento: só transform/opacity (ícone + conteúdo); nunca
  animar height. Listas longas (Estudo, Caderno de Erros) sem stagger nem
  animação de dezenas de nós.
- Skeletons: unificar todo pulso no --motion-skeleton (1400 ms, opacity
  0.4↔0.8, ease-in-out); shimmer linear só para progresso indeterminado,
  não como segundo padrão. Troca skeleton → conteúdo imediata (sem animar
  layout); em bloco simples, opacity em --motion-fast. Verificar estados de
  carregamento existentes.
- Movimento reduzido: fallback explícito por componente (estado final imediato
  ou só opacidade/cor que ajude a compreensão), sem deslocamento, escala,
  contagem ou loop; nunca esconder conteúdo esperando animação. A regra global
  de index.css é rede de segurança, não substitui o fallback. Aplicar também
  a Toast, overlays e contagem.
- Limites: só transform/opacity + cor/contorno/outline existentes, com a
  exceção única de stroke-dashoffset em SVG funcional one-shot; nunca animar
  width/height/top/left/box-shadow; sem transition: all, ease-in ou scale(0);
  sem nova biblioteca, Lottie, confete/partículas/3D, will-change permanente
  ou stagger em listas longas. Não reintroduzir screen__enter nem
  fade/opacidade na BottomNav ou troca de aba (decisão do dono, 2026-12-10);
  na barra só cor/contorno (120–160 ms). Sem mudar escopo, contrato do
  repositório, dados ou regras de negócio; sem Haptics (fica na 2.4b).
  Alvos >=48 dp, aria-* e foco preservados. Refinamentos do dono de
  2026-12-27 (em DESIGN.md e na §10, que prevalecem sobre qualquer trecho
  anterior deste bloco): revelação em tela com --ease-in-out disparada ao
  entrar na viewport; cascata curta em grupos de até 6 itens; grid-template-rows
  em disclosures pequenos; scale mínimo 0.9 em modal/popover expansivo; backdrop
  interceptando toques até desmontar (sem pointer-events:none na saída).

Etapa final — Auditoria e fechamento:
- Propriedades: confirmar uso exclusivo de transform/opacity e cor/contorno
  existentes, sem width/height/top/left/box-shadow animados.
- Exceções e proibições: stroke-dashoffset só one-shot em SVG funcional;
  ausência de screen__enter/fade na BottomNav e na troca de aba.
- Acessibilidade: todo componente animado tem fallback explícito em
  prefers-reduced-motion.
- Docs: DESIGN.md (tokens) e §10 de docs/componentes-base.md batem com o
  código; atualizar docs/estado-atual.md e docs/registro-telas.md (só
  armadilha nova, se houver); arquivar docs/movimento-2.4a.md em
  docs/historico/ e tirá-lo do índice de documentacao.md; conferir
  git diff -- docs/ e reportar qualquer decisão restaurada ou sobrescrita.
- Verificação final consolidada (abaixo) e relatório completo.

Verificação obrigatória (mudança de UI), em cada lote para as telas do grupo e
repetida de forma consolidada na Etapa final: APK de debug no aparelho;
reproduzir pelo menos um estado animado de cada tela/componente tocado; para
transições e loops, capturar dois tempos ou um screenrecord curto
(adb shell screenrecord --time-limit 5 /sdcard/anim.mp4 + adb pull
/sdcard/anim.mp4) e conferir quadros, além de adb exec-out screencap -p e LER as
imagens; corrigir o que aparecer. Conferir fechamento de overlay por keyevent
4/Escape/toque fora antes de desmontar; conferir movimento reduzido com
adb shell settings put global animator_duration_scale 0, reabrir o app
(matchMedia('(prefers-reduced-motion: reduce)') true) e restaurar para 1;
keyevent 4; adb logcat sem erros; npx tsc -b, npm run lint e npm run
android:debug limpos.

Ao final de cada parte: relatório curto com o que foi feito e pendências. Na
Etapa final: relatório completo com skills aplicadas, inventário antes/depois e
matriz por tela/componente, arquivos alterados, regras checadas e pendências;
atualize docs/estado-atual.md e docs/registro-telas.md (só armadilha nova, se
houver). Não faça commit.
```

---

## Etapa 2.4b — Feedback tátil e estados de rede

**Modelo:** M4 · **Skills:** `capacitor-plugins` (Haptics), `emil-design-eng`, `react-best-practices` · **Leitura:** `docs/interface-e-android.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/contas-e-sync.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
docs/interface-e-android.md, DESIGN.md, docs/componentes-base.md e docs/contas-e-sync.md.
Aplique as skills desta etapa: capacitor-plugins (consultar antes de editar
capacitor.config.ts e para Haptics), emil-design-eng e react-best-practices, em
.qoder/skills/. Se alguma skill não existir no ambiente, avise antes de seguir. Uma
decisão que não estiver em docs/ não existe: pare e pergunte.

Etapa 2.4b — Implementar feedback tátil e estados de rede em toda a casca já construída
(2.3a a 2.3g).
- Haptics: vibração discreta em confirmações relevantes (docs/interface-e-android.md);
  a troca Semana Tranquila ↔ Modo Sobrevivência já está no Início — adicionar o
  feedback nela.
- Atualização otimista: resposta, marcação de erro e salvar configuração refletem na
  hora, sem esperar a "rede" (falsada no repositório).
- Skeletons no lugar de spinners que bloqueiam a tela: usar o componente skeleton de
  docs/componentes-base.md nos pontos de carregamento das telas que ainda não têm
  (o pulso dos skeletons existentes fica na 2.4a quando aplicável).
- Indicador discreto de sincronização: salvo / pendente, com ação "tentar sincronizar"
  (docs/contas-e-sync.md); nunca descartar dado local.
- Re-renderização: listas (Estudo, Caderno de Erros) controladas (react-best-practices).
- Não reintroduza a transição de entrada de tela nem fade da BottomNav (removidos pelo
  dono); movimento novo de feedback de toque fica na 2.4a.

Verificação obrigatória: APK no aparelho, adb exec-out screencap -p durante o
carregamento (Ler a imagem do skeleton), tocar nos controles e sentir a vibração,
adb logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.5 — Revisão da sensação no aparelho

**Modelo:** premium (melhor modelo possível) · **Skills:** `impeccable` — `/impeccable critique`, `/impeccable distill`, `/impeccable quieter` nas telas densas (Estudo, Prova Inteira), e `/impeccable audit` + `/impeccable polish` no fechamento de consistência; `ui-ux-polish-mobile` como referência · **Leitura:** todos os arquivos da Fase 2 em `docs/fases.md` (incluindo `DESIGN.md`, `docs/componentes-base.md`, `docs/brief-telas.md`, `docs/interface-e-android.md`, `docs/registro-telas.md`)

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
PRODUCT.md, DESIGN.md, docs/componentes-base.md, docs/brief-telas.md,
docs/interface-e-android.md, docs/registro-telas.md e os demais arquivos da Fase 2 em
docs/fases.md. Aplique a skill impeccable com os comandos /impeccable critique,
/impeccable distill e /impeccable quieter nas telas densas (Estudo, Prova Inteira), e
/impeccable audit e /impeccable polish no fechamento de consistência; use
ui-ux-polish-mobile como referência (não roda comando próprio). Se a skill não existir no
ambiente ou os comandos não rodarem, avise antes de seguir. Uma decisão que não estiver
em docs/ não existe: pare e pergunte.

Etapa 2.5 — Revisar a sensação de uso no aparelho real, ajustar e fechar a consistência
entre telas.
- Testar no aparelho: área segura com gestos e três botões; teclado em campos longos
  (Redação, Configurações) sem esconder o campo; botão voltar na ordem modal → tela →
  sair; transições e feedback de toque.
- Rodar o critique/quieter nas telas densas e ajustar o indicado, sem reabrir direção
  visual nem criar tokens fora de DESIGN.md.
- Consistência entre telas: inventariar os componentes compartilhados (header/voltar/
  título/ações, rodapé fixo com CTA, sheets e modais, cards/listas agrupadas, chips/tags,
  campos, botões, toggle, skeleton, toast e áreas seguras --sat/--sab); montar a matriz
  componente × tela com medidas reais do DOM/CSS (altura, padding, ícone, fonte/peso,
  largura máxima, borda/sombra, áreas seguras) e classificar cada linha em "deve ser
  idêntico" ou "variação intencional" com motivo. Corrigir só a deriva não intencional,
  preferindo tokens e classes compartilhadas onde for seguro.
- Auditoria pontual de ícones em app/src/components/icons.tsx: corrigir/redesenhar só os
  com leitura ruim ou semântica fraca, mantendo traço 1.7 e pares contorno/preenchido com
  mesmo tamanho óptico e centro. Não migrar em massa para pacote externo nem instalar
  dependência de ícones (decisão do dono, 2026-12-25).
- Regra 7 de documentacao.md (referências externas) é condicional: só acionar para
  componente novo sem definição suficiente em DESIGN.md/docs/, com 2 ou 3 opções ao dono antes.
- Registrar valores canônicos e variações intencionais em docs/componentes-base.md.
- Verificação de cada ajuste: build limpo (npx tsc -b, npm run lint, npm run build), APK
  de debug instalado, adb exec-out screencap -p antes/depois e LER as imagens; keyevent 4;
  adb logcat sem erros.
- Critério de saída: nenhum item "deve ser idêntico" divergente e todas as diferenças
  restantes justificadas na matriz.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md; revisar o diff com o dono antes da 2.6.
Não faça commit sem autorização.
```

---

## Etapa 2.6 — Auditoria de lógica, bugs e testes por aba

Depois da 2.5 e antes da Fase 5. Fluxo enxuto em 2 etapas por aba: (1) auditoria única da IA (blocos 2.6a a 2.6f) com o checklist de `.qoder/commands/code-review.md` adaptado, entregando bugs/desvios de regra + checklist curta de testes manuais; (2) o dono testa no aparelho seguindo a checklist e envia 1 prompt cirúrgico de correção (modelo bom). A 2.6g é a execução única de casca nativa e fechamento.

**Regras comuns da 2.6 (repetidas de forma condensada em cada bloco):**
- Revisar a aba inteira, não só o diff: arquivos da tela + componentes compartilhados + camada de dados/mock usados por ela, com as categorias do `.qoder/commands/code-review.md` — corretude, type safety, padrão do projeto, performance, completude e manutenibilidade —, severidade `CRITICAL`/`HIGH`/`MEDIUM`/`LOW` e arquivo:linha. **Ignorar a seção de segurança**; não bloquear por regras genéricas de tamanho/JSDoc; não rodar o comando literalmente (ele olha só o diff).
- Sem runner de testes: não instalar dependências, não acionar `tdd-workflow`, não prometer cobertura de 80%. Para lógica pura crítica, registrar casos manuais (entrada → esperado) na checklist. Vitest só se o dono autorizar (só lógica pura, sem UI/CSS/E2E).
- A etapa 1 é auditoria **somente leitura de código**: não alterar componentes, CSS, mock nem corrigir bugs. Entregar: (a) lista priorizada de bugs/desvios com arquivo:linha, regra violada, severidade e correção sugerida; (b) checklist curta de testes manuais no aparelho (scroll, toque, WebView, `superellipse(1.3)`, teclado quando aplicável, escolhas de produto/UX). Só `docs/estado-atual.md` pode ser alterado. A correção vem na etapa 2, por prompt cirúrgico do dono, com verificação de build + aparelho.
- `build-fix` só se `tsc`/`vite`/build quebrar em refatoração; `agent-self-evaluation` fica fora; `repo-scan` não instalar (a cópia local é só ponteiro/bootstrap). Auditoria de segurança fica para a Fase 5 (sync/RLS) e a revisão final da 11.1.
- Ler também AGENTS.md, documentacao.md, docs/fases.md e docs/estado-atual.md. Uma decisão que não estiver em docs/ não existe: pare e pergunte. Não faça commit.

---

## Etapa 2.6a — Auditoria da aba Início

**Modelo:** premium (melhor modelo possível) · **Skills:** `code-review` (checklist adaptado) · **Leitura:** seção 1 do `docs/brief-telas.md`, `docs/sessoes.md`, `docs/vinganca-de-erros.md`, `docs/modelo-de-dados.md`, `docs/registro-telas.md`, `docs/fases.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
docs/brief-telas.md (seção 1), docs/sessoes.md, docs/vinganca-de-erros.md,
docs/modelo-de-dados.md, docs/registro-telas.md e DESIGN.md. Skill: code-review com o
checklist de .qoder/commands/code-review.md adaptado: revisar a aba inteira (não só o
diff); corretude, type safety, padrão do projeto, performance, completude e
manutenibilidade; severidade CRITICAL/HIGH/MEDIUM/LOW com arquivo:linha; ignorar a seção
de segurança e não bloquear por tamanho/JSDoc. Sem runner de testes: não instalar
dependências nem acionar tdd-workflow; registrar casos manuais (entrada → esperado) para
lógica pura. Se alguma skill não existir no ambiente, avise antes de seguir. Uma decisão
que não estiver em docs/ não existe: pare e pergunte.

Etapa 2.6a — Auditoria de lógica e bugs da aba Início (etapa 1: auditoria única da IA).
- Revisar app/src/components/Inicio.tsx + Inicio.css, componentes compartilhados usados
  pela aba e a camada de dados/mock que a alimenta.
- Conferir: contagens e atalhos alinhados ao repositório (revisoesDoCaderno, pendências
  do dia), estados vazio/normal/cheio, toggle Semana Tranquila ↔ Modo Sobrevivência,
  sessão aberta/rascunho retomável, navegação para Configurações e consistência com as
  demais abas.
- Modo somente leitura: não alterar componentes, CSS nem mock; apenas docs/estado-atual.md.
- Entrega: lista priorizada (arquivo:linha, severidade CRITICAL/HIGH/MEDIUM/LOW, regra
  violada, correção sugerida) + checklist curta de teste manual no aparelho (scroll,
  toque, WebView, superellipse(1.3), escolhas de produto/UX). O dono testa e envia 1
  prompt cirúrgico de correção.
- Sem alteração de código; confirmar baseline com npx tsc --noEmit e npm run lint, se
  disponível.

Ao final: relatório com skills aplicadas, arquivos alterados (só docs), regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.6b — Auditoria da aba Estudo

**Modelo:** premium (melhor modelo possível) · **Skills:** `code-review` (checklist adaptado) · **Leitura:** seção 2 do `docs/brief-telas.md`, `docs/sessoes.md`, `docs/dados-e-acervo.md`, `docs/vinganca-de-erros.md`, `docs/modelo-de-dados.md`, `docs/registro-telas.md`, `docs/fases.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
docs/brief-telas.md (seção 2), docs/sessoes.md, docs/dados-e-acervo.md,
docs/vinganca-de-erros.md, docs/modelo-de-dados.md, docs/registro-telas.md e DESIGN.md.
Skill: code-review com o checklist de .qoder/commands/code-review.md adaptado: revisar a
aba inteira (não só o diff); corretude, type safety, padrão do projeto, performance,
completude e manutenibilidade; severidade CRITICAL/HIGH/MEDIUM/LOW com arquivo:linha;
ignorar a seção de segurança e não bloquear por tamanho/JSDoc. Sem runner de testes: não
instalar dependências nem acionar tdd-workflow; registrar casos manuais (entrada →
esperado) para lógica pura. Se alguma skill não existir no ambiente, avise antes de
seguir. Uma decisão que não estiver em docs/ não existe: pare e pergunte.

Etapa 2.6b — Auditoria de lógica e bugs da aba Estudo (etapa 1: auditoria única da IA).
- Revisar app/src/components/Estudo.tsx + Estudo.css, EstudoHub.tsx e componentes
  compartilhados usados (Sheet, NovaProvaSheet quando aplicável, MapaSessao,
  ConclusaoSessao, QuestaoRevisada etc.) e a camada de dados/mock de sessões e questões.
- Conferir: filtros, geração da sessão, elegibilidade (acerto sem chute sai do Estudo;
  acerto com chutei: true continua elegível), persistência do rascunho, confirmação/
  conclusão e anel SVG; estados vazio/carregando, questões anuladas e limite de questões.
- Modo somente leitura: não alterar componentes, CSS nem mock; apenas docs/estado-atual.md.
- Entrega: lista priorizada (arquivo:linha, severidade CRITICAL/HIGH/MEDIUM/LOW, regra
  violada, correção sugerida) + checklist curta de teste manual no aparelho (scroll,
  toque, WebView, superellipse(1.3), escolhas de produto/UX). O dono testa e envia 1
  prompt cirúrgico de correção.
- Sem alteração de código; confirmar baseline com npx tsc --noEmit e npm run lint, se
  disponível.

Ao final: relatório com skills aplicadas, arquivos alterados (só docs), regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.6c — Auditoria da aba Prova Inteira

**Modelo:** premium (melhor modelo possível) · **Skills:** `code-review` (checklist adaptado) · **Leitura:** seção 3 do `docs/brief-telas.md`, `docs/sessoes.md`, `docs/dados-e-acervo.md`, `docs/modelo-de-dados.md`, `docs/registro-telas.md`, `docs/fases.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
docs/brief-telas.md (seção 3), docs/sessoes.md, docs/dados-e-acervo.md,
docs/modelo-de-dados.md, docs/registro-telas.md e DESIGN.md. Skill: code-review com o
checklist de .qoder/commands/code-review.md adaptado: revisar a aba inteira (não só o
diff); corretude, type safety, padrão do projeto, performance, completude e
manutenibilidade; severidade CRITICAL/HIGH/MEDIUM/LOW com arquivo:linha; ignorar a seção
de segurança e não bloquear por tamanho/JSDoc. Sem runner de testes: não instalar
dependências nem acionar tdd-workflow; registrar casos manuais (entrada → esperado) para
lógica pura. Se alguma skill não existir no ambiente, avise antes de seguir. Uma decisão
que não estiver em docs/ não existe: pare e pergunte.

Etapa 2.6c — Auditoria de lógica e bugs da aba Prova Inteira (etapa 1: auditoria única da IA).
- Revisar app/src/components/ProvaInteira.tsx + .css, ProvaInteiraHub.tsx,
  NovaProvaSheet.tsx, MapaSessao.tsx, ConclusaoSessao.tsx, RotuloDia.tsx e a camada de
  dados/mock de sessões/provas.
- Conferir: cronômetro (inclusive esconder e pausar com questão bloqueada), ordem padrão
  do caderno azul, TRI estimada sem virar nota oficial, questões anuladas na posição
  original sem tentativa de resposta, ausência do filtro de elegibilidade do Estudo,
  salvamento de rascunho, conclusão e mapa pós-conclusão somente leitura.
- Modo somente leitura: não alterar componentes, CSS nem mock; apenas docs/estado-atual.md.
- Entrega: lista priorizada (arquivo:linha, severidade CRITICAL/HIGH/MEDIUM/LOW, regra
  violada, correção sugerida) + checklist curta de teste manual no aparelho (scroll,
  toque, WebView, superellipse(1.3), escolhas de produto/UX). O dono testa e envia 1
  prompt cirúrgico de correção.
- Sem alteração de código; confirmar baseline com npx tsc --noEmit e npm run lint, se
  disponível.

Ao final: relatório com skills aplicadas, arquivos alterados (só docs), regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.6d — Auditoria da aba Caderno de Erros

**Modelo:** premium (melhor modelo possível) · **Skills:** `code-review` (checklist adaptado) · **Leitura:** seção 4 do `docs/brief-telas.md`, `docs/vinganca-de-erros.md`, `docs/sessoes.md`, `docs/modelo-de-dados.md`, `docs/registro-telas.md`, `docs/fases.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
docs/brief-telas.md (seção 4), docs/vinganca-de-erros.md, docs/sessoes.md,
docs/modelo-de-dados.md, docs/registro-telas.md e DESIGN.md. Skill: code-review com o
checklist de .qoder/commands/code-review.md adaptado: revisar a aba inteira (não só o
diff); corretude, type safety, padrão do projeto, performance, completude e
manutenibilidade; severidade CRITICAL/HIGH/MEDIUM/LOW com arquivo:linha; ignorar a seção
de segurança e não bloquear por tamanho/JSDoc. Sem runner de testes: não instalar
dependências nem acionar tdd-workflow; registrar casos manuais (entrada → esperado) para
lógica pura. Se alguma skill não existir no ambiente, avise antes de seguir. Uma decisão
que não estiver em docs/ não existe: pare e pergunte.

Etapa 2.6d — Auditoria de lógica e bugs da aba Caderno de Erros (etapa 1: auditoria única da IA).
- Revisar app/src/components/CadernoDeErros.tsx + .css, CadernoRevisao.tsx,
  CadernoSheets.tsx, ClassificacaoConcluida.tsx, QuestaoRevisada.tsx, MapaSessao.tsx e a
  camada de dados/mock de revisões/marcações.
- Conferir: saída com 1 acerto (com ou sem chutei → fora_da_fila), sem_classificacao
  (classificação agenda carência cheia a partir da data da classificação, caindo em
  Próximas, e fecha em Classificação concluída), recálculo de proxima_revisao_em pela
  maior carência (10 d só Atenção/Conta; 21 d com Conteúdo/Distrator), Já revisadas
  somente leitura (toggle Chutei fiel à tentativa que acertou), rascunho avaliado no
  Concluir e mapa pós-conclusão somente leitura.
- Modo somente leitura: não alterar componentes, CSS nem mock; apenas docs/estado-atual.md.
- Entrega: lista priorizada (arquivo:linha, severidade CRITICAL/HIGH/MEDIUM/LOW, regra
  violada, correção sugerida) + checklist curta de teste manual no aparelho (scroll,
  toque, WebView, superellipse(1.3), escolhas de produto/UX). O dono testa e envia 1
  prompt cirúrgico de correção.
- Sem alteração de código; confirmar baseline com npx tsc --noEmit e npm run lint, se
  disponível.

Ao final: relatório com skills aplicadas, arquivos alterados (só docs), regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.6e — Auditoria da aba Redação

**Modelo:** premium (melhor modelo possível) · **Skills:** `code-review` (checklist adaptado) · **Leitura:** seção 5 do `docs/brief-telas.md`, `docs/ia-e-redacao.md`, `docs/modelo-de-dados.md`, `docs/registro-telas.md`, `docs/fases.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
docs/brief-telas.md (seção 5), docs/ia-e-redacao.md, docs/modelo-de-dados.md,
docs/registro-telas.md e DESIGN.md. Skill: code-review com o checklist de
.qoder/commands/code-review.md adaptado: revisar a aba inteira (não só o diff); corretude,
type safety, padrão do projeto, performance, completude e manutenibilidade; severidade
CRITICAL/HIGH/MEDIUM/LOW com arquivo:linha; ignorar a seção de segurança e não bloquear
por tamanho/JSDoc. Sem runner de testes: não instalar dependências nem acionar
tdd-workflow; registrar casos manuais (entrada → esperado) para lógica pura. Se alguma
skill não existir no ambiente, avise antes de seguir. Uma decisão que não estiver em
docs/ não existe: pare e pergunte.

Etapa 2.6e — Auditoria de lógica e bugs da aba Redação (etapa 1: auditoria única da IA).
- Revisar app/src/components/Redacao.tsx, Redacao.css, NovaRedacao.tsx, PropostaPrevia.tsx,
  RedacaoIntro.tsx, RedacaoEditor.tsx, VerPropostaModal.tsx, redacaoFormat.ts e a camada
  de dados/mock de redações/correções/propostas.
- Conferir: fluxo de escrita (Esqueleto Guiado e Redação Completa), bloqueio após envio,
  estados de correção/memória dinâmica simulados no mock, autosave, exclusão de rascunho,
  pilha do botão voltar, lightbox, modal Ver proposta e teclado em campos longos.
- Modo somente leitura: não alterar componentes, CSS nem mock; apenas docs/estado-atual.md.
- Entrega: lista priorizada (arquivo:linha, severidade CRITICAL/HIGH/MEDIUM/LOW, regra
  violada, correção sugerida) + checklist curta de teste manual no aparelho (scroll,
  toque, WebView, superellipse(1.3), teclado em campos longos, escolhas de produto/UX).
  O dono testa e envia 1 prompt cirúrgico de correção.
- Sem alteração de código; confirmar baseline com npx tsc --noEmit e npm run lint, se
  disponível.

Ao final: relatório com skills aplicadas, arquivos alterados (só docs), regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.6f — Auditoria da aba Configurações

**Modelo:** premium (melhor modelo possível) · **Skills:** `code-review` (checklist adaptado) · **Leitura:** seção 6 do `docs/brief-telas.md`, `docs/contas-e-sync.md`, `docs/interface-e-android.md`, `docs/registro-telas.md`, `docs/fases.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
docs/brief-telas.md (seção 6), docs/contas-e-sync.md,
docs/interface-e-android.md, docs/registro-telas.md e DESIGN.md. Skill: code-review com o
checklist de .qoder/commands/code-review.md adaptado: revisar a aba inteira (não só o
diff); corretude, type safety, padrão do projeto, performance, completude e
manutenibilidade; severidade CRITICAL/HIGH/MEDIUM/LOW com arquivo:linha; ignorar a seção
de segurança e não bloquear por tamanho/JSDoc. Sem runner de testes: não instalar
dependências nem acionar tdd-workflow; registrar casos manuais (entrada → esperado) para
lógica pura. Se alguma skill não existir no ambiente, avise antes de seguir. Uma decisão
que não estiver em docs/ não existe: pare e pergunte.

Etapa 2.6f — Auditoria de lógica e bugs da aba Configurações (etapa 1: auditoria única da IA).
- Revisar a tela Configurações (app/src/components/Configuracoes.tsx + .css e
  componentes de seção que ela usar), inclusive a navegação a partir do Início e os
  componentes compartilhados de campo/toggle/sheet, e a camada de dados/mock de
  preferências.
- Conferir: navegação fora da BottomNav, persistência de preferências no mock (incluindo
  o idioma estrangeiro padrão en/es), estados de sincronização e validações de formulário.
- Modo somente leitura: não alterar componentes, CSS nem mock; apenas docs/estado-atual.md.
- Entrega: lista priorizada (arquivo:linha, severidade CRITICAL/HIGH/MEDIUM/LOW, regra
  violada, correção sugerida) + checklist curta de teste manual no aparelho (scroll,
  toque, WebView, superellipse(1.3), teclado, escolhas de produto/UX). O dono testa e
  envia 1 prompt cirúrgico de correção.
- Sem alteração de código; confirmar baseline com npx tsc --noEmit e npm run lint, se
  disponível.

Ao final: relatório com skills aplicadas, arquivos alterados (só docs), regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.6g — Casca nativa e fechamento da 2.6

**Modelo:** DeepSeek (médio) na limpeza mecânica; M4 (bom) se tocar em lógica nativa · **Skills:** `capacitor-plugins` · **Leitura:** `docs/interface-e-android.md`, `docs/componentes-base.md`, `docs/registro-telas.md`, `docs/pendencias.md`, `docs/fases.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
docs/interface-e-android.md, docs/componentes-base.md, docs/registro-telas.md,
docs/pendencias.md, DESIGN.md e os arquivos de capacitor.config.ts e android/ relevantes.
Aplique a skill capacitor-plugins; se não existir no ambiente, avise antes de seguir.
Uma decisão que não estiver em docs/ não existe: pare e pergunte. Não faça commit.

Etapa 2.6g — Casca nativa e fechamento da 2.6 (execução única).
- Revisar as APIs nativas usadas (backButton do @capacitor/app, áreas seguras/insets,
  teclado, haptics, ciclo de vida do Capacitor, listeners e limpeza no unmount).
- Conferir o botão voltar na ordem modal/folha/painel → tela → diálogo de saída e nos
  dois modos de navegação; áreas seguras com gestos e três botões.
- Limpeza mecânica: código morto, wrappers duplicados, artefatos de build esquecidos e
  confirmação de que não sobrou nenhum controle temporário (DevEstadoInicio,
  DevEstadoEstudo, DevEstadoErros, DevEstadoRedacao) nem helper de simulação do
  mock-repository.ts. Se a 2.3g já os removeu, apenas confirme e registre.
- Não instalar repo-scan; não acionar agent-self-evaluation. build-fix só se
  tsc/vite/build quebrar.
- Verificação obrigatória no aparelho: build limpo (npx tsc --noEmit, npx tsc -b,
  npm run lint, npm run build), APK de debug instalado, adb exec-out screencap -p antes/
  depois das telas afetadas e LER as imagens; keyevent 4; adb logcat sem erros.
- Fechamento: atualizar docs/estado-atual.md, docs/registro-telas.md e docs/pendencias.md;
  relatório com skills aplicadas, arquivos alterados, regras checadas e pendências.
  Revisar o diff da Fase 2 com o dono antes de começar a Fase 5. Não faça commit.
```
