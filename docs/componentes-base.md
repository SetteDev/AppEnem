# Componentes-base da Fase 1.3

Forma, estados e alvo de toque mínimo de **48 dp** dos componentes da casca. Cores, tipografia, espaçamento, raios e sombras vêm de `DESIGN.md`; este documento não cria tokens. Medições históricas e comparativos de rodadas já concluídas ficam em `docs/historico/registro-telas-2.3.md`.

## Regras gerais

- Alvo de toque mínimo **48 × 48 dp**, mesmo com desenho menor; o padding externo impede sobreposição de alvos vizinhos.
- Estados: `default`, `hover`, `focus`, `active/pressed`, `disabled`, `selected` (quando aplicável).
- Feedback de toque em até 100 ms (`--motion-press`, 90 ms; `emil-design-eng`); ripple/opacidade só no pressionado, nunca como decoração repetida. Ação por teclado não anima; foco é imediato.
- Movimento segue os tokens de *Motion & Micro-interactions* (`DESIGN.md`) e o catálogo da seção 10; toda animação tem fallback explícito em `prefers-reduced-motion`.
- Tipografia funcional em **Karla** (400/700); **Dongle 600** só em títulos e números grandes.
- Foco usa `color-focus` com contraste de não texto ≥ 3:1.
- Sem usar `border` como único limite de controle; quando necessário, `border-strong` para reconhecer a área interativa.
- **Curvatura contínua:** `corner-shape: superellipse(1.3)` em superfícies não circulares com `border-radius >= 16px` (card, painel de conteúdo, modal, folha/drawer, indicador ativo grande, sheet), sempre declarando o `border-radius` como fallback. Não aplicar em `radius-full` (pílula, avatar, toggle) nem em controles pequenos com raio < 16px. Em containers aninhados com raio ≥ 16px nos dois níveis, manter `raio_interno = raio_externo - padding` e o mesmo expoente. Onde houver contorno próprio, usar `box-shadow: inset` em vez de `border` para evitar corte subpixel. Só CSS nativo: sem `clip-path`, overlay SVG ou JS.
- Todo controle interativo expõe rótulo acessível (`aria-label`/descrição) e segue ordem de foco top-down, start-end.
- Textos em `rem`; não bloquear zoom nem escala de fonte do sistema.
- Qualquer par novo de preenchimento/texto deve ser medido contra os tokens de `DESIGN.md` antes de entrar na casca.

---

## 1. Botão

Variantes: `primary`, `secondary` (texto), `danger`.

| Estado | Preenchimento | Texto | Borda |
| --- | --- | --- | --- |
| default | `primary` | `on-primary` | — |
| hover | `primary` a 0,92 | `on-primary` | — |
| focus | `primary` | `on-primary` | anel `color-focus` interno (`outline-offset: -2px`); no `primary`, anel `on-primary` |
| active/pressed | `primary` escurecido ~8% | `on-primary` | — |
| disabled | `surface-alt` | `text-muted` | — |
| selected (só secondary) | `surface-alt` | `primary` | `border-strong` |

- Texto `action` (15/20 px, Karla 700 700), padding `space-3 × space-5` (12 × 20 px).
- Raio `radius-md` (16 px) por padrão; `radius-full` (999 px) só quando semanticamente adequado (ex.: alternar Semana Tranquila/Sobrevivência). Sem `corner-shape`: é controle pequeno.
- Largura 100% do container no celular; limitar a ~320 px em telas largas. Altura mínima 48 dp.
- Ação principal da tela tem no máximo um destaque orgânico; ação secundária é texto sem preenchimento. Se houver mais de uma ação secundária, empilhar em coluna de largura total (não usar wrap).
- Acessibilidade: tipo `button`, rótulo descritivo sem a palavra “botão”.

---

## 2. Card

Contêiner regular de superfície para agrupar conteúdo.

| Propriedade | Valor |
| --- | --- |
| Preenchimento | `surface` |
| Borda | `border` (1 px), só para separar regiões vizinhas da mesma cor |
| Raio | `radius-md` (16 px) |
| Sombra | `none` por padrão; `shadow-low` só em camada elevada |
| Padding interno | `space-5` (20 px) |
| Espaçamento vertical entre cards | `space-6` (24 px) |

- Superfície não circular com raio ≥ 16 px recebe `corner-shape: superellipse(1.3)`. Nunca aplicar sombra a item de lista, alternativa ou questão.
- `radius-organic` (56/32/48/24 px) só no bloco de revisões do Início — no máximo um destaque orgânico por tela. Questões, alternativas, listas, filtros e campos não recebem esse token.
- Acessibilidade: container sem papel interativo; se clicável, expor `button` e rotear o clique para a ação principal do item.

---

## 3. Item de lista

Linha interativa de uma lista (questão, erro, revisão, sessão).

| Estado | Preenchimento | Indicador |
| --- | --- | --- |
| default | `surface` (ou `bg` em listas densas) | — |
| hover | `surface-alt` | — |
| focus | `surface` | anel `color-focus` |
| active/pressed | `surface-alt` com opacidade reduzida | — |
| selected | `accent` suave | `on-accent` no texto principal |
| disabled | `bg` a 0,5 | `text-muted` |

- Altura mínima 48 dp (alvo de toque completo).
- Layout: ícone/avatar opcional à esquerda, texto principal `body` ou `body-strong`, auxiliar `auxiliary` à direita, chevron só quando houver navegação para detalhe.
- Divisor entre itens: `border` 1 px com padding horizontal `space-4` (16 px).
- Sem sombra por item. Acessibilidade: `mergeDescendants` para ícone + texto + subtítulo formarem uma unidade; rótulo descreve a ação (“Revisar questão 12”, não “item da lista”).

---

## 4. Campo

Entrada de texto com rótulo visível sempre presente.

| Estado | Borda | Preenchimento | Texto |
| --- | --- | --- | --- |
| default | `border` | `surface` | `text` |
| focus | `border-strong` (ou anel `color-focus`) | `surface` | `text` |
| active/pressed | `border-strong` | `surface` | `text` |
| error | `danger` | `surface` | `danger` |
| disabled | `border` a 0,4 | `surface-alt` | `text-muted` |

- Rótulo: `auxiliary` (13/18 px, Karla 400), acima do campo. Texto de entrada: `body` (16/24 px, Karla 400).
- Altura mínima 48 dp; padding interno `space-3` vertical, `space-4` horizontal; raio `radius-md` (16 px) com `corner-shape: superellipse(1.3)`.
- Helper/erro em `auxiliary` abaixo do campo, alinhado à esquerda; erro com ícone (não depender só da cor).
- Erro: borda/texto mudam em `--motion-fast` (120 ms); a mensagem entra por `opacity` + `translateY(6–8px)` em `--motion-short` (160 ms, `--ease-out`), sem shake; em `prefers-reduced-motion`, aparece imediatamente.
- `font-variant-numeric: tabular-nums` para números variáveis.
- Acessibilidade: rótulo associado ao input, `aria-invalid` em erro, anunciar mudanças dinâmicas.

---

## 5. Toggle

Interruptor binário (`role="switch"`), usado no Estudo (ex.: Cola de Bolso na nova sessão).

| Estado | Alavanca | Trilha |
| --- | --- | --- |
| default desligado | `surface` | `border` |
| default ligado | `primary` | `primary` |
| focus desligado | `surface` | anel `color-focus` |
| focus ligado | `primary` | anel `color-focus` |
| active/pressed | alavanca ~4% menor | trilha inalterada |
| disabled | `text-muted` | `border` a 0,4 |

- Dimensões visuais: alavanca 28 × 28 px; trilha 52 × 28 px; alvo externo mínimo 48 × 48 dp.
- Raio `radius-full` (999 px), sem `corner-shape`. Animação da alavanca por `transform`/`opacity` em `--motion-short` (160 ms), respeitando `prefers-reduced-motion` (troca imediata).
- Texto `action` ou `body-strong` ao lado, nunca dentro da alavanca. Estado comunicado por texto e cor, não só cor; rótulo descritivo.

### Variante: controle segmentado do Início

- Trilha `surface-alt` com `radius-full`, altura **48 dp**, dois botões de 48 dp dividindo a largura; a pílula ativa ocupa a altura inteira. Rótulos **Normal** e **Sobrevivência**.
- Ativo Normal: `surface` + `color-primary` + `shadow-low`. Ativo Sobrevivência: `secondary` + `on-secondary` + fogo (`Flame`) na base, sem sombra no texto.
- Cada botão expõe `aria-pressed`; a troca anima cor/fundo e a pílula ativa desliza por `transform: translateX` em `--motion-short` (160 ms, `--ease-out`) — decisão do dono, 2026-12-25. Em `prefers-reduced-motion`, posição e cores mudam sem deslize. Divide a linha com a engrenagem de Configurações (48 × 48 dp).
- **Véu damasco do Modo Sobrevivência:** fixo, nasce no topo da janela (`top: 0`) e desce até `--sat` + 340 px, dissolvendo no fundo; fica atrás do conteúdo (`z-index: -1` em contexto isolado) e é local ao Início. Tingir a barra de status é intencional.

---

## 6. Navegação principal

Barra inferior com 5 destinos (Início, Estudo, Prova, Erros, Redação); Configurações fica fora da barra, pelo atalho do Início.

- **Forma:** pílula flutuante descolada das bordas, margem lateral `space-5`, recuada da barra do sistema por `space-3` acima do inset inferior, fundo `surface`, `radius-full` e `shadow-low`. Não ocupa a largura total nem encosta na borda inferior.
- **Cada item:** ícone preenchido quando selecionado e contornado quando não, com o mesmo tamanho óptico e centro nos dois estados (ajustar `transform` por estado quando os paths diferem). Rótulo sempre visível (14/18 px, Karla 700), a 2 px do ícone.
- **Barra:** 68 dp de altura (pílula com 8 px de padding + item de 52 dp fixo); todos os itens com a mesma caixa; alvo ≥ 48 × 48 dp e espaçamento ≥ 8 dp entre alvos.
- **Indicador ativo:** contorno interno de 2 px em `primary` no `::before` com `border-radius: 22px`, `corner-shape: superellipse(1.3)` e `box-shadow: inset 0 0 0 2px` (não `border`), `inset: 0 -6px` para não encostar nos rótulos longos.
- Estados não selecionado: ícone e rótulo em `text-muted`; selecionado: `primary`. Sem animação de opacidade na barra ou na troca de aba; só cor/contorno (120–160 ms). Nunca FAB junto da barra.
- Acessibilidade: rótulo descrevendo o destino (“Início”, “Estudo”, “Configurações”) e estado selecionado anunciado.
- **Atalho Configurações no Início:** botão `secondary` com engrenagem de 24 px, alvo 48 × 48 dp, `aria-label="Configurações"`, no canto superior direito da linha do controle de modo; abre `configuracoes` fora da barra.

---

## 7. Skeleton

Placeholder de carregamento inline, no lugar de spinner que bloqueia a tela; nunca cobre a tela toda.

- Bloco `surface-alt`, raio `radius-sm` (10 px) para texto e `radius-md` (16 px) para blocos maiores.
- Pulso de opacidade 0,4 ↔ 0,8, `--motion-skeleton` (1400 ms), `ease-in-out`, infinito; shimmer linear só em progresso indeterminado, não como segundo padrão de skeleton. Em `prefers-reduced-motion`, skeleton estático. A troca skeleton → conteúdo é imediata (sem animar layout); em bloco simples, o conteúdo pode entrar por `opacity` em `--motion-fast`.
- Larguras: 100% (título), 60% (linha de texto), 40% (auxiliar), 48 × 48 dp (avatar/ícone). Espaço vertical `space-4` (16 px) entre linhas e `space-6` (24 px) entre seções.
- Acessibilidade: `aria-busy="true"` no container enquanto visível; anunciar quando o conteúdo real substituir.

---

## 8. Fogo do Modo Sobrevivência e ícones de área

### `Flame`

- **Onde:** dentro da pílula ativa do controle segmentado, atrás do rótulo; só com o Modo Sobrevivência ativo, nunca em outra tela.
- **Motor:** um único canvas WebGL em resolução reduzida (`min(dpr, 2) × 0,85`), ruído fbm de 4 oitavas, chama de contorno nítido com línguas irregulares e 26 faíscas com rastro; alfa normal, sem `mix-blend` (o fundo já é laranja). Laranja nas pontas → branco-amarelo na base, com clarão quente; faíscas claras, sem escurecer para vermelho.
- **Burst:** ~0,5 s de chama mais alta e faíscas mais numerosas/rápidas ao ligar o modo; depois regime contínuo.
- **Custo/fallback:** teto de 30 fps; só monta com o modo ativo, pausa com aba oculta ou elemento fora da tela e para ao voltar a Normal. Sem WebGL ou falha de shader, cair para gradiente radial alaranjado que respira (estático com movimento reduzido). `prefers-reduced-motion: reduce` desenha um único frame estático (incluindo o gradiente âmbar da camada de fundo).
- **Acessibilidade/rótulo:** `aria-hidden="true"` e `pointer-events: none`; estado comunicado por `aria-pressed` e pelo rótulo. Texto em `on-secondary`, sem `text-shadow`; contraste vem do amarelo claro das chamas contra o marrom escuro.

### `SubjectIcon`

- Quatro ícones gerais, um por área: Linguagens (página), Ciências Humanas (globo), Matemática (régua) e Ciências da Natureza (folha); traço 1.7, grid 24, `currentColor`.
- **Uso:** apenas onde a área for informação útil — hoje, na lista de revisões do Início, 24 px em `text-muted` ao lado da disciplina. Não espalhar de forma decorativa.
- **Mapeamento por trecho do nome** (`lingua`, `matem`, `natureza`, `human`; `null` quando não reconhecer, exibindo só o texto). Usar `lingua`, não `linguagem`, para casar com “Linguagens”.

---

## 9. Toast de desfazer

Aviso temporário no rodapé para confirmar ação destrutiva e oferecer reversão; usado no abandono de sessão (5 s).

- **Forma:** pílula compacta de 48 px de altura, cantos de 13 px, sem borda, `overflow: hidden`, `shadow-medium`, largura `calc(100% - 40px)` centralizada, 12 px acima da `BottomNav` (`bottom: calc(var(--sab) + 92px)`). Conteúdo em flex, `padding: 0 16px`, `line-height: 1`; barra de progresso fora do fluxo, 2–3 px no rodapé.
- **Aparência invertida:** fundo `--color-text` do tema claro (`#20332F`; no escuro equivalente `#34483F`), texto `#F6F6F2` em Karla 400 0.875rem, ação **Desfazer** em Karla 700 0.9375rem `#A7D7C8` com alvo mínimo 48 dp. Barra em trilha `rgba(255,255,255,0.16)` e preenchimento sólido `#91C5B5`, recortada pelos cantos e diminuindo da esquerda para a direita via `transform: scaleX()`.
- **Movimento:** entrada por `translateY(8px)` + `opacity` em `--motion-medium` (220 ms); saída em `--motion-short` (160 ms), mais rápida; barra diminui por `transform: scaleX()` ligada ao tempo de exibição; `prefers-reduced-motion` remove o deslocamento e mantém o estado estático.
- **Conteúdo/acessibilidade:** mensagem curta `Sessão abandonada` (sem ponto final), `role="status"`, `aria-live="polite"`; ação visível **Desfazer** e foco de teclado com contorno interno na cor da ação.

---

## 10. Movimento e microinterações — catálogo obrigatório (2.4a)

Fonte dos tokens, curvas e limites: `DESIGN.md`, seção *Motion & Micro-interactions*. A 2.4a inventaria cada tela/componente e entrega o antes/depois contra este catálogo, sem criar valores locais novos. Em `prefers-reduced-motion: reduce`, cada linha usa o fallback indicado; a regra global de `app/src/index.css` é só rede de segurança.

| Componente / estado | Movimento | Token / easing | Fallback em movimento reduzido |
| --- | --- | --- | --- |
| Toque (botão, ícone, chip, alternativa, item, card clicável, tab) | `:active` de ponteiro com escala 0,97; itens/ícones podem usar opacidade 0,9; nunca `scale(0)`; alvo ≥48 dp preservado | `--motion-press` (90 ms), `--ease-out` | Sem escala/transição; cor/contorno ou opacidade final imediata |
| Cor/contorno/hover | Preenchimento, contorno e anel de foco; foco por teclado é imediato; hover só em `@media (hover: hover) and (pointer: fine)` | `--motion-fast` (120 ms), `--ease-out` | Troca imediata de cor/contorno |
| Seleção (chip, alternativa, toggle, pílula segmentada) | Cor/contorno e marca por escala 0,9→1/opacidade; alavanca do toggle e pílula do segmentado por `transform` (`translateX`/`scale`) | `--motion-short` (160 ms), `--ease-out` | Estado final imediato, sem deslize/escala |
| Menu/popover pequeno (Estudo, Prova Inteira, editor) | `opacity` + `translateY(4–8px)`/`scale(0.96–0.98)` com origem no gatilho; `data-state`; desmonta após a saída | entrada `--motion-short` (160 ms), saída `--motion-fast` (120 ms), `--ease-out` | Opacidade (ou imediato), sem deslocamento |
| Folha/diálogo/lightbox (`Sheet`, `ConfirmDialog`, topics-sheet, caderno-sheet, Cola de Bolso + modal, prévia/lightbox, pausa, Ver proposta) | Backdrop só `opacity`; painel `opacity` + `translateY`/`scale(0.98→1)` via `data-state`; fechamento (X, toque fora, Escape/voltar, arrasto) usa a saída antes de desmontar; arrasto segue o dedo 1:1 | backdrop 220 ms; entrada `--motion-long` (300 ms); saída `--motion-medium` (220 ms); `--ease-drawer`/`--ease-out` | Sem deslocamento/escala; estado final imediato (ou só opacidade), desmonte imediato |
| Toast | Entrada `translateY(8px)` + `opacity`; saída mais rápida; barra via `scaleX` | entrada `--motion-medium` (220 ms); saída `--motion-short` (160 ms); `--ease-out` | Estático, sem deslocamento; barra estática |
| Feedback de questão/campo | Faixa de acerto/erro e mensagem de campo com `opacity` + `translateY(6–8px)`; check/ícone com escala 0,9→1; sem shake | `--motion-short` (160 ms), `--ease-out` | Aparece imediatamente (ou só opacidade), sem deslocamento/escala |
| Expansão/recolhimento | Só ícone (rotação via `transform`) e conteúdo (`opacity`/`translateY(4px)`); nunca animar `height` | `--motion-fast`/`--motion-short` (120–160 ms), `--ease-out` | Abre/fecha imediatamente, sem movimento |
| Skeleton/carregamento | Pulso 0,4↔0,8; shimmer linear só em progresso indeterminado; substituição skeleton → conteúdo sem animar layout | `--motion-skeleton` (1400 ms), `ease-in-out` | Skeleton estático e conteúdo imediato |
| Barras de progresso/competência | Preenchimento por `transform: scaleX()`, origem à esquerda; nunca `width` | inicial `--motion-long` (300 ms), atualização `--motion-short` (160 ms), `--ease-out` | Preenchimento final imediato |
| Arcos, check SVG e nota | `stroke-dashoffset` one-shot em SVG funcional; contagem de nota/resultado opcional, ≤300 ms | `--motion-draw`/`--motion-long` (300 ms), `--ease-out` | Arco cheio/check final e valor numérico final imediatos, sem contagem |
| Listas longas e troca de aba | Sem stagger nem animação de dezenas de nós; `BottomNav` só cor/contorno; proibidos `screen__enter` e fade/opacidade na barra ou troca de aba | `--motion-fast`/`--motion-short` (120–160 ms) | Troca imediata de cor/contorno/estado |

Fora deste catálogo: `Flame` (regras próprias na seção 8) e ilustrações pós-core (`DESIGN.md`, *Illustrations & Micro-motion*); a 2.4a não os refaz. Haptics e estados de rede pertencem à 2.4b.
