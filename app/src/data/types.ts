// Tipos derivados de docs/modelo-de-dados.md (modelo lógico aprovado).
// Esta camada não diverge do banco; a implementação real do repositório
// (Fase 5) preenche a mesma interface sem alterar estes tipos.

export type UsuarioId = string
export type SessaoId = string
export type QuestaoId = string
export type CorrecaoId = string
export type RedacaoId = string
export type TopicoId = string
export type VersaoAcervo = string

export type TipoSessao = 'estudo' | 'prova_inteira'
export type StatusSessao = 'aberta' | 'concluida' | 'abandonada'
export type StatusRevisao = 'na_fila' | 'fora_da_fila' | 'sem_classificacao'
export type TipoRedacao = 'esqueleto_guiado' | 'completa'
export type StatusRedacao = 'rascunho' | 'enviada' | 'corrigida'
export type StatusCorrecao = 'parcial' | 'final'
export type PapelIA = 'chat' | 'redacao' | 'ambos'
export type PapelCorretor = 'principal' | 'desempate'
export type EdicaoPropostaRedacao = 'regular' | 'reaplicacao' | 'apostila'
export type BlocosEsqueleto = {
  tese: string
  repertorio: string
  argumento_1: string
  argumento_2: string
  proposta: string
}
export type OperacaoSync = 'inserir' | 'atualizar' | 'excluir'

export type IdiomaTexto = 'pt' | 'en' | 'es'

export type MarcacaoErro = 'Atenção/Conta' | 'Conteúdo' | 'Distrator/Interpretação'

export interface Perfil {
  id: UsuarioId
  nome_exibicao: string
  criado_em: string
  atualizado_em: string
}

export interface Sessao {
  id: SessaoId
  usuario_id: UsuarioId
  tipo: TipoSessao
  status: StatusSessao
  arquivada: boolean
  idioma_texto: IdiomaTexto
  filtros_json: SessaoFiltros
  ordem_questoes: QuestaoId[]
  /** Índice, em `ordem_questoes`, da questão exibida. docs/sessoes.md. */
  posicao_atual: number
  versao_acervo: VersaoAcervo
  tempo_limite_min: number | null
  inicio: string
  fim: string | null
  criado_em: string
  atualizado_em: string
}

export interface SessaoFiltros {
  tipo?: TipoSessao
  ano?: number
  /** Seleção multi-edição da Nova sessão; `ano` continua para 1 edição. */
  anos?: number[]
  edicao?: string
  disciplinas?: string[]
  topicos?: TopicoId[]
  idioma_texto?: IdiomaTexto
  modo_selecao?: string
}

export interface RespostaRascunho {
  alternativa: string
  chutei: boolean
  confirmada?: boolean
}

export interface RascunhoSessao {
  id: string
  sessao_id: SessaoId
  usuario_id: UsuarioId
  respostas_json: Record<string, RespostaRascunho>
  idioma_texto: IdiomaTexto
  criado_em: string
  atualizado_em: string
}

export interface Tentativa {
  id: string
  usuario_id: UsuarioId
  sessao_id: SessaoId
  questao_id: QuestaoId
  alternativa_escolhida: string
  acertou: boolean
  chutei: boolean
  marcacoes_erro: MarcacaoErro[]
  respondida_em: string
  criado_em: string
}

export interface MarcacaoQuestao {
  id: string
  usuario_id: UsuarioId
  questao_id: QuestaoId
  marcacoes: MarcacaoErro[]
  origem: 'ia_sugerida' | 'pessoa'
  criado_em: string
  atualizado_em: string
}

export interface Revisao {
  usuario_id: UsuarioId
  questao_id: QuestaoId
  marcacoes: MarcacaoErro[]
  proxima_revisao_em: string
  acertos_consecutivos: number
  sessao_ultimo_acerto: SessaoId | null
  ultima_resposta_em: string
  status: StatusRevisao
}

export interface Redacao {
  id: RedacaoId
  usuario_id: UsuarioId
  tipo: TipoRedacao
  proposta_id: string | null
  proposta_ano: number | null
  proposta_edicao: string | null
  titulo: string
  texto: string
  blocos_esqueleto: BlocosEsqueleto | null
  status: StatusRedacao
  enviada_em: string | null
  criado_em: string
  atualizado_em: string
}

export interface Correcao {
  id: CorrecaoId
  redacao_id: RedacaoId
  usuario_id: UsuarioId
  tipo: TipoRedacao
  status: StatusCorrecao
  ias_responderam: number
  ias_total: number
  notas_competencias: Record<string, number | null>
  total: number | null
  parcial_esqueleto: number | null
  divergencia_alta: boolean
  competencias_divergentes: string[]
  criado_em: string
  atualizado_em: string
}

export interface CorrecaoPorIA {
  id: string
  correcao_id: CorrecaoId
  nome_exibicao: string
  provedor: string
  modelo_id: string
  papel: PapelCorretor
  descartada: Record<string, boolean> | null
  /** Avaliação geral do corretor (bloco `Avaliação geral` da tela Ver análise). */
  feedback: string | null
  /** Feedback por competência (C1–C5) exibido na tela Ver análise. */
  feedback_competencias?: Record<string, string> | null
  competencias_avaliadas: string[] | null
  notas_competencias: Record<string, number | null>
  erro: string | null
  criado_em: string
}

export interface ConfigIA {
  id: string
  usuario_id: UsuarioId
  nome_exibicao: string
  endpoint: string
  modelo_id: string
  chave_referencia: string
  papel: PapelIA
  ativa: boolean
  ordem: number
  criado_em: string
  atualizado_em: string
}

export interface Preferencia {
  usuario_id: UsuarioId
  idioma_padrao: IdiomaTexto
  lembrete_hora: string
  modo_sobrevivencia: boolean
  criado_em: string
  atualizado_em: string
}

export interface FilaSync {
  id: string
  entidade: string
  entidade_id: string
  operacao: OperacaoSync
  payload: unknown
  criado_em: string
  tentativas_envio: number
}

/* Acervo compartilhado */

export interface AcervoVersao {
  id: VersaoAcervo
  publicado_em: string
  hash: string
  notas: string | null
}

export interface Questao {
  id: QuestaoId
  ano: number
  edicao: string
  posicao: number
  variante_chave: string
  idioma_texto: IdiomaTexto
  disciplina: string
  area: string
  subarea: string
  topico_id: TopicoId | null
  classificacao_confirmada: boolean
  status: 'normal' | 'anulada'
  mensagem_anulacao: string | null
  contexto: string
  arquivos: string[]
  alternativas: Alternativa[]
  correta: string
}

export interface Alternativa {
  letra: string
  texto: string
  arquivo: string | null
}

export interface Topico {
  id: TopicoId
  area: string
  subarea: string
  nome: string
  referencia_inep: string | null
}

export interface ColaDeBolso {
  id: string
  topico_id: TopicoId
  titulo: string
  conteudo: string
  termos_busca: string[]
  atualizado_em: string
}

export interface PropostaRedacao {
  id: string
  ano: number
  edicao: EdicaoPropostaRedacao
  titulo: string
  texto_proposta: string | null
  imagem_webp: string | null
}
