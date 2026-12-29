# Movimento e microinterações — inventário da 2.4a (Etapa 0)

Documento de trabalho dos Lotes 1 e 2 da 2.4a. Registra o que existe e o que falta por tela/componente contra o catálogo obrigatório (`docs/componentes-base.md` §10) e os tokens de `DESIGN.md` (*Motion & Micro-interactions*). Os tokens `--motion-*` e `--ease-*` já estão em `app/src/index.css`. Arquivar em `docs/historico/` no fechamento da 2.4a.

## Lote 1 — Casca/componentes base, Configurações, Início e Estudo

| Componente / tela | Existe hoje | Falta contra a §10 |
| --- | --- | --- |
| `Button` | `:active scale(0,97)`; transform 90 ms, opacity/bg 120 ms | fallback explícito reduced-motion; tokenizar durações |
| `Toggle` | alavanca `translateX(24px)` 160 ms; `:active 0,96` | transição da cor da trilha; reduced-motion; tokenizar |
| `Sheet` | `data-state` 300/220; backdrop 220; reduced-motion | remover `will-change` permanente; tokenizar |
| `ConfirmDialog` | `data-state` 200/240/180 | alinhar para backdrop 220, entrada 300, saída 220 |
| `Toast` | entrada 220; barra `scaleX`; reduced-motion | saída animada via `data-state` 160 ms antes de desmontar |
| `BottomNav` | cor 120; contorno via `box-shadow` 160; sem `screen__enter`/fade | trocar transição de `box-shadow` por cor no `::before` (`currentColor`); `:active`; reduced-motion |
| `Configurações` | `:active` ok; diálogo destrutivo `data-state`; skeleton 1400; reduced-motion no bloco próprio | alinhar diálogo 300/220/220; remover `box-shadow` 120 de `config-seg__opt`; conteúdo da expansão “Testes temporários” com opacity + translateY(4px); reduced-motion nos controles sem bloco |
| `Início` | segmentado com `:active` e cor 160; pílula por botão (`::before`); skeleton 1400 | pílula deslizante por `translateX` em `--motion-short`; reduced-motion no CSS |
| `MeuProgresso` | barras já em `scaleX` com origem à esquerda | transição inicial 300 / atualização 160; reduced-motion |
| `AnelProgresso` | arco estático | `stroke-dashoffset` one-shot 300 ms; reduced-motion |
| `EvolucaoSemanal` | gráfico estático | gráfico funcional one-shot: traço por `stroke-dashoffset` 300 ms; área/pontos/rótulos por opacity; reduced-motion com estado final |
| `Estudo` | 23 `:active`; chips/alternativas/tabs com cor/transform; `topics-sheet` com `data-state` | menu e pausa só com keyframe de entrada → `data-state` (160/120; 300/220/220); `filter: blur` 180 ms no frame pausado → opacity no overlay; `pause-bar-fill` e `pause-slide` por `width` → transform; remover `will-change` do `topics-sheet`; feedback de alternativa/check e erro de campo; reduced-motion por componente; tokenizar |
| `EstudoHub` | `:active`; skeleton 1400 | barra `width` 180 ms → `scaleX`; reduced-motion |
| `MapaSessao` (compartilhado) | `:active`; filtros só cor; reduced-motion parcial | barra `width` 180 ms → `scaleX`; tokenizar |
| `ColaDeBolsoSheet` | backdrop/sheet com `data-state`; reduced-motion | remover `will-change`; modal só com keyframe de entrada → `data-state` 300/220/220 |
| `ConclusaoSessao` (compartilhado) | `:active` | donut SVG estático → `stroke-dashoffset`; barra segmentada por `width` inline → `scaleX`; reduced-motion |
| `QuestaoCorrigida` / `QuestaoRevisada` | herdam CSS do Estudo | entram no feedback de alternativa/check e no reduced-motion |

## Lote 2 — Prova Inteira, Caderno de Erros e Redação

| Componente / tela | Existe hoje | Falta contra a §10 |
| --- | --- | --- |
| `Prova Inteira` | `:active`; skeleton 1400; pausa via classes do Estudo | barra `width` 180 ms → `scaleX`; remover transição de `box-shadow` de `prova-seg__pill`; reduced-motion nos componentes sem bloco |
| `Caderno de Erros` | skeleton 1400; sheets via `Sheet` | `:active` só muda fundo → transform/opacity; reduced-motion |
| `Redação` (Hub/Nova/Editor) | skeleton 1400; chips com `:active` | reduced-motion; `VerPropostaModal` e `PropostaPrevia` (lightbox) só keyframe de entrada + `will-change` → `data-state` 300/220/220; menu do editor 150 ms só entrada → `data-state` 160/120 |
| `Resultado`/`Análise`/`Carregando`/`Radar` | pulso 1400; shimmer e barra indeterminada; reduced-motion nas animações | `ArcoPontuacao` estático → `stroke-dashoffset` + contagem ≤300 ms; barras `comp-barra__fill` e do Radar por `width` inline → `scaleX`; `resultado-pulso-suave` 1,6 s 0,55↔1 → unificar 0,4↔0,8/1400 ms; fallback por componente (segmento, barras, contagem) |
| `RadarCompetencias` (compartilhado) | filtro segmentado só cor; barras por `width` inline; gráficos estáticos | gráficos funcionais one-shot (polígono e evolução de notas: `stroke-dashoffset` + opacity); barras por `scaleX`; reduced-motion |

Compartilhados: `Sheet`, `ConfirmDialog`, `Toast`, `Button`, `Toggle`, `MapaSessao`, `ConclusaoSessao`, `QuestaoCorrigida` e `QuestaoRevisada` pertencem ao Lote 1; `RadarCompetencias` e `ArcoPontuacao` ao Lote 2. Fora do escopo: `Flame` (§8), ilustrações pós-core, véu damasco (sem animação) e Haptics (2.4b).
