# Plano de fases e níveis de modelo

Esta seção descreve como construir, não o que o app faz. É uma proposta: pode ser revista no outro chat de planejamento.

Cada fase indica quais arquivos de `docs/` ler antes de começar, além do `documentacao.md`.

## Níveis de modelo

Todos os modelos usados no projeto são gratuitos. O que muda é a capacidade e a cota disponível, então o trabalho é dividido em três níveis:

- **Melhor modelo possível** — o modelo mais forte a que houver acesso na hora. Usar onde errar custa caro: arquitetura, design system, revisão de código crítico, algoritmo de revisão, prompts de correção. A cota é menor: usar em etapas curtas e revisões, não no trabalho do dia a dia.
- **Modelo bom** — modelo sólido de código, com cota razoável. É o padrão para implementar as fases.
- **Modelo médio** — modelo rápido e com cota folgada. Para tarefas mecânicas: scripts, renomeações, ajustes repetitivos, geração em lote do pipeline e classificação de questões.

Referência de capacidade da linha do Claude, em dezembro de 2026: Fable 5.2 > Opus 5.5 > Sonnet 5.5 > Haiku 5.5. A documentação anterior usava Opus nas revisões críticas e Sonnet na implementação; a substituição mantém essa proporção: Opus → melhor modelo possível, Sonnet → modelo bom, Haiku e agente gratuito → modelo médio.

Os nomes concretos dos modelos podem mudar; vale o nível, não o nome.

## Fase 0 — Planta e fundação · Concluída
- 0.1 Planta: escopo, usuários e funções principais. Fechado.
- 0.2 Dados: modelo completo e lista de tipos do repositório congelada.
- 0.3 Acesso: Auth com cadastro aberto, RLS por usuário (`usuario_id = auth.uid()`) e vários aparelhos por conta, com as regras de sincronização, exportação e exclusão de dados (LGPD) definidas. As políticas de RLS por tabela serão escritas junto com o schema, na Fase 3.1, porque dependem das tabelas reais.
- 0.4 Pendências de Fase 0: encerradas. Dataset e vagas de IA não são mais pendências.
- Critério de saída atendido: lista de tipos congelada. A Fase 1 e a Fase 2 podem começar.

## Fase 1 — Direção visual e design system · Melhor modelo possível
Ler: `docs/interface-e-android.md`, `docs/pendencias.md`.
- 1.0 `/impeccable init`: gravar o contexto do produto em `PRODUCT.md` (quem usa, tarefa principal, sensação, plataforma = web na WebView do Capacitor). O init não escolhe direção visual e não cria `DESIGN.md`.
- 1.1 Propor 3 direções de identidade e escolher uma. Skill: `frontend-design`.
- 1.2 `/impeccable new-work`: expandir a direção escolhida em `DESIGN.md`, com a estrutura dos tokens (cores, tipografia, espaçamento, raios, sombras, tema claro e escuro). Os valores são decididos aqui, não antes.
- 1.3 Definir componentes-base (botão, card, item de lista, campo, toggle, navegação principal, skeleton) com estados e alvos de toque de no mínimo 48dp.
- 1.4 `/impeccable shape` por tela: brief de hierarquia e ação principal de cada tela (Início, Estudo, Prova Inteira, Caderno de Erros, Redação, Configurações). O shape não escolhe direção visual nem escreve código.
- Modelo: melhor modelo possível.
- Saída: `PRODUCT.md` + `DESIGN.md` (tokens e regras) usados por todas as telas seguintes.

## Fase 2 — Casca visual · Modelo bom, com revisão no melhor
Ler: `PRODUCT.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/interface-e-android.md`, `docs/modelo-de-dados.md`, `docs/sessoes.md`, `docs/vinganca-de-erros.md`, `docs/ia-e-redacao.md`, `docs/contas-e-sync.md`.
- 2.1 Criar o projeto Capacitor e gerar um APK de teste. Conferir `viewport-fit=cover` e a área segura. Fazer isso já aqui, para validar no celular real. Skills: `capacitor-plugins`, `safe-area-handling`.
- 2.2 Implementar o repositório com interface fixa e dados falsos, com os tipos derivados do modelo de dados.
- 2.3 Implementar a navegação principal, o comportamento do botão voltar, transições e as telas da fase 1.4 com dados falsos. Skills: `android-design-guidelines` (regras), `capacitor-keyboard`, `emil-design-eng`. Em 2026-12-08 a etapa foi dividida em 2.3a a 2.3g para caber um bloco por vez no agente de código gratuito; os blocos autocontidos de cada uma estão em `docs/prompts-fase-2.md`.
  - 2.3a Casca de navegação: barra de 5 itens (Início, Estudo, Prova, Erros, Redação), Configurações fora da barra pelo atalho do Início, botão voltar (modal/folha/painel → tela → sair), transições e área segura. Telas placeholder com o título. Concluída em 2026-12-09.
  - 2.3b Tela Início. Concluída em 2026-12-10; polimentos até a oitava rodada em 2026-12-11.
  - 2.3c Tela Estudo.
  - 2.3d Tela Prova Inteira.
  - 2.3e Tela Caderno de Erros.
  - 2.3f Tela Redação.
  - 2.3g Tela Configurações.
- 2.4 Implementar feedback tátil e microanimações. Em 2026-12-18 a etapa foi subdividida em **2.4a e 2.4b** (decisão do dono) para ter uma etapa dedicada a microanimações e feedback visual em todas as telas, que hoje têm quase nenhuma animação.
  - 2.4a **Microanimações e feedback visual em todas as telas** (2.3a a 2.3g): feedback de toque (`:active` por `transform`/`opacity`, <100 ms), transições de estado (cor/contorno 120–160 ms), entrada/saída de folhas, diálogos, sheets e toast, expansão/recolhimento (edições, tópicos, listas), seleção de chips/alternativas/toggles, barras de progresso e pulso de skeletons. Só `transform`/`opacity` (e cor/contorno já existentes), sem novos tokens fora de `DESIGN.md`, sem reintroduzir a transição de entrada de tela nem fade da `BottomNav` removidos pelo dono (`docs/registro-telas.md`), respeitando `prefers-reduced-motion`. Skills: `emil-design-eng`, `android-design-guidelines`, `react-best-practices`.
  - 2.4b **Feedback tátil e estados de rede**: Haptics em confirmações relevantes (incluindo a troca Semana Tranquila ↔ Modo Sobrevivência no Início), atualização otimista (resposta, marcação de erro e salvar configuração sem esperar a “rede”), skeletons nos pontos de carregamento e indicador discreto de sincronização (salvo/pendente, com “tentar sincronizar”), além de re-renderização controlada em listas. Skills: `capacitor-plugins` (Haptics), `emil-design-eng`, `react-best-practices`.
- 2.5 Revisar a sensação no aparelho e ajustar: área segura, teclado em campos longos e botão voltar. Skill: `impeccable`.
- 2.1 a 2.4: modelo bom. Se travar, subir para o melhor modelo possível.
- Revisão 2.5: melhor modelo possível.
- Duração prevista: 1 a 2 dias.

## Fase 3 — Infraestrutura · Concluída (2026-12-18)
Ler: `docs/contas-e-sync.md`, `docs/dados-e-acervo.md`, `docs/modelo-de-dados.md`.
- 3.1 Criar o projeto Supabase (plano Free, região São Paulo `sa-east-1`), o schema completo (incluindo `sessoes`, o rascunho de sessão e as marcações pessoais) e as políticas de RLS por tabela. **Concluída (2026-12-17)**, revisada e aplicada com `sync_lww`, locks, checks, grants e RLS.
- 3.2 Configurar Auth com cadastro aberto (signup público ativado) e recuperação de senha por e-mail. **Concluída (2026-12-17)** (Email ativo, senha mín. 8, OTP/magic link e login anônimo desativados; Google Sign-In pode ser adicionado até a Fase 5 sem retrabalho).
- 3.3 Definir hospedagem do acervo versionado no **GitHub Releases** (decisão de 2026-12-18, substituindo Cloudflare R2: grátis, sem cartão, até 2 GB/arquivo e sem cota mensal de egress; primeira release `acervo-v1` será publicada na Fase 4.6). **Concluída (2026-12-18)**.
- 3.4 Configurar a rotina semanal de ping no GitHub Actions para evitar a pausa por inatividade (7 dias) do plano Free. **Concluída (2026-12-17)** (`.github/workflows/supabase-ping.yml`, executada e aprovada).
- Agente: modelo médio para 3.2 a 3.4; schema no modelo bom.
- Revisão das políticas de acesso (3.1): melhor modelo possível, porque erro aqui vaza dados.

## Fase 4 — Pipeline de dados · Modelo médio
Ler: `docs/dados-e-acervo.md`.
- 4.1 Extrair as questões dos dados brutos de `public/` do `yunger7/enem-api` (anos 2009–2023), na ordem do caderno azul, com as variantes de inglês e espanhol.
- 4.2 Montar a taxonomia fechada a partir da Matriz de Referência do INEP.
- 4.3 Classificar cada questão dentro da taxonomia, com validação de schema e repetição automática em caso de JSON inválido. Questões sem correspondência vão para revisão manual.
- 4.4 Gerar a Cola de Bolso inicial, com revisão por amostragem humana.
- 4.5 Gerar as imagens WebP e marcar o status de anulada por questão.
- 4.6 Empacotar a versão do acervo e publicar como release no GitHub Releases (tag `acervo-vX`).
- Fora do escopo desta fase na primeira versão: reaplicações, apostila de redação e texto completo das propostas.
- Geração em lote: modelo médio. Essa é a fase que mais economiza.
- Scripts: modelo médio.
- Saída: acervo versionado pronto para o app.

## Fase 5 — Banco local e sincronização · Modelo bom na lógica crítica
Ler: `docs/contas-e-sync.md`, `docs/dados-e-acervo.md`, `docs/sessoes.md`, `docs/modelo-de-dados.md`.
- 5.1 Implementar o Dexie com metadados e dados do usuário, e as imagens no sistema de arquivos do Capacitor. Skill: `capacitor-plugins` (Filesystem).
- 5.2 Implementar o download do acervo no primeiro uso e as atualizações sem novo APK.
- 5.3 Implementar o envio de `tentativas` (só inserção), a sincronização de dados editáveis por `updated_at`, a fila offline, o aviso de pendência e a sincronização ao sair da conta.
- 5.4 Ligar o repositório da casca à implementação real, sem reescrever a UI.
- 5.5 Implementar `navigator.storage.persist()` e o backup.
- Lógica de sync e conflito (5.3): melhor modelo possível, por ser a parte mais delicada.
- Resto: modelo bom; tarefas mecânicas no modelo médio.

## Fase 6 — Questões offline e sessões · Modelo bom, com revisão no melhor
Ler: `docs/sessoes.md`, `docs/dados-e-acervo.md`, `docs/vinganca-de-erros.md`.
- 6.1 Sessão de estudo com filtros, funcionando offline de ponta a ponta, com rascunho retomável.
- 6.2 Prova Inteira como tipo de sessão, com tempo, ordem padrão e questões anuladas na posição original.
- 6.3 Modo Sobrevivência com 5 questões por dia.
- Agente: modelo bom; partes mecânicas no modelo médio.
- Primeiro marco de uso real do app: é a primeira versão utilizável.
- Revisão desta fase: melhor modelo possível, por envolver a lógica de sessões que sustenta as fases seguintes.

## Fase 7 — Erros e revisão (Vingança de Erros) · Modelo bom
Ler: `docs/vinganca-de-erros.md`, `docs/sessoes.md`.
- 7.1 Implementar o caderno de erros, as marcações múltiplas com sugestão da IA e a fila de revisão.
- 7.2 Implementar as carências, os intervalos de 21 → 45 → 90 dias, a regra de 2 acertos consecutivos em sessões distintas e a maior carência entre marcações.
- 7.3 Implementar o Chute Certo com carência de 14 dias.
- Revisão da lógica do algoritmo (7.2): melhor modelo possível.
- Implementação: modelo bom.
- Testar o algoritmo com casos escritos à mão antes de confiar nele.

## Fase 8 — Redação e banca de IAs · Modelo bom, com prompts no melhor
Ler: `docs/ia-e-redacao.md`, `docs/dados-e-acervo.md`.
- 8.1 Integrar os provedores de IA com chamadas pelo HTTP nativo do Capacitor e validação de JSON por schema. Skill: `capacitor-plugins` (Http).
- 8.2 Implementar o Esqueleto Guiado (C2, C3, C5) e a Redação Completa (C1 a C5), com o bloqueio de edição após o envio.
- 8.3 Implementar a média entre as IAs, o aviso "n de m IAs", a repetição das IAs que falharam, as competências pendentes e o aviso de divergência alta.
- 8.4 Implementar a Memória Dinâmica e o Radar, com as regras por competência.
- 8.5 Escrever os prompts de correção e de classificação.
- Integração (8.1 a 8.4): modelo bom.
- Prompts (8.5): melhor modelo possível.
- Em produção, a banca roda com os modelos configurados pela pessoa.

## Fase 9 — Configurações e chaves · Modelo bom
Ler: `docs/ia-e-redacao.md`, `docs/contas-e-sync.md`.
- 9.1 Tela de configuração dos modelos: até 3 para chat e até 4 para redação, com endpoint, chave, ID do modelo, nome de exibição, ativação e ordem da banca.
- 9.2 Armazenamento das chaves no Keystore. Plugin a escolher antes da implementação (ver tabela de skills).
- 9.3 Exportação de configuração com cifração opcional por senha.
- 9.4 Aviso único sobre uso de dados pelos provedores gratuitos.
- Agente: modelo bom.

## Fase 10 — Recursos Android e exportação · Modelo bom
Ler: `docs/interface-e-android.md`, `docs/exportacao-obsidian.md`, `docs/vinganca-de-erros.md`.
- 10.1 Notificações locais: lembrete diário às 18h e alerta de redação após 21 dias. Skill: `capacitor-plugins` (notificações locais).
- 10.2 Haptics e toggle Semana Tranquila ↔ Modo Sobrevivência.
- 10.3 Exportação para `Desempenho ENEM.md` com permissão persistida na pasta escolhida.
- Agente: modelo bom.

## Fase 11 — Polimento e distribuição · Modelo bom, com revisão no melhor
Ler: todos os arquivos de `docs/`.
- 11.1 Revisão visual completa, tela por tela, contra o design system da fase 1. Skills: `ui-ux-polish-mobile`, `impeccable` (audit e polish) e a checklist de Android.
- 11.2 Testes de uso no celular real: offline, rotação, teclado em campos longos, área segura, botão voltar e navegação por gestos e por três botões. Conferir a versão da WebView do aparelho.
- 11.3 Build final do APK.
- Revisão visual (11.1): melhor modelo possível.
- Ajustes: modelo bom.

## Resumo por nível de modelo
- **Melhor modelo possível** (cota menor, usar em etapas curtas): a Fase 1 inteira; as revisões de 2.5, 3.1, 5.3, 6, 7.2, 8.5 e 11.1.
- **Modelo bom** (padrão de implementação): 2.1 a 2.4, schema da 3.1, Fase 5 (menos 5.3), Fase 6, Fase 7, 8.1 a 8.4, Fases 9 e 10 e os ajustes da 11.
- **Modelo médio** (cota folgada, tarefas mecânicas): geração em lote e scripts da Fase 4, 3.2 a 3.4, renomeações e ajustes repetitivos das demais fases.
- Se o modelo bom não der conta de uma tarefa, subir para o melhor modelo possível **só naquela tarefa** e voltar depois.
