# App ENEM — Registro de Decisões

Complementa o documento "Planejamento: App Android de Organização de Estudos (ENEM)". Onde houver conflito com o PDF, vale este registro.

Este arquivo guarda só o que vale para o projeto inteiro: escopo, regras de processo e o índice. As decisões detalhadas ficam em `docs/`, um arquivo por assunto. Ao trabalhar numa fase, leia este arquivo e os arquivos indicados para aquela fase em `docs/fases.md`.

## Índice de arquivos

| Assunto | Arquivo | O que tem |
| :--- | :--- | :--- |
| Dados e acervo | `docs/dados-e-acervo.md` | O que é dado pessoal e o que é acervo; fonte das questões, anos, ordem, idiomas, versões do pacote, anuladas, taxonomia, armazenamento offline |
| Modelo de dados | `docs/modelo-de-dados.md` | Modelo lógico: entidades, campos, chaves e relações. Origem dos tipos do repositório e do schema do Supabase |
| Sessões | `docs/sessoes.md` | Tentativas, rascunho, conclusão, abandono, filtros, Prova Inteira |
| Vingança de Erros | `docs/vinganca-de-erros.md` | Carências, intervalos, marcações de erro, Chute Certo, Modo Sobrevivência |
| Contas e sincronização | `docs/contas-e-sync.md` | Login, cadastro aberto, vários aparelhos, LGPD (exportação e exclusão), sincronização, backup, separação por conta |
| IA e redação | `docs/ia-e-redacao.md` | Banca no servidor (pool/estratégia de chamadas), telemetria, falhas, Esqueleto Guiado, Redação Completa, notas |
| Interface e Android | `docs/interface-e-android.md` | Casca visual, botão voltar, área segura, teclado, notificações, haptics |
| Plano de fases | `docs/fases.md` | Fases 0 a 11, ferramentas, custo e qual arquivo ler em cada fase |
| Componentes-base | `docs/componentes-base.md` | Botão, card, item de lista, campo, toggle, navegação principal, skeleton e catálogo de movimento/microinterações (2.4a): estados e alvo de toque mínimo de 48dp (Fase 1.3 + §10) |
| Brief de telas | `docs/brief-telas.md` | Hierarquia e ação principal de Início, Estudo, Prova Inteira, Caderno de Erros, Redação e Configurações (Fase 1.4) |
| Progresso do Início | `docs/progresso.md` | Regras de estatísticas e evolução do Início (2.3h): aproveitamento e chute, pontos fortes/focos (amostra mínima 8 por subárea), desempenho, evolução semanal, erros e redação; derivado do repositório sem schema novo |
| Prompts da Fase 2 | `docs/prompts-fase-2.md` | Referência/fallback dos blocos de execução (2.3g, 2.4a, 2.4b, 2.5 e 2.6a–2.6g): desde a 2.3b o dono gera as telas por fora e um chat externo gera os prompts de implementação a partir das telas + código. Prompts concluídos (2.1 a 2.3f) em `docs/historico/prompts-fase-2-concluidos.md` |
| Registro de telas | `docs/registro-telas.md` | Armadilhas de verificação consolidadas e mapa atual de telas/arquivos por aba (Fase 2.3), só o que a próxima etapa precisa; rodadas concluídas em `docs/historico/` |
| Estado atual | `docs/estado-atual.md` | Onde o trabalho parou, o que existe e a próxima etapa (alvo ≤ 12 KB). Ler no início e atualizar ao fim de cada etapa |
| Pendências | `docs/pendencias.md` | Itens em aberto que não bloqueiam |
| Histórico (inerte) | `docs/historico/` | Conteúdo arquivado das compactações (estado atual antigo, registro de telas 2.3a–2.3f, prompts concluídos). Não faz parte da leitura obrigatória nem é fonte de verdade; consultar só se a tarefa pedir arqueologia |

Precedência: instrução explícita atual do dono (nova decisão registrada em `docs/` antes de virar padrão) > `AGENTS.md` + docs canônicos em `docs/` + `DESIGN.md` > prompt da etapa. Um assunto tem uma única fonte canônica; se um prompt divergir de `docs/`, seguir o canônico e reportar a divergência.

## Escopo
- Versão única open source, pública e gratuita, com cadastro aberto no Supabase Auth (recuperação de senha por e-mail) e suporte a vários aparelhos por conta. A IA é servida pelo servidor (Edge Function no Supabase, chaves nos Secrets); não há versão com IA configurada pela pessoa, chat, Keystore nem “Exportar Config”.
- Foco no ENEM 2027.
- Distribuição por APK.
- **Login:** o app entregue exige login para abrir. Durante o desenvolvimento, o app abre sem login, para a casca e os testes não dependerem do Auth.
- Sem MVP formal e sem prazo. Construção incremental, em duas trilhas:
  - Trilha de back-end, na ordem: pipeline de dados → questões offline → erros e revisão → redação → banca de IAs.
  - Trilha visual (casca), em paralelo e antes do pipeline: app navegável com dados falsos, para validar interface e feedback tátil (ver `docs/interface-e-android.md`).
- **Primeira versão utilizável:** questões offline, sessões, Prova Inteira e Vingança de Erros. Redação e banca de IAs entram em fase posterior.
- **Fase 0 concluída:** a lista de tipos do repositório está congelada a partir dos arquivos de `docs/`. A Fase 1 e a Fase 2 podem começar.

## Regra de checkpoint de skills
1. **Aviso antes da etapa:** ao iniciar, planejar ou revisar qualquer etapa das Fases 1, 2, 5, 6, 7, 8, 10 ou 11, o assistente deve informar antes qual skill e qual comando exato devem ser acionados naquela etapa.
2. **Prompts para o agente gratuito:** todo prompt de execução gerado para o agente de código gratuito começa com a instrução obrigatória de ler e aplicar as skills correspondentes à etapa. Se alguma skill não existir no ambiente do agente, ele deve avisar antes de seguir.
3. **Tabela oficial:** a tabela abaixo é a referência. Status:
   - **Confirmada:** verificada no texto oficial da skill ou em fonte pública.
   - **A verificar:** ainda não confirmada no ambiente do dono do projeto. Deve ser checada antes do uso.
   - **A criar:** skill que o dono do projeto ainda vai escrever.

| Etapa | Skill(s) | Ação / comando | Status |
| :--- | :--- | :--- | :--- |
| 1.1 | `frontend-design` | Gerar propostas de direção: tokens, wireframe em ASCII e lista de padrões a evitar. Não decide sozinha. | Confirmada |
| 1.0 | `impeccable` | `/impeccable init` — grava `PRODUCT.md` com o contexto do produto (quem usa, tarefa principal, sensação, plataforma). Não escolhe direção visual e não cria `DESIGN.md`. | Comandos confirmados |
| 1.2 | `impeccable` | `/impeccable new-work` — expande a direção escolhida em `DESIGN.md`, com os tokens. | Confirmada |
| 1.4 | `impeccable` | `/impeccable shape` por tela — brief de hierarquia e ação principal, sem escolher direção visual nem escrever código. | A verificar no primeiro uso |
| 2.1 e 2.4b | `capacitor-plugins` (cap-go) | Consultar antes de editar `capacitor.config.ts` e de implementar Haptics. A major do plugin deve ser igual à major do Capacitor. | Confirmada |
| 2.1 e 2.5 | `safe-area-handling` (cap-go) | Área segura, `viewport-fit=cover` e edge-to-edge do Android 15 e 16. | Confirmada |
| 2.3 e 2.5 | `capacitor-keyboard` (cap-go) | Teclado em campos longos, cadastro e redação. | Confirmada |
| 2.3 | `android-design-guidelines` (ehmo) | Usar só as regras: botão voltar, insets, alvo mínimo de 48dp. O código de exemplo é Compose e não se aplica. | Confirmada |
| 2.3, 2.4a e 2.4b | `emil-design-eng` | Movimento por `transform`/`opacity`, feedback de toque, hover só com `(hover: hover)`; `stroke-dashoffset` só em SVG funcional one-shot (2.4a). | Confirmada |
| 2.3, 2.4a e 2.4b (listas e re-renderização) | `react-best-practices` (vercel-labs) | Controle de re-renderização e tamanho de bundle. Não cobre virtualização de listas: usar uma biblioteca específica para isso. | Confirmada, com limite |
| 2.4a | `android-design-guidelines` (ehmo) | Regras de feedback de toque e alvo mínimo de 48dp. O código de exemplo é Compose e não se aplica. | Confirmada |
| 2.5 | `impeccable` | `/impeccable critique`, `/impeccable distill` e `/impeccable quieter` nas telas densas (Estudo, Prova Inteira, Banca de IAs). | Fluxo a testar no aparelho |
| 2.5 (fim) | `impeccable` e `ui-ux-polish-mobile` | `/impeccable audit` e `/impeccable polish` na consistência entre telas e auditoria pontual de ícones; `ui-ux-polish-mobile` como referência de alinhamento, alvos e ícones (não roda comando próprio). | `impeccable`: a verificar no aparelho (já prevista na 11.1); `ui-ux-polish-mobile`: instalada |
| 2.6 (2.6a a 2.6f) | `code-review` e `tdd-workflow` (este não acionado sem runner) | Auditoria de lógica/bugs por aba com o checklist de `.qoder/commands/code-review.md` adaptado: arquivos da aba (não só diff), sem a seção de segurança e sem as regras genéricas de tamanho/JSDoc; severidade `CRITICAL`/`HIGH`/`MEDIUM`/`LOW` com arquivo e linha. `tdd-workflow` só entraria em lógica pura crítica com runner; sem runner nesta fase, registrar casos manuais na checklist. | Ambos instalados; adaptação à 2.6 registrada em `docs/fases.md` |
| 2.6g | `capacitor-plugins` | Revisar APIs nativas, `backButton`, áreas seguras e ciclo de vida do Capacitor. | Confirmada |
| 2.6 (sob demanda) | `build-fix` | Só acionar se `tsc`/`vite`/build quebrar durante refatorações. | Instalado |
| 5.1 e 10.1 | `capacitor-plugins` | Filesystem (5.1) e notificações locais (10.1). | Confirmada |
| 11.1 | `ui-ux-polish-mobile` | Revisão final, tela por tela, contra o design system da fase 1. | Instalada; escopo App ENEM; origem/licença a confirmar |
| 11.1 | `impeccable` | `/impeccable audit` e `/impeccable polish` antes do build final. | A verificar no aparelho |
| 11.1 | `mobile-app-design-standards` (awesome-skills) | Auditoria com scripts: contraste, alvo de toque e acessibilidade. Rodar os scripts no Windows antes de confiar no resultado. | Instalada; scripts a verificar no Windows |
| 2 a 11 (execução) | `caveman` | Reduz verbosidade e o que o agente lê. Desligar (`caveman off <parte>`) quando a saída precisar ser lida por completo, em avisos de segurança e em ações irreversíveis. Não encurta código, comandos, caminhos, erros nem números. | Confirmada (instalada no Qoder); replicar no agente gratuito |
| Sob demanda (auditoria/limpeza) | `verificar-projeto` | Verificar/enxugar docs e consistência do projeto: rodar `node .qoder/skills/verificar-projeto/scripts/verificar-docs.mjs` e seguir a skill; não é etapa numerada. | Criada no projeto (2026-12-26) |

## Regras de execução do agente gratuito
4. **Relatório ao fim de cada prompt:** todo prompt de execução pede, ao final, um relatório com: skills aplicadas, arquivos alterados, regras checadas e pendências. Sem esse relatório, a tarefa não está concluída.
5. **Revisão ao fim de cada fase:** o diff da fase é revisado antes de a fase seguinte começar. Nas fases com revisão no melhor modelo, a revisão usa o melhor modelo disponível. Nas demais, é feita pelo dono do projeto a partir do relatório do agente.
6. **Leitura de documentação:** em cada etapa, ler apenas este arquivo e os arquivos de `docs/` indicados para a fase em `docs/fases.md`. Uma decisão que não estiver em `docs/` não existe: se a etapa exigir uma decisão nova, parar e perguntar ao dono do projeto em vez de inventar.
7. **Referências externas de UI:** quando uma etapa precisar criar um componente, padrão ou parte visual cuja definição em `DESIGN.md`/`docs/` não bastar, o agente deve buscar referências visuais no 21st.dev (via MCP, quando disponível) ou em outros sites adequados, apresentar 2 ou 3 opções ao dono e só adaptar depois da escolha. A referência serve para forma, composição, estados e comportamento; paleta, tipografia, espaçamento, raios, sombras, densidade e limites visuais continuam vindo de `DESIGN.md` e da direção Clareira. O MCP é ferramenta de consulta, não fonte de verdade nem dependência do app: não instalar pacote no projeto nem copiar a estética de origem. Qualquer escolha que mude o design system entra em `docs/` antes de virar padrão. **Decisão do dono (2026-12-25):** a regra é condicional e não gera etapa retroativa de revisão das telas já aprovadas; continua valendo para componentes novos que surgirem (registrado em `docs/fases.md`, Fase 2).

## Ferramenta de apoio: Caveman
Uma ferramenta foi instalada para o processo, sem virar skill de etapa:

**Caveman** — instalado como skill de projeto em `.qoder/skills/`: `caveman` (o modo), `caveman-help`, `caveman-commit` e `caveman-review`. Reduz a verbosidade das respostas do agente e encolhe o que ele lê (logs, diffs, JSON, saídas de teste). Não altera código, comandos, caminhos, mensagens de erro, números nem unidades.
- Usar: em toda etapa executada com agente de código (Fases 2 a 11), para poupar contexto e cota do plano.
- Não usar/desligar quando: a saída é para leitura completa do dono (decisões, explicações de estudo, relatório de fase), em avisos de segurança e em ações irreversíveis. A concisão nunca pode esconder o motivo.
- Como usar: ativar com `/caveman` ou "caveman mode"; desligar com "stop caveman" ou "normal mode".
- Sem os hooks do plugin não há rastreamento de modo: o agente segue a skill, mas `caveman status` responde "(not tracked by this host)". O CLI `caveman` (`status`, `off`, `setup`) não está instalado e não é necessário para o modo funcionar.
- Limite: as skills do projeto valem só dentro dele. O agente gratuito de outro aplicativo precisa da mesma instalação lá (`npx skills add JuliusBrussee/caveman -a <agente>`, ou o instalador do repositório) — ver `docs/pendencias.md`.
- Observação: o plugin `caveman` também está ativo no Qoder, no nível de usuário, e duplica estas skills. Se aparecerem duas entradas de `caveman`, desative o plugin e use as do projeto.
