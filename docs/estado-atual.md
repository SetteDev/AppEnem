# Estado atual

Última atualização: 2026-12-07 — Fase 0 concluída e terreno preparado para a Fase 1.

Este arquivo diz onde o trabalho parou. Ler no início de cada sessão, junto com `AGENTS.md`, e atualizar ao fim de cada etapa.

## Onde estamos
- **Fase 0: concluída.** Escopo, regras de produto e lista de tipos congelados em `docs/`.
- **Próxima etapa: Fase 1** — direção visual e design system (melhor modelo possível). Skills: `frontend-design`, depois `impeccable` (`init`, `shape`).
- **Nenhuma linha de código escrita ainda.** O projeto hoje é documentação e skills.
- **Modelo de dados aprovado** (2026-12-07): `docs/modelo-de-dados.md` sem pontos abertos — variantes de idioma sem duplicação, Cola de Bolso por tópico, `revisoes` como cache e Prova Inteira por dia de prova.
- **Aparelho de teste conectado** (2026-12-07): moto g35 5G, Android 15, 1080×2400, densidade 400 (≈432×960 dp), serial `ZF525CJN7L`. Print confirmado em `%TEMP%\checar-aparelho.png`.
- **Repositório git criado** com remote `https://github.com/SetteDev/AppEnem.git`; commits locais ainda não enviados.

## O que existe
- `AGENTS.md` — regras sempre ativas, ponto de entrada para qualquer agente.
- `tools/checar-aparelho.sh` — confere se o celular está conectado e autorizado, mostra dados do aparelho e salva um print de teste.
- `documentacao.md` — índice, tabela de skills e regras de execução.
- `docs/` — decisões por assunto: dados e acervo, sessões, Vingança de Erros, contas e sync, IA e redação, interface e Android, exportação, fases, pendências.
- `docs/modelo-de-dados.md` — modelo lógico, **proposta aguardando aprovação**.
- `.qoder/skills/` — 14 skills; Caveman reduzido a `caveman`, `caveman-help`, `caveman-review`, `caveman-commit`; `mobile-app-design-standards` entrou no lugar de `web-design-guidelines` (auditoria de contraste, alvo de toque e acessibilidade).
- `skills-lock.json` — registro do skills.sh (grilling).
- `.gitignore` e `.gitattributes` — o segundo trava LF nos scripts, senão o bash quebra no Windows.

## Ambiente de build (2026-12-07)
- JDK 21 (Temurin), já instalado — 329 MB.
- Android Studio 2026.2.2.11 em `C:\Program Files\Android\Android Studio` — 3,4 GB.
- Android SDK em `%LOCALAPPDATA%\Android\Sdk`: platform-tools (18 MB), platforms `android-37.0` (149 MB), build-tools `36.0.0` (138 MB), emulator (1,1 GB) e system-images.
- `ANDROID_HOME` definido; o PATH do usuário aponta para `%LOCALAPPDATA%\Android\Sdk\platform-tools`; adb 37.0.3 verificado por esse caminho.
- Observação: a plataforma instalada é a `android-37.0`. Se o Capacitor pedir outra (`compileSdk`), o Gradle baixa na Fase 2.1.

## Antes de começar a Fase 1
- No `PRODUCT.md` do impeccable, registrar a plataforma como **web app na WebView do Capacitor no Android**: as referências `android.md`, `ios.md` e `*.native.md` não se aplicam; as regras de Android vêm de `android-design-guidelines`, `safe-area-handling` e `capacitor-keyboard`.
- Conferir as skills marcadas "A verificar" na tabela de `documentacao.md`.

## Antes da Fase 2.2 (casca)
- `docs/modelo-de-dados.md` aprovado em 2026-12-07, sem pontos abertos.
- A casca só começa com os tipos aprovados; se um tipo mudar depois, a casca é atualizada antes de qualquer tela nova.

## Fora da primeira versão utilizável
Redação e banca de IAs (fases posteriores), reaplicações do ENEM, apostila de redação e texto completo das propostas, "cartões" (feature não definida).

## Como atualizar este arquivo
- Ao fim de cada etapa: registrar o que ficou pronto, o que mudou e qual é a próxima etapa, com a data.
- Se crescer, mover o que já está concluído para uma seção "Concluído" em vez de apagar.
