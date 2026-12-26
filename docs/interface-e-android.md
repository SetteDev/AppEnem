# Interface e Android

Casca visual e comportamento do app no Android.

## Casca visual (front-end sem back-end)
- App navegável instalado por APK desde o início, com dados falsos atrás de uma camada de repositório de interface fixa (ex.: `getQuestoes()`, `registrarTentativa()`); depois a implementação é trocada pela real sem reescrever a UI. Os tipos derivam do modelo de dados de `docs/` para a UI não divergir do banco.
- Só começa depois da Fase 0 (tipos congelados); se um tipo mudar depois, a casca é atualizada antes de qualquer tela nova.
- Objetivo: validar sensação de uso com resposta tátil imediata (Haptics), atualização otimista, skeletons no lugar de spinners que bloqueiam a tela, transições e navegação principal.
- Antes de qualquer tela nova, o APK de teste precisa mostrar corretamente: área segura, botão voltar do Android e teclado em um campo longo. A identidade visual deve estar decidida antes da casca (ver `docs/pendencias.md`).

## Android
- Fora do escopo: widget de tela inicial e modo Não Perturbe.
- Vibração discreta (Haptics). A troca Semana Tranquila ↔ Modo Sobrevivência é manual, por toggle no Início.
- Notificações locais: (1) lembrete diário às 18h (configurável), só com revisões vencidas; (2) alerta de redação após 21 dias sem escrever.
- **Botão voltar:** primeiro fecha o que estiver aberto (modal, folha ou painel); depois volta uma tela; só então sai do app. Confirmar saída apenas com entrada não salva.
- **Área segura e edge-to-edge:** conteúdo sempre com espaçamento para as barras do sistema; testar com navegação por gestos e por três botões.
- **Barra de status e base:** a casca pinta um degradê fixo no topo para o conteúdo rolável não aparecer atrás do relógio e dos ícones do sistema (no Modo Sobrevivência, tingido com `secondary`), e um degradê de base atrás da `BottomNav` para o conteúdo desvanecer antes da barra flutuante.
- **Teclado:** campos longos (redação, cadastro, chat com IA) nunca podem ficar escondidos pelo teclado. Testar no aparelho.

## Como usar o Impeccable neste projeto

Decidido em 2026-12-07, a partir das referências da skill.

**Plataforma:** web app na WebView do Capacitor, no Android. Não é app nativo (Kotlin/Compose) e não é iOS.

**O que aproveitar:** contexto do produto (`/impeccable init`), direção visual (`/impeccable new-work`), brief por tela (`/impeccable shape`), crítica (`/impeccable critique`) e acabamento visual (`/impeccable polish`). O resultado é HTML e CSS, e a tela deve parecer tela de app.

**O que não se aplica:** `reference/android.md` — Material 3 nativo, barra de navegação do sistema, gesto de voltar preditivo e verificação de app nativo. Quando conflitar com o que a WebView faz, vale a WebView. Não tentar reproduzir componente nativo em HTML.

**Detalhes técnicos de plataforma** — área segura, teclado virtual e barras do sistema — vêm de `safe-area-handling`, `capacitor-keyboard` e `android-design-guidelines`, não do Impeccable.

**Precedência quando as duas se contradisserem:**
- Aparência (hierarquia, tipografia, cor, ritmo): vale o Impeccable.
- Interação (navegação, alvos de toque, estados, toque, teclado, botão voltar): valem `mobile-app-design-standards`, `android-design-guidelines` e `emil-design-eng`.

**Ordem:** `init` (PRODUCT.md) → direção com `frontend-design` → `new-work` (`DESIGN.md` e tokens) → `shape` por tela → `critique` → `polish`. `critique` e `polish` precisam de telas construídas, então ficam na 2.5 e na 11.1. No `PRODUCT.md`, registrar a plataforma exatamente como acima.

### Verificação no aparelho e o `android.md`
O APK é um app Android de verdade e o adb funciona: instalar, tirar print, botão voltar (`keyevent 4`) e `logcat`. Mas o `uiautomator dump` enxerga a **WebView como um nó único**: serve para conferir contêiner e insets, não a posição de cada elemento; geometria por elemento vem do DOM via `chrome://inspect`.

## Verificação visual no desenvolvimento
Decidido em 2026-12-07: o dono e o agente veem o resultado como um app, não como um site.

**Para o dono:**
1. **Durante o desenvolvimento — live reload no aparelho real:** servidor de dev no PC e app no celular apontando para ele (`adb reverse tcp:5173 tcp:5173` + `server.url` no `capacitor.config.ts`, só em desenvolvimento).
2. **No fim de cada etapa — APK de debug:** `npx cap sync android` + build do Gradle + instalar no aparelho, para verificação maior.

**Para o agente (validação visual antes de dar etapa por concluída):**
- Instalar o APK de debug e tirar print com `adb exec-out screencap -p`, depois **ler a imagem** e corrigir problema de layout/interface. O script `tools/checar-aparelho.sh` salva um print de teste em `%TEMP%\checar-aparelho.png`.
- Contêiner da WebView e insets: `adb shell uiautomator dump` (geometria por elemento vem do DOM).
- Testar o botão voltar (`adb shell input keyevent 4`) e erros (`adb logcat`, WebView e Android).
- **Vários cenários de dados:** listas cheias (mais itens do que a tela mostra, para exercitar o “+N”), listas vazias e caso padrão; devolver o mock ao original antes do APK final (conferir com `git diff`). Os controles temporários de cenário em Configurações saem na 2.3g.
- Depurar de longe: `chrome://inspect`. O navegador embutido do Qoder **não** serve (sem botão voltar, teclado do Capacitor, haptics nem insets).

**Requisitos:** `adb` (platform-tools do Android SDK, em `%LOCALAPPDATA%\Android\Sdk\platform-tools`), celular com depuração USB ligada e JDK/Android Studio para o build de debug.

### Preparar o celular (uma vez por aparelho)
1. **Opções do desenvolvedor:** Ajustes → Sobre o telefone → tocar 7 vezes em “Número da versão”.
2. **Depuração USB:** Ajustes → Opções do desenvolvedor → Depuração USB.
3. **Autorizar o computador:** plugar o cabo, escolher “Transferência de arquivos” no aviso de USB e aceitar “Permitir depuração USB” (marcar “Sempre permitir este computador”).
4. **Conferir:** `bash tools/checar-aparelho.sh` mostra modelo, versão do Android, tela, densidade e salva um print de teste.

Problemas comuns:
- `unauthorized`: diálogo não aceito; desconectar, reconectar e aceitar.
- `offline`: `adb kill-server && adb start-server`.
- Aparelho não aparece: trocar cabo/porta e conferir o modo USB em transferência de arquivos.
- O app não precisa estar aberto para o adb enxergar o aparelho; para testar o app, ele precisa estar instalado.
- **Ligar/desligar o modo desenvolvedor** derruba a conexão enquanto desligado; ao religar, o aparelho volta sozinho e a autorização costuma persistir, mas Samsung e Xiaomi podem apagar as chaves — nesse caso, aceitar o diálogo de novo (ou rodar `tools/checar-aparelho.sh`).
- Alternativa sem cabo: Depuração sem fio (Android 11+), emparelhada com `adb pair`.
