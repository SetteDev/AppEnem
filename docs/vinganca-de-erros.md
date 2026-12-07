# Vingança de Erros e Modo Sobrevivência

Repetição espaçada, marcações de erro e o modo diário de cinco questões. Decisões da Fase 0.

## Carências e intervalos
- Atenção/Conta: 10 dias. Conteúdo e Distrator/Interpretação: 21 dias.
- Depois da carência, intervalos de 21 → 45 → 90 dias, contados a partir do último acerto.
- A questão sai da fila após 2 acertos consecutivos, e os dois acertos precisam ocorrer em **sessões distintas**. Não há intervalo mínimo entre eles além disso.
- Um erro zera a contagem e reinicia o ciclo pela carência da categoria atual. Um erro posterior a uma questão já fora da fila abre um novo ciclo.
- Chute Certo entra na fila com carência de 14 dias.

## Marcações de erro
- Uma questão pode ter várias marcações, sem limite máximo.
- A IA sugere as marcações (Atenção/Conta, Conteúdo, Distrator/Interpretação); a pessoa responde primeiro e revisa as sugestões antes de concluir a sessão.
- A sessão pode ser concluída com respostas erradas ainda sem classificação; essas questões ficam fora das filas até serem classificadas.
- A pessoa pode corrigir as marcações a qualquer momento. A correção vale para as revisões futuras, recalcula a próxima data a partir da última resposta registrada e **não altera a tentativa original**.
- As marcações são pessoais: corrigir não muda o pacote compartilhado.
- Carência com várias marcações: vale a **maior** carência entre as categorias marcadas.
- Chute Certo com outras marcações: vale o **maior** prazo entre 14 dias e as carências das categorias marcadas.

## Chute Certo
- A pessoa marca "chutei" ao enviar a resposta. A marca fica guardada na tentativa final, não altera o resultado certo/errado e, se acertar, inicia a revisão com carência de 14 dias.

## Modo Sobrevivência
- Sugere 5 questões por dia.
- Elegíveis: erros com Atenção/Conta ou Distrator/Interpretação que **não** tenham também a marcação Conteúdo. Nenhum erro de Conteúdo entra.
- As marcações usadas são as pessoais e atuais: se a pessoa adicionar Conteúdo, a questão sai das sugestões.
- As vagas restantes são preenchidas com questões aleatórias de qualquer tipo, inclusive erros de outros tipos, até completar cinco.
- A fila normal de revisão não tem limite diário; o limite de cinco é só do Modo Sobrevivência.
- A troca Semana Tranquila ↔ Modo Sobrevivência é manual, por toggle no Início.
