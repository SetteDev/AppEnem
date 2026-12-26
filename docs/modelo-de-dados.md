# Modelo de dados (lógico)

Modelo lógico: entidades, atributos, chaves e relações. Não define SQL, tipos físicos, índices, migrations nem políticas de RLS — isso é Fase 3 (schema já aplicado; notas ao fim). Origem: decisões da Fase 0 (`dados-e-acervo.md`, `sessoes.md`, `vinganca-de-erros.md`, `contas-e-sync.md`, `ia-e-redacao.md`). Deriva os tipos TypeScript do repositório e as tabelas do Supabase.

## Convenções

- Dados pessoais têm `usuario_id` referenciando `perfis.id`, isolados por RLS (`usuario_id = auth.uid()`).
- Tipos lógicos: `uuid`, `texto`, `inteiro`, `booleano`, `data/hora`, `json`, `texto[]`.
- "Sincroniza" = vai ao Supabase e volta em outro aparelho; "Local" = só no aparelho; "Derivado" = recalculável.
- Salvo indicado, dados editáveis têm `atualizado_em` com regra LWW (vence o mais recente).
- "Cartões" saiu do modelo (feature não definida; ver `pendencias.md`).

## Entidades pessoais

### perfis — 1:1 com a conta de autenticação

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK, igual ao `auth.users.id` |
| nome_exibicao | texto | nome da saudação do Início e listas (decisão de 2026-12-10) |
| criado_em / atualizado_em | data/hora | |

Cadastro aberto no Supabase Auth; vários aparelhos por conta sincronizam os mesmos dados; exclusão definitiva via Edge Function (`auth.admin.deleteUser`), com pedido offline pendente na `fila_sync` até a conexão voltar.

### sessoes — estudo e Prova Inteira

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| usuario_id | uuid | FK |
| tipo | texto | `estudo` ou `prova_inteira` |
| status | texto | `aberta`, `concluida`, `abandonada` |
| arquivada | booleano | sessão concluída não se exclui, só oculta/arquiva |
| idioma_texto | texto | idioma estrangeiro escolhido na sessão (`en`/`es`), fixado no início |
| filtros_json | json | tipo, ano/edição, disciplinas, tópicos, idioma estrangeiro escolhido, modo de seleção |
| ordem_questoes | json | ordem das questões desta sessão |
| posicao_atual | inteiro | índice em `ordem_questoes` da questão exibida; `0` = começo. Gravada imediatamente no Dexie local a cada navegação e enviada ao Supabase em lotes/debounce pela `fila_sync` |
| versao_acervo | texto | fixada no início; não muda ao retomar |
| tempo_limite_min | inteiro | só Prova Inteira: 330 (1º dia) ou 300 (2º dia); ao estourar, finaliza com o preenchido |
| inicio / fim | data/hora | `fim` nulo enquanto aberta |
| criado_em / atualizado_em | data/hora | |

No máximo 3 sessões abertas `estudo` e 1 `prova_inteira` por usuário; cada estudo tem no máximo **60 questões** (Prova Inteira mantém as 90 do dia). Abandonar estudo com pelo menos uma resposta exclui `sessoes`, `rascunhos_sessao` e `tentativas` daquela sessão; as questões voltam a ser elegíveis e o desfazer de 5 s restaura sessão e rascunho.

### rascunhos_sessao — um por sessão aberta

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| sessao_id | uuid | FK único (1 por sessão) |
| usuario_id | uuid | FK |
| respostas_json | json | mapa `questao_id` → `{ alternativa, chutei, confirmada }` |
| idioma_texto | texto | idioma estrangeiro escolhido na sessão (`en`/`es`) |
| criado_em / atualizado_em | data/hora | |

Apagado do servidor depois que as tentativas finais são confirmadas como sincronizadas.

### tentativas — somente inserção

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| usuario_id | uuid | FK |
| sessao_id | uuid | FK |
| questao_id | texto | referência à questão do acervo |
| alternativa_escolhida | texto | letra marcada |
| acertou | booleano | |
| chutei | booleano | marcado pela pessoa ao responder |
| marcacoes_erro | texto[] | **foto** das marcações no registro; não muda depois |
| respondida_em | data/hora | ordena a sequência do algoritmo |
| criado_em | data/hora | imutável, sem `atualizado_em` |

Questões em branco não geram tentativa. Uma tentativa por questão respondida ao concluir a sessão (`unique (sessao_id, questao_id)`).

### marcacoes_questao — caderno de erros (classificação pessoal)

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| usuario_id | uuid | FK |
| questao_id | texto | único por usuário |
| marcacoes | texto[] | `Atenção/Conta`, `Conteúdo`, `Distrator/Interpretação`; várias permitidas |
| origem | texto | `ia_sugerida` ou `pessoa` |
| criado_em / atualizado_em | data/hora | editável; correção vale para revisões futuras |

Não altera o pacote compartilhado nem tentativas já registradas.

### revisoes — fila de revisão (cache sincronizado)

| Campo | Tipo | Regra |
| --- | --- | --- |
| usuario_id + questao_id | uuid + texto | chave composta |
| marcacoes | texto[] | marcações atuais, usadas na carência |
| proxima_revisao_em | data/hora | recalculada a partir da **última resposta** |
| acertos_consecutivos | inteiro | derivado; no Estudo/Prova Inteira a saída da fila ocorre no **primeiro acerto sem chute** (2026-12-19; removida a regra antiga de 2 acertos); na revisão do Caderno qualquer acerto (com ou sem chute) move para `fora_da_fila` (2026-12-22) |
| sessao_ultimo_acerto | uuid | histórico; não é critério de saída |
| ultima_resposta_em | data/hora | base do relógio; edição de marcação não reinicia; `sem_classificacao` reinicia na data da classificação (2026-12-22) |
| status | texto | `na_fila`, `fora_da_fila`, `sem_classificacao` |
| criado_em / atualizado_em | data/hora | adicionados na Fase 3.1 para LWW e pull incremental |

Sincronizado como cache; o aparelho recalcula a partir de `tentativas` e `marcacoes_questao` quando falta dado.

### redacoes

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| usuario_id | uuid | FK |
| tipo | texto | `esqueleto_guiado` ou `completa` |
| proposta_id | texto | nulo se tema livre |
| proposta_ano / proposta_edicao | inteiro / texto | quando houver proposta do acervo |
| titulo | texto | título livre ou derivado da proposta |
| texto | texto | editável **somente antes de enviar** |
| blocos_esqueleto | json | opcional; `{ tese, repertorio, argumento_1, argumento_2, proposta }` quando `tipo = 'esqueleto_guiado'`; nulo para `completa` |
| status | texto | `rascunho`, `enviada`, `corrigida` |
| enviada_em | data/hora | a partir daqui o texto fica bloqueado |
| criado_em / atualizado_em | data/hora | autosave; sem histórico de versões |

Não pode ser reenviada nem editada após o envio; escrever de novo = nova redação. Múltiplos rascunhos simultâneos são permitidos.

### correcoes — uma por redação enviada

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| redacao_id | uuid | FK |
| usuario_id | uuid | FK |
| tipo | texto | `esqueleto_guiado` ou `completa` |
| status | texto | `parcial` ou `final` |
| ias_responderam / ias_total | inteiro | aviso “n de m IAs”; `ias_total` é 2 sem divergência e 3 quando a IA de desempate é acionada |
| notas_competencias | json | C1–C5; competência sem resposta fica nula, nunca zero |
| total | inteiro | só preenchido quando todas as competências têm nota |
| parcial_esqueleto | inteiro | `/600`, só com C2, C3 e C5 avaliadas |
| divergencia_alta | booleano | duas IAs principais diferem em > 80 pontos em alguma competência (dispara a 3ª IA; permanece verdadeiro se o desempate falhar com `2 de 3`) |
| competencias_divergentes | texto[] | competências que acionaram o desempate (ex.: `['C2', 'C3']`); várias simultâneas |
| criado_em / atualizado_em | data/hora | repetir IA falha atualiza a mesma execução |

### correcoes_por_ia — proveniência por modelo

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| correcao_id | uuid | FK |
| usuario_id | uuid | FK (Fase 3.1, para RLS direto e pull incremental) |
| nome_exibicao / provedor / modelo_id | texto | cópia da época; sem chave |
| papel | texto | `principal` ou `desempate` |
| notas_competencias | json | notas desta IA (múltiplos de 40 por competência) |
| descartada | json | opcional; competência → booleano indicando se a nota ficou fora da média naquela competência |
| feedback | texto | opcional; avaliação geral da tela dedicada `Ver análise` |
| feedback_competencias | json | opcional; competência → texto (`C1`–`C5`) exibido em `Ver análise` |
| competencias_avaliadas | texto[] | opcional; usado pelo `Corretor 3 · Desempate` quando avalia só as competências divergentes |
| erro | texto | nulo se respondeu; permite repetir só as que falharam |
| criado_em | data/hora | |

Os registros permanecem como proveniência interna dos slots, sem chaves. A mesma IA de desempate pode ficar entre as duas mais próximas em uma competência e ser descartada em outra; quando a 3ª IA não é acionada, só existem registros `principal` e `descartada` fica vazio. Na mesma correção nenhum modelo se repete: os dois principais usam modelos diferentes e toda nova chamada (desempate, fallback, hedge, retry de JSON inválido, `Tentar novamente`) usa outro modelo ainda não usado.

### chamadas_ia — telemetria de chamadas (servidor)

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| correcao_id | uuid | FK; agrupa as chamadas da mesma correção |
| provedor / modelo_id | texto | API/provedor e identificador do modelo chamado |
| chave_apelido | texto | apelido da chave nos Secrets; **nunca o segredo** |
| etapa | texto | `principal`, `desempate`, `fallback`, `hedge`, `retry_json` ou `retry_manual` |
| inicio | data/hora | início da chamada |
| latencia_ms | inteiro | duração da chamada |
| status_http | inteiro | nulo quando não houve resposta HTTP |
| resultado | texto | `sucesso`, `erro_rede`, `timeout`, `cota`, `auth`, `servidor` ou `json_invalido` |
| tokens_entrada / tokens_saida | inteiro | opcionais; preenchidos quando o provedor informa |
| criado_em | data/hora | |

Gravada somente pela Edge Function com service role, para cada chamada de modelo, inclusive falhas, fallback e hedge. Sem acesso pelo app e sem RLS de leitura/escrita para `anon`/`authenticated`. Não guarda o texto da redação nem dados pessoais sensíveis. Serve para análise futura via SQL/service role no Supabase: provedores mais usados, latência, erros, disponibilidade e cruzamento de qualidade/descarte com `correcoes_por_ia`.

### preferencias

| Campo | Tipo | Regra |
| --- | --- | --- |
| usuario_id | uuid | PK e FK |
| idioma_padrao | texto | idioma estrangeiro escolhido (`en` ou `es`); padrão inicial `en`; vale para sessões novas |
| lembrete_hora | texto | padrão 18h |
| modo_sobrevivencia | booleano | toggle do Início |
| criado_em / atualizado_em | data/hora | |

### fila_sync (local, não vai ao Supabase)

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| entidade / entidade_id | texto | o que precisa ser enviado |
| operacao | texto | `inserir`, `atualizar`, `excluir` |
| payload | json | |
| criado_em / tentativas_envio | data/hora / inteiro | nunca descartado automaticamente |

Gravação local no Dexie imediata a cada ação; envio ao Supabase agrupado/debounced em lotes periódicos de 30–60 s, ao sair da tela ou ao concluir a sessão — nunca uma requisição por clique. Upserts via PostgREST usam `Prefer: return=minimal`. Também cobre exclusão de conta/dados pedida offline, pendente até a conexão voltar.

## Acervo compartilhado

Não é dado pessoal: pacote versionado no GitHub Releases (repositório público, tag `acervo-vX`) + cópia local. As tabelas pessoais do Postgres guardam apenas `questao_id` e `versao_acervo`; enunciados e imagens não ficam no banco.

### acervo_versoes

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | texto | identificador da versão |
| publicado_em | data/hora | |
| hash | texto | integridade do pacote |
| notas | texto | |

### questoes

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | texto | PK |
| ano / edicao | inteiro / texto | edição separa aplicação regular de outras, no futuro |
| posicao | inteiro | ordem do caderno azul |
| variante_chave | texto | mesmo valor nas duas linhas quando o trecho difere por idioma |
| idioma_texto | texto | etiqueta da língua do conteúdo desta linha: `pt` para questão comum; `en` ou `es` para as variantes da mesma posição estrangeira |
| disciplina / area / subarea / topico_id | texto | taxonomia fechada do INEP |
| classificacao_confirmada | booleano | sem confirmação, fora de sessões aleatórias, Sobrevivência e fila |
| status | texto | `normal` ou `anulada` |
| mensagem_anulacao | texto | aviso exibido na Prova Inteira |
| contexto | texto | enunciado |
| arquivos | texto[] | imagens no sistema de arquivos |
| alternativas | json | letra, texto, arquivo |
| correta | texto | gabarito vigente na versão; sem recálculo retroativo |

**Uma linha por posição da prova.** Se o trecho é em português, existe **uma linha só** (`idioma_texto = 'pt'`); se é em inglês ou espanhol, existem **duas linhas** (`en` e `es`) com o mesmo `variante_chave`. O pipeline deduplica o que o dataset guarda em pastas separadas. A seleção no app é sempre uma linha por posição: se a posição tem versão estrangeira, mostra a linha do idioma escolhido (`en` ou `es`); se não tem, mostra a linha `pt`. Nunca filtra a lista inteira por idioma. A IA não classifica idioma: `idioma_texto` vem da extração/fonte.

### topicos

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | texto | PK |
| area / subarea / nome | texto | derivados da Matriz de Referência do INEP |
| referencia_inep | texto | |

Lista fechada; questões sem correspondência ficam sem `topico_id` e vão para revisão manual.

### cola_de_bolso — cartões de consulta por tópico (compartilhado)

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | texto | PK (ex.: `mat-quad-vertice`) |
| topico_id | texto | FK `topicos`; agrupa os cartões na pasta do tópico |
| ordem | inteiro | ordem de exibição dos cartões na pasta |
| titulo | texto | nome curto no card da lista e no cabeçalho do modal |
| preview | texto | expressão resumida em uma linha no card fechado |
| tipo | texto | `formula`, `tabela` ou `regra`; define o bloco central do modal |
| destaque_json | json | conteúdo do bloco principal: `formula` = lista de strings LaTeX; `tabela` = linhas/colunas estruturadas; `regra` = texto principal |
| termos_json | json | opcional; `[{ "simbolo": "Δ", "significado": "..." }]` para “O que significa cada termo” (omitida se vazia) |
| nota | texto | dica prática ou condição de aplicação opcional no rodapé do modal |
| termos_busca | texto[] | nomes de fórmulas e sinônimos, para a busca |
| atualizado_em | data/hora | |

Regra de uso: estrutura padronizada (decisão de 2026-12-15, substituindo texto livre) para consistência visual na geração em lote da Fase 4.4. Na navegação em dois níveis do sheet (`54vh`), o nível 1 lista pastas de tópicos por disciplina e o nível 2 exibe cartões compactos (`titulo` + `preview`); tocar em um cartão abre o modal centralizado com `destaque_json`, `termos_json` e `nota`. Aberta a partir de uma questão, abre já no tópico dela quando identificado; caso contrário (ou sem cartões), abre na visão de disciplinas e pastas.

### propostas_redacao

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | texto | PK |
| ano / edicao | inteiro / texto | `edicao`: `regular`, `reaplicacao` ou `apostila` |
| titulo | texto | |
| texto_proposta | texto | opcional; nulo quando a proposta é apresentada por imagem |
| imagem_webp | texto | imagem da folha da proposta; acervo ativo (Regular, Reaplicação 2009–2026 e Apostila ~70 páginas), 100+ propostas |

## Notas do schema (Fase 3.1 + migration de 2026-12-26 aplicada)

Modelo lógico: 10 tabelas pessoais com RLS (`(select auth.uid())`), triggers `sync_lww()` (LWW por `atualizado_em`, respeitando timestamp do cliente), `pg_advisory_xact_lock` no limite de `sessoes` (3 `estudo` abertas; saiu o lock de `configs_ia`), bloqueio de `redacoes` após `enviada_em`, proteção de `tentativas` contra exclusão por cascata (`sessoes_delete_own` bloqueia `concluida` e sessões com tentativas) e `revoke` em `anon` e em `update/delete/truncate` de `tentativas`. O formato de `questao_id` segue o `idioma_texto`: `2023-12` para `pt`, `2023-12-en` e `2023-12-es` para variantes. `chamadas_ia` é telemetria de servidor gravada pela Edge Function com service role, sem acesso pelo app. **Migration de 2026-12-26 aplicada pelo dono no SQL Editor** (retorno `Success. No rows returned`): removeu `configs_ia`; criou `chamadas_ia` com FK para `correcoes(id)` (`on delete cascade`), checks de etapa/resultado/latência/status HTTP/tokens, índices por `correcao_id` e `criado_em`, RLS habilitada, `revoke` de `public`/`anon`/`authenticated` e `grant select, insert` para `service_role` (que também mantém os privilégios padrão do papel no Supabase); restringiu `preferencias.idioma_padrao`, `sessoes.idioma_texto` e `rascunhos_sessao.idioma_texto` a `en`/`es` com padrão `en` (valores legados `pt`/nulos viraram `en`).
