# Estado atual

Última atualização: 2026-12-10 — Etapa 2.3a.1 (duas rodadas de correção de defeitos do uso real) concluída e verificada no aparelho; detalhes no parágrafo seguinte. Histórico da casca 2.3a (concluída em 2026-12-09 e verificada no aparelho): barra de 5 itens com rótulos sempre visíveis, ícone cheio no selecionado, alvos ≥48dp e pílula de 68 dp; Configurações fora da barra, pelo atalho do Início; cabeçalho sem nome de página (`aria-label` na seção); folha sem botão "Fechar", com saída única animada por `data-state`; diálogo próprio (`ConfirmDialog.tsx`) no lugar do `@capacitor/dialog` nativo; abas como telas-raiz no `useNavigation` (só Configurações empilha), com `pendingExit`; área segura por insets. **Correção de diagnóstico:** a verificação anterior atribuiu a ausência da curva à falta de suporte do WebView; o A/B da 2.3a.1 provou que `corner-shape` é suportado e renderiza (detalhe em `docs/registro-telas.md`). Medições da barra: ícone da Redação 47×48 vs 47×47 com o mesmo centro; folga dos rótulos Estudo 30/29 e Redação 17/16 px device. Escape existe no código (caminho de desktop) e, na rodada seguinte, foi disparado no aparelho com `adb shell input keyevent 111`, fechando a folha pela mesma saída animada. Todas as mudanças seguem sem commit (aguardando autorização do dono).

**Etapa 2.3a.1 concluída (2026-12-10, duas rodadas de correção).** Primeira rodada: diálogo de saída sempre na tela-raiz com texto padrão ("Sair do app?" / "Deseja fechar o aplicativo?" / "Cancelar" com foco inicial / "Sair"), `dirty` fora do fluxo de saída, folha sem translação para cima, toque fora e arrasto detectados no `pointerup` com tolerância de 9 px e zona de borda de 24dp ignorada, arrasto a partir de qualquer ponto da tela; `targetSdkVersion=37` habilita predictive back por padrão e o log `[nav][backButton] {overlays, stack, pendingExit}` provou o evento nos dois modos. **Segunda rodada (pedido do dono no mesmo dia):** ele voltou a preferir a elipse `superellipse(1.5)` e relatou que o corte havia passado a aparecer em todas as abas, exceto Redação; a causa era a junção do arco superelíptico com a borda reta (`border: 2px solid`), que falha em subpixel em cantos diferentes conforme a posição do item — o corte aparecia nos cantos superiores esquerdos de Início/Estudo/Prova/Erros e no inferior direito de Erros. Corrigido trocando o `border` por `box-shadow: inset 0 0 0 2px`, com `border-radius: 22px` e `corner-shape: superellipse(1.5)` (numéricamente, `superellipse(2)`/`squircle` seguia com falha em 22px e 21px). Ajustes de raio 21px/23px e `inset: 0 -5.5px` não resolveram todos os cantos. Também corrigido o diálogo de saída, que fechava no `pointerdown` fora da caixa e impedia o gesto: agora fecha só no `pointerup` com < 9 px, ignora os 24dp das bordas e o voltar cancela o diálogo (regra de "fecha o que estiver aberto" de `docs/interface-e-android.md`), sem sair do app. Verificação no moto g35 5G, APK de debug, nos dois modos (original, gestos, restaurado): diálogo abre/fecha por toque, borda não fecha, gesto e `keyevent 4` fecham o diálogo; contorno limpo nas cinco abas e nos quatro cantos (`comparativo-abas.png`, `comparativo-cantos-abas.png`, `comparativo-cantos-abas-3button.png`). Build/typecheck/lint limpos; nenhum commit. Causas e correções em `docs/registro-telas.md`. **Terceira rodada (2026-12-10):** o dono decidiu colocar o atalho de Configurações como ícone de engrenagem no canto superior direito da tela Início, no lugar do texto cru; decisão registrada em `docs/componentes-base.md` antes do código. Implementado com o `GearIcon` existente (o traçado de contorno era um "sol" — círculo com raios — e foi redesenhado com 8 dentes), botão `secondary` de 48 × 48 dp com `aria-label="Configurações"`; toque abre a tela Configurações e o voltar retorna ao Início, verificado no aparelho. **Teste de expoentes:** a pedido do dono, `superellipse(1.2)`, `1.3` e `1.4` foram capturados e comparados a `1.5` (`comparativo-elipses.png` e `comparativo-elipses-cantos.png`); nenhum apresentou corte com o `box-shadow`, o valor aplicado segue `1.5` até o dono escolher outro. Escape confirmado no aparelho por `keyevent 111`. Build/typecheck/lint limpos; nenhum commit. **Quarta rodada (2026-12-10): regra global de curvatura contínua.** O dono escolheu `superellipse(1.3)` e o adotou como padrão do sistema; a regra normativa foi escrita em `DESIGN.md` (seção Shapes) e a aplicação por componente em `docs/componentes-base.md` (decisão registrada antes do código, como pedido). Varredura aplicada em `app/src`: indicador ativo da barra (22px, com `box-shadow: inset`), `.screen__placeholder` (16px), `.sheet` (24px) e `.confirm-dialog` (24px), sempre com `border-radius` declarado como fallback. Fora da regra: pílula da barra, alça da folha e botão da engrenagem (`radius-full`), botões e item da barra (controles pequenos/sem superfície visível). Não há hoje par aninhado com raio >=16px nos dois níveis; a regra de concentricidade está documentada para quando aparecer. O log de instrumentação `[nav][backButton]` foi removido do `useNavigation.ts` a pedido do dono (a prova do evento ficou registrada em `docs/registro-telas.md` e em `docs/pendencias.md`). Verificado no aparelho: valores computados `superellipse(1.3)` nos quatro pontos aplicados, folha e diálogo sem corte, indicador limpo nas cinco abas e nos quatro cantos nos dois modos (imagens de prova atualizadas na raiz), `tsc`/lint/build/Gradle limpos, modo gestos restaurado, nenhum commit.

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
- **Próxima etapa: revisão do diff da 2.3a.1 pelo dono e, depois, Fase 2.3b** — tela Início com dados falsos do repositório. Skill: `emil-design-eng`.
- **Código existente:** casca da 2.1, camada de repositório falsa da 2.2 e casca de navegação da 2.3a em `app/`. As telas da Fase 1.4 ainda são placeholders.
- **Fase 2.3a: concluída (2026-12-09).** Casca de navegação em `app/src/`: `nav/routes.ts`, `nav/useNavigation.ts`, `components/BottomNav.tsx`, `components/Screen.tsx`, `components/Sheet.tsx`, `components/Button.tsx`, `components/icons.tsx` e `App.tsx`. Barra inferior com 5 itens (Início, Estudo, Prova, Erros, Redação) com rótulos sempre visíveis, ícone cheio no selecionado, indicador ativo e alvos ≥48dp com espaçamento ≥8dp; Configurações fora da barra, pelo atalho do Início. Botão voltar: modal/folha → tela → sair, com confirmação nativa só quando há entrada não salva. Transições por `transform`/`opacity` com `prefers-reduced-motion`. Área segura recuada pelo topo e pela barra inferior. Build, typecheck e oxlint passam.

## Fase 2.3a — O que foi feito
- Plugins oficiais instalados na major 9: `@capacitor/app@9.0.2` (evento `backButton` no Android) e `@capacitor/dialog@9.0.2` (confirmação de saída com texto em português). Nenhuma mudança de configuração no `capacitor.config.ts`.
- `app/src/nav/routes.ts`: 5 rotas da barra (Início, Estudo, Prova, Erros, Redação) com rótulo curto e títulos completos (Prova Inteira, Caderno de Erros) e Configurações fora da barra.
- `app/src/nav/useNavigation.ts`: pilha de navegação, pilha de sobreposições (modal/folha/painel) e estado de entrada não salva; o `backButton` fecha a sobreposição, depois volta uma tela e só então sai do app. Sem entrada não salva, a saída é direta; com entrada não salva, `@capacitor/dialog` pergunta "Sair do app?".
- `app/src/components/BottomNav.tsx` + CSS: rótulos sempre visíveis, ícone cheio/contornado, indicador ativo, alvos ≥48dp, `aria-current` e toque com resposta <100ms.
- `app/src/components/Screen.tsx` + CSS: placeholders com o título da tela e a animação de entrada por `transform`/`opacity`; os controles de teste da casca (abrir folha, marcar/limpar entrada não salva) servem para verificar a ordem do botão voltar.
- `app/src/components/Sheet.tsx` + `Button.tsx`: folha modal com `role="dialog"` e botão principal/secundário no tokens Clareira.
- `app/src/index.css`: tokens completos de `DESIGN.md` (claro e escuro), raios, sombras, easings e a regra global de `prefers-reduced-motion`.
- Verificação no moto g35 5G, APK de debug, nos dois modos de navegação do sistema: barra de 5 itens com os rótulos e o estado selecionado; navegação Estudo → Início pelo voltar; folha abre pelo botão e é fechada pelo voltar sem sair; diálogo de confirmação só com entrada não salva, com "Continuar" mantendo o app e "Sair" fechando a activity; `adb logcat` sem erro de WebView ou de JS.
  - Navegação por gestos: insets 44dp topo / 24dp inferior; itens da barra em 844–904dp, acima do gesto.
  - Navegação por três botões: insets 43dp topo / 48dp inferior; itens da barra em 844–904dp, acima dos botões; ordem modal → tela → sair e a confirmação repetidas nesse modo. O aparelho voltou para navegação por gestos e timeout de tela normal ao fim do teste.
- Regras: nenhuma mudança de modelo de dados, de escopo ou do `capacitor.config.ts`; nenhum commit.
- Pendências: nenhuma de verificação. Os controles de teste da casca serão substituídos junto com os placeholders nas etapas 2.3b a 2.3g.

## Fase 2.2 — O que foi feito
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
