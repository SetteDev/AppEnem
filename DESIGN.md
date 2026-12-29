---
name: App ENEM
description: Clareira — um sistema visual orgânico, claro e respirável para estudo prolongado no celular.
colors:
  light-bg: "#F6F6F2"
  light-surface: "#FCFCFA"
  light-surface-alt: "#E4EAE6"
  light-text: "#20332F"
  light-text-muted: "#596C66"
  light-primary: "#356F63"
  light-on-primary: "#FFFFFF"
  light-accent: "#C6E0E8"
  light-on-accent: "#203038"
  light-secondary: "#E9A87C"
  light-on-secondary: "#2B211B"
  light-success: "#2F7351"
  light-warning: "#8B5A12"
  light-danger: "#A94450"
  light-border: "#B9CDC4"
  light-border-strong: "#71877F"
  light-focus: "#356F63"
  dark-bg: "#121A18"
  dark-surface: "#1A2421"
  dark-surface-alt: "#26352F"
  dark-text: "#EDF3EF"
  dark-text-muted: "#B1C0BA"
  dark-primary: "#91C5B5"
  dark-on-primary: "#10231D"
  dark-accent: "#2C4650"
  dark-on-accent: "#E1F0F4"
  dark-secondary: "#E5AC84"
  dark-on-secondary: "#2C1D14"
  dark-success: "#8CC7A4"
  dark-warning: "#E4B96F"
  dark-danger: "#ECA1AA"
  dark-border: "#40584F"
  dark-border-strong: "#789087"
  dark-focus: "#A7D7C8"
typography:
  revision-number:
    fontFamily: "'Dongle', sans-serif"
    fontSize: "2.875rem"
    fontWeight: 600
    lineHeight: "2.75rem"
    letterSpacing: "0em"
  screen-title:
    fontFamily: "'Dongle', sans-serif"
    fontSize: "2.375rem"
    fontWeight: 600
    lineHeight: "2.5rem"
    letterSpacing: "0em"
  section-title:
    fontFamily: "'Dongle', sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: "1.875rem"
    letterSpacing: "0em"
  body:
    fontFamily: "'Karla', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: "1.5rem"
    letterSpacing: "0em"
  body-strong:
    fontFamily: "'Karla', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: "1.5rem"
    letterSpacing: "0em"
  action:
    fontFamily: "'Karla', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: "1.25rem"
    letterSpacing: "0.01em"
  auxiliary:
    fontFamily: "'Karla', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: "1.125rem"
    letterSpacing: "0.01em"
rounded:
  xs: "0.375rem"
  sm: "0.625rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
  organic: "3.5rem 2rem 3rem 1.5rem"
  full: "999px"
spacing:
  space-0: "0"
  space-1: "0.25rem"
  space-2: "0.5rem"
  space-3: "0.75rem"
  space-4: "1rem"
  space-5: "1.25rem"
  space-6: "1.5rem"
  space-8: "2rem"
  space-10: "2.5rem"
  space-12: "3rem"
  space-16: "4rem"
motion:
  press: "90ms"
  fast: "120ms"
  short: "160ms"
  medium: "220ms"
  long: "300ms"
  skeleton: "1400ms"
  draw: "300ms"
---

# Design System: App ENEM

## Overview

**Creative North Star: "Clareira"**

Clareira é uma pausa luminosa no meio do estudo: eucalipto, azul-névoa e damasco sobre superfícies respiráveis. A interface deve parecer um app de estudo preciso antes de parecer uma identidade visual. A organicidade é a assinatura de poucos destaques; a maior parte da experiência usa alinhamento regular, leitura confortável e hierarquia evidente.

O modo **Operate** orienta o sistema: cor, tipografia, densidade e um único gesto formal dão identidade sem substituir padrões conhecidos de navegação e controles. Telas densas — questões, alternativas, listas e filtros — permanecem contidas e alinhadas. Nada de aparência de dashboard, papel, meditação ou horóscopo.

O tema claro serve ao estudo sob luz ambiente normal; o escuro responde ao uso noturno e à luz baixa, reduzindo clarão sem recorrer a preto absoluto, neon ou brilhos coloridos. Os dois temas têm a mesma hierarquia e os mesmos papéis semânticos.

**Key Characteristics:**
- Superfícies suaves, contraste funcional e nenhum pastel de baixa legibilidade.
- Dongle apenas para títulos e números grandes; Karla para todo texto funcional.
- Ritmo de 4 px, áreas de respiro generosas e densidade controlada nas tarefas.
- Contêineres regulares por padrão, com no máximo um destaque orgânico por tela.
- Profundidade principalmente tonal; sombras reservadas a camadas realmente elevadas.

## Colors

A estratégia é **Full Palette contida**: eucalipto conduz ações e identidade, azul-névoa organiza seleção e informação, e damasco aquece destaques pontuais. As cores de estado ficam fora da decoração e só aparecem quando comunicam significado.

O frontmatter é a fonte normativa dos valores. Na implementação, os tokens semânticos abaixo apontam para a variante do tema ativo; `:root` representa o claro e `[data-theme="dark"]` substitui os mesmos nomes no escuro.

| Token semântico | Tema claro | Tema escuro | Uso |
| --- | --- | --- | --- |
| `--color-bg` | `{colors.light-bg}` | `{colors.dark-bg}` | Fundo geral da tela |
| `--color-surface` | `{colors.light-surface}` | `{colors.dark-surface}` | Superfície principal de conteúdo |
| `--color-surface-alt` | `{colors.light-surface-alt}` | `{colors.dark-surface-alt}` | Separação tonal e agrupamento |
| `--color-text` | `{colors.light-text}` | `{colors.dark-text}` | Texto principal e ícones essenciais |
| `--color-text-muted` | `{colors.light-text-muted}` | `{colors.dark-text-muted}` | Informação auxiliar, ainda legível |
| `--color-primary` | `{colors.light-primary}` | `{colors.dark-primary}` | Ação principal, seleção ativa e identidade |
| `--color-on-primary` | `{colors.light-on-primary}` | `{colors.dark-on-primary}` | Conteúdo sobre primária |
| `--color-accent` | `{colors.light-accent}` | `{colors.dark-accent}` | Informação, seleção suave e azul-névoa |
| `--color-on-accent` | `{colors.light-on-accent}` | `{colors.dark-on-accent}` | Conteúdo sobre accent |
| `--color-secondary` | `{colors.light-secondary}` | `{colors.dark-secondary}` | Damasco em destaques pontuais |
| `--color-on-secondary` | `{colors.light-on-secondary}` | `{colors.dark-on-secondary}` | Conteúdo sobre secondary |
| `--color-success` | `{colors.light-success}` | `{colors.dark-success}` | Acerto e conclusão |
| `--color-warning` | `{colors.light-warning}` | `{colors.dark-warning}` | Atenção e pendência |
| `--color-danger` | `{colors.light-danger}` | `{colors.dark-danger}` | Erro e ação destrutiva |
| `--color-border` | `{colors.light-border}` | `{colors.dark-border}` | Divisão decorativa e agrupamento |
| `--color-border-strong` | `{colors.light-border-strong}` | `{colors.dark-border-strong}` | Limite perceptível de controle |
| `--color-focus` | `{colors.light-focus}` | `{colors.dark-focus}` | Indicador de foco visível |

**The Semantic Swap Rule.** Temas mudam valores, nunca papéis. Uma tela não pode escolher diretamente `light-*` ou `dark-*`; ela consome somente os tokens semânticos.

**The Strong Boundary Rule.** `border` separa regiões, mas não delimita sozinha um controle. Quando o contorno for necessário para reconhecer uma área interativa, usar `border-strong`.

### Contraste verificado

Os cálculos seguem a luminância relativa WCAG 2.x e foram feitos sobre os valores deste documento.

| Par | Claro | Escuro | Critério |
| --- | ---: | ---: | --- |
| Texto principal sobre surface | 12,97:1 | 14,16:1 | ≥ 4,5:1 |
| Texto auxiliar sobre surface | 5,43:1 | 8,43:1 | ≥ 4,5:1 |
| Conteúdo sobre primary | 5,82:1 | 8,48:1 | ≥ 4,5:1 |
| Conteúdo sobre accent | 9,88:1 | 8,56:1 | ≥ 4,5:1 |
| Conteúdo sobre secondary | 7,75:1 | 8,17:1 | ≥ 4,5:1 |
| Success sobre surface | 5,54:1 | 8,21:1 | ≥ 4,5:1 |
| Warning sobre surface | 5,73:1 | 8,70:1 | ≥ 4,5:1 |
| Danger sobre surface | 5,63:1 | 7,77:1 | ≥ 4,5:1 |
| Border strong sobre surface | 3,73:1 | 4,66:1 | ≥ 3:1 para não texto |
| Focus sobre surface | 5,67:1 | 10,01:1 | ≥ 3:1 para não texto |

As cores de estado acima estão validadas como texto ou ícone sobre `bg` e `surface`. Qualquer novo par de preenchimento/texto deve ser medido antes de entrar nos componentes.

## Typography

**Display Font:** Dongle 600, distribuída com o app, com fallback sans-serif.

**Body Font:** Karla 400 e 700, distribuída com o app, com fallback system-ui/sans-serif.

A Dongle dá voz aos marcos e à orientação; a Karla sustenta a leitura e a ação. Nenhuma fonte depende de rede. Números de revisões, contagens, tempos e resultados usam algarismos tabulares (`font-variant-numeric: tabular-nums`).

| Papel tipográfico | Valor de referência | Uso |
| --- | --- | --- |
| `revision-number` | 46/44 px, 600 | Números grandes de revisões |
| `screen-title` | 38/40 px, 600 | Título da tela |
| `section-title` | 28/30 px, 600 | Título de seção |
| `body` | 16/24 px, 400 | Enunciados, textos e leitura contínua |
| `body-strong` | 16/24 px, 700 | Ênfase sem mudar de família |
| `action` | 15/20 px, 700 | Botões e navegação |
| `auxiliary` | 13/18 px, 400 | Metadados e informação secundária |

Os tokens usam `rem`; os pixels acima são a referência com raiz de 16 px. Não bloquear zoom nem escala de fonte do sistema.

**The Two Voices Rule.** Dongle nunca aparece em corpo, enunciado, alternativa, botão ou navegação. Karla não precisa imitar a personalidade da Dongle: a hierarquia vem do papel, do peso e do espaço.

## Layout

A estrutura é mobile-first e majoritariamente em coluna única. O espaçamento deriva de uma base de 4 px; valores fora da escala exigem decisão registrada, não ajuste local para "fazer caber".

| Token | Referência | Ritmo de uso |
| --- | ---: | --- |
| `space-1` | 4 px | Ajuste mínimo entre elementos intimamente ligados |
| `space-2` | 8 px | Ícone e rótulo, pequenas relações internas |
| `space-3` | 12 px | Agrupamento compacto |
| `space-4` | 16 px | Respiro interno de conteúdo denso |
| `space-5` | 20 px | Margem lateral padrão da tela |
| `space-6` | 24 px | Separação entre título e conteúdo |
| `space-8` | 32 px | Separação entre seções |
| `space-10` | 40 px | Pausa antes de um novo bloco relevante |
| `space-12` | 48 px | Grande respiro estrutural |
| `space-16` | 64 px | Aberturas excepcionais, nunca rotina em telas densas |

A margem lateral padrão é `space-5`, incluindo o aparelho de referência com aproximadamente 432 dp de largura. Áreas seguras somam-se a esse espaço, não o substituem. Mais espaço acima de um título do que abaixo dele. Conteúdo de leitura não se estica indefinidamente em telas maiores; limitar a coluna a aproximadamente 68 caracteres quando houver texto contínuo.

Alvos de toque têm no mínimo 48 dp, mesmo quando o desenho visível for menor. O espaçamento externo deve impedir sobreposição entre áreas interativas vizinhas.

## Motion & Micro-interactions

Movimento é funcional, não decorativo: confirma toque, comunica seleção/estado, orienta entrada e saída de camadas suspensas e revela progresso ou resultado. Tokens de duração e curvas vivem aqui; a implementação de referência fica em `app/src/index.css` (a criar/atualizar na 2.4a) e o catálogo por componente em `docs/componentes-base.md` (§10).

Faixas validadas com `emil-design-eng` em 2026-12-25 (decisão do dono):

| Token | Valor | Uso |
| --- | ---: | --- |
| `--motion-press` | 90 ms | Feedback de toque (`:active` de ponteiro por `transform`/`opacity`); abaixo da faixa 100–160 ms da skill para cumprir a regra do projeto de <100 ms |
| `--motion-fast` | 120 ms | Cor/contorno/hover e microestado; saída de menu/popover pequeno |
| `--motion-short` | 160 ms | Seleção, toggle, chip, pílula segmentada, check/feedback, erro de campo; entrada de menu/popover pequeno; saída de toast |
| `--motion-medium` | 220 ms | Backdrop, entrada de toast, saída de folha/diálogo/lightbox |
| `--motion-long` | 300 ms | Entrada de folha/diálogo/lightbox; revelação inicial de barra/arco; teto da contagem de nota/resultado |
| `--motion-skeleton` | 1400 ms | Pulso de opacidade do skeleton (0,4 ↔ 0,8, `ease-in-out`, infinito; único loop de carregamento) |
| `--motion-draw` | 300 ms | Desenho one-shot de `stroke-dashoffset` em SVG funcional (arco de pontuação/check) |

Curvas existentes (reutilizar; não criar easing novo):

```css
:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
  --ease-standard: cubic-bezier(0.4, 0, 0.2, 1);

  --motion-press: 90ms;
  --motion-fast: 120ms;
  --motion-short: 160ms;
  --motion-medium: 220ms;
  --motion-long: 300ms;
  --motion-skeleton: 1400ms;
  --motion-draw: 300ms;
}
```

Regras:
- **Saída mais rápida que entrada:** folha/diálogo/lightbox entram em `--motion-long` (300 ms) e saem em `--motion-medium` (220 ms); menu/popover pequeno entra em `--motion-short` (160 ms) e sai em `--motion-fast` (120 ms); toast entra em 220 ms e sai em 160 ms; backdrop fica em 220 ms. Overlays usam `data-state` e só desmontam depois da saída (em movimento reduzido, imediatamente). **O backdrop continua interceptando toques até desmontar** (sem `pointer-events: none` na saída); durante a saída só o painel fica inerte.
- **Propriedades:** apenas `transform` e `opacity`, mais cor/contorno/outline já existentes. Exceção única em UI: `stroke-dashoffset` em SVG funcional de progresso/resultado (arco/check), desenho de gráficos funcionais (linha/polígono de Evolução semanal e Radar) e estado reversível de checkbox (traço 0↔1), sempre sem loop. **Exceção pontual de expansão (decisão do dono, 2026-12-27):** `grid-template-rows: 0fr ↔ 1fr` só em *disclosures* pequenos de até 3 linhas de controles (abre em `--motion-medium` 220 ms, fecha em `--motion-short` 160 ms, ambos `--ease-in-out`); nunca `height` ou `width`, nunca listas longas. **Exceção pontual de `width` (decisão do dono, 2026-12-28):** só na pílula do cronômetro da Prova Inteira ao ocultar/mostrar (`120px ↔ 40px`, `--motion-short` 160 ms, `--ease-out`, sem animar o botão `⋯` vizinho); em movimento reduzido troca imediata. Barras de progresso usam `transform: scaleX()`. Sem `transition: all`.
- **Curvas:** `--ease-out` é o padrão para entrada/saída de camadas e hover/cor; **`--ease-in-out` para revelação/movimento na tela** (barras, arcos, gráficos, revelação de acerto/erro de alternativa, checkbox); `--ease-drawer` para folhas/drawer e gesto; **`--ease-standard` (`cubic-bezier(0.4, 0, 0.2, 1)`, decisão do dono 2026-12-27)** somente em expansão de *disclosure* (`grid-template-rows`), por ter início mais responsivo que `--ease-in-out` sem chegar ao pico de `--ease-out`; nunca `ease-in`. Revelação inicial de barras/arcos/gráficos usa `--motion-long` (300 ms) com `--ease-in-out`, disparada pouco antes de o elemento entrar na área visível (`IntersectionObserver` *once* com `rootMargin` inferior de +15% e `threshold` 0.08, para não piscar valor zero antes da rolagem); cada barra de lista (ex.: "Seus erros", disciplinas do detalhe) tem o seu próprio gatilho, não o da lista inteira; em movimento reduzido, estado final imediato. Feedback de acerto/erro em alternativa usa `--motion-medium` (220 ms) `--ease-in-out`.
- **Escala e interrupção:** nunca entrar de `scale(0)`; usar `scale(0.95)` ou mais próximo com `opacity`. **Exceção (decisão do dono, 2026-12-27):** popover/modal de entrada expansiva a partir de um gatilho (`transform-origin` calculado no gatilho) pode partir de `scale(0.9)`. Preferir transições CSS (interrompíveis) a keyframes; keyframes só para loops (skeleton/Flame) ou ilustração pós-core. Hover só em `@media (hover: hover) and (pointer: fine)`; ações por teclado não animam e o foco por teclado é imediato.
- **Movimento reduzido:** cada componente tem fallback explícito em `prefers-reduced-motion: reduce`: estado final imediato ou só opacidade/cor que ajude a compreensão, sem deslocamento, escala, contagem ou loop; nunca esconder conteúdo esperando animação. A regra global de `index.css` é rede de segurança, não substitui o fallback por componente.
- **Stagger e expansão (decisões do dono, 2026-12-27):** stagger continua proibido em listas longas; em grupos fixos de até 6 itens (ex.: motivos do erro) é permitido via `transition-delay` de `0 / 30 / 60 / 90 ms` (aplicado só na entrada, nunca em hover/`:active`), sem bloquear toque e zerado em movimento reduzido. Expansão de card → detalhe (container transform FLIP por `transform` + crossfade por `opacity` do conteúdo, sem escalar texto): a grade de origem permanece visível e inerte por baixo, a superfície parte na cor do card clicado e transita a cor para a do detalhe com contorno interno de 1 px, e o conteúdo entra por `opacity` + `translateY(6px)` simultaneamente aos 300 ms (sem atraso); no retorno, o conteúdo do card de origem fica vazio (oculto por visibilidade) enquanto a superfície encolhe de volta em `--motion-medium` (220 ms) e, ao reaparecer, **somente** o anel e a contagem do card de origem reanimam do zero (replay por área, sem afetar os demais cards); a dica sob a grade mantém o espaço reservado (oculta por visibilidade) para não empurrar o conteúdo. Backdrop de folhas/cola acompanha o arrasto por opacidade (alfa diminui conforme o dedo desce, 1:1, só `background-color` inline no backdrop).
- **Contadores numéricos (decisão do dono, 2026-12-28):** componente único `<Contador>` em **odômetro de dígitos individuais**: o texto formatado é separado entre algarismos e caracteres estáticos (vírgula, ponto, `%`, letras), mantidos parados; cada algarismo fica numa janela de altura fixa `1lh` com `overflow: clip` e uma coluna vertical 0–9 deslocada por `transform: translateY(calc(-d * 1lh))` até o dígito alvo; `tabular-nums`, sem biblioteca, sem bounce, coluna interna `aria-hidden="true"` + valor final em `sr-only`; quando o número ganha uma casa decimal em atualização (ex.: 0% → 61%), a coluna nova nasce em 0 e desliza até o alvo, para que dezenas e unidades animem juntas. Só anima em atualização (ou a partir de `inicial={0}` na Conclusão e no anel, em passos rolados que terminam em até 300 ms); durações `--motion-medium` (220 ms) para navegação/posição e contagens de lista, `--motion-long` (300 ms) para resultados e `--motion-short` (160 ms) no slider de quantidade da Nova sessão, todas `--ease-out`; em movimento reduzido troca instantânea. Usado também no contador ao vivo de "X questões encontradas" na folha de filtros do Caderno (recalculado a cada seleção de motivo/área) e no de "questões disponíveis nos filtros" da Nova sessão. Notas de competência usam `<ContadorRevelado>` com gatilho individual por linha (`IntersectionObserver` one-shot, `rootMargin` inferior +15%) para contar antes de a linha entrar na viewport; as notas totais dos corretores aparecem direto no valor final (nunca exibem 0 no fim da tela). No Resultado e em `Ver análise`, um registro de `vistos` em `Redacao.tsx` (que fica montado entre as telas) garante uma animação por abertura da tela principal e uma por corretor novo nessa visita (igual ao Radar): voltar de `Ver análise`/`Ver redação` ou fechar e reabrir a análise não repete; só abrir a tela principal de novo a partir do hub/carregamento reinicia. Nunca em cronômetro/tempo contínuo, contadores de digitação (palavras/linhas do editor) ou relógio.
- **Veredito de questão (decisão do dono, 2026-12-28, opção C):** ao responder, a alternativa **escolhida** recebe primeiro o veredito (✓ ou ✕ desenhado por `stroke-dashoffset` one-shot em SVG funcional + escala 0,9→1 e cor/contorno, `--motion-short` 160 ms); **80 ms depois** o gabarito correto (quando diferente da escolhida) recebe o ✓ na mesma duração; o bloco de motivos do erro entra em cascata logo depois. Sem faixa lateral, sem `shake`, sem animar `height`/`width`, sem bloquear toque; em movimento reduzido tudo aparece no estado final na hora.
- **Navegação entre questões (decisão do dono, 2026-12-27):** ao trocar de questão, o bloco rolável da questão entra deslizando 18 px na horizontal (próxima vem da direita, anterior da esquerda) + `opacity`, em `--motion-short` (160 ms) `--ease-out`; cabeçalho e rodapé ficam parados; sem animação em ação de teclado e em movimento reduzido. O ícone do botão `⋯` gira 90° por `transform` ao abrir/fechar o menu (os três pontos viram verticais).
- **Controles deslizantes e segmentados (decisões do dono, 2026-12-27/28):** o preenchimento do slider de retomada da pausa é uma pílula com **a altura do polegar (48 px)** e `inset: 4px`, deixando 4 px de respiro em todos os lados da trilha (inclusive à esquerda), que desliza por `translateX` e é recortada pela trilha; a frente do rastro coincide com a frente do polegar (nunca aparece à frente dele) e mantém sempre a curvatura da pílula (nunca `scaleX` em elemento arredondado). No segmentado do Início, a trilha é sempre neutra e o Modo Sobrevivência tinge apenas a metade direita com `color-mix(secondary 40%, surface)` **atrás** da pílula (`z-index` superior ao da camada quente, sem halo ao redor), aparecendo à frente dela durante o deslize.
- **Diálogos destrutivos (decisão do dono, 2026-12-27):** ações destrutivas (Excluir conta, Abandonar sessão/prova) usam o diálogo destrutivo — título em `--color-danger`, confirmar em `variant="danger"` e cancelar secundário sem contorno colorido; o `ConfirmDialog` expõe a variante `destructive` para isso.
- **Fora de escopo:** sem stagger em listas longas, sem confete/partículas/3D/Lottie/biblioteca nova, sem `will-change` permanente. `screen__enter`, fade/opacidade da `BottomNav` e animação de opacidade na troca de aba continuam proibidos (decisão do dono, 2026-12-10); na barra, só cor/contorno (120–160 ms).
- **Opções aprovadas (decisão do dono, 2026-12-25):** pílula do controle segmentado pode deslizar por `transform` em `--motion-short`; contagem animada de nota/resultado é opcional, limitada a `--motion-long` (300 ms), nunca atrasa a ação nem esconde o valor final de leitor de tela, e em movimento reduzido mostra o valor final na hora.
- **Gráficos funcionais (decisão do dono, 2026-12-27; revisão 2026-12-28):** traço de linha/polígono desenha one-shot por `stroke-dashoffset` (`--motion-draw`, 300 ms); área, pontos e rótulos entram por `opacity` (`--motion-short`/`--motion-long`); no Radar, a animação dispara **uma vez por filtro ainda não visto naquela visita** (voltar ao filtro já visto não redesenha; sair e entrar no Radar reinicia), sem loop nem reanimar a cada atualização; em movimento reduzido, gráfico final imediato (traço completo, opacidade 1).
- **Transições curtas de tela e autosave (decisão do dono, 2026-12-28):** a prévia de proposta (fora do editor) abre e fecha **instantaneamente**, sem `screen__enter`, fade, `transform` ou `:active` com escala na folha (decisão do dono 2026-12-29 após sucessivas tentativas produzirem movimento/engasgo); o feedback de toque na folha é só `opacity: 0.96`, sem deslocamento; o lightbox de ampliação da folha abre sem FLIP (`transform` nenhum): folha já em tamanho/posição finais, só fundo desfocado e fade de `opacity` (entrada/saída 220 ms, `×` só por opacity); o `VerPropostaModal` do editor mantém sua animação própria; o slide de 18 px de Acervo ↔ Tema livre só dispara em troca real de aba, nunca ao voltar da prévia; a folha de `LeituraBloqueada` entra com `translateY(6px)` em `--motion-short` (160 ms), sem `screen__enter`; o selo discreto “Salvo” do autosave do editor aparece por `opacity` + `translateY(4px)` em `--motion-short` (160 ms), sem loop e sem bloquear a digitação. Todas essas entradas são determinísticas por `data-state` + `requestAnimationFrame` (sem `@starting-style` no WebView).

## Elevation & Depth

Clareira é plana por padrão. A hierarquia comum vem de `bg`, `surface`, `surface-alt`, tipografia e espaço. Sombras indicam camadas suspensas ou sobrepostas; não são textura nem contorno universal de cards.

```css
:root {
  --shadow-none: none;
  --shadow-low:
    0 1px 2px rgb(32 51 47 / 6%),
    0 4px 12px rgb(32 51 47 / 5%);
  --shadow-medium:
    0 8px 24px rgb(32 51 47 / 10%),
    0 2px 6px rgb(32 51 47 / 6%);
  --shadow-high:
    0 18px 48px rgb(32 51 47 / 16%),
    0 4px 12px rgb(32 51 47 / 8%);
}

[data-theme="dark"] {
  --shadow-low:
    0 1px 2px rgb(0 0 0 / 28%),
    0 4px 14px rgb(0 0 0 / 24%);
  --shadow-medium:
    0 10px 28px rgb(0 0 0 / 34%),
    0 3px 8px rgb(0 0 0 / 24%);
  --shadow-high:
    0 20px 52px rgb(0 0 0 / 44%),
    0 5px 16px rgb(0 0 0 / 30%);
}
```

- `shadow-low`: destaque orgânico ou camada levemente erguida, quando a separação tonal não basta.
- `shadow-medium`: superfície temporária acima do conteúdo.
- `shadow-high`: camada máxima de sobreposição, usada com parcimônia.
- Foco não usa sombra decorativa; usa `color-focus` com contraste de não texto de pelo menos 3:1.

**The Flat-by-Default Rule.** Se uma superfície está no fluxo normal da tela, começar sem sombra. Nunca aplicar sombra a cada item de lista, alternativa ou questão.

## Shapes

A forma regular domina. Raios pequenos preservam precisão; raios maiores marcam superfícies amplas. O token `organic` combina quatro raios diferentes (56/32/48/24 px) para criar o arco assimétrico da Clareira, sem desenhar ilustrações literais de natureza.

| Token | Referência | Papel |
| --- | ---: | --- |
| `radius-xs` | 6 px | Pequeno refinamento |
| `radius-sm` | 10 px | Elementos compactos |
| `radius-md` | 16 px | Contêiner regular padrão |
| `radius-lg` | 24 px | Superfície ampla |
| `radius-xl` | 32 px | Ênfase excepcional |
| `radius-organic` | 56/32/48/24 px | Assinatura de um único destaque por tela |
| `radius-full` | 999 px | Forma totalmente arredondada quando semanticamente adequada |

**The Continuous Curve Rule (decisão do dono, 2026-12-10).** A curvatura contínua padrão do sistema é `corner-shape: superellipse(1.3)`, sempre declarada junto do `border-radius` correspondente, que permanece como fallback automático em WebViews/navegadores sem suporte. Aplicar em containers estruturais e superfícies não circulares com `border-radius >= 16px` — cards principais, painéis de conteúdo, modais, folhas/bottom sheets e indicadores ativos grandes. Não aplicar em pílulas completas ou círculos (`radius-full`: barra flutuante, avatares, toggles) nem em componentes pequenos com raio < 16 px (campos compactos, chips, tags, badges e botões menores). Em containers aninhados com raio >= 16 px em ambos, manter a concentricidade (`raio_interno = raio_externo - padding`) e usar o mesmo expoente nos dois. Usar apenas CSS nativo: sem `clip-path`, overlay SVG ou bibliotecas JS. Quando a superfície tiver contorno próprio, usar `box-shadow: inset 0 0 0 Npx` no lugar de `border` — o arco superelíptico com `border` abre um corte subpixel na junção com a reta (observado e corrigido na casca).

No Início, o bloco de revisões pode carregar `radius-organic`; a sessão em andamento permanece regular. Questões, alternativas, listas, filtros e campos não recebem esse token. A forma orgânica nunca pode fazer um controle deixar de parecer interativo.

**The One Clearing Rule.** No máximo um destaque orgânico por tela. Se houver dúvida entre dois, nenhum recebe a assinatura até a hierarquia ser resolvida.

## Illustrations & Micro-motion (pós-core / opcional)

Diretriz aprovada em 2026-12-18 para uso futuro (escopo extra após o app principal; não bloqueia a Fase 2).

- **Estilo editorial minimalista (aberto a duas opções):** traço monoline limpo (~1,75–2 px, próximo à espessura de `icons.tsx`) combinado com 1 ou 2 massas de cor deslocadas em `accent`, `secondary` ou `surface-alt`. Fica em aberto adotar **objetos/formas geométricas abstratas de estudo** (zero personagem) ou **figura humana minimalista** (estilo editorial leve, próximo de unDraw/Storyset simplificado e recolorido) até o momento de produzir ou selecionar as peças.
- **Formato e temas:** distribuir como **SVG local** (inline ou componente React) consumindo tokens semânticos (`--color-primary`, `--color-accent`, `--color-secondary`, `--color-surface-alt`, `--color-text`). Isso mantém o app 100% offline, leve e com adaptação automática aos temas claro e escuro sem duplicar arquivos.
- **Evitar:** 3D glossy/clay, fotos reais de pessoas, gradientes/sombras pesadas, cartoon exagerado e ilustrações literais de natureza (folhas, florestas, montanhas), meditação, horóscopo ou papel.
- **Micro-animações leves em SVG (pós-core):** permitidas apenas com `transform`, `opacity` e `stroke-dashoffset` one-shot (ex.: leve *fade + slide* de 12–16 px ao trocar passo do onboarding ou traço desenhando no download/estado zerado), com os tokens de *Motion & Micro-interactions*, sempre respeitando `prefers-reduced-motion` e sem exigir biblioteca pesada como Lottie.

**Onde usar vs. onde não usar:**

| Tela / Estado | Usar ilustração? | Diretriz |
| --- | --- | --- |
| Onboarding & Login/Cadastro | Sim (protagonista) | Cena leve com massa orgânica em `accent`/`secondary` |
| Download inicial do acervo | Sim | Ilustração compacta + barra de progresso real |
| Estados vazios (Início "Tudo em dia", Hub de Estudo e Prova sem sessões/filtro vazio, Caderno de Erros zerado, Redação vazia) | Sim | Spot illustration pequena (80–120 dp) e plana + micro-traço discreto, 1–2 linhas de texto e ação clara, sem disputar destaque com `radius-organic` |
| Conclusão da sessão (ótimo desempenho / 0 erros) | Sim (discreta) | Pequeno destaque visual ao lado ou acima do resumo, sem confete exagerado |
| Redação (nenhuma redação ainda) | Sim | Spot illustration minimalista de escrita/estrutura |
| Questão em andamento (Estudo e Prova Inteira) | Não | Foco total no enunciado, alternativas e imagem oficial |
| Mapa da sessão e Cola de Bolso | Não | Consulta rápida e densidade regular |
| Configurações, modais e diálogos rápidos | Não | Clareza e velocidade; ícone de linha basta |

**Compatibilidade com The One Clearing Rule.** Em telas que já carregam um card `radius-organic` (como o bloco de revisões do Início), a ilustração interna deve permanecer pequena e plana, sem introduzir uma segunda forma orgânica dominante.

## Do's and Don'ts

### Do:
- **Do** consumir tokens semânticos e preservar a mesma hierarquia nos temas claro e escuro.
- **Do** manter texto normal com contraste mínimo de 4,5:1 e indicadores essenciais com pelo menos 3:1.
- **Do** usar Karla em toda informação funcional e algarismos tabulares em números variáveis.
- **Do** deixar telas densas regulares, alinhadas e visualmente tranquilas.
- **Do** concentrar a assinatura orgânica em um único destaque de grande escala.
- **Do** distribuir as fontes com o app e manter a interface funcional offline.
- **Do** usar os tokens de movimento e oferecer fallback explícito em `prefers-reduced-motion`.

### Don't:
- **Don't** introduzir violeta, aparência de papel, dashboard, meditação, horóscopo ou ilustrações literais de natureza (ilustrações editoriais minimalistas de estudo são permitidas nos pontos definidos em `Illustrations & Micro-motion`).
- **Don't** usar pastel com contraste insuficiente nem transparência sobre questões.
- **Don't** aplicar Dongle em corpo, botões, navegação ou alternativas.
- **Don't** usar `border` como único limite de um controle ou transformar sombra em decoração repetida.
- **Don't** arredondar cada elemento nem repetir `radius-organic` em uma mesma tela.
- **Don't** criar valores locais de cor, tipografia, espaçamento, raio, sombra ou movimento/duração fora desta estrutura.
