// Repositório com interface fixa e dados falsos (Fase 2.2).
// Os tipos derivam de docs/modelo-de-dados.md.
// A implementação real (Fase 5) preenche a mesma interface sem alterar a UI.

export {
  repositorio,
  MockRepositorio,
  USUARIO_DESENVOLVIMENTO,
  aplicarCenarioInicio,
  getCenarioInicio,
  getLatenciaMock,
  setLatenciaMock,
  getAcervoVazioMock,
  setAcervoVazioMock,
  getCenarioCaderno,
  setCenarioCaderno,
  getCenarioRedacao,
  setCenarioRedacao,
  repetirCorretoresFalhantes,
  getUltimaTentativaAcerto,
  getUltimaTentativaErrada,
  simularAcertoElegibilidade,
  limparSimulacaoElegibilidade,
} from './mock-repository'
export type { CenarioInicio, CenarioCaderno, CenarioRedacao } from './mock-repository'
export { LIMITE_QUESTOES_ESTUDO, LIMITE_SESSOES_ABERTAS } from './repository'
export type { Repositorio, SessaoExcluida } from './repository'
export { selecionarUmaPorPosicao } from './selecaoIdioma'
export type {
  NovaSessao,
  NovaRedacao,
  NovaCorrecao,
  FiltroQuestoes,
  FiltroTopicos,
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
  PapelCorretor,
  EdicaoPropostaRedacao,
  BlocosEsqueleto,
  OperacaoSync,
  IdiomaTexto,
  IdiomaEstrangeiro,
  MarcacaoErro,
  Perfil,
  Sessao,
  SessaoFiltros,
  RascunhoSessao,
  RespostaRascunho,
  Tentativa,
  MarcacaoQuestao,
  Revisao,
  Redacao,
  Correcao,
  CorrecaoPorIA,
  Preferencia,
  FilaSync,
  AcervoVersao,
  Questao,
  Alternativa,
  Topico,
  ColaDeBolso,
  PropostaRedacao,
} from './types'
