# Contas e sincronização

Login, troca de aparelho, exclusão de dados, sincronização e backup. Decisões da Fase 0.

## Login
- O app entregue exige login para abrir.
- Durante o desenvolvimento, o app abre sem login, para a casca e os testes não dependerem do Auth.
- Supabase Auth com cadastro fechado: o dono cria as contas pelo painel (signup público desativado).
- Recuperação de senha por e-mail, sem cadastro público.

## Aparelhos
- Um aparelho por conta.
- A troca de aparelho é autorizada manualmente pelo dono: ele revoga o aparelho antigo no painel do Supabase e a pessoa entra no novo. Antes de revogar, o app precisa avisar que dados ainda não sincronizados podem não ser recuperados.
- Não há gestão automática de dispositivos na primeira versão; o dono redefine a senha ou bloqueia a conta manualmente se houver acesso inesperado.
- Conta desativada: login bloqueado, dados mantidos até uma exclusão explícita.

## Exclusão de dados
- A pessoa pede a exclusão pelo app, com confirmação.
- O app tenta sincronizar primeiro; se estiver offline, o pedido fica pendente e a remoção local é concluída quando a conexão voltar.

## Sincronização
- Sincroniza após cada alteração, com fila local offline. O servidor guarda apenas o estado atual, sem histórico de versões.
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
- Tudo do usuário é recuperável ao trocar de aparelho; o acervo é baixado de novo.
- Rotina semanal no GitHub Actions faz ping no Supabase para evitar a pausa do projeto gratuito por inatividade.
