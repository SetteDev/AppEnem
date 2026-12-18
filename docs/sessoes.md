# Sessões

Como uma sessão de estudo ou Prova Inteira funciona, do rascunho às tentativas definitivas. Decisões da Fase 0, atualizadas na Fase 2.3c (reformulação da resolução do Estudo em 2026-12-11 e refinamento de 2026-12-15) e na reformulação da aba Estudo, Lote 1 (Nova sessão e sheet Tópicos, 2026-12-16).

## Registro de uma tentativa
- Guarda: questão, sessão, horário, alternativa escolhida, se acertou e se foi marcada como "chute certo".
- `tentativas` é somente inserção. Cada resposta é uma tentativa separada; o algoritmo de revisão calcula a sequência de acertos e erros pela ordem e pela data.
- Questões deixadas em branco não geram tentativa.

## Rascunho, confirmação imediata e conclusão
- Enquanto a sessão está aberta, as respostas em rascunho são editáveis: a pessoa pode voltar, trocar a resposta ou tocar novamente na alternativa já marcada para desmarcar (limpar a seleção).
- **Correção imediata opcional ("Responder"):** na aba Estudo, além de poder avançar deixando a questão em rascunho, a pessoa pode tocar em **"Responder"** quando uma alternativa estiver marcada. Ao confirmar, o app revela imediatamente se acertou ou errou (destacando o gabarito em verde com check e a alternativa incorreta em vermelho com X), trava a edição daquela questão e o toggle "Chutei", e libera a marcação imediata do **Motivo do erro** (`Conteúdo`, `Atenção/Conta`, `Distrator/Interpretação`) quando houver erro — aplicando rolagem automática suave para baixo para deixar o bloco visível acima do rodapé fixo sem exigir que a pessoa adivinhe o scroll. Esse estado confirmado (`confirmada: true`) é persistido no rascunho da sessão para não se perder ao trocar de aba ou reabrir o app.
- Ao concluir a sessão, o app insere as tentativas definitivas com as respostas finais (tanto as confirmadas durante a sessão quanto as deixadas em rascunho).
- **Motivo do erro:** pode ser marcado logo após confirmar uma resposta errada via **"Responder"** durante a sessão de estudo, ou revisado/preenchido depois que a sessão for concluída (após contabilizar o gabarito). Quando a pessoa acerta a questão, a seção de motivo do erro não é exibida.
- **Classificação depois da conclusão (decisão do dono em 2026-12-17):** exclusivamente quando a revisão é aberta por **"Classificar erros"**, o botão direito do rodapé troca **"Próxima questão"** por **"Classificar"**, permanece habilitado inclusive na última questão errada e, nessa última, retorna à `ConclusaoSessao`. Em **"Revisar questões"** e na abertura de uma questão pelo mapa, o rodapé continua com **"Próxima questão"** e o comportamento anterior.
- **Cola de Bolso durante a resolução:** acessível pelo ícone de livro aberto no cabeçalho da sessão de estudo, abre como bottom sheet (`54vh`) com fundo desfocado cobrindo a viewport inteira, organizado em dois níveis de navegação (pastas de tópicos por disciplina → cartões compactos de fórmulas/regras) e modal centralizado com a expressão em destaque, o significado de cada termo e nota prática.
- O rascunho é um único registro por sessão, com respostas e idioma do texto, salvo imediatamente no Dexie local e enviado ao Supabase em lotes/debounce pela `fila_sync`, separadamente de `tentativas`.
- O rascunho também guarda filtros, tipo de sessão, ordem das questões e versão do acervo, para a sessão retomar no mesmo ponto.
- O rascunho é apagado do servidor depois que as tentativas finais forem confirmadas como sincronizadas.
- Conflito entre duas versões do mesmo rascunho: vence a alteração mais recente, sem mesclagem.

## Ciclo de vida
- Existe no máximo **3 sessões abertas do tipo `estudo`** e **1 do tipo `prova_inteira`** por usuário.
- **Salvamento automático contínuo:** não há botão manual "Salvar e sair". Toda seleção, desmarcação, alternância de "Chutei", confirmação via "Responder" e navegação entre questões persiste automaticamente em segundo plano (exibindo alerta apenas se a gravação falhar).
- Duas ações de encerramento:
  - **Concluir:** ação principal de encerramento; grava as tentativas finais e revela o gabarito completo.
  - **Abandonar:** movida da área principal de encerramento para um menu secundário discreto no cabeçalho (`⋯`), com confirmação explícita. Com pelo menos uma resposta marcada, o texto do diálogo é **“Abandonar encerra a sessão em aberto e apaga ela permanentemente”**; ao confirmar, a sessão, o rascunho e as tentativas daquela sessão são excluídos, as questões voltam a ser elegíveis e o app retorna ao hub da aba Estudo com um toast de **Desfazer** por 5 s. Desfazer reabre a sessão e o rascunho no estado anterior. Sem nenhuma resposta, a sessão continua como rascunho até a pessoa retomar ou excluir.
- O toast de abandono usa as cores semânticas do design system, fica acima da navegação inferior e tem uma barra de progresso que diminui até o fim dos 5 s.
- Nas sessões comuns o encerramento é manual. Na Prova Inteira, encerra manualmente ou quando o tempo terminar; ao terminar o tempo, a sessão é finalizada automaticamente com o que foi preenchido.
- Sair do app ou tocar em **Voltar** mantém a sessão aberta como rascunho retomável, com as mesmas questões, ordem, respostas confirmadas e versão do acervo.
- Sessão concluída não pode ser excluída, apenas ocultada ou arquivada.

## Retomada e posição
- `sessoes.posicao_atual` guarda o índice, em `ordem_questoes`, da questão que estava na tela. O app grava a posição imediatamente no Dexie local a cada navegação e a cada resposta, e ela sobe para o Supabase em lotes/debounce pela `fila_sync`; assim, sair do app ou apertar o voltar nunca perde o ponto (decisão do dono em 2026-12-11, Fase 2.3c).
- Ao retomar, a sessão abre em `posicao_atual`, na mesma `ordem_questoes` e na mesma `versao_acervo`.

## Filtros
- `sessoes.filtros_json` registra: tipo de sessão, ano/edição, disciplinas, tópicos, idioma do texto e modo de seleção. Novos filtros podem ser adicionados depois sem alterar tentativas antigas.
- **Montagem da Nova sessão (Lote 1, 2026-12-16):** as edições (18 anos, 2026–2009) podem ser selecionadas em conjunto (múltiplas); as **11 subáreas** (campo `subarea` da questão, persistido em `filtros_json.disciplinas` para manter o contrato) e os tópicos também são múltiplos, com os tópicos restritos às subáreas selecionadas (desmarcar uma subárea remove os tópicos órfãos). Nenhum filtro marcado (nenhuma edição, subárea ou tópico) significa **0 questões elegíveis**, não o acervo inteiro; a Cola de Bolso não entra nessa conta. A quantidade escolhida no slider define o recorte de `ordem_questoes` (entre 1 e o menor valor entre o total disponível e **60 questões por sessão de estudo**). A contagem de disponibilidade continua mostrando o total real, mesmo acima de 60. Como não há controles de idioma e modo na Nova sessão, a criação usa `idioma_texto` igual ao idioma padrão das preferências e `modo_selecao: 'aleatorio'`. `filtros_json.anos` guarda a seleção completa de edições; `filtros_json.ano` continua preenchido apenas quando exatamente 1 edição está selecionada (com várias, `ordem_questoes` mantém a seleção real das questões). O mock padrão não tem sessão de estudo aberta, então a aba Estudo abre direto em Nova sessão e o Início mostra "Nenhuma sessão aberta" (as fixtures de sessão padrão ficam só para os cenários temporários de teste).
- **Conclusão da sessão (Lote 4, 2026-12-17):** ao concluir, a `BottomNav` permanece oculta e a tela `Conclusão da sessão` resume a sessão com 4 contadores mutuamente exclusivos (`Acertos`, `Chute certo`, `Erros`, `Em branco`), garantindo a soma igual ao total no geral e por `subarea`; o tempo exibido é congelado em `fim - início - pausa`. `Revisar questões` abre a questão corrigida e `Ver mapa` abre o mapa com `revelada`; `Classificar erros` leva à primeira questão errada sem marcação (ou à primeira errada). O botão `← Voltar para a Aba Principal` e o voltar do Android na conclusão retornam ao **hub da aba Estudo** (decisão do dono em 2026-12-17). Não há cálculo de TRI.
- A opção **Cola de Bolso** marcada na Nova sessão fica em estado local da UI e persiste em `localStorage` (`clareira.estudo.cola-de-bolso`); ainda não altera `types.ts`/`repository.ts` nem cria campo novo no modelo.
- **Mapa da sessão e Cola de Bolso (Lote 3, 2026-12-17):** o Mapa da sessão é uma view separada aberta pela pílula central (`N de T`) e usa o mesmo cronômetro ativo da sessão, que continua rodando enquanto o mapa está aberto. A Cola de Bolso (quando ativada na Nova sessão) abre em 3 níveis — pastas de tópicos, cards de fórmulas e modal de detalhes — e exibe os chips de disciplinas na ordem em que as subáreas foram selecionadas (`filtros_json.disciplinas`); os dados de exemplo vêm de fallback local por subárea, sem novo campo no modelo.
- Com a sessão de estudo aberta e **nenhuma** resposta, o painel de filtros continua editável: aplicar filtros troca `filtros_json`, recalcula `ordem_questoes` e volta `posicao_atual` a `0` na **mesma** sessão (decisão do dono em 2026-12-11). Sem isso, uma sessão zerada — que pela regra acima nunca é abandonada — travaria o usuário em filtros errados.
- Com **pelo menos uma resposta**, os filtros ficam travados: a ordem e a versão do acervo da sessão não mudam até concluir ou abandonar.
- O idioma do texto é gravado na sessão e no rascunho no momento da criação. A resolução da variante (linha do idioma escolhido quando existir, senão a linha `pt`) é do acervo real e entra nas Fases 5 e 6; na casca, o acervo falso tem só a linha `pt`.

## Prova Inteira
- É um tipo de sessão; `provas_em_andamento` é absorvida por ela.
- Cobre só as questões objetivas; a redação continua no módulo próprio.
- Usa sempre a ordem padrão do acervo (ver `docs/dados-e-acervo.md`).
- Oferecida **por dia de prova**: 1º dia (posições 1–90, 90 questões, 330 min) e 2º dia (posições 91–180, 90 questões, 300 min). O dia é derivado da posição da questão, sem campo novo. Ao estourar o tempo, a sessão finaliza com o que foi preenchido.