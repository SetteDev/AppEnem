# Contas e sincronização

Login, vários aparelhos, LGPD (exportação e exclusão), sincronização e backup. Decisões da Fase 0, atualizadas com a decisão final de stack.

## Login
- O app entregue exige login para abrir.
- Durante o desenvolvimento, o app abre sem login, para a casca e os testes não dependerem do Auth.
- Supabase Auth com **cadastro aberto** (signup público ativado), recuperação de senha por e-mail, no plano Free e na região São Paulo (`sa-east-1`).
- Isolamento por usuário via RLS (`usuario_id = auth.uid()`) em todas as tabelas pessoais.

## Aparelhos
- Vários aparelhos por conta, sincronizando os mesmos dados.
- O login em outro aparelho baixa os dados da conta e o acervo compartilhado versionado; não há revogação manual de aparelho.
- Antes de sair de um aparelho, o app avisa se já houver dados pendentes de sincronização.

## LGPD: exportação e exclusão de dados
- **Exportar meus dados:** a pessoa solicita pelo app e recebe os dados pessoais da conta.
- **Excluir conta:** a pessoa pede a exclusão completa da conta e dos dados pelo app, com confirmação. A exclusão definitiva no Supabase é feita por Edge Function usando `auth.admin.deleteUser`.
- O app tenta sincronizar primeiro; se estiver offline, o pedido de exclusão fica pendente na `fila_sync` até a conexão voltar, quando a exclusão é concluída no servidor e localmente.

## Sincronização
- Cliente offline-first: Dexie (IndexedDB) + sistema de arquivos do Capacitor (`navigator.storage.persist()`). Toda leitura do app é local.
- A gravação local no Dexie é imediata a cada ação (`posicao_atual`, alternativa marcada, rascunho). A nuvem recebe apenas alterações incrementais via `fila_sync`.
- O envio para o Supabase é agrupado/debounced: lotes periódicos de 30–60 s, ao sair da tela ou ao concluir a sessão. Nunca uma requisição HTTP por clique.
- Upserts via PostgREST usam `Prefer: return=minimal` para reduzir tráfego e uso de CPU/RAM do plano Free.
- `rascunhos_sessao` é apagado do servidor depois que as `tentativas` finais sincronizam.
- O servidor guarda apenas o estado atual, sem histórico de versões.
- Nos dados editáveis vale a edição mais recente (`updated_at`); não há mesclagem nem tela de resolução de conflito.
- Exclusão sincroniza: o item é removido do servidor e dos aparelhos vinculados. Não há lixeira nem recuperação histórica.
- Se a sincronização ficar pendente, a fila é mantida e aparece um aviso discreto com a ação "tentar sincronizar". Nunca descartar dado local automaticamente.
- Ao tocar em sair da conta, o app tenta sincronizar. Se falhar, avisa que há dados pendentes, mantém tudo localmente e sai; a sincronização é retomada no próximo login da mesma conta.
- Fechar o app não espera a sincronização; ela continua em segundo plano quando a conexão voltar.
- Indicador discreto de "salvo / pendente de sincronização".

## Dados locais e troca de conta
- Os dados pessoais são separados por conta no aparelho: tentativas, sessões e rascunhos, caderno de erros, redações, cartões, configurações e preferências.
- O pacote de questões é compartilhado e permanece no aparelho ao trocar de conta.
- Um rascunho de sessão vazio fica local, separado por conta; ao entrar de novo naquela conta, a pessoa pode retomar ou excluir.

## Backup e infraestrutura
- Tudo do usuário é recuperável em outro aparelho; o acervo é baixado de novo do GitHub Releases (repositório público, com tags versionadas `acervo-vX`).
- Banco, Auth, Realtime e Edge Functions no Supabase (plano Free, região São Paulo `sa-east-1`); o Postgres guarda apenas dados pessoais e referências do acervo (`questao_id`, `versao_acervo`), nunca enunciados nem imagens.
- Rotina semanal no GitHub Actions faz ping leve no Supabase para evitar a pausa por inatividade (7 dias) do plano Free.
- Contingência: registrar o **Neon Free** (1 GB em `aws-sa-east-1`) apenas como plano B caso o banco do Supabase se aproxime de 400 MB antes de haver necessidade do plano Pro.
