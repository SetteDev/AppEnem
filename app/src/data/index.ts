// Repositório com interface fixa e dados falsos (Fase 2.2).
// Os tipos derivam de docs/modelo-de-dados.md.
// A implementação real (Fase 5) preenche a mesma interface sem alterar a UI.

export { repositorio, MockRepositorio, USUARIO_DESENVOLVIMENTO } from './mock-repository'
export type { Repositorio } from './repository'
export type {
  NovaSessao,
  NovaRedacao,
  NovaCorrecao,
  FiltroQuestoes,
} from './repository'

// Tipos do modelo de dados (exportados para a Fase 2.3 e seguintes)
export type {
  UsuarioId,
  SessaoId,
  QuestaoId,
  CorrecaoId,
  RedacaoId,
  VersaoAcervo,
  TopicoId,
  TipoSessao,
  StatusSessao,
  StatusRevisao,
  TipoRedacao,
  StatusRedacao,
  StatusCorrecao,
  PapelIA,
  OperacaoSync,
  IdiomaTexto,
  MarcacaoErro,
  Perfil,
  Sessao,
  SessaoFiltros,
  RascunhoSessao,
  Tentativa,
  MarcacaoQuestao,
  Revisao,
  Redacao,
  Correcao,
  CorrecaoPorIA,
  ConfigIA,
  Preferencia,
  FilaSync,
  AcervoVersao,
  Questao,
  Alternativa,
  Topico,
  ColaDeBolso,
  PropostaRedacao,
} from './types'
