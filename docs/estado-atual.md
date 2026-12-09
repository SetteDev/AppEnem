# Estado atual

Última atualização: 2026-12-09 — Fase 2.2 concluída: repositório com interface fixa e dados falsos criado em `app/src/data/`, com tipos derivados de `docs/modelo-de-dados.md`; build e lint passam e os tipos estão exportados para a Fase 2.3. Nenhuma UI escrita.

Este arquivo diz onde o trabalho parou. Ler no início de cada sessão, junto com `AGENTS.md`, e atualizar ao fim de cada etapa.

## Onde estamos
- **Fase 0: concluída.** Escopo, regras de produto e lista de tipos congelados em `docs/`.
- **Fase 1.0: concluída (2026-12-07).** `/impeccable init` gravou `PRODUCT.md` na raiz. Plataforma registrada como web app na WebView do Capacitor, no Android (schema `web`; detalhe em `## Platform`). Nenhuma direção visual foi escolhida e `DESIGN.md` não foi criado.
- **Fase 1.1: concluída (2026-12-08).** Com a skill `frontend-design`, o dono escolheu **Clareira** (orgânica e suave) entre as finalistas Clareira e **Eixo**. Caderno de Campanha, Sala de Controle, Pulso, Rota de Estudo e Eixo ficaram de fora. A paleta-base e as tipografias estão registradas abaixo; os tokens finais foram consolidados na Fase 1.2.
- **Refinamento aprovado (2026-12-08):** organicidade como assinatura, não como padrão universal. No máximo um destaque orgânico por tela; telas densas usam contêineres regulares e alinhados.
- **Fase 1.2: concluída (2026-12-08).** Com `/impeccable new-work`, `DESIGN.md` foi criado na raiz com tokens normativos de cores, tipografia, espaçamento, raios e sombras; tema claro e escuro, regras semânticas e contrastes verificados. O comando foi confirmado no ambiente e seu status foi atualizado em `documentacao.md`.
- **Skill de polimento instalada (2026-12-08):** `ui-ux-polish-mobile` foi adicionada em `.qoder/skills/` com preâmbulo de escopo App ENEM, regras de 48dp, navegação, Clareira e verificação no aparelho. Origem/licença permanece em `docs/pendencias.md`.
- **Referências externas de UI registradas (2026-12-08):** regra 7 de `documentacao.md` manda o agente buscar referências no 21st.dev (via MCP, quando disponível) ou em outros sites quando um componente/padrão não estiver resolvido, apresentar 2 ou 3 opções e adaptar depois da escolha. O MCP é consulta, não fonte de verdade nem dependência do app; a referência nunca substitui Clareira nem `DESIGN.md`.
- **Fase 1.3: concluída (2026-12-08).** `docs/componentes-base.md` define os sete componentes-base (botão, card, item de lista, campo, toggle, navegação principal, skeleton) com estados, dimensões, uso de tokens de `DESIGN.md` e alvo de toque mínimo de 48dp. Nenhum código foi escrito: a implementação acontece na casca, a partir da Fase 2.2.
- **Fase 1.4: concluída (2026-12-08).** `docs/brief-telas.md` registra o brief de hierarquia e ação principal aprovado para as seis telas (Início, Estudo, Prova Inteira, Caderno de Erros, Redação, Configurações), incluindo controles de cronômetro (ocultar/pausar com questão bloqueada), marcação sempre pela pessoa no Caderno de Erros, aviso de confirmação antes do envio da redação, seções de Configurações com IA (chat/banca) como subseções e idioma padrão em Preferências. Nenhuma direção visual nova nem código.
- **Fase 2.1: concluída (2026-12-08).** Projeto React + Vite + TypeScript criado em `app/`, com Capacitor 9.1.1 e APK de debug instalado no moto g35 5G.
- **Fase 2.2: concluída (2026-12-09).** Repositório com interface fixa e dados falsos implementado em `app/src/data/`: `types.ts` (tipos derivados do modelo de dados), `repository.ts` (interface estável), `mock-repository.ts` (dados coerentes da Fase 1) e `index.ts` (tipos exportados para a 2.3). Build, typecheck e oxlint passam. Nenhuma UI escrita e nenhum modelo de dados alterado.
- **Próxima etapa: Fase 2.3** — implementar a navegação principal, o comportamento do botão voltar, transições e as telas da fase 1.4 com dados falsos. Skills: `android-design-guidelines` (regras), `capacitor-keyboard`, `emil-design-eng`.
- **Código existente:** casca de teste da Fase 2.1 em `app/` e camada de repositório falsa da 2.2 em `app/src/data/`; ainda não há telas nem navegação.

## Fase 2.2 — O que foi feito
- Criados `app/src/data/types.ts`, `app/src/data/repository.ts`, `app/src/data/mock-repository.ts` e `app/src/data/index.ts`.
- Tipos derivam de `docs/modelo-de-dados.md`: perfis, sessões, rascunhos, tentativas, marcações de questão, revisões, redações, correções, correções por IA, configs de IA, preferências, fila de sync e o acervo compartilhado (versões, questões, tópicos, cola de bolso, propostas de redação).
- Interface do repositório com métodos de sessão, rascunho, tentativa (só inserção), marcações, revisões, redação/correção, configs de IA, preferências, acervo, perfil e fila de sync. A UI consome a interface; a implementação falsa é substituível na Fase 5.
- Dados falsos coerentes com a Fase 1: sessão aberta de estudo com rascunho, revisões vencidas e futura, fila do Caderno de Erros com carências, marcações, uma redação em rascunho e uma corrigida, configs de IA (chat e redação), preferências com idioma padrão `pt` e lembrete `18:00`, 48 questões de acervo falso.
- Verificação: `npm run build` (tsc + vite) e `npm run lint` (oxlint) sem erros; teste de fumaça em runtime confirmou sessões abertas, revisões vencidas, redações, configs, preferências e questões.
- Regras: tipos sem divergir do modelo de dados, nenhuma UI escrita, nenhum commit.
- Pendências: nenhuma.

## Fase 2.1 — O que foi feito
- Criado projeto Capacitor com React + Vite + TypeScript em `app/` e plataforma Android adicionada.
- `capacitor.config.ts`: `appId com.settedev.appenem`, `appName App ENEM`, `webDir dist`, `SystemBars { insetsHandling: 'css', initialViewportFitValueHint: 'cover', style: 'LIGHT' }`; `server.url` só quando `CAPACITOR_LIVE_RELOAD=true`; `dist/` no build comum, sem legado de barra de status nem `adjustMarginsForEdgeToEdge`.
- `index.html` com `viewport-fit=cover`; CSS usa variáveis de área segura e tokens Clareira (`color-bg`, `color-surface`, `color-surface-alt`, `color-text`, `color-text-muted`, `color-primary`, `color-border-strong`, `space-*`, `radius-md`); fontes locais do Fontsource (Dongle, Karla).
- Tela de diagnóstico com retângulo recuado dos insets; valores mostrados: 44 px superior, 24 px inferior, 0 px laterais.
- Testes no aparelho: navegação por gestos, três botões, `adb shell input keyevent 4`, APK local sem servidor, tela preta inicial por aparelho desligado repetida após acordar.
- Live reload validado: `adb reverse tcp:5173 tcp:5173`, `server.url http://127.0.0.1:5173` e HMR refletido no aparelho; servidor e tunelamento encerrados.
- Regras: `viewport-fit=cover`, edge-to-edge Capacitor 9, visualização pelo APK e leitura da imagem, sem commit/push.
- Pendências: vulnerabilidade alta no `tar` sem correção segura compatível com Capacitor 9.1.1; Dongle não publica peso 600 (usado o 700 por decisão do dono); navegador embutido do Qoder não substitui o aparelho.
- **Decisões confirmadas no init (2026-12-07):** stack web = React + Vite + TypeScript dentro do Capacitor; "App ENEM" é nome de trabalho, pode mudar; sucesso da primeira versão utilizável = uso real no estudo até o ENEM 2027.
- **Modelo de dados aprovado** (2026-12-07): `docs/modelo-de-dados.md` sem pontos abertos — variantes de idioma sem duplicação, Cola de Bolso por tópico, `revisoes` como cache e Prova Inteira por dia de prova.
- **Aparelho de teste conectado** (2026-12-07): moto g35 5G, Android 15, 1080×2400, densidade 400 (≈432×960 dp), serial `ZF525CJN7L`. Print confirmado em `%TEMP%\checar-aparelho.png`.
- **Repositório git criado** com remote `https://github.com/SetteDev/AppEnem.git`; commits locais ainda não enviados.

## Direção visual escolhida: Clareira
- **Conceito:** orgânica, clara e respirável, com eucalipto, azul-névoa e damasco. Não usa violeta, aparência de papel ou linguagem de dashboard.
- **Assinatura:** arcos assimétricos somente em destaques selecionados. No Início, o bloco de revisões é o principal destaque; a sessão em andamento usa superfície mais simples.
- **Telas densas:** questões, alternativas, listas e filtros usam contêineres regulares e alinhados, sem arcos ao redor de cada item. No máximo um destaque orgânico por tela.
- **Evitar:** aparência de meditação ou horóscopo, ilustrações literais de natureza, pastel com baixo contraste, Dongle em textos funcionais, transparência sobre questões e arredondamento que faça controles ficarem indistinguíveis.
- **Wireframes da Fase 1.1:** exploratórios; a hierarquia final de cada tela será definida na Fase 1.4.

### Paleta clara de origem (consolidada no `DESIGN.md` da Fase 1.2)

```css
--color-bg:             #F6F6F2;
--color-surface:        #FCFCFA;
--color-surface-alt:    #E4EAE6;
--color-text:           #20332F;
--color-text-muted:     #596C66;
--color-primary:        #356F63;
--color-on-primary:     #FFFFFF;
--color-accent:         #C6E0E8;
--color-on-accent:      #203038;
--color-secondary:      #E9A87C;
--color-on-secondary:   #2B211B;
--color-success:        #2F7351;
--color-warning:        #8B5A12;
--color-danger:         #A94450;
--color-border:         #B9CDC4;
--color-focus:          #356F63;
```

### Tipografia aprovada
- **Dongle 600:** títulos e números grandes. Não usar em corpo, botões ou alternativas.
- **Karla 400 e 700:** corpo, botões e navegação.
- **Escala de referência:** revisões 46/44 px; título da tela 38/40 px; título de seção 28/30 px; corpo 16/24 px; botão 15/20 px; informação auxiliar 13/18 px.
- Fontes distribuídas com o app, sem depender de rede. Algarismos tabulares para números.

## O que existe
- `AGENTS.md` — regras sempre ativas, ponto de entrada para qualquer agente.
- `PRODUCT.md` — contexto durável do produto (Impeccable): plataforma, stack, usuários, propósito, funcionamento, restrições e princípios. Não contém direção visual.
- `DESIGN.md` — sistema visual Clareira: tokens normativos, temas claro/escuro, regras de uso e contrastes verificados. Componentes-base definidos em `docs/componentes-base.md` (Fase 1.3).
- `tools/checar-aparelho.sh` — confere se o celular está conectado e autorizado, mostra dados do aparelho e salva um print de teste.
- `documentacao.md` — índice, tabela de skills e regras de execução.
- `docs/` — decisões por assunto: dados e acervo, sessões, Vingança de Erros, contas e sync, IA e redação, interface e Android, exportação, componentes-base, brief de telas, fases, pendências.
- `docs/modelo-de-dados.md` — modelo lógico aprovado em 2026-12-07, origem dos tipos do repositório da Fase 2.2.
- `.qoder/skills/` — 15 skills; `ui-ux-polish-mobile` instalada em 2026-12-08 com escopo App ENEM para a Fase 11.1; Caveman reduzido a `caveman`, `caveman-help`, `caveman-review`, `caveman-commit`; `mobile-app-design-standards` entrou no lugar de `web-design-guidelines` (auditoria de contraste, alvo de toque e acessibilidade).
- `skills-lock.json` — registro do skills.sh (grilling).
- `.gitignore` e `.gitattributes` — o segundo trava LF nos scripts, senão o bash quebra no Windows.

## Ambiente de build (2026-12-07)
- JDK 21 (Temurin), já instalado — 329 MB.
- Android Studio 2026.2.2.11 em `C:\Program Files\Android\Android Studio` — 3,4 GB.
- Android SDK em `%LOCALAPPDATA%\Android\Sdk`: platform-tools (18 MB), platforms `android-37.0` (149 MB), build-tools `36.0.0` (138 MB), emulator (1,1 GB) e system-images.
- `ANDROID_HOME` definido; o PATH do usuário aponta para `%LOCALAPPDATA%\Android\Sdk\platform-tools`; adb 37.0.3 verificado por esse caminho.
- Observação: a plataforma instalada é a `android-37.0`. Se o Capacitor pedir outra (`compileSdk`), o Gradle baixa na Fase 2.1.

## Antes da Fase 1.4
- Usar `DESIGN.md` e `docs/componentes-base.md` como fonte normativa; não reabrir a identidade visual nem criar valores locais de token.
- `/impeccable shape` por tela: brief de hierarquia e ação principal, sem escolher direção visual nem escrever código.
- **Concluída em 2026-12-08**: brief aprovado para as seis telas, com as correções do dono registradas em "Onde estamos".

## Antes da Fase 2.1 (casca)
- Ler `PRODUCT.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/interface-e-android.md` e os arquivos de regras da Fase 2 listados em `docs/fases.md`.
- Skill `/impeccable shape` encerrada: a Fase 2 implementa a hierarquia aprovada, sem reabrir direção visual.
- `docs/modelo-de-dados.md` aprovado em 2026-12-07. A casca só começa com os tipos aprovados; se um tipo mudar depois, a casca é atualizada antes de qualquer tela nova.
- Skills da Fase 2.1: `capacitor-plugins` e `safe-area-handling`, a anunciar antes da execução.
- Verificação visual no aparelho real é obrigatória antes de dar qualquer etapa da casca por concluída (ver `docs/interface-e-android.md`).

## Fora da primeira versão utilizável
Redação e banca de IAs (fases posteriores), reaplicações do ENEM, apostila de redação e texto completo das propostas, "cartões" (feature não definida).

## Como atualizar este arquivo
- Ao fim de cada etapa: registrar o que ficou pronto, o que mudou e qual é a próxima etapa, com a data.
- Se crescer, mover o que já está concluído para uma seção "Concluído" em vez de apagar.
