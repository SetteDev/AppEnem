# Modelo de dados (lógico)

**Proposta para aprovação.** Modelo lógico: entidades, atributos, chaves e relações. Não define SQL, tipos físicos, índices, migrations nem políticas de RLS — isso é Fase 3.

Origem: regras decididas na Fase 0 (`dados-e-acervo.md`, `sessoes.md`, `vinganca-de-erros.md`, `contas-e-sync.md`, `ia-e-redacao.md`). Serve para duas derivações: os tipos TypeScript do repositório da casca (Fase 2.2) e as tabelas do Supabase (Fase 3).

## Convenções
- Todos os dados pessoais têm `usuario_id` referenciando `perfis.id` e são isolados por RLS na Fase 3.
- Tipos lógicos: `uuid`, `texto`, `inteiro`, `booleano`, `data/hora`, `json`, `texto[]`.
- "Sincroniza" = vai ao Supabase e volta em outro aparelho. "Local" = só no aparelho. "Derivado" = pode ser recalculado a partir dos demais.
- Exceto onde indicado, dados editáveis têm `atualizado_em` e a regra é: vence o mais recente.
- "Cartões" saiu do modelo: feature ainda não definida (ver `pendencias.md`).

## Entidades pessoais

### perfis — 1:1 com a conta de autenticação
| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK, igual ao `auth.users.id` |
| nome_exibicao | texto | nome mostrado na saudação do Início e em listas; decisão do dono em 2026-12-10 |
| criado_em | data/hora | |
| atualizado_em | data/hora | |

Conta criada manualmente pelo dono no painel; um aparelho por conta; desativada bloqueia login mas mantém dados.

### sessoes — estudo e Prova Inteira
| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| usuario_id | uuid | FK |
| tipo | texto | `estudo` ou `prova_inteira` |
| status | texto | `aberta`, `concluida`, `abandonada` |
| arquivada | booleano | sessão concluída não se exclui, só oculta/arquiva |
| idioma_texto | texto | variante do texto usada na sessão (`en` ou `es`), fixada no início |
| filtros_json | json | tipo, ano/edição, disciplinas, tópicos, idioma do texto, modo de seleção |
| ordem_questoes | json | ordem das questões desta sessão |
| versao_acervo | texto | fixada no início; não muda ao retomar |
| tempo_limite_min | inteiro | só Prova Inteira: 330 (1º dia) ou 300 (2º dia); ao estourar, finaliza com o preenchido |
| inicio | data/hora | |
| fim | data/hora | nulo enquanto aberta |
| criado_em / atualizado_em | data/hora | |

Regra: no máximo uma sessão aberta por tipo por usuário.

### rascunhos_sessao — um por sessão aberta
| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| sessao_id | uuid | FK único (1 rascunho por sessão) |
| usuario_id | uuid | FK |
| respostas_json | json | mapa `questao_id` → `{ alternativa, chutei }` |
| idioma_texto | texto | variante usada na sessão |
| criado_em / atualizado_em | data/hora | |

Apagado do servidor depois que as tentativas finais forem confirmadas como sincronizadas.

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
| marcacoes_erro | texto[] | **foto** das marcações no momento do registro; não muda depois |
| respondida_em | data/hora | ordena a sequência para o algoritmo |
| criado_em | data/hora | sem `atualizado_em`: registro imutável |

Questões em branco não geram tentativa. Uma tentativa por questão respondida ao concluir a sessão.

### marcacoes_questao — caderno de erros (classificação pessoal)
| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| usuario_id | uuid | FK |
| questao_id | texto | único por usuário |
| marcacoes | texto[] | `Atenção/Conta`, `Conteúdo`, `Distrator/Interpretação`, várias permitidas |
| origem | texto | `ia_sugerida` ou `pessoa` |
| criado_em / atualizado_em | data/hora | editável; correção vale para revisões futuras |

Não altera o pacote compartilhado nem as tentativas já registradas.

### revisoes — fila de revisão (cache sincronizado)
| Campo | Tipo | Regra |
| --- | --- | --- |
| usuario_id + questao_id | uuid + texto | chave composta |
| marcacoes | texto[] | marcações atuais, usadas na carência |
| proxima_revisao_em | data/hora | recalculada a partir da **última resposta** |
| acertos_consecutivos | inteiro | saem da fila com 2, em sessões distintas |
| sessao_ultimo_acerto | uuid | garante que os 2 acertos sejam em sessões distintas |
| ultima_resposta_em | data/hora | base do relógio; edição de marcação não reinicia |
| status | texto | `na_fila`, `fora_da_fila`, `sem_classificacao` |

Sincronizado como cache: o estado vai ao servidor para a troca de aparelho preservar a fila, e o aparelho recalcula a partir de `tentativas` e `marcacoes_questao` quando falta dado.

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
| status | texto | `rascunho`, `enviada`, `corrigida` |
| enviada_em | data/hora | a partir daqui o texto fica bloqueado |
| criado_em / atualizado_em | data/hora | salvamento automático; sem histórico de versões |

Não pode ser reenviada nem editada após o envio. Escrever de novo = criar outra redação.

### correcoes — uma por redação enviada
| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| redacao_id | uuid | FK |
| usuario_id | uuid | FK |
| tipo | texto | `esqueleto_guiado` ou `completa` |
| status | texto | `parcial` ou `final` |
| ias_responderam / ias_total | inteiro | alimenta o aviso "n de m IAs" |
| notas_competencias | json | C1–C5; competência sem resposta fica nula, nunca zero |
| total | inteiro | só preenchido quando todas as competências têm nota |
| parcial_esqueleto | inteiro | `/600`, só com C2, C3 e C5 avaliadas |
| divergencia_alta | booleano | duas IAs diferem em mais de 80 pontos |
| criado_em / atualizado_em | data/hora | repetir IA falha atualiza a mesma execução |

### correcoes_por_ia — proveniência por modelo
| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| correcao_id | uuid | FK |
| nome_exibicao | texto | cópia do nome usado na época |
| provedor | texto | cópia, sem chave |
| modelo_id | texto | cópia |
| notas_competencias | json | notas desta IA |
| erro | texto | nulo se respondeu; permite repetir só as que falharam |
| criado_em | data/hora | |

Remover uma configuração de IA não apaga estes registros.

### configs_ia
| Campo | Tipo | Regra |
| --- | --- | --- |
| id | uuid | PK |
| usuario_id | uuid | FK |
| nome_exibicao | texto | |
| endpoint | texto | |
| modelo_id | texto | |
| chave_referencia | texto | referência ao item no Keystore; **a chave nunca é sincronizada** |
| papel | texto | `chat`, `redacao` ou `ambos` |
| ativa | booleano | |
| ordem | inteiro | ordem de apresentação na banca; não muda a média |
| criado_em / atualizado_em | data/hora | |

Limites: até 3 para chat, até 4 para redação; a mesma configuração pode servir aos dois papéis.

### preferencias
| Campo | Tipo | Regra |
| --- | --- | --- |
| usuario_id | uuid | PK e FK |
| idioma_padrao | texto | vale para sessões novas |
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

Também cobre o pedido de exclusão de dados feito offline, que fica pendente até a conexão voltar.

## Acervo compartilhado

Não é dado pessoal: pacote versionado no Storage + cópia local. As tabelas pessoais guardam apenas `questao_id` e `versao_acervo`.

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
| idioma_texto | texto | `pt` quando não há texto estrangeiro; `en` ou `es` quando o trecho da questão está nessa língua |
| disciplina / area / subarea / topico_id | texto | taxonomia fechada do INEP |
| classificacao_confirmada | booleano | sem confirmação, fora de sessões aleatórias, Sobrevivência e fila |
| status | texto | `normal` ou `anulada` |
| mensagem_anulacao | texto | aviso exibido na Prova Inteira |
| contexto | texto | enunciado |
| arquivos | texto[] | imagens no sistema de arquivos |
| alternativas | json | letra, texto, arquivo |
| correta | texto | gabarito vigente na versão; sem recálculo retroativo |

**Uma linha por posição da prova.** A mesma questão aparece nos dois cadernos (inglês e espanhol), mas isso não duplica o registro: se o trecho é em português, existe **uma linha só**, com `idioma_texto = 'pt'`; se o trecho é em inglês ou espanhol, existem **duas linhas** (uma `en`, uma `es`) com o mesmo `variante_chave`. O pipeline deduplica o que o dataset guarda em pastas separadas. Na sessão, vale a linha do idioma escolhido quando existir; senão, a linha `pt`.

### topicos
| Campo | Tipo | Regra |
| --- | --- | --- |
| id | texto | PK |
| area / subarea / nome | texto | derivados da Matriz de Referência do INEP |
| referencia_inep | texto | |

Lista fechada; questões sem correspondência ficam sem `topico_id` e vão para revisão manual.

### cola_de_bolso — conteúdo por tópico (compartilhado)
| Campo | Tipo | Regra |
| --- | --- | --- |
| id | texto | PK |
| topico_id | texto | FK topicos; o conteúdo pertence a um tópico |
| titulo | texto | |
| conteudo | texto | resumo, fórmulas e dicas do tópico |
| termos_busca | texto[] | nomes de fórmulas e sinônimos, para a busca |
| atualizado_em | data/hora | |

Regra de uso: ao abrir a Cola de Bolso a partir de uma questão, abrir já no tópico daquela questão. Se não houver conteúdo para esse tópico, abrir a visão geral com todas as grandes áreas, para ir adentrando pelos tópicos até achar. A busca aceita grande área, tópico e nome da fórmula.

### propostas_redacao
| Campo | Tipo | Regra |
| --- | --- | --- |
| id | texto | PK |
| ano / edicao | inteiro / texto | |
| titulo | texto | |
| texto_proposta | texto | fora da primeira versão |
| imagem_webp | texto | fora da primeira versão |

## Pontos a confirmar antes da Fase 3
Nenhum ponto aberto. O formato do `questao_id` segue o `idioma_texto`: `2023-12` para a linha `pt`, `2023-12-en` e `2023-12-es` para as variantes.
