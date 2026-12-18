# Prompts da Fase 2 — Casca visual

Prompts de execução para o agente de código, um por etapa, na ordem. Cada bloco é autocontido: começa com a leitura obrigatória e as skills da etapa, e termina com o relatório e a atualização de `docs/estado-atual.md`. Caveman ativo nas etapas; desligado para o relatório do dono e avisos de segurança.

**Como usar:** copie um bloco por vez, rode a etapa inteira, confira o relatório e só então passe para a próxima. Commit sempre com autorização do dono. Ao fim da Fase 2, revisar o diff antes da Fase 3 (`docs/fases.md`, regra 5).

## Modelo por etapa (decisão do dono, 2026-12-08)

| Etapa | Modelo sugerido |
| --- | --- |
| 2.1 Capacitor + APK | MiniMax M4 (bom) |
| 2.2 Repositório + dados falsos | M4 nas interfaces/tipos; DeepSeek V4.1 Flash 1017 (médio) nas fixtures |
| 2.3 casca + 6 telas | M4 em Início, Estudo e Prova Inteira; DeepSeek nas repetitivas (Caderno de Erros, Configurações) |
| 2.4a Microanimações e feedback visual | M4 |
| 2.4b Feedback tátil e estados de rede | M4 |
| 2.5 Revisão no aparelho | premium (melhor modelo possível); M4 primeiro se o saldo apertar |

## Decisões registradas antes de rodar (2026-12-08)

1. **Local do código:** pasta `app/` na raiz do repositório (decisão do dono).
2. **Composição da navegação principal (decisão do dono):** barra inferior com **5 itens** — Início, Estudo, Prova, Erros e Redação — e **Configurações fora da barra**, acessível pelo atalho do Início. Rótulos curtos na barra (Prova, Erros) porque cada item tem ~86dp em 432dp de largura; os títulos de tela mantêm o nome completo (Prova Inteira, Caderno de Erros). Dentro do limite de 3–5 destinos da guideline (regra R2.1 de `android-design-guidelines`).

---

## Etapa 2.1 — Projeto Capacitor e APK de teste

**Modelo:** M4 · **Skills:** `capacitor-plugins`, `safe-area-handling` · **Leitura:** `PRODUCT.md`, `docs/interface-e-android.md`, `docs/fases.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md e
docs/interface-e-android.md. Aplique as skills desta etapa: capacitor-plugins (consultar
antes de editar capacitor.config.ts) e safe-area-handling, em .qoder/skills/. Se alguma
skill não existir no ambiente, avise antes de seguir. Uma decisão que não estiver em
docs/ não existe: pare e pergunte.

Etapa 2.1 — Criar o projeto Capacitor e gerar um APK de teste.
- Stack: React + Vite + TypeScript dentro do Capacitor (plataforma web, ver PRODUCT.md).
- Código em app/ (pasta nova na raiz do repositório).
- Gerar APK de debug e instalar no aparelho conectado (moto g35 5G, serial ZF525CJN7L).
- Conferir viewport-fit=cover e a área segura: inset superior/inferior, navegação por
  gestos e por três botões, com um retângulo de teste mostrando o conteúdo recuado das
  barras.
- Configurar live reload em desenvolvimento: adb reverse tcp:5173 tcp:5173 e server.url
  no capacitor.config.ts, só em desenvolvimento (docs/interface-e-android.md).
- Não reproduzir componente nativo em HTML; quando referência nativa conflitar com a
  WebView, vale a WebView.

Verificação obrigatória antes de dar por concluída: instalar o APK, adb exec-out
screencap -p, LER a imagem e corrigir o que aparecer; adb shell input keyevent 4 para o
botão voltar; adb logcat sem erros. O navegador do Qoder não substitui o aparelho.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.2 — Repositório com interface fixa e dados falsos

**Modelo:** M4 (interfaces/tipos) + DeepSeek (fixtures) · **Skills:** nenhuma obrigatória · **Leitura:** `docs/modelo-de-dados.md`, `docs/sessoes.md`, `docs/vinganca-de-erros.md`, `docs/ia-e-redacao.md`, `docs/contas-e-sync.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
docs/modelo-de-dados.md, docs/sessoes.md, docs/vinganca-de-erros.md, docs/ia-e-redacao.md
e docs/contas-e-sync.md. Uma decisão que não estiver em docs/ não existe: pare e pergunte.

Etapa 2.2 — Implementar o repositório com interface fixa e dados falsos, com os tipos
derivados do modelo de dados.
- Criar a camada de repositório com interface estável (ex.: getQuestoes(),
  registrarTentativa(), getRevisoes()) que a UI consome sem conhecer a implementação.
- Os tipos TypeScript derivam de docs/modelo-de-dados.md, sem divergir do banco:
  sessoes (uma aberta por tipo), rascunhos, tentativas (só inserção), marcacoes_questao,
  revisoes, redacoes, correcoes, configs_ia, preferencias, fila_sync, e o acervo
  compartilhado (questoes, cola_de_bolso, propostas_redacao) como pacote local.
- Dados falsos coerentes com a Fase 1: sessão aberta de estudo, revisões vencidas,
  fila do Caderno de Erros com carências, redação em rascunho e uma corrigida,
  configs de IA, preferências com idioma padrão e lembrete 18h.
- A implementação de hoje é falsa; depois é trocada pela real sem reescrever a UI.
- Não escrever UI nesta etapa; não alterar o modelo de dados.

Verificação: typecheck/build passando e os tipos exportados para a Fase 2.3.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.3a — Navegação principal, botão voltar e transições

**Modelo:** M4 · **Skills:** `android-design-guidelines` (só regras), `capacitor-keyboard`, `emil-design-eng` · **Leitura:** `DESIGN.md`, `docs/componentes-base.md`, `docs/brief-telas.md`, `docs/interface-e-android.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/brief-telas.md e docs/interface-e-android.md.
Aplique as skills desta etapa: android-design-guidelines (usar só as regras de botão
voltar, insets e alvo mínimo de 48dp; o código de exemplo é Compose e não se aplica),
capacitor-keyboard e emil-design-eng, em .qoder/skills/. Se alguma skill não existir no
ambiente, avise antes de seguir. Uma decisão que não estiver em docs/ não existe: pare e
pergunte.

Etapa 2.3a — Casca de navegação, sem conteúdo de tela (páginas placeholder com o título).
- Navegação principal: barra inferior com 5 itens — Início, Estudo, Prova, Erros e
  Redação; Configurações fora da barra, acessível pelo atalho do Início (decisão do
  dono em 2026-12-08). Rótulos curtos na barra; títulos de tela com o nome completo
  (Prova Inteira, Caderno de Erros). Seguir o componente "navegação principal" de
  docs/componentes-base.md: rótulos sempre visíveis, ícone cheio no selecionado,
  indicador ativo, alvo de toque ≥48dp por item e espaçamento ≥8dp entre alvos.
- Botão voltar do Android: primeiro fecha o que estiver aberto (modal, folha, painel);
  depois volta uma tela; só então sai do app. Confirmar saída apenas com entrada não
  salva (docs/interface-e-android.md).
- Transições por transform e opacity (emil-design-eng), respeitando
  prefers-reduced-motion; feedback de toque <100ms.
- Área segura: conteúdo sempre recuado das barras do sistema, com navegação por gestos
  e por três botões.
- Telas da Fase 1.4 entram nas etapas seguintes; aqui só a casca.

Verificação obrigatória: APK ou live reload no aparelho, adb exec-out screencap -p, LER
a imagem, corrigir layout; adb shell input keyevent 4 testando a ordem modal → tela →
sair; adb logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.3a.1 — Correções da casca (saída, folha e contorno)

**Modelo:** bom (M4) · **Skills:** `emil-design-eng` (gesto e animação), `android-design-guidelines` (só regras de voltar/insets) · **Leitura:** `docs/componentes-base.md` (seção 6), `docs/registro-telas.md`, `docs/interface-e-android.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md (seção 6, navegação principal), docs/registro-telas.md
e docs/interface-e-android.md. Aplique as skills desta etapa: emil-design-eng (gesto de
arrasto, dismissal, animação) e android-design-guidelines (apenas as regras de botão
voltar, insets e alvo de 48dp; o código de exemplo é Compose e não se aplica), em
.qoder/skills/. Se alguma skill não existir no ambiente, avise antes de seguir. Uma
decisão que não estiver em docs/ não existe: pare e pergunte.

Contexto: você está na Etapa 2.3a (casca de navegação), já concluída e verificada no
aparelho. Esta é uma rodada de correção de defeitos relatados pelo dono no uso real. Não
é fase nova e não muda o modelo de dados. A casca está em:
- app/src/App.tsx (monta Screen, BottomNav, Sheet e ConfirmDialog)
- app/src/nav/useNavigation.ts (pilhas de tela e de overlay, botão voltar, pendingExit)
- app/src/components/Sheet.tsx e Sheet.css (folha)
- app/src/components/ConfirmDialog.tsx e .css (diálogo de saída)
- app/src/components/BottomNav.tsx e .css (barra e contorno do item ativo)

Defeitos a corrigir (relatados pelo dono em 2026-12-10):

1. Diálogo de saída inconstante e com texto errado. Hoje, em useNavigation.ts, o
   backButton só abre o ConfirmDialog quando stateRef.current.dirty é true; sem entrada
   não salva o app chama exitApp() direto. O dono relata que "muitas vezes o app fecha
   direto sem exibir o diálogo". Decisão do dono (2026-12-10), que substitui a regra
   anterior de "só com entrada não salva":
   - o diálogo aparece SEMPRE que o voltar for acionado na tela-raiz, com ou sem entrada
     não salva;
   - o texto falava de entrada não salva e confundia o usuário; trocar por texto padrão:
     título "Sair do app?", mensagem "Deseja fechar o aplicativo?", botões "Cancelar"
     (secundário, com foco inicial) e "Sair" (primário);
   - registrar a mudança em docs/componentes-base.md e docs/registro-telas.md.
   O estado dirty deixa de ser lido no fluxo de saída; os controles de teste da casca
   ("Marcar/Limpar entrada não salva") continuam na tela até a 2.3b, mas não devem mais
   influenciar a saída. Investigue também se, no modo de gestos, o backButton do
   Capacitor está chegando ao JS: instrumente com log e adb logcat e confira
   android/app/src/main/AndroidManifest.xml (predictive back / enableOnBackInvokedCallback
   na API 34+) antes de concluir. O app só deve fechar depois de "Sair".

2. A folha pode ser arrastada para cima. Em Sheet.tsx, onPointerMove aplica
   `remaining * 0.2` quando o deslocamento é negativo, subindo a folha com atrito. O dono
   quer que a folha só desça: nunca transladar acima de 0. Arrastar para cima deve rolar o
   conteúdo (scrollTop, como hoje) ou não mover nada — jamais mover a folha para cima.

3. Tocar fora fecha a folha no pointerdown. Em Sheet.tsx o backdrop usa onPointerDown e
   fecha na hora, então qualquer encostada do dedo fora da folha fecha sem esperar a
   ação — e é isso que quebra o gesto de voltar lateral (o primeiro toque na borda já
   fecha). Corrija com detecção de toque: guarde o ponto inicial no pointerdown e só
   feche no pointerup se (a) o deslocamento total for menor que ~8–10 px, (b) o toque não
   tiver começado na zona de borda do gesto do sistema (cerca de 24dp de cada lateral) e
   (c) não houver arrasto em andamento. Toque iniciado na borda deve ser ignorado, para o
   gesto de voltar do sistema chegar ao backButton.

4. Arrasto só funciona a partir da folha. O dono quer arrastar a folha a partir de
   qualquer ponto da tela, inclusive no backdrop. Mova o início do gesto para o backdrop
   e aplique o translateY no painel; toque sem movimento no backdrop continua fechando.
   Mantenha o consumo de rolagem quando o gesto começar dentro da folha.

5. Corte no contorno do item ativo — causa já identificada, corrigir o desenho.
   Sintoma: falha em diagonal no canto superior direito do contorno ativo, interrompendo a
   borda verde; só com a aba Início ativa (Estudo, Prova, Erros e Redação saem limpos).
   Causa confirmada em 2026-12-10 por A/B no WebView (versão 158) via DevTools Protocol:
   `CSS.supports('corner-shape','superellipse(1.5)')` retorna true e o ::before computa
   `superellipse(1.5)` — a propriedade É suportada e renderiza (o perfil do canto difere de
   `round` em ~11 px na captura). Forçando `corner-shape: round` o canto sai limpo; com
   `superellipse(1.5)` e com `superellipse(2)` aparece a falha; a aba Estudo ativa, no
   mesmo instante, sai limpa. É um artefato de renderização do arco superelíptico que
   depende da posição subpixel do primeiro item, não do CSS da barra.
   O contorno é o ::before de .bottom-nav__item em app/src/components/BottomNav.css
   (borda 2px, border-radius 22px, corner-shape: superellipse(1.5), inset: 0 -6px).
   Tente, nesta ordem, mantendo `border-radius: 22px` e a aparência aprovada:
   (a) deslocar a geometria por fração de pixel — raio 21px/23px ou inset -5.5px — para
       sair da posição que dispara a falha;
   (b) trocar `border: 2px solid` por `box-shadow: inset 0 0 0 2px` (mesmo visual, evita a
       junção do arco com a borda);
   (c) isolar em camada própria com `transform: translateZ(0)` ou
       `will-change: transform` no ::before;
   (d) se nada funcionar, voltar o canto para `round` — registre no relatório e avise o
       dono, porque isso abandona a curvatura contínua que ele pediu.
   Não use clip-path nem overlay SVG para a curva (decisão do dono); se a única correção
   for outro mecanismo, pare e pergunte. Prova final: print ampliado do contorno ativo em
   TODAS as cinco abas, sem falha e sem conflito com os rótulos.

6. Curvatura mais acentuada — testar e mostrar a comparação ao dono (decisão do dono,
   2026-12-10). O `superellipse(1.5)` renderiza, mas o efeito ficou sutil; o dono quer mais
   squircle. Antes de fechar, teste no aparelho estes candidatos em
   .bottom-nav__item::before, um por vez e sempre no mesmo estado (aba Início ativa):
   `squircle` (equivale a `superellipse(2)`) e `superellipse(2.5)`. Não passar de 2.5
   (vira retângulo).
   Capture, para cada candidato, o mesmo recorte ampliado do item ativo (no print
   1080x2400 da barra, cerca de x 25..290 e y 2125..2325) e monte uma comparação lado a
   lado: `round` (referência), `superellipse(1.5)` (estado atual), `superellipse(2)` e
   `superellipse(2.5)`. Entregue essa imagem ao dono e espere ele escolher o valor; não
   escolha sozinho nem altere o arquivo antes da escolha.
   Ordem: teste os expoentes ANTES de corrigir o corte do item 5, porque a falha pode
   mudar de posição com a curva nova. Depois da escolha, aplique o valor em
   .bottom-nav__item::before e atualize docs/componentes-base.md (seção 6) e
   docs/estado-atual.md.

Cuidados:
- Não reintroduzir o botão "Fechar". O fechamento é por arrasto, toque fora, Escape
  (desktop) e voltar do Android, todos pela mesma saída animada (data-state).
- Só animar transform e opacity; respeitar prefers-reduced-motion.
- Manter o gesto interrompível: setPointerCapture e ignorar segundo dedo.

Verificação obrigatória (aparelho moto g35 5G, adb por Wi-Fi ou USB):
- Build limpo: npx tsc -b, npm run lint, npm run build; instalar o APK de debug.
- Testar nos DOIS modos de navegação e restaurar o modo original depois:
  adb shell cmd overlay enable com.android.internal.systemui.navbar.gestural |
  com.android.internal.systemui.navbar.threebutton e adb shell settings put secure
  navigation_mode 2 | 0.
- Folha: abre animada; arrasto para cima NÃO move; arrasto para baixo (a partir do
  backdrop e de dentro da folha) fecha animado; arrasto curto volta; arrasto rápido
  fecha; toque fora fecha; encostar o dedo na borda NÃO fecha.
- Voltar: no modo de três botões o botão voltar fecha a folha (sem sair do app) e, na
  raiz, abre o diálogo; no modo de gestos, o deslize lateral fecha a folha e, na raiz,
  abre o diálogo — repetir várias vezes seguidas para provar que o diálogo é consistente
  e conferir na tela que o texto é o padrão ("Sair do app?" / "Deseja fechar o
  aplicativo?" / "Cancelar" / "Sair"), sem menção a entrada não salva. adb logcat sem erro
  e sem exception.
- Contorno: comparação lado a lado (`round`, `1.5`, `2`, `2.5`) entregue ao dono, valor
  escolhido aplicado, e print ampliado do contorno ativo em todas as cinco abas, sem o
  corte e sem conflito com os rótulos.
- Sempre adb exec-out screencap -p e LER as imagens; o navegador do Qoder não substitui
  o aparelho.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md e anote em docs/registro-telas.md a causa de
cada defeito e a correção (a próxima etapa lê esse arquivo). Não faça commit.
```

---

## Etapa 2.3b — Tela Início

**Modelo:** M4 · **Skills:** `emil-design-eng` · **Leitura:** seção 1 do `docs/brief-telas.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/registro-telas.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/registro-telas.md e a seção 1 (Início) de
docs/brief-telas.md — ela é a especificação da tela: quem chega, tarefa principal,
hierarquia, ação principal, estados e limites. Aplique emil-design-eng (feedback de
toque). Se uma decisão não estiver em docs/, pare e pergunte.

Etapa 2.3b — Implementar a tela Início com os dados falsos do repositório (2.2).
- Hierarquia do brief: bloco de revisões como único destaque orgânico da tela
  (radius-organic de DESIGN.md); sessão em andamento em superfície simples e regular;
  atalhos de ação (Iniciar estudo, Prova Inteira, Caderno de Erros, Redação,
  Configurações) em alvos ≥48dp.
- Toggle Semana Tranquila ↔ Modo Sobrevivência conforme docs/componentes-base.md.
- Estados: sem sessão aberta, sessão aberta (rascunho retomável), revisões vencidas,
  Modo Sobrevivência ativo.
- Consumir só tokens semânticos de DESIGN.md; componente "card" e "botão" de
  docs/componentes-base.md. No máximo um destaque orgânico; não é dashboard.
- Esta é a primeira tela real: substitua o placeholder atual (app/src/components/
  Screen.tsx), mantendo a casca de navegação, a folha e a confirmação de saída como
  estão. Use os componentes em app/src/components/ e a navegação em app/src/nav/ como
  referência de estrutura; não os reescreva.
- Não repita os erros listados em docs/registro-telas.md (seção "Erros já corrigidos").

Verificação obrigatória: APK ou live reload no aparelho, adb exec-out screencap -p, LER
a imagem e corrigir (texto cortado, toque <48dp, contraste, elemento sob a barra);
keyevent 4; logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md e anote em docs/registro-telas.md o caminho
do arquivo da tela, os erros encontrados e as correções feitas (as próximas etapas
leem esse arquivo). Não faça commit.
```

---

## Etapa 2.3c — Tela Estudo

**Modelo:** M4 · **Skills:** `emil-design-eng`, `react-best-practices` · **Leitura:** seção 2 do `docs/brief-telas.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/sessoes.md`, `docs/dados-e-acervo.md`, `docs/interface-e-android.md`, `docs/registro-telas.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/sessoes.md, docs/dados-e-acervo.md,
docs/interface-e-android.md, docs/registro-telas.md e a seção 2 (Estudo) de
docs/brief-telas.md — especificação da tela. Aplique emil-design-eng e
react-best-practices (controle de re-renderização e bundle nas listas). Se uma decisão
não estiver em docs/, pare e pergunte.

Etapa 2.3c — Implementar a tela Estudo com dados falsos do repositório (2.2).
- Filtros no topo (tipo, ano/edição, disciplinas, tópicos, idioma do texto, modo de
  seleção) em contêiner regular e alinhado.
- Lista de questões em item de lista de docs/componentes-base.md (ícone opcional,
  texto principal, auxiliar à direita, chevron só com detalhe, dividor com border).
- Enunciado em destaque; alternativas alinhadas, SEM arcos ao redor de cada item —
  tela densa regular (One Clearing Rule: nesta tela, nenhum destaque orgânico).
- Estados: filtros vazios e preenchidos, carregando (skeleton inline), vazio, resposta
  em rascunho, resposta concluída, marcação de erro pendente.
- Encerramento: salvar e sair / concluir / abandonar (docs/sessoes.md).
- Sessão pelo repositório falso: `getQuestoes(filtros)`, `criarSessao`, `atualizarSessao`
  (grave `ordem_questoes` e a posição), `getRascunhoSessao`, `salvarRascunhoSessao`,
  `concluirSessao` e `abandonarSessao`. No máximo uma sessão de estudo aberta; retomar
  pelo Início continua na mesma questão, ordem e versão do acervo. Sessão sem nenhuma
  resposta não é abandonada.
- Questões sem classificação confirmada não entram em sessões aleatórias nem no Modo
  Sobrevivência, mas podem aparecer na Prova Inteira (docs/dados-e-acervo.md).
- Crie `app/src/components/Estudo.tsx` + `Estudo.css`, com a mesma organização de
  arquivos de `Inicio.tsx` + `Inicio.css` (componente + CSS), **sem copiar o layout nem o
  visual do Início**. Ligue a rota `estudo` em `app/src/components/Screen.tsx`; os
  controles de teste do placeholder de Estudo saem junto. Mantenha a casca, a folha, a
  confirmação de saída e o seletor temporário de cenários do Início em Configurações
  (`DevEstadoInicio.tsx`, esse sai na 2.3g).
- Para conferir os estados, use ajustes temporários no mock ou um controle de teste
  temporário, no padrão do seletor de Configurações; restaure o mock padrão antes do APK
  final e registre o controle em docs/estado-atual.md, docs/registro-telas.md e
  docs/pendencias.md, com a etapa de remoção.
- Alvos de toque ≥48dp; feedback de toque <100ms.
- Use o Início **apenas como inspiração de engenharia** (organização de arquivos,
  carregamento no `useEffect`, tratamento de erro, acessibilidade, alvos de toque) — não
  como referência de composição visual. O Estudo segue a hierarquia própria do brief:
  tela densa e regular, filtros no topo, lista de questões e questão em foco; **não
  reproduza a saudação, o card orgânico de revisões, a seção de sessões nem os atalhos do
  Início**. Reutilize só os componentes-base documentados em docs/componentes-base.md
  (`Button`, `Card`, item de lista, `Skeleton`, `Toggle`) e os que já existem em
  app/src/components/ (`Sheet`, `icons`); não reescreva a navegação da casca.
- Não repita os erros listados em docs/registro-telas.md (seção "Erros já corrigidos").

Verificação obrigatória (moto g35 5G, APK de debug; fluxo em docs/interface-e-android.md):
- Build limpo: npx tsc -b, npm run lint, npm run build; instalar o APK de debug.
- adb exec-out screencap -p (no Windows via `cmd /c`) e LER as imagens; corrigir texto
  cortado, alvo <48dp, contraste e elemento sob a barra.
- Conferir os estados no aparelho e o voltar (`keyevent 4`): a sessão em rascunho
  continua retomável na mesma questão.
- logcat filtrado pelo PID sem erro de JS/crash.
- Mock restaurado e controle temporário removido ou documentado antes do APK final.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md e anote em docs/registro-telas.md o caminho
do arquivo da tela e os erros encontrados/corrigidos. Não faça commit.
```

---

## Etapa 2.3d — Tela Prova Inteira

**Modelo:** M4 · **Skills:** `emil-design-eng` · **Leitura:** seção 3 do `docs/brief-telas.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/sessoes.md`, `docs/dados-e-acervo.md`, `docs/registro-telas.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/sessoes.md, docs/dados-e-acervo.md,
docs/registro-telas.md e a seção 3
(Prova Inteira) de docs/brief-telas.md — especificação da tela. Aplique emil-design-eng.
Se uma decisão não estiver em docs/, pare e pergunte.

Etapa 2.3d — Implementar a tela Prova Inteira com dados falsos do repositório (2.2).
- Escolha do dia (1º: posições 1–90, 330 min; 2º: 91–180, 300 min) e cronômetro com
  posição (ex.: 12/90) no cabeçalho.
- Questão em contêiner regular, alternativas alinhadas — tela densa, sem destaque
  orgânico.
- Questões anuladas na posição original, com aviso e botão de avançar, sem tentativa
  de resposta (docs/dados-e-acervo.md).
- Controles do cronômetro (decisão do dono na 1.4): opção para esconder o cronômetro,
  disponível na criação ou durante a prova; opção escondida que pausa o cronômetro e
  bloqueia a questão — a questão não fica visível até despausar.
- Estados: em andamento com tempo, cronômetro escondido, pausado com questão
  bloqueada, tempo esgotado (finaliza com o preenchido), concluída, abandonada.
- Só questões objetivas.
- Use a tela anterior **só como inspiração de engenharia** (organização de arquivos,
  carregamento de dados, tratamento de erro, acessibilidade, alvos de toque); não copie a
  composição visual dela. A hierarquia desta tela vem da seção correspondente de
  docs/brief-telas.md. Reutilize os componentes-base e tokens de
  docs/componentes-base.md; não reescreva a navegação da casca.
- Não repita os erros listados em docs/registro-telas.md (seção "Erros já corrigidos").

Verificação obrigatória: APK ou live reload no aparelho, adb exec-out screencap -p, LER
a imagem e corrigir; testar ocultar/pausar/despausar no aparelho; keyevent 4; logcat
sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md e anote em docs/registro-telas.md o caminho
do arquivo da tela e os erros encontrados/corrigidos. Não faça commit.
```

---

## Etapa 2.3e — Tela Caderno de Erros

**Modelo:** DeepSeek V4.1 Flash 1017 · **Skills:** `emil-design-eng`, `react-best-practices` · **Leitura:** seção 4 do `docs/brief-telas.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/vinganca-de-erros.md`, `docs/registro-telas.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/vinganca-de-erros.md, docs/registro-telas.md e
a seção 4 (Caderno de
Erros) de docs/brief-telas.md — especificação da tela. Aplique emil-design-eng e
react-best-practices (listas). Se uma decisão não estiver em docs/, pare e pergunte.

Etapa 2.3e — Implementar a tela Caderno de Erros com dados falsos do repositório (2.2).
- Lista de itens de erro: marcações (várias por questão), próxima revisão, acertos
  consecutivos; item de lista com mergeDescendants (ícone + texto + subtítulo em uma
  unidade de foco).
- A pessoa SEMPRE marca o motivo do erro (Atenção/Conta, Conteúdo,
  Distrator/Interpretação); não há sugestão automática da IA sobre a origem
  (docs/vinganca-de-erros.md: a IA sugere marcações na sessão, mas a origem é da
  pessoa).
- Estados: fila vazia, em revisão, fora da fila (2 acertos consecutivos em sessões
  distintas), sem classificação.
- Carências visíveis conforme docs/vinganca-de-erros.md (10d / 21d, intervalos
  21→45→90d, Chute Certo 14d; com várias marcações, a maior carência vale).
- Tela densa: contêineres regulares, sem destaque orgânico; alvos ≥48dp.
- Use a tela anterior **só como inspiração de engenharia** (organização de arquivos,
  carregamento de dados, tratamento de erro, acessibilidade, alvos de toque); não copie a
  composição visual dela. A hierarquia desta tela vem da seção correspondente de
  docs/brief-telas.md. Reutilize os componentes-base e tokens de
  docs/componentes-base.md; não reescreva a navegação da casca.
- Não repita os erros listados em docs/registro-telas.md (seção "Erros já corrigidos").

Verificação obrigatória: APK ou live reload no aparelho, adb exec-out screencap -p, LER
a imagem e corrigir; keyevent 4; logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md e anote em docs/registro-telas.md o caminho
do arquivo da tela e os erros encontrados/corrigidos. Não faça commit.
```

---

## Etapa 2.3f — Tela Redação

**Modelo:** M4 · **Skills:** `capacitor-keyboard`, `emil-design-eng` · **Leitura:** seção 5 do `docs/brief-telas.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/ia-e-redacao.md`, `docs/registro-telas.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/ia-e-redacao.md, docs/registro-telas.md e a
seção 5 (Redação) de
docs/brief-telas.md — especificação da tela. Aplique capacitor-keyboard (campo longo
nunca escondido pelo teclado) e emil-design-eng. Se uma decisão não estiver em docs/,
pare e pergunte.

Etapa 2.3f — Implementar a tela Redação (Esqueleto Guiado e Completa) com dados falsos
do repositório (2.2).
- Título da proposta (ou tema livre); área de texto longa com salvamento automático,
  testada com o teclado virtual: o campo em edição nunca pode ficar escondido.
- Aviso de confirmação antes do enviar: limpo, visualmente direto, com pouco texto,
  informando que a redação não poderá ser editada depois (decisão do dono na 1.4).
- Após enviada: texto bloqueado; escrever de novo = criar outra redação.
- Painel de correções das IAs com notas por competência (C1–C5), aviso "n de m IAs",
  divergência alta quando duas IAs diferem >80 pontos numa competência; no Esqueleto,
  parcial x/600 só com C2, C3 e C5 (docs/ia-e-redacao.md).
- Estados: rascunho (editável), enviada (bloqueada), corrigida (parcial ou final).
- Dados falsos suficientes: um rascunho, uma enviada, uma corrigida.
- Use a tela anterior **só como inspiração de engenharia** (organização de arquivos,
  carregamento de dados, tratamento de erro, acessibilidade, alvos de toque); não copie a
  composição visual dela. A hierarquia desta tela vem da seção correspondente de
  docs/brief-telas.md. Reutilize os componentes-base e tokens de
  docs/componentes-base.md; não reescreva a navegação da casca.
- Não repita os erros listados em docs/registro-telas.md (seção "Erros já corrigidos").

Verificação obrigatória: APK ou live reload no aparelho, adb exec-out screencap -p, LER
a imagem e corrigir; abrir o teclado no campo longo e confirmar que não cobre o texto;
testar o aviso de confirmação; keyevent 4; logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md e anote em docs/registro-telas.md o caminho
do arquivo da tela e os erros encontrados/corrigidos. Não faça commit.
```

---

## Etapa 2.3g — Tela Configurações

**Modelo:** DeepSeek V4.1 Flash 1017 · **Skills:** `capacitor-keyboard`, `emil-design-eng` · **Leitura:** seção 6 do `docs/brief-telas.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/ia-e-redacao.md`, `docs/contas-e-sync.md`, `docs/registro-telas.md`

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/ia-e-redacao.md, docs/contas-e-sync.md,
docs/registro-telas.md e a
seção 6 (Configurações) de docs/brief-telas.md — especificação da tela. Aplique
capacitor-keyboard e emil-design-eng. Se uma decisão não estiver em docs/, pare e
pergunte.

Etapa 2.3g — Implementar a tela Configurações com dados falsos do repositório (2.2).
- Seções gerais: Preferências, Sincronização e Conta; mais a seção IA com duas
  subseções — chat (até 3 modelos) e banca de redação (até 4 modelos), cada uma com
  endpoint, chave, ID do modelo, nome de exibição, ativação e ordem
  (docs/ia-e-redacao.md).
- Em Preferências: idioma padrão e hora do lembrete (padrão 18h). Toggle Modo
  Sobrevivência (mesmo estado do Início, preferencias.modo_sobrevivencia).
- Conta: sair da conta, Exportar meus dados e Excluir conta com confirmação (docs/contas-e-sync.md).
  Campos com rótulo visível sempre (docs/componentes-base.md, campo).
- Estados: modelo configurado e inativo, chave pendente no Keystore, sincronização
  salvo/pendente.
- Tela densa: contêineres regulares, sem destaque orgânico; alvos ≥48dp.
- Use a tela anterior **só como inspiração de engenharia** (organização de arquivos,
  carregamento de dados, tratamento de erro, acessibilidade, alvos de toque); não copie a
  composição visual dela. A hierarquia desta tela vem da seção correspondente de
  docs/brief-telas.md. Reutilize os componentes-base e tokens de
  docs/componentes-base.md; não reescreva a navegação da casca.
- Não repita os erros listados em docs/registro-telas.md (seção "Erros já corrigidos").

Verificação obrigatória: APK ou live reload no aparelho, adb exec-out screencap -p, LER
a imagem e corrigir; testar teclado nos campos; keyevent 4; logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md e anote em docs/registro-telas.md o caminho
do arquivo da tela e os erros encontrados/corrigidos. Não faça commit.
```

---

## Etapa 2.4a — Microanimações e feedback visual

**Modelo:** M4 · **Skills:** `emil-design-eng`, `android-design-guidelines`, `react-best-practices` · **Leitura:** `DESIGN.md`, `docs/componentes-base.md`, `docs/registro-telas.md`, `docs/interface-e-android.md`, `docs/estado-atual.md`

Subetapa criada em 2026-12-18 (decisão do dono: subdividir a 2.4 para ter uma etapa dedicada a microanimações e feedback visual em todas as telas, que hoje têm quase nenhuma animação).

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
DESIGN.md, docs/componentes-base.md, docs/registro-telas.md e docs/interface-e-android.md.
Aplique as skills desta etapa: emil-design-eng (movimento e microinterações),
android-design-guidelines (feedback de toque e alvos) e react-best-practices, em
.qoder/skills/. Se alguma skill não existir no ambiente, avise antes de seguir. Uma
decisão que não estiver em docs/ não existe: pare e pergunte.

Etapa 2.4a — Microanimações e feedback visual em todas as telas já construídas (2.3a a 2.3g).
- Faça um inventário curto, no relatório, do que existe hoje em cada tela/componente e do
  que falta antes de editar: feedback de toque (:active), transições de estado, abertura e
  fechamento de folhas/sheets/diálogos/toast, expansão/recolhimento (edições anteriores,
  tópicos, listas, blocos), seleção de chips/alternativas/segmentos/toggles, barras de
  progresso e pulso dos skeletons existentes.
- Aplique microinterações com propósito (sem enfeite): feedback de toque por
  transform/opacity em <100 ms; transições de estado por cor/contorno em 120–160 ms;
  entrada/saída de camadas suspensas por transform/opacity em 160–300 ms com
  data-state (nunca keyframes só de entrada em overlays, docs/registro-telas.md);
  expansão/recolhimento sem saltos de layout perceptíveis; barras com preenchimento
  animado quando fizer sentido.
- Só anime transform e opacity (mais cor/contorno já existentes); não anime width,
  height, top/left nem box-shadow além do necessário para :active.
- Respeite `prefers-reduced-motion` em tudo (estado estático equivalente, sem sumir com
  conteúdo nem quebrar a saída de overlays).
- **Não reintroduza** a transição de entrada de tela (`screen__enter`) nem qualquer fade
  da BottomNav ao trocar de aba/tela: o dono removeu em 2026-12-10
  (docs/registro-telas.md). Sem novos tokens fora de DESIGN.md; sem mudar escopo,
  contrato do repositório, dados ou regras de negócio; sem adicionar Haptics (fica na 2.4b).
- Alvos de toque continuam ≥48dp; `hover` só em `(hover: hover) and (pointer: fine)`;
  `touch-action: manipulation` nos controles; `aria-*` e foco preservados.
- Re-renderização: animações por classe/estado, sem timers globais desnecessários;
  listas longas (Estudo, Caderno de Erros) sem animar dezenas de nós ao mesmo tempo.

Verificação obrigatória (mudança de UI): APK no aparelho, reproduzir pelo menos um
estado animado de cada tela tocada, `adb exec-out screencap -p`, LER as imagens e corrigir
o que aparecer; conferir movimento reduzido com `adb shell settings put global
animator_duration_scale 0` (e reabrir o app) e restaurar para 1; `adb shell input keyevent 4`;
`adb logcat` sem erros; `npx tsc -b`, `npm run lint` e `npm run android:debug` limpos.

Ao final: relatório com skills aplicadas, inventário do antes/depois, arquivos alterados,
regras checadas e pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.4b — Feedback tátil e estados de rede

**Modelo:** M4 · **Skills:** `capacitor-plugins` (Haptics), `emil-design-eng`, `react-best-practices` · **Leitura:** `docs/interface-e-android.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/contas-e-sync.md`

Subetapa criada em 2026-12-18 ao subdividir a 2.4 (decisão do dono).

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
docs/interface-e-android.md, DESIGN.md, docs/componentes-base.md e docs/contas-e-sync.md.
Aplique as skills desta etapa: capacitor-plugins (consultar antes de editar
capacitor.config.ts e para Haptics), emil-design-eng e react-best-practices, em
.qoder/skills/. Se alguma skill não existir no ambiente, avise antes de seguir. Uma
decisão que não estiver em docs/ não existe: pare e pergunte.

Etapa 2.4b — Implementar feedback tátil e estados de rede em toda a casca já construída
(2.3a a 2.3g).
- Haptics: vibração discreta em confirmações relevantes (docs/interface-e-android.md);
  a troca Semana Tranquila ↔ Modo Sobrevivência já está no Início — adicionar o
  feedback nela.
- Atualização otimista: resposta, marcação de erro e salvar configuração refletem na
  hora, sem esperar a "rede" (falsada no repositório).
- Skeletons no lugar de spinners que bloqueiam a tela: usar o componente skeleton de
  docs/componentes-base.md nos pontos de carregamento das telas que ainda não têm
  (o pulso dos skeletons existentes fica na 2.4a quando aplicável).
- Indicador discreto de sincronização: salvo / pendente, com ação "tentar sincronizar"
  (docs/contas-e-sync.md); nunca descartar dado local.
- Re-renderização: listas (Estudo, Caderno de Erros) controladas (react-best-practices).
- Não reintroduza a transição de entrada de tela nem fade da BottomNav (removidos pelo
  dono); movimento novo de feedback de toque fica na 2.4a.

Verificação obrigatória: APK no aparelho, adb exec-out screencap -p durante o
carregamento (Ler a imagem do skeleton), tocar nos controles e sentir a vibração,
adb logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md. Não faça commit.
```

---

## Etapa 2.5 — Revisão da sensação no aparelho

**Modelo:** premium (melhor modelo possível) · **Skills:** `impeccable` — `/impeccable critique`, `/impeccable distill`, `/impeccable quieter` nas telas densas (Estudo, Prova Inteira) · **Leitura:** todos os arquivos da Fase 2

```
Leia antes de começar: AGENTS.md, documentacao.md, docs/fases.md, docs/estado-atual.md,
PRODUCT.md, DESIGN.md, docs/componentes-base.md, docs/brief-telas.md,
docs/interface-e-android.md e os demais arquivos da Fase 2 em docs/fases.md. Aplique a
skill impeccable com os comandos /impeccable critique, /impeccable distill e
/impeccable quieter nas telas densas (Estudo, Prova Inteira); se a skill não existir no
ambiente ou os comandos não rodarem, avise antes de seguir. Uma decisão que não estiver
em docs/ não existe: pare e pergunte.

Etapa 2.5 — Revisar a sensação de uso no aparelho real e ajustar.
- Testar no aparelho (moto g35 5G): área segura com navegação por gestos e por três
  botões; teclado em campos longos (Redação, Configurações) sem esconder o campo;
  botão voltar na ordem modal → tela → sair; transições e feedback de toque.
- Rodar o critique/quieter nas telas densas e ajustar o que a crítica indicar, sem
  reabrir direção visual nem criar tokens fora de DESIGN.md.
- Cobrir todas as telas da 2.3a a 2.3g com dados falsos.
- Verificação de cada ajuste: adb exec-out screencap -p, LER a imagem, corrigir;
  keyevent 4; logcat sem erros.

Ao final: relatório com skills aplicadas, arquivos alterados, regras checadas e
pendências; atualize docs/estado-atual.md; revisar o diff da fase com o dono antes da
Fase 3. Não faça commit sem autorização.
```
