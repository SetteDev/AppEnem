# Registro de telas — Fase 2.3

Arquivo de continuidade entre as subetapas 2.3b a 2.3g, que rodam em chats separados. Sem isso, cada chat começa do zero e o mesmo erro se repete tela a tela.

## Como usar

- **Ler no início** de cada subetapa, antes de escrever a tela, junto com os arquivos da lista de leitura.
- **Anotar ao final** de cada subetapa: o caminho do arquivo da tela, os erros encontrados na verificação no aparelho, as correções aplicadas e as decisões de implementação novas.
- **Referência visual e de código:** o agente da próxima tela deve ler o código da tela anterior (caminho anotado abaixo) e usá-la como referência de estrutura, componentes, tokens e estados — mesma organização de arquivos, mesmos componentes-base, mesmos tokens de `DESIGN.md`.
- Aqui fica só o aprendizado de implementação para não repetir. Decisão de produto ou de design system vai para o arquivo próprio de `docs/` (regra do `AGENTS.md`).

## Erros já corrigidos — não repetir

### 2.3a — casca de navegação (2026-12-09)
- **Linha horizontal ícone + rótulo não cabe:** com 5 itens em 432 dp, ícone e rótulo lado a lado estouram a largura. Formato correto da barra: ícone acima, rótulo abaixo, coluna centrada.
- **Botão secundário sem estilo:** um `<button>` cru renderiza com a aparência padrão da WebView (borda cinza, fundo). Todo botão passa pelo componente `Button` (`app/src/components/Button.tsx`) com a variante `primary` ou `secondary`.
- **Ação principal roubando a hierarquia:** no placeholder do Início o atalho "Configurações" começou como botão `primary` de largura total, dominando a tela. Atalhos de navegação são `secondary` (texto, sem preenchimento); `primary` é só a ação principal da tela.
- **Botões secundários em linha quebravam torto:** quando são empilhados verticalmente, usar `flex-direction: column` com botões de largura total, não wrap de linha.
- **Destaque de toque azul da WebView:** a WebView do Android pinta um retângulo azul translucido em qualquer toque (`-webkit-tap-highlight-color`). Corrigido com `transparent` no `html` (`app/src/index.css`); o feedback real é o `:active` (escala 0.97, <100ms). Não remover sem ter o `:active` no lugar.
- **Print preto ao testar:** o aparelho dorme/liga rápido e as capturas saem pretas; acordar (`KEYCODE_WAKEUP`), desbloquear e confirmar `mWakefulness=Awake` antes do screencap.
- **Coordenadas de toque:** as capturas lidas são redimensionadas na visualização — para tocar, use as medidas reais do aparelho (1080×2400) ou o bounds do `uiautomator dump`, nunca a posição aparente na imagem.
- **`uiautomator dump` às vezes volta vazio** (tela dormindo ou shade aberta) e o `adb pull` de caminho `/sdcard/...` quebra no Git Bash do Windows; usar `adb shell cat /sdcard/ui.xml` com `MSYS_NO_PATHCONV=1`.

### 2.3a — ajustes da barra (2026-12-10)
- **Ícone contorno × preenchido de tamanhos diferentes:** o traçado `fill` tem caixa menor e mais deslocada que o traçado de contorno, então o ícone "encolhia" ao selecionar a aba. Correção: `transform` por estado no próprio ícone (ver `PencilIcon` em `app/src/components/icons.tsx`) centralizando e igualando os dois. Verificação por medição de pixels (recorte + `bbox` escuro em Python): antes de entregar, contorno e preenchido precisam bater em tamanho e centro (deu 47×48 vs 47×47, mesmo centro).
- **Contorno encostando no rótulo:** com raio `radius-md`, os rótulos longos (Estudo, Redação) encostavam na borda arredondada. Correção: `inset: 0 -6px` no `::before` do item. Verificar a folga medindo o rótulo contra o interior do contorno nos DOIS rótulos longos, não só no que chamou atenção.
- **Animações removidas pelo dono (não reintroduzir):** transição de entrada da tela (`screen__enter` em `Screen.tsx`/`Screen.css`) e qualquer opacidade na barra ao trocar de aba/tela. Só cor e contorno transicionam.
- **Print pode exibir imagem de outro arquivo:** em uma rodada o `Read` de um print devolveu a tela de bloqueio enquanto o Python confirmava, no mesmo arquivo, conteúdo do app (valores de pixel claros). Antes de concluir que o print está errado (ou de refazer medição), conferir o arquivo com Python (grade de pixels/md5). Se bater com o app, confiar na medição em pixels e reler o print com nome novo.
### 2.3a — correções de 2026-12-10 (folha, diálogo, voltar, cabeçalho, contorno)
- **Cabeçalho sem nome de página:** o `<h1>` foi removido das telas; o título acessível vem de `aria-label={route.title}` na `<section>`. Telas novas (2.3b–2.3g) não devem reintroduzir título no topo.
- **Abas são telas-raiz:** `navigate` de rota da barra SUBSTITUI a pilha (`[id]`); só `configuracoes` (fora da barra) empilha. Assim, trocar de aba e apertar voltar sai do app (com confirmação se `dirty`), em vez de "voltar para a aba anterior".
- **Folha:** botão "Fechar" removido. Fecha por arrasto (distância ≥ 25% da altura OU velocidade > 0,11 px/ms), clique fora, Escape e voltar do Android — todos pela mesma saída animada. Transições CSS com `data-state`; nunca keyframes (a saída com keyframes se perde porque o elemento sai do DOM). Arrasto escreve `transform` direto no painel, usa `setPointerCapture`, consome a rolagem antes de mover a folha e ignora segundo dedo.
- **Botão voltar do Android fecha overlay:** como a folha é dona da animação de saída, o hook não remove o overlay direto; incrementa `closeRequest` e a folha fecha animada. Sem isso a folha "pisca" fechada.
- **Arrasto não disparava no aparelho:** o WebView consumia o gesto vertical como rolagem nativa e cancelava os `pointermove` (no desktop funcionava). Correção: `touch-action: none` no painel da folha, que já faz a rolagem manual pelo `scrollTop`. Testar arrasto sempre no aparelho, nunca só no navegador.
- **Diálogo de saída:** componente próprio (`ConfirmDialog.tsx`) no lugar do `@capacitor/dialog` nativo (feio e inconsistente no modo de gestos). O `backButton` só abre o diálogo com `dirty` na raiz; com o diálogo aberto, o voltar é ignorado para não fechar sem confirmação.
- **`corner-shape` é experimental:** o WebView pode ignorar a propriedade silenciosamente (sem erro de build) e o contorno cai no `border-radius: 22px`. Verificar no aparelho e reportar em vez de supor; não forçar a curva com `clip-path`/SVG (proibido pela decisão do dono).
- **Print pode exibir imagem de outro arquivo:** numa rodada o `Read` de um print devolveu a tela de bloqueio enquanto o Python confirmava, no mesmo arquivo, conteúdo do app. Conferir o arquivo com Python (grade de pixels/md5) antes de concluir que o print está errado.

### 2.3a.1 — rodada de defeitos do uso real (2026-12-10)
- **Diálogo inconstante e texto errado:** causa — o `backButton` só chamava `setPendingExit` quando `dirty` era verdadeiro; sem entrada não salva ele chamava `exitApp()` direto. Correção — `requestExit()` sempre na tela-raiz, `dirty` removido do `stateRef` e do fluxo de saída (os controles de teste ficam na tela até a 2.3b, mas não influenciam mais a saída); texto padrão "Sair do app?" / "Deseja fechar o aplicativo?" / "Cancelar" (secundário, foco inicial) / "Sair" (primário). Investigação do gesto: `targetSdkVersion=37` habilita o predictive back por padrão, então a ausência de `android:enableOnBackInvokedCallback` no manifesto não é o problema; log `[nav][backButton] {overlays, stack, pendingExit}` no logcat provou que o evento chega ao JS nos dois modos. Com o diálogo aberto o voltar é ignorado, e o app só fecha depois de "Sair".
- **Folha subia com o arrasto:** causa — `onPointerMove` aplicava `remaining * 0.2` quando `remaining` era negativo; além disso o cálculo do consumo de rolagem usava `startScroll - scroll` (sinal trocado), somando o delta em vez de descontá-lo. Correção — `offset = Math.max(remaining, 0)` e `remaining = dy + (scroll - startScroll)`; arrastar para cima só rola o conteúdo, nunca translada o painel.
- **Toque fora fechava no pointerdown:** causa — o backdrop chamava `finishClose()` em `onPointerDown`, então a primeira encostada do dedo na borda fechava a folha antes de o gesto de voltar do sistema chegar ao `backButton`. Correção — guardar o ponto inicial no `pointerdown` e fechar só no `pointerup` se o deslocamento total for < 9 px, o toque não tiver começado a 24dp de cada lateral (zona de gesto do sistema, R7.1) e não houver arrasto em andamento. Toque iniciado na borda é ignorado inclusive para captura de ponteiro.
- **Arrasto só funcionava a partir da folha:** causa — `onPointerDown`/`Move`/`Up` estavam só no painel. Correção — gesto começa no backdrop (qualquer ponto da tela) e o `translateY` é aplicado no painel; `touch-action: none` também no backdrop, senão a WebView rouba o gesto como rolagem; `setPointerCapture` só depois de 4 px de movimento, para não retargetar o `click` dos botões dentro da folha; `fromPanel` decide se o gesto consome `scrollTop` antes de mover.
- **Corte diagonal no contorno ativo:** causa confirmada por A/B na WebView 158 via DevTools Protocol — `corner-shape` é suportado (`CSS.supports` true, `::before` computa `superellipse(1.5)`), e o arco superelíptico falha em subpixel só no primeiro item (Início); `round` sai limpo. Correção — expoente escolhido pelo dono: `squircle` (= `superellipse(2)`); com esse valor, `border-radius: 22px` **ainda** falhava, e também falhavam `23px` e `inset: 0 -5.5px`. O que resolveu foi `border-radius: 21px` (passo "a" da ordem definida), sem precisar de `box-shadow` nem camada própria. Não usar `clip-path` nem overlay SVG (decisão do dono). Verificado nas cinco abas e nos dois modos de navegação.
- **Curvatura:** comparação ampliada `round` / `superellipse(1.5)` / `squircle`(`superellipse(2)`) / `superellipse(2.5)` entregue ao dono (`comparativo-curvatura.png`, `comparativo-canto.png` na raiz). Na captura, o corte apareceu em 1.5 e 2 e não apareceu em 2.5; o dono escolheu `squircle`, aplicado com `border-radius: 21px`.
- **Armadilhas de verificação desta rodada:** no Windows, redirecionar `adb exec-out screencap -p` com `>` do PowerShell gera UTF-16 e corrompe o PNG — usar `cmd /c "adb exec-out screencap -p > ""caminho"""`. `input keyevent 26` alterna liga/desliga; para acordar use `224` (`WAKEUP`). App iniciado com a tela dormindo fica `isSleeping=true`, janela sem surface e print preto — force-stop e `am start` com a tela acordada. Injeção de CSS por CDP (`adb forward tcp:9222 localabstract:@webview_devtools_remote_<pid>`) permite testar variantes sem editar arquivo; reencaminhar a porta depois de cada reinício do app. Logcat do app filtrado pelo PID não teve erro nem exception (o que aparece de `Finsky` é ruído do sistema).

### 2.3a.1 — segunda rodada (2026-12-10, pedido do dono)
- **Dono voltou da squircle para a elipse:** ele pediu `superellipse(1.5)` de novo, por preferência visual. A escolha anterior por `squircle` ficou superada; não reabrir essa discussão nas telas 2.3b–2.3g. Nesta rodada o valor aplicado é `corner-shape: superellipse(1.5)` com `border-radius: 22px`, inspecionado por `:before` computado na WebView.
- **Corte no contorno passou a aparecer em todas as abas, menos Redação:** a inspeção dos QUATRO cantos (não só o superior direito) mostrou falhas no canto superior esquerdo de Início, Estudo, Prova e Erros e no inferior direito de Erros. Causa: junção do arco superelíptico com a borda reta gerada por `border: 2px solid`; o artefato muda de canto conforme a posição subpixel do item. Ajustes de raio (21px e 23px) e `inset: 0 -5.5px` não limparam todos os cantos; `box-shadow: inset 0 0 0 2px` no lugar do `border` eliminou a falha nos 20 cantos (5 abas × 4 cantos) e preservou o visual. Se aparecer de novo, **inspecionar os quatro cantos**, não só o canto que chamou atenção na primeira rodada.
- **Diálogo de saída fechava no pointerdown:** mesma causa da folha na primeira rodada — o backdrop chamava `onCancel` em `onPointerDown`, então o primeiro toque fora da caixa (inclusive na borda do gesto) fechava o diálogo antes de o `backButton` receber o gesto. Correção igual à da folha: guardar o ponto inicial, fechar só no `pointerup` com deslocamento < 9 px, `onBackdrop` no pointerdown e bordas de 24dp ignoradas. Com o diálogo aberto, o voltar agora chama `cancelExit()` (fecha a sobreposição) em vez de ser ignorado — isso segue a regra de "primeiro fecha o que estiver aberto" de `docs/interface-e-android.md` e corrige o registro da primeira rodada, que dizia o contrário.
- **Configurações:** a decisão em `docs/` é "Configurações fora da barra, acessível pelo atalho do Início" (`docs/prompts-fase-2.md`) e "atalhos de navegação são `secondary` (texto, sem preenchimento)" (`docs/registro-telas.md`, 2.3a). A etapa 2.3g implementa a **tela** de Configurações (`docs/brief-telas.md`, seção 6), não o atalho. Não há decisão para ícone no atalho; adicionar um exigiria decisão nova do dono, registrada em `docs/` antes de mudar o código.
- **Armadilha de verificação:** ao alternar tela, conferir o estado do diálogo antes de cada `keyevent 4` — se ele já estava aberto, o comando o fecha em vez de abrir, e isso pareceu falsamente que um toque na borda fechava o diálogo. Na dúvida, ler o DOM por CDP entre as ações. Além disso, `keyevent 4` também dispensa o keyguard quando o toque de desbloqueio não funciona.

### 2.3a.1 — terceira rodada (2026-12-10, ícone e comparação de expoentes)
- **Engrenagem de Configurações:** decisão do dono registrada em `docs/componentes-base.md` (seção 6) antes do código — atalho deixa de ser texto cru e vira botão `secondary` com ícone no canto superior direito do Início. Já existia um `GearIcon` em `icons.tsx`, mas o traçado de contorno era um círculo com oito raios (parecia um sol); foi substituído por um polígono de 8 dentes com furo central. Botão com 48 × 48 dp, `aria-label="Configurações"`, ícone de 24 px contornado, feedback de toque do componente `Button`; toque abre a tela e o voltar volta ao Início (verificado no aparelho). Não aparece nas outras abas.
- **Expoentes 1.2 / 1.3 / 1.4:** teste pedido pelo dono, injetado via CDP sem editar o arquivo. Com o `box-shadow` no lugar do `border`, os quatro valores saíram limpos nos quatro cantos da aba Início; a diferença visual é progressiva (1.2 mais arredondado, 1.5 mais quadrado). Comparações entregues em `comparativo-elipses.png` e `comparativo-elipses-cantos.png`. Nenhum valor foi aplicado: `superellipse(1.5)` permanece até o dono escolher.
- **Escape:** ao contrário do que se registrou antes, é disparável no aparelho com `adb shell input keyevent 111` (KEYCODE_ESCAPE); a folha fecha pela mesma saída animada. Usar esse comando na verificação em vez de dizer que não é testável.
- **`[nav][backButton]`:** é um `console.log` temporário dentro do listener `backButton` do `@capacitor/app` em `useNavigation.ts`. Aparece no logcat com tag `Capacitor/Console` e traz `{overlays, stack, pendingExit}`; serviu para provar que o voltar do sistema, inclusive o gesto lateral, chega ao JS. É instrumentação, não comportamento — pode ser removido antes da distribuição sem mudar nada.
- **O que resta da etapa 2.3a:** nada de funcional. Casca, voltar, transições, área segura e verificação nos dois modos estão feitos. O que vem depois é revisão do diff pelo dono e as telas 2.3b–2.3g; Haptics é 2.4, teclado em campos longos é 2.3g/2.5. Os controles de teste da casca saem junto com os placeholders na 2.3b (decisão registrada).

### 2.3a.1 — quarta rodada (2026-12-10, curvatura contínua global)
- **Onde a regra vive:** `DESIGN.md`, seção Shapes — é o documento normativo do sistema visual. `docs/componentes-base.md` traz a aplicação por componente; `AGENTS.md` é só regra de processo e não recebe decisão de design. O dono pediu para ser informado do local antes de alterar arquivos, e isso foi feito.
- **Expoente:** `superellipse(1.3)`, escolhido entre 1.2/1.3/1.4/1.5. Aplicado primeiro no indicador ativo e, como regra global, em superfícies não circulares com `border-radius >= 16px`. Sempre declarar o `border-radius` junto, como fallback. Sem `clip-path`, SVG ou JS.
- **Varredura em `app/src`:** aplicado em `.bottom-nav__item::before` (22px, mantendo `box-shadow: inset` para não reabrir o corte), `.screen__placeholder` (16px), `.sheet` (24px) e `.confirm-dialog` (24px). Não aplicado em `.bottom-nav` (pílula `radius-full`), `.sheet__handle` e `.screen__settings` (`radius-full`), `.button` e `.bottom-nav__item` (controles pequenos/sem superfície visível). Não havia par aninhado com raio >=16px nos dois níveis; quando houver, usar `raio_interno = raio_externo - padding` com o mesmo expoente.
- **Verificação:** `corner-shape` computado `superellipse(1.3)` nos quatro pontos; indicador limpo nas cinco abas e nos quatro cantos, nos dois modos de navegação; folha e diálogo sem falha. Imagens `comparativo-abas.png`, `comparativo-cantos-abas.png` e `comparativo-cantos-abas-3button.png` atualizadas.
- **Log removido:** o `console.log` `[nav][backButton]` saiu do listener a pedido do dono depois de cumprir a função de provar o evento nos dois modos. Se precisar investigar o voltar de novo, reinserir temporariamente e remover depois; a confirmação do evento está registrada aqui e em `docs/pendencias.md`.

## Telas

Preencher a cada subetapa: caminho do arquivo, o que a tela consome do repositório e o que ela tem de peculiar.

### 2.3b — Início
- Arquivo: _(preencher)_

### 2.3c — Estudo
- Arquivo: _(preencher)_

### 2.3d — Prova Inteira
- Arquivo: _(preencher)_

### 2.3e — Caderno de Erros
- Arquivo: _(preencher)_

### 2.3f — Redação
- Arquivo: _(preencher)_

### 2.3g — Configurações
- Arquivo: _(preencher)_
