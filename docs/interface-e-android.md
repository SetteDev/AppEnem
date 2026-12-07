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
- **Teclado:** campos longos (redação, cadastro, chat com IA) nunca podem ficar escondidos pelo teclado. Testar no aparelho.

## Verificação visual no desenvolvimento

Decidido em 2026-12-07: como o dono e o agente veem o resultado como um app, e não como um site.

**Para o dono:**
1. **Durante o desenvolvimento — live reload no aparelho real:** o servidor de dev roda no PC e o app no celular aponta para ele (por USB, `adb reverse tcp:5173 tcp:5173` + `server.url` no `capacitor.config.ts`, só em desenvolvimento). Edita no PC, vê no celular, com teclado, botão voltar, área segura e haptics reais.
2. **No fim de cada etapa — APK de debug:** `npx cap sync android` + build do Gradle + instalar no aparelho. É o app completo, para verificação maior.

**Para o agente (validação visual antes de dar uma etapa por concluída):**
- Instalar o APK de debug e tirar print: `adb exec-out screencap -p > tela.png`, depois **ler a imagem** e corrigir problema de layout/interface encontrado. O script `tools/checar-aparelho.sh` salva um print de teste em `%TEMP%\checar-aparelho.png`.
- Estrutura da tela em views nativas (posições e tamanhos em dp): `adb shell uiautomator dump`.
- Testar o botão voltar: `adb shell input keyevent 4`.
- Erros: `adb logcat` (WebView e Android).
- Depurar a WebView de longe: `chrome://inspect` no Chrome do PC.
- O navegador embutido do Qoder **não** serve para isso: não tem botão voltar, teclado do Capacitor, haptics nem insets.

**Requisitos:** platform-tools do Android SDK (`adb`) no PATH — hoje não está nesta máquina, instalar na Fase 2.1 —, celular com depuração USB ligada, e JDK/Android Studio para o build de debug (também Fase 2.1).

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
