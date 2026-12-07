# Sessões

Como uma sessão de estudo ou Prova Inteira funciona, do rascunho às tentativas definitivas. Decisões da Fase 0.

## Registro de uma tentativa
- Guarda: questão, sessão, horário, alternativa escolhida, se acertou e se foi marcada como "chute certo".
- `tentativas` é somente inserção. Cada resposta é uma tentativa separada; o algoritmo de revisão calcula a sequência de acertos e erros pela ordem e pela data.
- Questões deixadas em branco não geram tentativa.

## Rascunho e conclusão
- Enquanto a sessão está aberta, as respostas são editáveis: a pessoa pode voltar, trocar a resposta ou limpar a seleção.
- Ao concluir, o app insere as tentativas definitivas com as respostas finais.
- O rascunho é um único registro por sessão, com respostas e idioma do texto, salvo localmente e sincronizado separadamente de `tentativas`.
- O rascunho também guarda filtros, tipo de sessão, ordem das questões e versão do acervo, para a sessão retomar no mesmo ponto.
- O rascunho é apagado do servidor depois que as tentativas finais forem confirmadas como sincronizadas.
- Conflito entre duas versões do mesmo rascunho: vence a alteração mais recente, sem mesclagem.

## Ciclo de vida
- Existe no máximo uma sessão aberta por tipo (estudo e Prova Inteira).
- Três ações distintas:
  - **Salvar e sair:** mantém o rascunho.
  - **Concluir:** encerra e grava as tentativas finais.
  - **Abandonar:** encerra como abandonada, grava as respostas preenchidas e deixa as em branco sem tentativa.
- Uma sessão sem nenhuma resposta não é abandonada: continua como rascunho até a pessoa retomar ou excluir.
- Nas sessões comuns o encerramento é manual. Na Prova Inteira, encerra manualmente ou quando o tempo terminar; ao terminar o tempo, a sessão é finalizada automaticamente com o que foi preenchido.
- Sair do app mantém a sessão aberta como rascunho retomável, com as mesmas questões, ordem e versão do acervo.
- Sessão concluída não pode ser excluída, apenas ocultada ou arquivada.

## Filtros
- `sessoes.filtros_json` registra: tipo de sessão, ano/edição, disciplinas, tópicos, idioma do texto e modo de seleção. Novos filtros podem ser adicionados depois sem alterar tentativas antigas.

## Prova Inteira
- É um tipo de sessão; `provas_em_andamento` é absorvida por ela.
- Cobre só as questões objetivas; a redação continua no módulo próprio.
- Usa sempre a ordem padrão do acervo (ver `docs/dados-e-acervo.md`).
- Oferecida **por dia de prova**: 1º dia (posições 1–90, 90 questões, 330 min) e 2º dia (posições 91–180, 90 questões, 300 min). O dia é derivado da posição da questão, sem campo novo. Ao estourar o tempo, a sessão finaliza com o que foi preenchido.
