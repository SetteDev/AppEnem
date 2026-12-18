# Interface e Android

Casca visual e comportamento do app no Android.

## Casca visual (front-end sem back-end)
- A casca é um app navegável, instalado por APK desde o início, com dados falsos atrás de uma camada de repositório.
- Só começa depois que a Fase 0 estiver concluída (tipos do repositório congelados). Se um tipo mudar depois, a casca é atualizada antes de qualquer tela nova.
- Repositório com interface fixa (ex.: `getQuestoes()`, `registrarTentativa()`). Hoje a implementação é falsa; depois é trocada pela real, sem reescrever a UI.
- Os tipos do repositório derivam do modelo de dados de `docs/`, para a UI não divergir do banco.
- Objetivo: validar a sensação de uso, com resposta tátil imediata (Haptics), atualização otimista, skeletons no lugar de spinners que bloqueiam a tela, transições e navegação principal.
- Antes de qualquer tela nova, o APK de teste precisa mostrar corretamente: área segura, botão voltar do Android e teclado em um campo longo.
- Duração prevista: 1 a 2 dias. Depois disso, o ganho diminui e o risco de virar mockup sem função cresce.
- A identidade visual deve estar decidida antes da casca (ver `docs/pendencias.md`).

## Android
- Fora do escopo: widget de tela inicial e modo Não Perturbe.
- Vibração discreta (Haptics). A troca Semana Tranquila ↔ Modo Sobrevivência é manual, por toggle no Início.
- Notificações locais: (1) lembrete diário às 18h (configurável), só quando houver revisões vencidas; (2) alerta de redação após 21 dias sem escrever.
- **Botão voltar:** primeiro fecha o que estiver aberto (modal, folha ou painel). Depois volta uma tela na navegação. Só então sai do app. Confirmar saída apenas quando houver entrada não salva.
- **Área segura e edge-to-edge:** conteúdo sempre com espaçamento para as barras do sistema. Testar com navegação por gestos e com navegação de três botões.
- **Barra de status e base (decisão de 2026-12-11):** a casca pinta um degradê fixo no topo (`.app-shell::before`, altura `calc(var(--sat) + var(--space-3))`, de `--color-bg` até transparente, sem eventos) para o conteúdo rolável não aparecer atrás do relógio e dos ícones do sistema; no Modo Sobrevivência o degradê usa `color-mix` de `--color-secondary` com `--color-bg`. Na base, `.app-shell::after` (altura `calc(var(--sab) + var(--space-16))`, cobertura sólida até `calc(var(--sab) + var(--space-6))`, `z-index: 9`, atrás da `BottomNav`) desvaneia o conteúdo antes da barra flutuante.
- **Teclado:** campos longos (redação, cadastro, chat com IA) nunca podem ficar escondidos pelo teclado. Testar no aparelho.

## Como usar o Impeccable neste projeto

Decidido em 2026-12-07, a partir da leitura das referências da skill.

**Plataforma:** web app na WebView do Capacitor, no Android. Não é app nativo (Kotlin/Compose) e não é iOS.

**O que aproveitar:** contexto do produto (`/impeccable init`), direção visual (`/impeccable new-work`), brief por tela (`/impeccable shape`), crítica (`/impeccable critique`) e acabamento visual (`/impeccable polish`). O resultado final é HTML e CSS, e a tela deve parecer tela de app.

**O que não se aplica:** `reference/android.md` — Material 3 nativo, barra de navegação do sistema, gesto de voltar preditivo e verificação de app nativo. Quando conflitar com o que a WebView faz, vale a WebView. Não tentar reproduzir componente nativo em HTML.

**Detalhes técnicos de plataforma** — área segura, teclado virtual e barras do sistema — vêm de `safe-area-handling`, `capacitor-keyboard` e `android-design-guidelines`, não do Impeccable.

**Precedência quando as duas se contradisserem:**
- Aparência (hierarquia, tipografia, cor, ritmo): vale o Impeccable.
- Interação (navegação, alvos de toque, estados, toque, teclado, botão voltar): valem `mobile-app-design-standards`, `android-design-guidelines` e `emil-design-eng`.

**Ordem:** `init` (PRODUCT.md) → direção com `frontend-design` → `new-work` (DESIGN.md e tokens) → `shape` por tela → `critique` → `polish`. O `critique` e o `polish` precisam de telas construídas, então ficam na Fase 2.5 e na 11.1.

**No `PRODUCT.md`:** registrar a plataforma exatamente como acima.

**Ressalva:** o fluxo ainda não foi rodado num projeto Capacitor. Revisar este texto depois do primeiro uso, no fim da Fase 1.

### Verificação no aparelho e o `android.md`
O `android.md` chama de "verificação de app nativo" algo que, para nós, vale só em parte. O nosso APK é um app Android de verdade, e o adb funciona: instalar, tirar print, botão voltar (`keyevent 4`) e `logcat`. Mas o `uiautomator dump` enxerga a **WebView como um nó único**: serve para conferir o contêiner e os insets, não a posição de cada elemento. Geometria por elemento vem do DOM, via `chrome://inspect`.

## Verificação visual no desenvolvimento
Decidido em 2026-12-07: como o dono e o agente veem o resultado como um app, e não como um site.

**Para o dono:**
1. **Durante o desenvolvimento — live reload no aparelho real:** o servidor de dev roda no PC e o app no celular aponta para ele (por USB, `adb reverse tcp:5173 tcp:5173` + `server.url` no `capacitor.config.ts`, só em desenvolvimento). Edita no PC, vê no celular, com teclado, botão voltar, área segura e haptics reais.
2. **No fim de cada etapa — APK de debug:** `npx cap sync android` + build do Gradle + instalar no aparelho. É o app completo, para verificação maior.

**Para o agente (validação visual antes de dar uma etapa por concluída):**
- Instalar o APK de debug e tirar print: `adb exec-out screencap -p > tela.png`, depois **ler a imagem** e corrigir problema de layout/interface encontrado. O script `tools/checar-aparelho.sh` salva um print de teste em `%TEMP%\checar-aparelho.png`.
- Contêiner da WebView e insets: `adb shell uiautomator dump` (posição por elemento vem do DOM, não dali).
- Testar o botão voltar: `adb shell input keyevent 4`.
- Erros: `adb logcat` (WebView e Android).
- **Vários cenários de dados (pedido do dono, 2026-12-10):** telas com listas não se verificam com um só caso. Repetir o build com o mock variado — **listas cheias** (mais itens do que a tela mostra, para exercitar o “+N”), **listas vazias** (estado vazio) e o **caso padrão** —, tirar print de cada um e devolver o mock ao original antes do APK final (conferir com `git diff`). Foi assim que apareceu o defeito do ícone de Linguagens, que passava batido com uma revisão só. Desde 2026-12-11 a tela Configurações (ainda placeholder) tem um **seletor temporário** com os cenários Vazio, Normal e Cheio, que troca os dados falsos sem editar o mock; ele deve sair na 2.3g.
- Depurar a WebView de longe: `chrome://inspect` no Chrome do PC.
- O navegador embutido do Qoder **não** serve para isso: não tem botão voltar, teclado do Capacitor, haptics nem insets.

**Requisitos:** platform-tools do Android SDK (`adb`) no PATH — já instalado em `%LOCALAPPDATA%\Android\Sdk\platform-tools` —, celular com depuração USB ligada, e JDK/Android Studio para o build de debug.

### Preparar o celular (uma vez por aparelho)
Não é automático: são três passos no celular e uma autorização.
1. **Ativar Opções do desenvolvedor:** Ajustes → Sobre o telefone → tocar 7 vezes em "Número da versão".
2. **Ativar "Depuração USB":** Ajustes → Opções do desenvolvedor → Depuração USB.
3. **Autorizar o computador:** plugar o cabo, escolher "Transferência de arquivos" no aviso de USB e aceitar "Permitir depuração USB" (marcar "Sempre permitir este computador").
4. **Conferir:** `bash tools/checar-aparelho.sh` mostra modelo, versão do Android, tela, densidade e salva um print de teste.

Problemas comuns:
- `unauthorized`: o diálogo não foi aceito. Desconecte, reconecte e aceite.
- `offline`: `adb kill-server && adb start-server`.
- Aparelho não aparece: trocar o cabo/porta e conferir se o modo USB está em transferência de arquivos.
- O app não precisa estar aberto para o adb enxergar o aparelho; para testar o app, ele precisa estar instalado.
- **Ligar/desligar o modo desenvolvedor** (comum para usar app de banco) derruba a conexão enquanto estiver desligado. Ao religar, o aparelho volta sozinho; a autorização costuma persistir, mas Samsung e Xiaomi podem apagar as chaves — nesse caso, aceitar o diálogo de novo. Rodar `tools/checar-aparelho.sh` resolve a dúvida em um comando.
- Alternativa sem cabo: Depuração sem fio (Android 11+), também nas Opções do desenvolvedor, emparelhada com `adb pair`.
