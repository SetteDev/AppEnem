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
- **Saída mais rápida que entrada:** folha/diálogo/lightbox entram em `--motion-long` (300 ms) e saem em `--motion-medium` (220 ms); menu/popover pequeno entra em `--motion-short` (160 ms) e sai em `--motion-fast` (120 ms); toast entra em 220 ms e sai em 160 ms; backdrop fica em 220 ms. Overlays usam `data-state` e só desmontam depois da saída (em movimento reduzido, imediatamente).
- **Propriedades:** apenas `transform` e `opacity`, mais cor/contorno/outline já existentes. Exceção única em UI: `stroke-dashoffset` em SVG funcional de progresso/resultado (arco/check), one-shot. Barras de progresso usam `transform: scaleX()`; nunca animar `width`, `height`, `top`, `left` ou `box-shadow`. Sem `transition: all`.
- **Curvas:** `--ease-out` é o padrão de UI; `--ease-in-out` para movimento em tela e loop; `--ease-drawer` para folhas/drawer e gesto; nunca `ease-in`.
- **Escala e interrupção:** nunca entrar de `scale(0)`; usar `scale(0.95)` ou mais próximo com `opacity`. Preferir transições CSS (interrompíveis) a keyframes; keyframes só para loops (skeleton/Flame) ou ilustração pós-core. Hover só em `@media (hover: hover) and (pointer: fine)`; ações por teclado não animam e o foco por teclado é imediato.
- **Movimento reduzido:** cada componente tem fallback explícito em `prefers-reduced-motion: reduce`: estado final imediato ou só opacidade/cor que ajude a compreensão, sem deslocamento, escala, contagem ou loop; nunca esconder conteúdo esperando animação. A regra global de `index.css` é rede de segurança, não substitui o fallback por componente.
- **Fora de escopo:** sem stagger em listas longas, sem confete/partículas/3D/Lottie/biblioteca nova, sem `will-change` permanente. `screen__enter`, fade/opacidade da `BottomNav` e animação de opacidade na troca de aba continuam proibidos (decisão do dono, 2026-12-10); na barra, só cor/contorno (120–160 ms).
- **Opções aprovadas (decisão do dono, 2026-12-25):** pílula do controle segmentado pode deslizar por `transform` em `--motion-short`; contagem animada de nota/resultado é opcional, limitada a `--motion-long` (300 ms), nunca atrasa a ação nem esconde o valor final de leitor de tela, e em movimento reduzido mostra o valor final na hora.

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
