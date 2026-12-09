// Interface estável do repositório. A UI consome estes métodos sem conhecer
// a implementação. Hoje a implementação é falsa (mock-repository); na Fase 5
// é trocada pela real sem reescrever a UI.

import type {
  ColaDeBolso,
  ConfigIA,
  Correcao,
  CorrecaoId,
  CorrecaoPorIA,
  FilaSync,
  IdiomaTexto,
  MarcacaoQuestao,
  PapelIA,
  Perfil,
  Preferencia,
  PropostaRedacao,
  Questao,
  RascunhoSessao,
  Revisao,
  Redacao,
  RedacaoId,
  Sessao,
  SessaoId,
  StatusCorrecao,
  Tentativa,
  TopicoId,
  TipoRedacao,
  TipoSessao,
  UsuarioId,
  VersaoAcervo,
} from './types'

export interface Repositorio {
  /* Sessões */
  getSessoesAbertas(usuarioId: UsuarioId): Promise<Sessao[]>
  getSessao(sessaoId: SessaoId): Promise<Sessao | null>
  criarSessao(dados: NovaSessao): Promise<Sessao>
  atualizarSessao(sessaoId: SessaoId, dados: Partial<Sessao>): Promise<Sessao>
  concluirSessao(sessaoId: SessaoId): Promise<void>
  abandonarSessao(sessaoId: SessaoId): Promise<void>

  /* Rascunho de sessão */
  getRascunhoSessao(sessaoId: SessaoId): Promise<RascunhoSessao | null>
  salvarRascunhoSessao(
    sessaoId: SessaoId,
    respostas: Record<string, { alternativa: string; chutei: boolean }>,
  ): Promise<RascunhoSessao>

  /* Tentativas (só inserção) */
  registrarTentativa(tentativa: Omit<Tentativa, 'id' | 'criado_em'>): Promise<Tentativa>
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
  enviarRedacao(redacaoId: RedacaoId): Promise<Redacao>

  /* Correções */
  getCorrecoesDaRedacao(redacaoId: RedacaoId): Promise<Correcao[]>
  registrarCorrecao(dados: NovaCorrecao): Promise<Correcao>
  getCorrecaoPorIA(correcaoId: CorrecaoId): Promise<CorrecaoPorIA[]>

  /* Configs de IA */
  getConfigsIA(usuarioId: UsuarioId, papel?: PapelIA): Promise<ConfigIA[]>
  salvarConfigIA(config: Omit<ConfigIA, 'id' | 'criado_em' | 'atualizado_em'>): Promise<ConfigIA>

  /* Preferências */
  getPreferencias(usuarioId: UsuarioId): Promise<Preferencia | null>
  salvarPreferencias(preferencia: Omit<Preferencia, 'criado_em' | 'atualizado_em'>): Promise<Preferencia>

  /* Acervo (compartilhado) */
  getQuestoes(filtros?: FiltroQuestoes): Promise<Questao[]>
  getQuestao(questaoId: string): Promise<Questao | null>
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
  idioma_texto: IdiomaTexto
  filtros_json: Record<string, unknown>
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
}

export interface FiltroQuestoes {
  ano?: number
  disciplina?: string
  topico_id?: TopicoId
  idioma_texto?: IdiomaTexto
  status?: 'normal' | 'anulada'
  classificacao_confirmada?: boolean
  limite?: number
  offset?: number
}

