# Componentes-base da Fase 1.3

Define a forma, os estados e o alvo de toque mínimo de 48dp dos sete componentes-base que a casca da Fase 2 vai implementar. Os valores de cor, tipografia, espaçamento, raio e sombra vêm de `DESIGN.md`; este documento não cria novos valores de token.

## Regras gerais (todos os componentes)

- Alvo de toque mínimo: **48 × 48 dp**, mesmo quando o desenho visível for menor. O padding externo deve impedir sobreposição entre áreas interativas vizinhas (DESIGN.md, seção Layout).
- Estados: `default`, `hover`, `focus`, `active/pressed`, `disabled`, `selected` (quando aplicável).
- Feedback de toque dentro de 100ms; ripple/opacidade apenas no pressionado, nunca como decoração repetida (emil-design-eng).
- Tipografia funcional em **Karla** (400/700); **Dongle 600** só para títulos e números grandes (The Two Voices Rule).
- Estados de foco usam `color-focus` com contraste de não texto ≥ 3:1.
- Sem usar `border` como único limite de um controle; quando o contorno for necessário para reconhecer a área interativa, usar `border-strong` (Strong Boundary Rule).
- Curvatura contínua (decisão do dono, 2026-12-10; regra normativa em `DESIGN.md`, seção Shapes): `corner-shape: superellipse(1.3)` em superfícies não circulares com `border-radius >= 16px` — card, painel de conteúdo, modal, folha/drawer e indicador ativo grande —, sempre com o `border-radius` declarado junto como fallback. Não aplicar em `radius-full` (pílula, avatar, toggle) nem em controles pequenos com raio < 16px (chips, tags, badges, botões menores). Em containers aninhados com raio >= 16px nos dois níveis, manter a concentricidade (`raio_interno = raio_externo - padding`) e o mesmo expoente. Só CSS nativo: sem `clip-path`, overlay SVG ou JS. Onde houver contorno próprio, usar `box-shadow: inset` em vez de `border` para evitar o corte subpixel do arco.
- Cada componente interativo expõe rótulo acessível (contentDescription/aria-label) e segue a ordem de foco top-down, start-end.
- Textos usam tokens `rem`; não bloquear zoom nem escala de fonte do sistema.

---

## 1. Botão

Variantes: `primary`, `secondary` (text), `danger`.

| Estado | Preenchimento | Texto | Borda |
|--------|--------------|-------|-------|
| default | primary | on-primary | — |
| hover | primary com opacidade 0,92 | on-primary | — |
| focus | primary | on-primary | anel com `color-focus`, 2 px |
| active/pressed | primary escurecido ~8% | on-primary | — |
| disabled | surface-alt | text-muted | — |
| selected (apenas secondary) | surface-alt | primary | border-strong |

- Tamanho: texto `action` (15/20 px, Karla 700), padding interno `space-3` × `space-5` (12 × 20 px).
- Raio: `radius-md` (16 px) por padrão; `radius-full` (999 px) só quando semanticamente adequado (ex.: toggle de modo Semana Tranquila/Sobrevivência). Sem `corner-shape`: botão é controle pequeno, fica fora da regra de curvatura contínua.
- Largura: 100% do container pai em telas de celular; limitar a ~320 px em telas largas.
- Alvo de toque: altura mínima 48 dp.
- Uso: ação principal por tela (no máximo um destaque orgânico); ação secundária como texto sem preenchimento.
- Acessibilidade: tipo `button`, rótulo descritivo da ação, não incluir "botão" no rótulo.

---

## 2. Card

Contêiner regular de superfície para agrupamento de conteúdo.

| Propriedade | Valor |
|-------------|-------|
| Preenchimento | `surface` |
| Borda | `border` (1 px), só quando separar regiões vizinhas da mesma cor |
| Raio | `radius-md` (16 px) |
| Sombra | `none` por padrão (Flat-by-Default Rule); `shadow-low` apenas se for camada elevada sobre o conteúdo |
| Padding interno | `space-5` (20 px) |
| Espaçamento entre cards | `space-6` (24 px) vertical |

- Superfície não circular com raio >= 16 px: aplicar `corner-shape: superellipse(1.3)` junto do `border-radius`; se houver um filho também com raio >= 16 px, ajustar `raio_interno = raio_externo - padding` com o mesmo expoente.
- Nunca aplicar sombra a cada item de lista, alternativa ou questão.
- `radius-organic` (56/32/48/24 px) só no bloco de revisões do Início, no máximo um destaque orgânico por tela; questões, alternativas, listas, filtros e campos não recebem esse token.
- Acessibilidade: container sem papel interativo; se for clicável, expor `button` e rotear o clique para a ação principal do item.

---

## 3. Item de lista

Linha interativa de uma lista (questão, erro, revisão, sessão).

| Estado | Preenchimento | Indicador |
|--------|--------------|-----------|
| default | `surface` (ou `bg` em listas densas) | — |
| hover | `surface-alt` | — |
| focus | `surface` | anel com `color-focus` |
| active/pressed | `surface-alt` com opacidade reduzida | — |
| selected | `accent` suave | `on-accent` no texto principal |
| disabled | `bg` com opacidade 0,5 | ícone/texto em `text-muted` |

- Altura mínima do item: 48 dp (alvo de toque completo da linha).
- Layout: ícone/avatar à esquerda (opcional), texto principal `body` ou `body-strong`, informação auxiliar `auxiliary` à direita, seta de chevron só quando houver navegação para detalhe.
- Divisor entre itens: `border` com 1 px, `space-4` (16 px) de padding horizontal.
- Sem sombra por item (Flat-by-Default Rule).
- Acessibilidade: `mergeDescendants` para ícone + texto + subtítulo formar uma unidade de foco; rótulo descreve a ação ("Revisar questão 12", não "item da lista").

---

## 4. Campo

Entrada de texto com rótulo visível sempre presente.

| Estado | Borda | Preenchimento | Texto |
|--------|-------|--------------|-------|
| default | `border` | `surface` | `text` |
| focus | `border-strong` (ou anel `color-focus`) | `surface` | `text` |
| active/pressed | `border-strong` | `surface` | `text` |
| error | `danger` | `surface` | `danger` |
| disabled | `border` com opacidade 0,4 | `surface-alt` | `text-muted` |

- Rótulo: `auxiliary` (13/18 px, Karla 400), sempre visível, acima do campo.
- Texto de entrada: `body` (16/24 px, Karla 400).
- Altura mínima do campo: 48 dp (incluindo rótulo e texto, o toque deve ser confortável).
- Padding interno: `space-3` vertical, `space-4` horizontal.
- Raio: `radius-md` (16 px). Campo implementado com esse raio entra na regra de curvatura contínua: declarar `corner-shape: superellipse(1.3)` junto do `border-radius`; chips e tags compactos com raio < 16 px ficam de fora.
- Helper/erro: `auxiliary` abaixo do campo, alinhado à esquerda; erro acompanhado de ícone (não confiar só na cor).
- `font-variant-numeric: tabular-nums` para números variáveis.
- Acessibilidade: rótulo associado ao input, `aria-invalid` em estados de erro, anunciar mudanças de conteúdo dinamicamente.

---

## 5. Toggle

Interruptor binário (ex.: Semana Tranquila ↔ Modo Sobrevivência).

| Estado | Alavanca | Trilha |
|--------|----------|--------|
| default (desligado) | `surface` | `border` |
| default (ligado) | `primary` | `primary` |
| focus (desligado) | `surface` | anel `color-focus` |
| focus (ligado) | `primary` | anel `color-focus` |
| active/pressed | alavanca reduzida ~4% | trilha inalterada |
| disabled | `text-muted` | `border` com opacidade 0,4 |

- Dimensões visuais: alavanca 28 × 28 px, trilha 52 × 28 px.
- Alvo de toque: envolver o toggle em área mínima de 48 × 48 dp (padding externo se necessário).
- Raio: `radius-full` (999 px) para alavanca e trilha — forma circular, sem `corner-shape`.
- Animação: transição da alavanca por `transform` (translateX) e `opacity`, duração curta (~200ms), respeitar `prefers-reduced-motion`.
- Texto do toggle: `action` ou `body-strong`, posicionado ao lado do controle, nunca dentro da alavanca.
- Acessibilidade: tipo `switch`, estado comunicado por texto e cor (não só por cor), rótulo descritivo.

---

## 6. Navegação principal

Navegação de fundo com 3 a 5 destinos de nível superior (Android Navigation Bar padrão).

Forma (decisão do dono, 2026-12-09): **pílula flutuante** descolada das bordas, com margem lateral `space-5`, recuada da barra do sistema por `space-3` acima do inset inferior, fundo `surface`, `radius-full` e `shadow-low`. Não ocupa a largura total da tela nem encosta na borda inferior.

| Estado | Ícone | Rótulo | Indicador ativo |
|--------|-------|--------|-----------------|
| não selecionado | `text-muted` | `text-muted` | — |
| selecionado | `primary` | `primary` | contorno interno de 2 px em `primary` (`border-radius: 22px` + `corner-shape: superellipse(1.3)`, desenhado com `box-shadow: inset`) envolvendo ícone + rótulo |

- Itens: ícone preenchido quando selecionado, contornado quando não selecionado; os dois estados precisam ter o mesmo tamanho óptico e o mesmo centro (as caixas de path diferentes — ajustar `transform` por estado, como em `PencilIcon`).
- Rótulo sempre visível (navigation bar sem rótulo não é permitida; android-design-guidelines R2.2).
- Altura da barra: 68 dp (pílula: 8 px de padding + item de 52 dp de altura fixa) — todos os itens com a mesma caixa, para o contorno não deslocar a linha; alvo de toque ≥ 48 × 48 dp e espaçamento entre alvos ≥ 8 dp.
- Fonte dos rótulos: 14/18 px, Karla 700, a 2 px do ícone (contorno abraça ícone e rótulo juntos).
- O contorno do item tem `inset: 0 -6px` (2 px a mais que a caixa do item em cada lado) para a curva não encostar nos rótulos longos — folga verificada no aparelho (2026-12-10): Estudo 30/29 px e Redação 17/16 px device. Sem essa folga, o texto encosta na borda (decisão do dono, 2026-12-10).
- Contorno ativo em curvatura contínua: `border-radius: 22px` + `corner-shape: superellipse(1.3)` — valor escolhido pelo dono em 2026-12-10 depois de comparar 1.2, 1.3, 1.4 e 1.5 (`comparativo-elipses.png`), e adotado como expoente padrão do sistema (regra global em `DESIGN.md`). Sem `clip-path`, SVG overlay ou JS. O traçado usa `box-shadow: inset 0 0 0 2px` no `::before` em vez de `border: 2px solid`: com `border`, o arco superelíptico abria um corte subpixel na junção com a reta (nos quatro cantos, dependendo da posição da aba). Ajustar raio para 21px/23px ou `inset: 0 -5.5px` não resolveu todos os cantos; o `box-shadow` resolveu e preservou a aparência aprovada, inclusive com raio 22px. Verificado nas cinco abas, nos quatro cantos e nos dois modos de navegação. O container externo continua `radius-full` sem `corner-shape`. WebView sem suporte a `corner-shape` cai automaticamente no `border-radius` padrão.
- Feedback de toque: nenhuma animação de opacidade na barra e nenhuma animação na troca de aba ou de tela (removidas a pedido do dono, 2026-12-10); sem escala. A troca de estado muda só cor e contorno (120–160 ms).
- Atalho Configurações (decisão do dono, 2026-12-10): na tela Início, o atalho deixa de ser texto cru e passa a ser um botão `secondary` com ícone de engrenagem no **canto superior direito** da área de conteúdo. Alvo de toque de 48 × 48 dp, ícone de 24 px contornado e `aria-label="Configurações"`; mantém o mesmo destino (`configuracoes`) e a mesma ação. Não entra na barra inferior.
- Não usar FAB junto com a navegação principal em telas pequenas; se houver ação primária, colocá-la no topo da tela ou como ação da própria tela.
- Acessibilidade: cada item com rótulo descrevendo o destino ("Início", "Estudo", "Configurações"); estado selecionado anunciado ao leitor de tela.

---

## 7. Skeleton

Placeholder de carregamento no lugar de spinners que bloqueiam a tela.

- Forma: bloco com preenchimento `surface-alt` e raio `radius-sm` (10 px) para texto, `radius-md` (16 px) para blocos maiores.
- Animação: pulso de opacidade entre 0,4 e 0,8, duração ~1,4s, `ease-in-out`, infinito; respeitar `prefers-reduced-motion` (sem animação nesse caso).
- Larguras variantes: 100% (título), 60% (linha de texto), 40% (auxiliar), 48 × 48 dp (avatar/ícone).
- Espaçamento entre skeletons: `space-4` (16 px) vertical, `space-6` (24 px) entre blocos de seção.
- Não usar skeleton para cobrir a tela toda; usar inline, no lugar do conteúdo que ainda não carregou.
- Acessibilidade: `aria-busy="true"` no container pai enquanto o esqueleto estiver visível; anunciar quando o conteúdo real substituir o skeleton.

---

## Regras de contraste a medir antes da implementação

Pares já verificados em `DESIGN.md`: texto principal sobre surface (12,97:1 claro / 14,16:1 escuro), texto auxiliar sobre surface (5,43:1 / 8,43:1), conteúdo sobre primary/accent/secondary, success/warning/danger sobre surface, border-strong sobre surface (3,73:1 claro / 4,66:1 escuro, ≥ 3:1 para não texto) e focus sobre surface (5,67:1 / 10,01:1, ≥ 3:1 para não texto).

Qualquer novo par de preenchimento/texto introduzido pelos componentes deve ser medido antes de entrar na casca.

## Próximo passo

Essa definição é a entrada da Fase 2.1 (criar o projeto Capacitor e gerar APK de teste). Não há código a escrever nesta etapa; a implementação dos componentes acontece na casca, a partir da Fase 2.2.
