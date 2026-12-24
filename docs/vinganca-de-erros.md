# Vingança de Erros e Modo Sobrevivência

Repetição espaçada, marcações de erro e o modo diário de cinco questões. Decisões da Fase 0.

## Carências e intervalos
- Atenção/Conta: 10 dias. Conteúdo e Distrator/Interpretação: 21 dias.
- Depois da carência, intervalos de 21 → 45 → 90 dias, contados a partir do último acerto.
- Em sessões de Estudo e Prova Inteira, a questão sai da fila no **primeiro acerto sem chute** (decisão do dono, 2026-12-19). Na revisão do Caderno de Erros, **qualquer acerto (com ou sem chute)** move a questão para `fora_da_fila` (*Já revisadas*), registrando a tentativa com o `chutei` preservado (decisão do dono, 2026-12-22); o `chutei` é o que mantém a questão elegível para novas sessões da aba Estudo. A regra antiga de 2 acertos consecutivos em sessões distintas foi removida; `acertos_consecutivos` continua no modelo apenas como contador derivado.
- Um erro reinicia o ciclo pela carência da categoria atual. Um erro posterior a uma questão já fora da fila abre um novo ciclo.
- `proxima_revisao_em` é recalculada a partir da **última resposta** (`ultima_resposta_em`), nunca de "agora": vale para o erro na revisão e para a edição de marcações. **Exceção — classificação de `sem_classificacao` (decisão do dono, 2026-12-22):** como a pessoa revê a questão ao classificar, a classificação conta como novo contato e agenda a carência cheia a partir do momento da classificação (`ultima_resposta_em = agora`, `proxima_revisao_em = agora + maior carência`), indo para `Próximas`.
- Chute Certo entra na fila com carência de 14 dias.

## Elegibilidade na aba Estudo
- Questões já acertadas **sem chute** — em sessões de Estudo, na Prova Inteira ou na revisão do Caderno de Erros — não aparecem mais em novas sessões da aba Estudo (decisão do dono, 2026-12-19).
- A Prova Inteira **não** aplica essa restrição: a prova continua podendo sortear qualquer questão das duas áreas gerais do dia.
- Acertos com chute não removem a questão da elegibilidade do Estudo; é exatamente essa a diferença do Chute Certo.
- Na casca, a regra é derivada da **última tentativa de acerto** (`getUltimaTentativaAcerto`): revisão `fora_da_fila` conta como "já acertada sem chute" e sai das novas sessões do Estudo; se o último acerto tem `chutei: true`, a questão permanece elegível (decisão do dono, 2026-12-21). Acertos sem chute em Estudo/Prova Inteira também saem das novas sessões mesmo sem linha em `revisoes` (a elegibilidade olha a última tentativa de acerto de cada questão).

## Já revisadas (somente leitura)
- Itens com status `fora_da_fila` (rótulo de UI **"Já revisadas"**) são histórico: o sheet de detalhe mostra o `Motivo do erro` somente leitura — sem `Salvar marcações` nem nota de recálculo — e só o botão `Abrir questão` (decisão do dono, 2026-12-21).
- A questão aberta de `Já revisadas` é uma tela somente leitura: cabeçalho só com Voltar, sem Mapa, Cola de Bolso, navegação, menu ou rodapé; alternativas travadas com o gabarito em verde e o toggle `Chutei` desabilitado refletindo a tentativa que acertou. Não há como alterar a resposta nem reabrir revisão por ali.
- Corrigir marcações continua possível fora de `Já revisadas` (sheet das listas `Vencidas`/`Próximas`), e uma questão fora da fila volta ao fluxo se receber um novo erro (`docs/sessoes.md`).
- Na revisão ativa, cada questão respondida gera uma tentativa ao tocar em **`Responder`** ou no fechamento (**`Concluir`**); a alternativa apenas selecionada e avançada com **`Próxima questão`** é avaliada no fechamento (não conta como `Em branco`) e recebe a mesma regra de fila do `Responder`. Erros sem marcação entram no Caderno como `sem_classificacao`; ao classificar, voltam para `na_fila` com a carência da maior marcação contada a partir da data da classificação (vão para `Próximas` com a carência cheia).

## Marcações de erro
- Uma questão pode ter várias marcações, sem limite máximo.
- A IA sugere as marcações (Atenção/Conta, Conteúdo, Distrator/Interpretação); a pessoa responde primeiro e revisa as sugestões antes de concluir a sessão.
- A sessão pode ser concluída com respostas erradas ainda sem classificação; essas questões ficam fora das filas até serem classificadas.
- A pessoa pode corrigir as marcações a qualquer momento. A correção vale para as revisões futuras, recalcula a próxima data a partir da última resposta registrada (`ultima_resposta_em`) e **não altera a tentativa original**. Na revisão ativa, editar o `Motivo do erro` de uma questão errada já confirmada persiste a marcação e recalcula `proxima_revisao_em` imediatamente.
- As marcações são pessoais: corrigir não muda o pacote compartilhado.
- Carência com várias marcações: vale a **maior** carência entre as categorias marcadas.
- Chute Certo com outras marcações: vale o **maior** prazo entre 14 dias e as carências das categorias marcadas.

## Chute Certo
- A pessoa marca "chutei" ao enviar a resposta. A marca fica guardada na tentativa final, não altera o resultado certo/errado e, se acertar, inicia a revisão com carência de 14 dias.
- Chute certo **não é motivo de erro** e não aparece no Caderno de Erros (nem nos cards, nem nos filtros). A única diferença dele é manter a questão elegível para novas sessões da aba Estudo (ver "Elegibilidade na aba Estudo").

## Modo Sobrevivência
- Sugere 5 questões por dia.
- Elegíveis: erros com Atenção/Conta ou Distrator/Interpretação que **não** tenham também a marcação Conteúdo. Nenhum erro de Conteúdo entra.
- As marcações usadas são as pessoais e atuais: se a pessoa adicionar Conteúdo, a questão sai das sugestões.
- As vagas restantes são preenchidas com questões aleatórias de qualquer tipo, inclusive erros de outros tipos, até completar cinco.
- A fila normal de revisão não tem limite diário; o limite de cinco é só do Modo Sobrevivência.
- A troca Semana Tranquila ↔ Modo Sobrevivência é manual, por toggle no Início.
