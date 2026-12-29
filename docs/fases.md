# Plano de fases e níveis de modelo

Descreve como construir, não o que o app faz. Cada fase indica quais arquivos de `docs/` ler antes de começar, além de `AGENTS.md`, `documentacao.md`, `DESIGN.md` e `docs/estado-atual.md`.

## Níveis de modelo

Todos os modelos usados no projeto são gratuitos; o que muda é capacidade e cota.

- **Melhor modelo possível** — o mais forte a que houver acesso na hora, em etapas curtas: arquitetura, design system, revisões críticas, algoritmo de revisão, prompts de correção.
- **Modelo bom** — modelo sólido de código com cota razoável; padrão de implementação.
- **Modelo médio** — rápido e com cota folgada; tarefas mecânicas (scripts, renomeações, ajustes repetitivos, pipeline em lote e classificação de questões).

Os nomes concretos podem mudar; vale o nível. Em dezembro de 2026 a referência era Fable 5.2 > Opus 5.5 > Sonnet 5.5 > Haiku 5.5, mantendo a proporção: Opus → melhor, Sonnet → bom, Haiku/gratuito → médio.

## Fase 0 — Planta e fundação · Concluída
- 0.1 Escopo, usuários e funções principais.
- 0.2 Modelo de dados e lista de tipos do repositório congelada.
- 0.3 Auth com cadastro aberto, RLS por usuário (`usuario_id = auth.uid()`), vários aparelhos por conta, sincronização, exportação e exclusão (LGPD). As políticas de RLS por tabela são escritas na Fase 3.1.
- 0.4 Pendências de Fase 0 encerradas; dataset e vagas de IA não são pendências.

## Fase 1 — Direção visual e design system · Melhor modelo possível · Concluída
Ler: `docs/interface-e-android.md`, `docs/pendencias.md`.
- 1.0 `/impeccable init`: contexto do produto em `PRODUCT.md` (sem escolher direção visual nem criar `DESIGN.md`). Skill: `impeccable`.
- 1.1 Propor 3 direções de identidade e escolher uma. Skill: `frontend-design`.
- 1.2 `/impeccable new-work`: expandir a direção em `DESIGN.md` (tokens, tema claro/escuro).
- 1.3 Componentes-base (botão, card, item de lista, campo, toggle, navegação principal, skeleton) com estados e alvo mínimo de 48dp → `docs/componentes-base.md`.
- 1.4 `/impeccable shape` por tela → `docs/brief-telas.md` (hierarquia e ação principal, sem direção visual nem código).
- Saída: `PRODUCT.md` + `DESIGN.md` usados por todas as telas seguintes.

## Fase 2 — Casca visual · Modelo bom, com revisão no melhor
Ler: `PRODUCT.md`, `DESIGN.md`, `docs/componentes-base.md`, `docs/brief-telas.md`, `docs/interface-e-android.md`, `docs/modelo-de-dados.md`, `docs/sessoes.md`, `docs/vinganca-de-erros.md`, `docs/ia-e-redacao.md`, `docs/contas-e-sync.md`.
- 2.1 Projeto Capacitor e APK de teste; `viewport-fit=cover` e área segura. Skills: `capacitor-plugins`, `safe-area-handling`. **Concluída.**
- 2.2 Repositório com interface fixa e dados falsos, tipos derivados do modelo. **Concluída.**
- 2.3 Navegação principal, botão voltar, transições e as telas da 1.4 com dados falsos. Skills: `android-design-guidelines`, `capacitor-keyboard`, `emil-design-eng`. Dividida em 2.3a–2.3g. **Fluxo real desde a 2.3b:** o dono gera as telas por fora (design primeiro) e um chat externo (Gemini) gera o prompt de implementação a partir das telas + código; os blocos em `docs/prompts-fase-2.md` são referência/fallback, não o prompt usado nem fonte de verdade (concluídos em `docs/historico/prompts-fase-2-concluidos.md`). O prompt externo não prevalece sobre regras de produto/dados de `docs/` nem sobre os tokens de `DESIGN.md`; o agente executor lê o código atual do repositório.
  - 2.3a Casca de navegação (barra de 5 itens, Configurações fora da barra pelo atalho do Início, voltar modal/folha → tela → sair, transições, área segura, placeholders). **Concluída (2026-12-09, +2.3a.1).**
  - 2.3b Início. **Concluída (2026-12-10, polida até 2026-12-11).**
  - 2.3c Estudo. **Concluída.**
  - 2.3d Prova Inteira. **Concluída.**
  - 2.3e Caderno de Erros. **Concluída.**
  - 2.3f Redação. **Concluída (2026-12-25, Lotes 0–6):** Hub, Nova redação, Prévia/Lightbox, Intros, Editores, `Ver proposta`, `ConfirmDialog`, Resultado normal, Ver análise, Carregamento, Resultado com desempate, Parcial/falha, Leitura bloqueada e Radar.
  - 2.3g Configurações. **Concluída (2026-12-26)** — controles temporários mantidos agrupados sob “Testes temporários” (remoção definitiva na 2.6g, ver `docs/pendencias.md`).
  - 2.3h Início — reformulação (progresso/estatísticas), **concluída (2026-12-27, validada pelo dono)**. Ler `docs/progresso.md`. Ações diretas sem piscar o hub (retomar sessão/prova direto; revisão direto nas questões e voltar ao Início); “Iniciar estudo” sem sessão abre direto a Nova sessão; separar “Sessões em andamento” (só estudo, sem selo) de “Provas em andamento” (só prova, botão “Retomar prova”); alinhar títulos ao padrão dos hubs (`19 px` seção, `16 px` card; corrigir classe do título de erro); card “Seu progresso” e tela interna “Meu progresso” (resumo, desempenho por área/subárea, pontos fortes/focos com amostra mínima 8, evolução semanal, seus erros, redação) com Radar reaproveitado e “Estudar este foco” (pré-seleção na Nova sessão). Executar em lotes: **Lotes 0, 1, 2, 3 e 4 implementados (2026-12-27)** — Lote 1: `inicioProgresso.ts`, `getTentativas`, card “Seu progresso” e tela interna “Meu progresso” (Resumo + Desempenho por área/disciplina); Lote 2: pontos fortes/focos por disciplina (acertos sem chute, mínimo 8), “Estudar todos os focos” pré-selecionando as disciplinas na Nova sessão, linha do Sobrevivência; Lote 3: evolução semanal e seus erros (com barra “Sem classificação”); Lote 4: seção Redação + Radar reaproveitado no fluxo do Início, retorno do Caderno e restauração da rolagem de “Meu progresso”. Cenário mock da Prova Inteira já com 90 questões válidas. Skills: `emil-design-eng`, `react-best-practices`.
- 2.4 subdividida em **2.4a e 2.4b** (decisão do dono, 2026-12-18, restaurada em 2026-12-25 após se perder na compactação de 2026-12-24):
  - 2.4a **Microanimações e feedback visual em todas as telas** (2.3a–2.3g): inventário por tela/componente; feedback de toque (`:active` por `transform`/`opacity`, <100 ms), transições de estado por cor/contorno, entrada/saída via `data-state`, expansão/recolhimento, seleção de chips/alternativas/segmentos/toggles, barras de progresso, arcos/checks SVG funcionais e pulso dos skeletons. Tokens de duração em `DESIGN.md` (*Motion & Micro-interactions*) e catálogo obrigatório em `docs/componentes-base.md` (§10). Só `transform`/`opacity` + cor/contorno existentes, com exceção one-shot de `stroke-dashoffset` em SVG funcional; sem `screen__enter`/fade da `BottomNav`; `prefers-reduced-motion` com fallback explícito por componente. Executar depois da 2.3g. Skills: `emil-design-eng`, `android-design-guidelines`, `react-best-practices`.
    - **Decisões do dono (2026-12-25):** tokens de duração aprovados; exceção de `stroke-dashoffset` só em SVG funcional; catálogo de movimento obrigatório; pílula do segmentado deslizando por `transform`; contagem animada de nota/resultado (≤300 ms); execução em até 2 lotes por abas dentro da mesma etapa se o prompt ficar grande (não é fase nova). `docs/prompts-fase-2.md` traz o bloco de referência atualizado.
    - **Execução acordada (2026-12-27):** Etapa 0 (conferir contrato, implementar tokens `--motion-*` em `app/src/index.css`, inventário) → Lote 1 (Casca/componentes base, Configurações, Início, Estudo) → Lote 2 (Prova Inteira, Caderno de Erros, Redação) → Etapa final (auditoria); cada lote em sessão isolada. Detalhes no bloco da 2.4a em `docs/prompts-fase-2.md`.
  - 2.4b **Feedback tátil e estados de rede**: Haptics em confirmações relevantes (incluindo a troca Semana Tranquila ↔ Modo Sobrevivência no Início), atualização otimista (resposta, marcação de erro e salvar configuração sem esperar a “rede”), skeletons nos pontos de carregamento restantes e indicador discreto de sincronização (salvo/pendente, com “tentar sincronizar”), além de re-renderização controlada em listas. Skills: `capacitor-plugins` (Haptics), `emil-design-eng`, `react-best-practices`.
- 2.5 Revisão da sensação no aparelho: área segura, teclado em campos longos e botão voltar. Skill: `impeccable`. No fim da 2.5: consistência entre telas (matriz componente × tela com medidas reais; corrigir só deriva não intencional, mantendo variações justificadas) e **auditoria pontual de ícones** em `icons.tsx` (traço 1.7, pares contorno/preenchido com mesmo tamanho óptico; **sem migrar em massa para pacote externo** — decisão do dono, 2026-12-25). Skills: `impeccable` (`audit`, `polish`) e `ui-ux-polish-mobile` como referência.
- 2.6 Auditoria de lógica, bugs e testes por aba (decisão do dono, 2026-12-25), depois da 2.5 e antes da Fase 5. Duas etapas por aba: (1) auditoria única da IA com o checklist de `.qoder/commands/code-review.md` adaptado (corretude, type safety, padrão, performance, completude, manutenibilidade; severidade `CRITICAL`/`HIGH`/`MEDIUM`/`LOW` com arquivo:linha; **sem a seção de segurança**, sem bloquear por tamanho/JSDoc), somente leitura, entregando bugs/desvios + checklist de testes manuais; (2) o dono testa no aparelho e envia 1 prompt cirúrgico de correção.
  - 2.6a Início: contagens e atalhos alinhados ao repositório, estados vazio/normal/cheio e consistência com as demais abas.
  - 2.6b Estudo: filtros, geração da sessão, elegibilidade (acerto sem chute sai do Estudo; com `chutei: true` continua elegível), rascunho, conclusão e anel SVG.
  - 2.6c Prova Inteira: cronômetro, ordem do caderno azul, anuladas, ausência do filtro de elegibilidade, rascunho, conclusão e mapa pós-conclusão somente leitura.
  - 2.6d Caderno de Erros: saída com 1 acerto (com ou sem `chutei` → `fora_da_fila`), `sem_classificacao` (carência cheia a partir da classificação, cai em `Próximas`, fecha em `Classificação concluída`), recálculo pela maior carência (10 d só Atenção/Conta; 21 d com Conteúdo/Distrator), `Já revisadas` somente leitura, rascunho avaliado no `Concluir` e mapa somente leitura.
  - 2.6e Redação: fluxo de escrita (Esqueleto Guiado e Completa), bloqueio após envio, estados de correção/memória dinâmica no mock e teclado em campos longos.
  - 2.6f Configurações: navegação fora da `BottomNav`, preferências no mock (incluindo idioma estrangeiro padrão), estados de sincronização e validações.
  - 2.6g Casca nativa e fechamento (execução única): `capacitor-plugins` (APIs nativas, `backButton`, áreas seguras, ciclo de vida); limpeza de código morto/artefatos e confirmação de que não sobrou controle temporário (`DevEstadoInicio`, `DevEstadoEstudo`, `DevEstadoErros`, `DevEstadoRedacao`) nem helper de simulação do `mock-repository.ts`.
  - Fora da 2.6: `build-fix` só se `tsc`/`vite`/build quebrar; `agent-self-evaluation` e `repo-scan` não entram. Segurança fica para a Fase 5 e 11.1.
- Modelos: 2.1–2.4 modelo bom (subir para o melhor se travar); 2.5 e auditoria `code-review` da 2.6 no melhor; correções/`build-fix` no bom; limpeza da 2.6g no médio.
- **Decisões de 2026-12-25:** (a) ícones atuais de `app/src/components/icons.tsx` permanecem como base; pacote externo é decisão futura fora da 2.5; (b) regra 7 de `documentacao.md` (referências externas) é condicional e não gera etapa retroativa; (c) consistência entre telas e auditoria de ícones ficam no fim da 2.5 e a 2.6 é auditoria de lógica/bugs/testes por aba; (d) a 2.6 não adiciona runner de testes nesta fase — validação manual no aparelho + casos escritos à mão para lógica pura; Vitest (só lógica pura) fica como decisão futura.

## Fase 3 — Infraestrutura · Concluída (2026-12-18)
Ler: `docs/contas-e-sync.md`, `docs/dados-e-acervo.md`, `docs/modelo-de-dados.md`.
- 3.1 Projeto Supabase (plano Free, `sa-east-1`), schema completo (incluindo `sessoes`, rascunho e marcações pessoais) e RLS por tabela. **Concluída (2026-12-17):** 11 tabelas pessoais com RLS, triggers `sync_lww()`, locks de limite, bloqueio de redação enviada, proteção de `tentativas` e `revoke` em `anon`.
- 3.2 Auth com cadastro aberto e recuperação de senha por e-mail. **Concluída (2026-12-17).** Google Sign-In pode entrar até a Fase 5.
- 3.3 Acervo versionado no GitHub Releases (substituiu Cloudflare R2). **Concluída (2026-12-18).**
- 3.4 Ping semanal no GitHub Actions contra pausa do plano Free. **Concluída (2026-12-17).**
- Modelos: schema no bom; 3.2–3.4 no médio; revisão de RLS no melhor.

## Fase 4 — Pipeline de dados · Modelo médio
Ler: `docs/dados-e-acervo.md`.
- 4.1 Extrair questões dos dados brutos de `public/` do `yunger7/enem-api` (2009–2023), na ordem do caderno azul e com variantes de idioma.
- 4.2 Taxonomia fechada a partir da Matriz de Referência do INEP.
- 4.3 Classificar questões, validar schema e repetir automaticamente JSON inválido; sem correspondência vai para revisão manual.
- 4.4 Cola de Bolso inicial com revisão por amostragem humana.
- 4.5 Imagens WebP e status de anulada por questão.
- 4.6 Empacotar e publicar release `acervo-vX`.
- Fora desta fase na primeira versão: reaplicações, apostila de redação e texto completo das propostas.

## Fase 5 — Banco local e sincronização · Modelo bom na lógica crítica
Ler: `docs/contas-e-sync.md`, `docs/dados-e-acervo.md`, `docs/sessoes.md`, `docs/modelo-de-dados.md`.
- 5.1 Dexie com metadados e dados do usuário; imagens no filesystem do Capacitor (`capacitor-plugins`, Filesystem).
- 5.2 Download do acervo no primeiro uso e atualizações sem novo APK.
- 5.3 `tentativas` (só inserção), sincronização por `updated_at`, fila offline, aviso de pendência e sincronização ao sair da conta. Lógica de sync/conflito no melhor modelo.
- 5.4 Ligar o repositório da casca à implementação real sem reescrever a UI.
- 5.5 `navigator.storage.persist()` e backup.

## Fase 6 — Questões offline e sessões · Modelo bom, revisão no melhor
Ler: `docs/sessoes.md`, `docs/dados-e-acervo.md`, `docs/vinganca-de-erros.md`.
- 6.1 Sessão de estudo com filtros, offline de ponta a ponta e rascunho retomável.
- 6.2 Prova Inteira como tipo de sessão, com tempo, ordem padrão e anuladas na posição original.
- 6.3 Modo Sobrevivência com 5 questões por dia.
- Primeiro marco de uso real; revisão no melhor modelo.

## Fase 7 — Erros e revisão (Vingança de Erros) · Modelo bom
Ler: `docs/vinganca-de-erros.md`, `docs/sessoes.md`.
- 7.1 Caderno de erros, marcações múltiplas e fila de revisão.
- 7.2 Carências pela maior marcação (10 d só Atenção/Conta; 21 d com Conteúdo/Distrator), intervalos 21 → 45 → 90 dias a partir do último acerto, saída da fila na revisão do Caderno com 1 acerto (com ou sem `chutei` → `fora_da_fila`/“Já revisadas”) e agendamento de `sem_classificacao` a partir da data da classificação.
- 7.3 Chute Certo com carência de 14 dias; não é motivo de erro nem aparece no Caderno; só mantém a questão elegível no Estudo.
- Algoritmo revisado no melhor modelo; testar com casos escritos à mão.

## Fase 8 — Redação e banca de IAs no servidor · Modelo bom, prompts no melhor
Ler: `docs/ia-e-redacao.md`, `docs/dados-e-acervo.md`.
- 8.1 Banca no servidor: Edge Function no Supabase com as chaves nos Secrets, pool de modelos de qualquer provedor/API e estratégia de chamadas (2 principais com modelos diferentes; desempate só com divergência > 80 em alguma competência; fallback por erro rápido, hedge por lentidão, retry de JSON inválido e `Tentar novamente` sempre em outro modelo ainda não usado na correção; pool esgotado/prazo estourado cai no parcial `n de m`). Validação de JSON por schema, trava de 1 correção/dia por usuário no Postgres, limite de tamanho do texto e proteção contra *prompt injection*. Telemetria `chamadas_ia` gravada com service role, sem acesso pelo app. Inclui a migration do schema para remover `configs_ia`, criar `chamadas_ia` e ajustar a trava de idioma para `en`/`es`.
- 8.2 Esqueleto Guiado (C2, C3, C5) e Redação Completa (C1–C5), com bloqueio de edição após envio.
- 8.3 Banca de redação: 2 IAs principais + 1 de desempate quando houver divergência > 80 pontos em alguma competência (notas de 40 em 40; sem divergência, média exata das 2; com divergência, mantém as 2 notas mais próximas e descarta a mais distante), aviso “n de m IAs” (incluindo `2 de 3` se o desempate falhar), repetição das IAs que falharam, competências pendentes e aviso de divergência alta.
- 8.4 Memória Dinâmica e Radar com regras por competência.
- 8.5 Prompts de correção e classificação (melhor modelo).
- A banca roda no servidor com o pool configurado nos Secrets; a pessoa não configura modelos. O aviso de dados por provedores gratuitos fica nas Intros 5/6.

## Fase 10 — Recursos Android · Modelo bom
Ler: `docs/interface-e-android.md`, `docs/vinganca-de-erros.md`.
- 10.1 Notificações locais: lembrete diário às 18h e alerta de redação após 21 dias (`capacitor-plugins`).
- 10.2 Haptics e toggle Semana Tranquila ↔ Modo Sobrevivência.

## Fase 11 — Polimento e distribuição · Modelo bom, revisão no melhor
Ler: todos os arquivos de `docs/`.
- 11.1 Revisão visual completa, tela por tela, contra o design system (`ui-ux-polish-mobile`, `impeccable` audit/polish, checklist Android).
- 11.2 Testes no celular real: offline, rotação, teclado, área segura, botão voltar (gestos e três botões), versão da WebView.
- 11.3 Build final do APK.

## Resumo por nível
- **Melhor modelo possível:** Fase 1; 2.5; auditoria `code-review` da 2.6; revisões de 3.1, 5.3, 6, 7.2, 8.5 e 11.1.
- **Modelo bom:** 2.1–2.4; schema 3.1; Fases 5 (menos 5.3), 6, 7, 8.1–8.4 e 10; ajustes da 11; correções da 2.6.
- **Modelo médio:** pipeline e scripts da Fase 4; 3.2–3.4; limpeza da 2.6g; ajustes repetitivos das demais fases.
- Se o modelo bom não der conta de uma tarefa, subir para o melhor **só naquela tarefa** e voltar depois.
