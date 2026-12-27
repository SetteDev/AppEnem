// Interface estável do repositório. A UI consome estes métodos sem conhecer
// a implementação. Hoje a implementação é falsa (mock-repository); na Fase 5
// é trocada pela real sem reescrever a UI.

import type {
  BlocosEsqueleto,
  ColaDeBolso,
  Correcao,
  CorrecaoId,
  CorrecaoPorIA,
  FilaSync,
  IdiomaEstrangeiro,
  MarcacaoQuestao,
  Perfil,
  Preferencia,
  PropostaRedacao,
  Questao,
  RascunhoSessao,
  RespostaRascunho,
  Revisao,
  Redacao,
  RedacaoId,
  Sessao,
  SessaoFiltros,
  SessaoId,
  StatusCorrecao,
  Tentativa,
  Topico,
  TopicoId,
  TipoRedacao,
  TipoSessao,
  UsuarioId,
  VersaoAcervo,
} from './types'

export const LIMITE_SESSOES_ABERTAS: Record<TipoSessao, number> = {
  estudo: 3,
  prova_inteira: 1,
}

/** Limite de questões por sessão de estudo na criação (docs/sessoes.md). */
export const LIMITE_QUESTOES_ESTUDO = 60

/** Instantâneo necessário para desfazer a exclusão de uma sessão abandonada. */
export type SessaoExcluida = {
  sessao: Sessao
  rascunho: RascunhoSessao | null
}

export interface Repositorio {
  /* Sessões */
  getSessoesAbertas(usuarioId: UsuarioId): Promise<Sessao[]>
  getSessoesConcluidas(usuarioId: UsuarioId, incluirArquivadas?: boolean): Promise<Sessao[]>
  getSessao(sessaoId: SessaoId): Promise<Sessao | null>
  criarSessao(dados: NovaSessao): Promise<Sessao>
  atualizarSessao(sessaoId: SessaoId, dados: Partial<Sessao>): Promise<Sessao>
  concluirSessao(sessaoId: SessaoId): Promise<void>
  excluirSessao(sessaoId: SessaoId): Promise<SessaoExcluida>
  restaurarSessaoExcluida(dados: SessaoExcluida): Promise<void>

  /* Rascunho de sessão */
  getRascunhoSessao(sessaoId: SessaoId): Promise<RascunhoSessao | null>
  salvarRascunhoSessao(
    sessaoId: SessaoId,
    respostas: Record<string, RespostaRascunho>,
  ): Promise<RascunhoSessao>

  /* Tentativas (só inserção) */
  registrarTentativa(tentativa: Omit<Tentativa, 'id' | 'criado_em'>): Promise<Tentativa>
  getTentativas(usuarioId: UsuarioId): Promise<Tentativa[]>
  getTentativasDaSessao(sessaoId: SessaoId): Promise<Tentativa[]>

  /* Marcações de erro (caderno de erros) */
  getMarcacoesQuestao(usuarioId: UsuarioId): Promise<MarcacaoQuestao[]>
  salvarMarcacaoQuestao(
    usuarioId: UsuarioId,
    questaoId: string,
    marcacoes: string[],
    origem: 'ia_sugerida' | 'pessoa',
  ): Promise<MarcacaoQuestao>

  /* Revisões (fila de revisão) */
  getRevisoes(usuarioId: UsuarioId): Promise<Revisao[]>
  getRevisoesVencidas(usuarioId: UsuarioId): Promise<Revisao[]>
  atualizarRevisao(
    usuarioId: UsuarioId,
    questaoId: string,
    dados: Partial<Revisao>,
  ): Promise<Revisao>

  /* Redações */
  getRedacoes(usuarioId: UsuarioId): Promise<Redacao[]>
  getRedacao(redacaoId: RedacaoId): Promise<Redacao | null>
  criarRedacao(dados: NovaRedacao): Promise<Redacao>
  atualizarTextoRedacao(
    redacaoId: RedacaoId,
    texto: string,
  ): Promise<Redacao>
  atualizarBlocosEsqueleto(
    redacaoId: RedacaoId,
    blocos: Partial<BlocosEsqueleto>,
  ): Promise<Redacao>
  enviarRedacao(redacaoId: RedacaoId): Promise<Redacao>
  excluirRedacao(redacaoId: RedacaoId): Promise<void>

  /* Correções */
  getCorrecoesDaRedacao(redacaoId: RedacaoId): Promise<Correcao[]>
  registrarCorrecao(dados: NovaCorrecao): Promise<Correcao>
  getCorrecaoPorIA(correcaoId: CorrecaoId): Promise<CorrecaoPorIA[]>

  /* Preferências */
  getPreferencias(usuarioId: UsuarioId): Promise<Preferencia | null>
  salvarPreferencias(preferencia: Omit<Preferencia, 'criado_em' | 'atualizado_em'>): Promise<Preferencia>

  /* Acervo (compartilhado) */
  getQuestoes(filtros?: FiltroQuestoes): Promise<Questao[]>
  getQuestao(questaoId: string): Promise<Questao | null>
  getTopicos(filtros?: FiltroTopicos): Promise<Topico[]>
  getVersaoAcervoAtual(): Promise<VersaoAcervo | null>
  getColaDeBolso(topicoId?: TopicoId): Promise<ColaDeBolso[]>
  getPropostasRedacao(): Promise<PropostaRedacao[]>

  /* Perfil */
  getPerfil(usuarioId: UsuarioId): Promise<Perfil | null>

  /* Fila de sync (local) */
  getFilaSync(usuarioId: UsuarioId): Promise<FilaSync[]>
  adicionarFilaSync(item: Omit<FilaSync, 'id' | 'criado_em' | 'tentativas_envio'>): Promise<FilaSync>
}

export interface NovaSessao {
  usuario_id: UsuarioId
  tipo: TipoSessao
  idioma_texto: IdiomaEstrangeiro
  filtros_json: SessaoFiltros
  versao_acervo: VersaoAcervo
  tempo_limite_min?: number | null
}

export interface NovaRedacao {
  usuario_id: UsuarioId
  tipo: TipoRedacao
  proposta_id: string | null
  proposta_ano: number | null
  proposta_edicao: string | null
  titulo: string
  texto: string
  blocos_esqueleto: BlocosEsqueleto | null
}

export interface NovaCorrecao {
  redacao_id: RedacaoId
  usuario_id: UsuarioId
  tipo: TipoRedacao
  status: StatusCorrecao
  ias_total: number
  notas_competencias: Record<string, number | null>
  parcial_esqueleto: number | null
  divergencia_alta: boolean
  competencias_divergentes: string[]
}

export interface FiltroQuestoes {
  ano?: number
  disciplina?: string
  /** Lista fechada de disciplinas do filtro da sessão (docs/sessoes.md). */
  disciplinas?: string[]
  topico_id?: TopicoId
  /** Lista fechada de tópicos do filtro da sessão (docs/sessoes.md). */
  topicos?: TopicoId[]
  /**
   * Idioma estrangeiro preferido. O acervo devolve uma linha por posição: a
   * variante do idioma escolhido quando a posição tiver versão estrangeira;
   * senão, a linha `pt`. Nunca filtra a lista inteira por idioma. Sem filtro,
   * devolve o acervo bruto, necessário para resolver IDs de sessões antigas.
   */
  idioma_texto?: IdiomaEstrangeiro
  status?: 'normal' | 'anulada'
  classificacao_confirmada?: boolean
  limite?: number
  offset?: number
}

export interface FiltroTopicos {
  area?: string
  areas?: string[]
}

