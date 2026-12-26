# Dados e acervo

O que é dado pessoal, o que é acervo compartilhado e como as questões chegam ao app. Decisões da Fase 0. Campos de cada entidade: `docs/modelo-de-dados.md`. "Cartões" saiu do modelo: feature ainda não definida (ver `docs/pendencias.md`).

## Inventário de dados

**Dados pessoais (por conta, sincronizados e recuperáveis):**
- Perfil da conta.
- Tentativas (somente inserção).
- Sessões, incluindo o rascunho em andamento.
- Caderno de erros: marcações de erro pessoais por questão.
- Redações, incluindo o rascunho em andamento e as correções.
- Configurações de IA.
- Preferências, incluindo o idioma padrão.

**Acervo compartilhado (o mesmo para todas as contas):**
- Pacote versionado no GitHub Releases (repositório público, tag `acervo-vX`), com cópia local no aparelho. Contém questões, variantes de idioma, imagens e metadados.
- O banco Postgres do Supabase guarda apenas dados pessoais e referências/IDs do acervo (`questao_id`, `versao_acervo`); não guarda enunciados nem imagens, que ficam no pacote compartilhado.
- O acervo é baixado de novo ao trocar de aparelho; não entra no backup pessoal.

## Fonte e conteúdo
- Fonte: repositório público `yunger7/enem-api`, baixando os dados brutos da pasta `public/` (a API tem limite de 1 requisição por segundo e não deve ser usada para montar o pacote).
- Anos: todos os disponíveis na fonte, 2009 a 2023.
- O acervo completo é baixado; não há download por ano nem por sessão. Medir o tamanho real do pacote (incluindo imagens) antes do primeiro build.
- Reaplicações entram no acervo quando a fonte identifica claramente ano e tipo de aplicação, mantidas separadas da prova regular (`edicao`: `regular` ou `reaplicacao`).
- Licença: os dados são públicos e o uso foi autorizado pelo dono do projeto; o repositório declara GPL-2.0 e esse aviso fica registrado.

## Ordem e idiomas
- Ordem padrão única: caderno azul, Caderno 1, aplicação regular. O app não imita o caderno físico e não oferece escolha de cor.
- A Prova Inteira sempre usa essa ordem padrão.
- Inglês e Espanhol são armazenados como variantes da mesma posição da prova, não como questões independentes.
- O idioma padrão é escolhido nas Configurações e só o idioma escolhido aparece no app.
- A preferência vale para sessões novas; cada sessão guarda o idioma usado quando começou, e sessões iniciadas ou concluídas mantêm o idioma original.
- A posição no caderno azul identifica também o dia de prova: 1–90 = 1º dia, 91–180 = 2º dia. Usado pela Prova Inteira.

## Versões do pacote
- O pipeline publica um pacote versionado no GitHub Releases (repositório público, tag `acervo-vX`). O app baixa a versão e só procura atualização quando há uma nova versão publicada.
- A versão do acervo é fixada ao iniciar a sessão e a sessão termina nela. Sessão retomada continua na versão original, incluindo o estado de anulação daquela versão.
- Publicar uma nova versão não altera sessões já iniciadas; apenas as novas usam a versão atualizada.
- Não há recálculo por mudança de gabarito.

## Questões anuladas
- Cada questão do pacote tem um status (por exemplo, "normal" ou "anulada") e a mensagem de aviso fica junto do conteúdo.
- Questões anuladas não aparecem em sessões aleatórias nem no Modo Sobrevivência.
- Na Prova Inteira, aparecem na posição original, com aviso na tela de que a questão foi anulada e botão para avançar.
- Não se cria tentativa de resposta para questão anulada; a sessão registra que ela estava anulada naquela versão do acervo.

## Classificação das questões
- Taxonomia de subáreas e tópicos fechada, derivada da Matriz de Referência do INEP. A IA classifica apenas dentro dessa lista e não cria rótulos novos.
- Questões sem correspondência na taxonomia ficam sem tópico e vão para revisão manual.
- Questões sem classificação confirmada não aparecem em sessões aleatórias, no Modo Sobrevivência nem na fila de revisão; podem aparecer na Prova Inteira.
- A Cola de Bolso inicial é gerada por IA no pipeline, com revisão por amostragem. O pipeline pode usar provedores gratuitos, desde que a saída passe pela validação de schema e pela revisão por amostragem.
- A Cola de Bolso abre no tópico da questão. Se não houver conteúdo para esse tópico, abre a visão geral com todas as grandes áreas, para ir adentrando pelos tópicos até achar. A busca aceita grande área, tópico e nome da fórmula.

## Propostas de redação
- O acervo real cobre **100+ propostas** com imagem da folha (`imagem_webp`): `ENEM Regular`, `ENEM Reaplicação` (2009–2026) e `Apostila` (~70 páginas). Reaplicações e a apostila deixaram de ficar fora da primeira versão (decisão do Lote 0 da Redação, 2026-12-24).
- O campo `texto_proposta` continua opcional/nulo quando a proposta é apresentada por imagem.
- Valores de `edicao` aceitos pelo filtro: `regular`, `reaplicacao`, `apostila`.
- A redação usa a proposta associada ao acervo quando existir, com identificação de ano e proposta; também aceita tema livre com título informado pela pessoa.

## Armazenamento no aparelho
- APK leve. O pacote de acervo é versionado, baixado do GitHub Releases no primeiro uso e atualizável sem novo APK.
- Imagens ficam no sistema de arquivos do Capacitor. O IndexedDB (Dexie) guarda só metadados e dados do usuário; toda leitura do app é local.
- Usar `navigator.storage.persist()` e manter backup dos dados pessoais no Supabase.
