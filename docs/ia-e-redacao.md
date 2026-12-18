# IA e redação

Configuração dos modelos, chamadas, tratamento de falhas e regras de correção. Decisões da Fase 0.

## Configuração dos modelos
- Não há provedores pré-definidos. Cada modelo é configurado manualmente nas Configurações com: endpoint, chave da API, ID do modelo e nome de exibição.
- Dois grupos independentes: **até 3 modelos para chat** e **até 4 modelos para a banca de redação**. A mesma configuração pode ser usada nos dois grupos.
- Nas Configurações, a pessoa ativa até quatro modelos para a banca e escolhe a ordem de apresentação. A ordem não muda o cálculo da média.
- Os chats usam um modelo padrão configurável.
- Remover uma configuração de IA não apaga resultados antigos: cada resultado guarda uma cópia do nome, do provedor e do ID do modelo usados (não guarda a chave).

## Chamadas e dados enviados
- Chamadas com o HTTP nativo do Capacitor (evita CORS).
- JSON de saída validado por schema. JSON inválido recebe 1 repetição automática antes de contar como falha.
- Às IAs de correção é enviado somente o texto atual da redação e o contexto pedagógico necessário. Não são enviados nome, e-mail, ID da conta, redações anteriores nem estatísticas de desempenho.
- Aviso único nas Configurações: provedores gratuitos podem usar os dados enviados para treino.
- Chaves de API no armazenamento seguro do Android (Keystore). O "Exportar Config .json" pergunta se inclui as chaves e, se incluir, pede senha para cifrar.

## Falhas e resultados parciais
- Se uma IA falha ou estoura a cota, o resultado é calculado provisoriamente com as que responderam, mostrando "n de m IAs" e quais falharam.
- É possível tentar novamente apenas as IAs que falharam, atualizando a mesma execução de correção.
- A correção pode ser finalizada com respostas parciais, mantendo o aviso "n de m IAs".
- Uma competência sem nenhuma resposta aparece como "sem resultado"/pendente. Ausência nunca vira nota zero.
- O total só é calculado quando todas as competências tiverem nota; até lá, as notas disponíveis aparecem marcadas como parciais.
- Na fase de construção, um modo de depuração mostra o erro bruto.

## Esqueleto Guiado
- Avalia só C2, C3 e C5 (0–200 cada). Mostra o parcial "x/600". C1 e C4 não recebem nota.
- O parcial não entra na média da Redação Completa.
- Se faltar uma competência, mostra as recebidas, marca a ausente como pendente, permite repetir a IA e não calcula o parcial até as três estarem avaliadas.

## Redação Completa
- Para cada competência, média das notas das IAs que responderam, arredondada ao múltiplo de 20 mais próximo. Total = soma das competências.
- Não se descartam maior e menor nota quando há 4 IAs. Média simples, depois arredondamento.
- Empate exato no meio (ex.: 150) arredonda para baixo.
- Aviso "divergência alta" quando duas IAs diferem em mais de 80 pontos numa competência.
- O exemplo "810" do PDF original era inalcançável e sai do documento.

## Memória Dinâmica e Radar
- A Memória Dinâmica injetada nas IAs traz, para C2, C3 e C5, a média dos esqueletos e a média das redações completas separadas. Para C1 e C4, só as redações completas.
- O Radar segue a mesma regra, com a origem marcada.
- Nada disso inclui identificadores pessoais (ver "Chamadas e dados enviados").

## Rascunho e envio
- Salvamento automático local imediato enquanto a pessoa escreve (Dexie); a versão atual é enviada ao Supabase em lotes/debounce pela `fila_sync` e sincronizada por `updated_at`, sem histórico de versões. Uma nova revisão só é criada quando a pessoa envia para correção.
- O rascunho de redação fica local e é sincronizado por conta; ao voltar, a pessoa pode continuar ou excluir.
- A redação é editável **somente antes de enviar**. Depois de enviada, fica bloqueada: não pode ser editada nem reenviada para correção.
- Para escrever de novo sobre a mesma proposta, a pessoa cria uma nova redação, com correção própria.
- Cada redação guarda a proposta e a edição/ano quando houver, e aceita tema livre com título informado pela pessoa.
- As propostas disponíveis e o que fica fora da primeira versão estão em `docs/dados-e-acervo.md`.
