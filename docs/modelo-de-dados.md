# Modelo de dados (lógico)

**Proposta para aprovação.** Modelo lógico: entidades, atributos, chaves e relações. Não define SQL, tipos físicos, índices, migrations nem políticas de RLS — isso é Fase 3.

Origem: regras decididas na Fase 0 (`dados-e-acervo.md`, `sessoes.md`, `vinganca-de-erros.md`, `contas-e-sync.md`, `ia-e-redacao.md`). Serve para duas derivações: os tipos TypeScript do repositório da casca (Fase 2.2) e as tabelas do Supabase (Fase 3).

## Convenções

* Todos os dados pessoais têm `usuario_id` referenciando `perfis.id` e são isolados por RLS (`usuario_id = auth.uid()`) na Fase 3.

* Tipos lógicos: `uuid`, `texto`, `inteiro`, `booleano`, `data/hora`, `json`, `texto[]`.

* "Sincroniza" = vai ao Supabase e volta em outro aparelho. "Local" = só no aparelho. "Derivado" = pode ser recalculado a partir dos demais.

* Exceto onde indicado, dados editáveis têm `atualizado_em` e a regra é: vence o mais recente.

* "Cartões" saiu do modelo: feature ainda não definida (ver `pendencias.md`).

## Entidades pessoais

### perfis — 1:1 com a conta de autenticação

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | uuid | PK, igual ao `auth.users.id` | 
| nome_exibicao | texto | nome mostrado na saudação do Início e em listas; decisão do dono em 2026-12-10 | 
| criado_em | data/hora |  | 
| atualizado_em | data/hora |  | 

Conta criada por cadastro aberto no Supabase Auth; vários aparelhos por conta sincronizam os mesmos dados; a exclusão definitiva da conta é feita por Edge Function (`auth.admin.deleteUser`), com pedido offline pendente na `fila_sync` até a conexão voltar.

### sessoes — estudo e Prova Inteira

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | uuid | PK | 
| usuario_id | uuid | FK | 
| tipo | texto | `estudo` ou `prova_inteira` | 
| status | texto | `aberta`, `concluida`, `abandonada` | 
| arquivada | booleano | sessão concluída não se exclui, só oculta/arquiva | 
| idioma_texto | texto | variante do texto usada na sessão (`en` ou `es`), fixada no início | 
| filtros_json | json | tipo, ano/edição, disciplinas, tópicos, idioma do texto, modo de seleção | 
| ordem_questoes | json | ordem das questões desta sessão | 
| posicao_atual | inteiro | índice, em `ordem_questoes`, da questão exibida. Decisão do dono em 2026-12-11 (Fase 2.3c): grava-se imediatamente no Dexie local a cada navegação, para a retomada continuar na mesma questão; o envio ao Supabase é agrupado/debounced em lotes pela `fila_sync`. `0` = começo; sessão nova começa em `0` | 
| versao_acervo | texto | fixada no início; não muda ao retomar | 
| tempo_limite_min | inteiro | só Prova Inteira: 330 (1º dia) ou 300 (2º dia); ao estourar, finaliza com o preenchido | 
| inicio | data/hora |  | 
| fim | data/hora | nulo enquanto aberta | 
| criado_em / atualizado_em | data/hora |  | 

Regra: no máximo 3 sessões abertas do tipo `estudo` e 1 do tipo `prova_inteira` por usuário; cada sessão de estudo tem no máximo **60 questões** (a Prova Inteira mantém as 90 do dia). Abandonar uma sessão de estudo com pelo menos uma resposta exclui `sessoes`, `rascunhos_sessao` e `tentativas` daquela sessão, e as questões voltam a ser elegíveis; o desfazer de 5 s no app restaura a sessão e o rascunho.

### rascunhos_sessao — um por sessão aberta

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | uuid | PK | 
| sessao_id | uuid | FK único (1 rascunho por sessão) | 
| usuario_id | uuid | FK | 
| respostas_json | json | mapa `questao_id` → `{ alternativa, chutei, confirmada }` | 
| idioma_texto | texto | variante usada na sessão | 
| criado_em / atualizado_em | data/hora |  | 

Apagado do servidor depois que as tentativas finais forem confirmadas como sincronizadas.

### tentativas — somente inserção

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | uuid | PK | 
| usuario_id | uuid | FK | 
| sessao_id | uuid | FK | 
| questao_id | texto | referência à questão do acervo | 
| alternativa_escolhida | texto | letra marcada | 
| acertou | booleano |  | 
| chutei | booleano | marcado pela pessoa ao responder | 
| marcacoes_erro | texto\[\] | **foto** das marcações no momento do registro; não muda depois | 
| respondida_em | data/hora | ordena a sequência para o algoritmo | 
| criado_em | data/hora | sem `atualizado_em`: registro imutável | 

Questões em branco não geram tentativa. Uma tentativa por questão respondida ao concluir a sessão (`unique (sessao_id, questao_id)` aplicado na Fase 3.1).

### marcacoes_questao — caderno de erros (classificação pessoal)

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | uuid | PK | 
| usuario_id | uuid | FK | 
| questao_id | texto | único por usuário | 
| marcacoes | texto\[\] | `Atenção/Conta`, `Conteúdo`, `Distrator/Interpretação`, várias permitidas | 
| origem | texto | `ia_sugerida` ou `pessoa` | 
| criado_em / atualizado_em | data/hora | editável; correção vale para revisões futuras | 

Não altera o pacote compartilhado nem as tentativas já registradas.

### revisoes — fila de revisão (cache sincronizado)

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| usuario_id + questao_id | uuid + texto | chave composta | 
| marcacoes | texto\[\] | marcações atuais, usadas na carência | 
| proxima_revisao_em | data/hora | recalculada a partir da **última resposta** | 
| acertos_consecutivos | inteiro | contador derivado; em Estudo/Prova Inteira a saída da fila ocorre no **primeiro acerto sem chute** (decisão do dono, 2026-12-19; a regra antiga de 2 acertos em sessões distintas foi removida); na revisão do Caderno, qualquer acerto (com ou sem chute) move para `fora_da_fila` (decisão do dono, 2026-12-22) | 
| sessao_ultimo_acerto | uuid | sessão do último acerto sem chute; usado como histórico, não como critério de saída | 
| ultima_resposta_em | data/hora | base do relógio; edição de marcação não reinicia; a classificação de `sem_classificacao` reinicia na data da classificação (decisão do dono, 2026-12-22) | 
| status | texto | `na_fila`, `fora_da_fila`, `sem_classificacao` | 
| criado_em / atualizado_em | data/hora | adicionados na Fase 3.1 (revisão de schema) para suportar LWW e pull incremental | 

Sincronizado como cache: o estado vai ao servidor para a troca de aparelho preservar a fila, e o aparelho recalcula a partir de `tentativas` e `marcacoes_questao` quando falta dado.

### redacoes

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | uuid | PK | 
| usuario_id | uuid | FK | 
| tipo | texto | `esqueleto_guiado` ou `completa` | 
| proposta_id | texto | nulo se tema livre | 
| proposta_ano / proposta_edicao | inteiro / texto | quando houver proposta do acervo | 
| titulo | texto | título livre ou derivado da proposta | 
| texto | texto | editável **somente antes de enviar** | 
| status | texto | `rascunho`, `enviada`, `corrigida` | 
| enviada_em | data/hora | a partir daqui o texto fica bloqueado | 
| criado_em / atualizado_em | data/hora | salvamento automático; sem histórico de versões | 

Não pode ser reenviada nem editada após o envio. Escrever de novo = criar outra redação.

### correcoes — uma por redação enviada

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | uuid | PK | 
| redacao_id | uuid | FK | 
| usuario_id | uuid | FK | 
| tipo | texto | `esqueleto_guiado` ou `completa` | 
| status | texto | `parcial` ou `final` | 
| ias_responderam / ias_total | inteiro | alimenta o aviso "n de m IAs"; `ias_total` é 2 sem divergência e 3 quando a IA de desempate é acionada |
| notas_competencias | json | C1–C5; competência sem resposta fica nula, nunca zero |
| total | inteiro | só preenchido quando todas as competências têm nota |
| parcial_esqueleto | inteiro | `/600`, só com C2, C3 e C5 avaliadas |
| divergencia_alta | booleano | duas IAs principais diferem em mais de 80 pontos em alguma competência (dispara a 3ª IA de desempate; permanece verdadeiro se o desempate falhar com `2 de 3 IAs`) |
| criado_em / atualizado_em | data/hora | repetir IA falha atualiza a mesma execução | 

### correcoes_por_ia — proveniência por modelo

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | uuid | PK | 
| correcao_id | uuid | FK | 
| usuario_id | uuid | FK (adicionado na Fase 3.1 para RLS direto e pull incremental) | 
| nome_exibicao | texto | cópia do nome usado na época | 
| provedor | texto | cópia, sem chave |
| modelo_id | texto | cópia |
| papel | texto | `principal` ou `desempate` |
| notas_competencias | json | notas desta IA (múltiplos de 40 por competência) |
| descartada | json | opcional; mapa competência → booleano indicando se a nota desta IA ficou fora da média naquela competência (ex.: a mais distante no desempate); nas principais fica vazio quando nenhuma foi descartada |
| erro | texto | nulo se respondeu; permite repetir só as que falharam |
| criado_em | data/hora |  |

Remover uma configuração de IA não apaga estes registros. O `descartada` é por competência porque a mesma IA de desempate pode ficar entre as duas mais próximas em uma competência e ser descartada em outra; quando a 3ª IA não é acionada, só existem registros `principal` e `descartada` fica vazio.

### configs_ia

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | uuid | PK | 
| usuario_id | uuid | FK | 
| nome_exibicao | texto |  | 
| endpoint | texto |  | 
| modelo_id | texto |  | 
| chave_referencia | texto | referência ao item no Keystore; **a chave nunca é sincronizada** | 
| papel | texto | `chat`, `redacao` ou `ambos` | 
| ativa | booleano |  | 
| ordem | inteiro | ordem de apresentação na banca; não muda a média | 
| criado_em / atualizado_em | data/hora |  | 

Limites: até 3 para chat, até 3 para redação (2 principais + 1 de desempate); a mesma configuração pode servir aos dois papéis.

### preferencias

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| usuario_id | uuid | PK e FK | 
| idioma_padrao | texto | vale para sessões novas | 
| lembrete_hora | texto | padrão 18h | 
| modo_sobrevivencia | booleano | toggle do Início | 
| criado_em / atualizado_em | data/hora |  | 

### fila_sync (local, não vai ao Supabase)

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | uuid | PK | 
| entidade / entidade_id | texto | o que precisa ser enviado | 
| operacao | texto | `inserir`, `atualizar`, `excluir` | 
| payload | json |  | 
| criado_em / tentativas_envio | data/hora / inteiro | nunca descartado automaticamente | 

A gravação local no Dexie é imediata a cada ação; o envio ao Supabase é agrupado/debounced em lotes periódicos de 30–60 s, ao sair da tela ou ao concluir a sessão — nunca uma requisição HTTP por clique. Upserts via PostgREST usam `Prefer: return=minimal`. Também cobre o pedido de exclusão de conta/dados feito offline, que fica pendente até a conexão voltar.

## Acervo compartilhado

Não é dado pessoal: pacote versionado no GitHub Releases (repositório público, tag `acervo-vX`) + cópia local. As tabelas pessoais do Postgres do Supabase guardam apenas `questao_id` e `versao_acervo`; enunciados e imagens não ficam no banco.

### acervo_versoes

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | texto | identificador da versão | 
| publicado_em | data/hora |  | 
| hash | texto | integridade do pacote | 
| notas | texto |  | 

### questoes

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | texto | PK | 
| ano / edicao | inteiro / texto | edição separa aplicação regular de outras, no futuro | 
| posicao | inteiro | ordem do caderno azul | 
| variante_chave | texto | mesmo valor nas duas linhas quando o trecho difere por idioma | 
| idioma_texto | texto | `pt` quando não há texto estrangeiro; `en` ou `es` quando o trecho da questão está nessa língua | 
| disciplina / area / subarea / topico_id | texto | taxonomia fechada do INEP | 
| classificacao_confirmada | booleano | sem confirmação, fora de sessões aleatórias, Sobrevivência e fila | 
| status | texto | `normal` ou `anulada` | 
| mensagem_anulacao | texto | aviso exibido na Prova Inteira | 
| contexto | texto | enunciado | 
| arquivos | texto\[\] | imagens no sistema de arquivos | 
| alternativas | json | letra, texto, arquivo | 
| correta | texto | gabarito vigente na versão; sem recálculo retroativo | 

**Uma linha por posição da prova.** A mesma questão aparece nos dois cadernos (inglês e espanhol), mas isso não duplica o registro: se o trecho é em português, existe **uma linha só**, com `idioma_texto = 'pt'`; se o trecho é em inglês ou espanhol, existem **duas linhas** (uma `en`, uma `es`) com o mesmo `variante_chave`. O pipeline deduplica o que o dataset guarda em pastas separadas. Na sessão, vale a linha do idioma escolhido quando existir; senão, a linha `pt`.

### topicos

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | texto | PK | 
| area / subarea / nome | texto | derivados da Matriz de Referência do INEP | 
| referencia_inep | texto |  | 

Lista fechada; questões sem correspondência ficam sem `topico_id` e vão para revisão manual.

### cola_de_bolso — cartões de consulta por tópico (compartilhado)

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | texto | PK (ex.: `mat-quad-vertice`) | 
| topico_id | texto | FK `topicos`; agrupa os cartões dentro da pasta do tópico | 
| ordem | inteiro | ordem de exibição dos cartões dentro da pasta | 
| titulo | texto | nome curto exibido no card da lista e no cabeçalho do modal | 
| preview | texto | expressão resumida em uma linha exibida no card fechado da lista | 
| tipo | texto | `formula`, `tabela` ou `regra`; define como o bloco central de destaque do modal renderiza | 
| destaque_json | json | conteúdo do bloco principal de destaque: para `formula`, lista de strings LaTeX (`["X_v = -\\frac{b}{2a}", ...]`); para `tabela`, linhas/colunas estruturadas; para `regra`, texto principal | 
| termos_json | json | lista opcional `[{ "simbolo": "Δ", "significado": "..." }]` que alimenta a seção "O que significa cada termo" no modal (omitida se vazia) | 
| nota | texto | dica prática ou condição de aplicação opcional exibida no bloco de rodapé do modal | 
| termos_busca | texto\[\] | nomes de fórmulas e sinônimos, para a busca | 
| atualizado_em | data/hora |  | 

Regra de uso: estrutura de dados padronizada (decisão do dono em 2026-12-15, substituindo o campo único de texto livre) para garantir consistência visual entre centenas de itens gerados em lote na Fase 4.4. Na navegação em dois níveis do bottom sheet (`54vh`), o nível 1 lista as pastas de tópicos por disciplina e o nível 2 exibe os cartões compactos (`titulo` + `preview`); tocar em um cartão abre o modal centralizado com `destaque_json`, `termos_json` e `nota`. Ao abrir a Cola de Bolso a partir de uma questão, abrir já no tópico daquela questão quando identificado; caso contrário (ou se não houver cartões para o tópico), abrir na visão de disciplinas e pastas.

### propostas_redacao

| Campo | Tipo | Regra | 
| ----- | ----- | ----- | 
| id | texto | PK | 
| ano / edicao | inteiro / texto |  | 
| titulo | texto |  | 
| texto_proposta | texto | fora da primeira versão | 
| imagem_webp | texto | fora da primeira versão | 

## Notas da Fase 3.1 (schema aplicado no Supabase)

Aplicado em 2026-12-17: 11 tabelas pessoais com RLS (`(select auth.uid())`), triggers de `sync_lww()` (LWW por `atualizado_em`, respeitando timestamp do cliente), `pg_advisory_xact_lock` nos limites de `sessoes` (3 `estudo` abertas) e `configs_ia` (3 chat / 3 redação, sendo 2 principais + 1 de desempate), bloqueio completo de `redacoes` após `enviada_em`, proteção de `tentativas` contra exclusão por cascata (`sessoes_delete_own` bloqueia `concluida` e sessões com tentativas) e `revoke` em `anon` e em `update/delete/truncate` de `tentativas`. O formato do `questao_id` segue o `idioma_texto`: `2023-12` para a linha `pt`, `2023-12-en` e `2023-12-es` para as variantes.