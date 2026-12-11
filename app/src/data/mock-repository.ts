// Implementação FALSA do repositório (dados de desenvolvimento).
// Coerente com a Fase 1: sessão aberta de estudo, revisões vencidas, fila do
// Caderno de Erros com carências, redação em rascunho e uma corrigida,
// configs de IA, preferências com idioma padrão e lembrete 18h.
//
// Esta implementação é trocada pela real na Fase 5 sem reescrever a UI.

import type {
  FiltroQuestoes,
  NovaCorrecao,
  NovaRedacao,
  NovaSessao,
  Repositorio,
} from './repository'
import type {
  Alternativa,
  ColaDeBolso,
  ConfigIA,
  Correcao,
  CorrecaoPorIA,
  MarcacaoErro,
  MarcacaoQuestao,
  PapelIA,
  Perfil,
  Preferencia,
  PropostaRedacao,
  Questao,
  RascunhoSessao,
  Revisao,
  Redacao,
  Sessao,
  Tentativa,
  TopicoId,
  UsuarioId,
} from './types'

export const USUARIO_DESENVOLVIMENTO = 'dev-usuario-0000-0000-000000000001'

const USUARIO_ID = USUARIO_DESENVOLVIMENTO
const VERSAO_ACERVO = 'enem-2023-v1'
const DIAS = 24 * 60 * 60 * 1000

function agora(): string {
  return new Date().toISOString()
}

function novoId(): string {
  return `dev-${crypto.randomUUID()}`
}

/* ------------------------------------------------------------------ */
/* Acervo falso (questões)                                            */
/* ------------------------------------------------------------------ */

const DISCIPLINAS = [
  { disciplina: 'Linguagens', areas: ['Língua Portuguesa', 'Literatura'] },
  { disciplina: 'Matemática', areas: ['Matemática'] },
  { disciplina: 'Ciências da Natureza', areas: ['Química', 'Física', 'Biologia'] },
  { disciplina: 'Ciências Humanas', areas: ['História', 'Geografia'] },
]

const LETRAS = ['A', 'B', 'C', 'D', 'E']

function alternativasDe(_correta: string): Alternativa[] {
  return LETRAS.map((letra) => ({
    letra,
    texto: `Alternativa ${letra} da questão de exemplo`,
    arquivo: null,
  }))
}

const questoes: Questao[] = (() => {
  const lista: Questao[] = []
  let posicao = 0
  for (const { disciplina, areas } of DISCIPLINAS) {
    for (let i = 0; i < 12; i++) {
      posicao++
      const area = areas[i % areas.length]
      const anulada = posicao % 17 === 0
      const correta = LETRAS[posicao % LETRAS.length]
      lista.push({
        id: `2023-${String(posicao).padStart(3, '0')}`,
        ano: 2023,
        edicao: 'regular',
        posicao,
        variante_chave: `2023-${posicao}`,
        idioma_texto: 'pt',
        disciplina,
        area,
        subarea: area,
        topico_id: `topico-${((posicao - 1) % 40) + 1}`,
        classificacao_confirmada: true,
        status: anulada ? 'anulada' : 'normal',
        mensagem_anulacao: anulada ? 'Questão anulada pelo INEP após revisão.' : null,
        contexto: `Enunciado de exemplo da questão ${posicao} (${area}, ${disciplina}).`,
        arquivos: [],
        alternativas: alternativasDe(correta),
        correta,
      })
    }
  }
  return lista
})()

const questoesPorId = new Map(questoes.map((q) => [q.id, q]))

/* ------------------------------------------------------------------ */
/* Estado falso em memória                                            */
/* ------------------------------------------------------------------ */

const sessoes: Sessao[] = [
  {
    id: 'sessao-aberta-estudo',
    usuario_id: USUARIO_ID,
    tipo: 'estudo',
    status: 'aberta',
    arquivada: false,
    idioma_texto: 'pt',
    filtros_json: { disciplinas: ['Linguagens'], modo_selecao: 'aleatorio' },
    ordem_questoes: questoes
      .filter((q) => q.disciplina === 'Linguagens' && q.status === 'normal')
      .map((q) => q.id),
    versao_acervo: VERSAO_ACERVO,
    tempo_limite_min: null,
    inicio: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    fim: null,
    criado_em: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    atualizado_em: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
]

const rascunhos: RascunhoSessao[] = [
  {
    id: 'rascunho-sessao-aberta-estudo',
    sessao_id: 'sessao-aberta-estudo',
    usuario_id: USUARIO_ID,
    respostas_json: {
      '2023-001': { alternativa: 'B', chutei: false },
      '2023-002': { alternativa: 'D', chutei: true },
    },
    idioma_texto: 'pt',
    criado_em: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
    atualizado_em: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
]

const tentativas: Tentativa[] = []

const marcacoes: MarcacaoQuestao[] = [
  {
    id: 'marcacao-1',
    usuario_id: USUARIO_ID,
    questao_id: '2023-017',
    marcacoes: ['Conteúdo'],
    origem: 'pessoa',
    criado_em: new Date(Date.now() - 5 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 5 * DIAS).toISOString(),
  },
  {
    id: 'marcacao-2',
    usuario_id: USUARIO_ID,
    questao_id: '2023-034',
    marcacoes: ['Atenção/Conta', 'Distrator/Interpretação'],
    origem: 'ia_sugerida',
    criado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
  },
]

const revisoes: Revisao[] = [
  {
    usuario_id: USUARIO_ID,
    questao_id: '2023-017',
    marcacoes: ['Conteúdo'],
    proxima_revisao_em: new Date(Date.now() - 2 * DIAS).toISOString(),
    acertos_consecutivos: 0,
    sessao_ultimo_acerto: null,
    ultima_resposta_em: new Date(Date.now() - 12 * DIAS).toISOString(),
    status: 'na_fila',
  },
  {
    usuario_id: USUARIO_ID,
    questao_id: '2023-034',
    marcacoes: ['Atenção/Conta', 'Distrator/Interpretação'],
    proxima_revisao_em: new Date(Date.now() + 10 * DIAS).toISOString(),
    acertos_consecutivos: 1,
    sessao_ultimo_acerto: 'sessao-aberta-estudo',
    ultima_resposta_em: new Date(Date.now() - 4 * DIAS).toISOString(),
    status: 'na_fila',
  },
]

const redacoes: Redacao[] = [
  {
    id: 'redacao-rascunho',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    proposta_id: null,
    proposta_ano: null,
    proposta_edicao: null,
    titulo: 'Tema livre — rascunho',
    texto: 'A cidadania e a participação social no Brasil contemporâneo...',
    status: 'rascunho',
    enviada_em: null,
    criado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  {
    id: 'redacao-corrigida',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    proposta_id: 'proposta-1',
    proposta_ano: 2023,
    proposta_edicao: 'regular',
    titulo: 'Desafios para a invisibilidade do trabalho de cuidado no Brasil',
    texto: 'O trabalho de cuidado, realizado majoritariamente por mulheres...',
    status: 'corrigida',
    enviada_em: new Date(Date.now() - 2 * DIAS).toISOString(),
    criado_em: new Date(Date.now() - 5 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 2 * DIAS).toISOString(),
  },
]

const correcoes: Correcao[] = [
  {
    id: 'correcao-1',
    redacao_id: 'redacao-corrigida',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    status: 'final',
    ias_responderam: 4,
    ias_total: 4,
    notas_competencias: { C1: 160, C2: 180, C3: 160, C4: 120, C5: 200 },
    total: 820,
    parcial_esqueleto: null,
    divergencia_alta: false,
    criado_em: new Date(Date.now() - 2 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 2 * DIAS).toISOString(),
  },
]

const correcoesPorIA: CorrecaoPorIA[] = [
  {
    id: 'cpia-1',
    correcao_id: 'correcao-1',
    nome_exibicao: 'IA Exemplo A',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-a',
    notas_competencias: { C1: 160, C2: 180, C3: 160, C4: 120, C5: 200 },
    erro: null,
    criado_em: new Date(Date.now() - 2 * DIAS).toISOString(),
  },
]

const configsIA: ConfigIA[] = [
  {
    id: 'config-ia-1',
    usuario_id: USUARIO_ID,
    nome_exibicao: 'Modelo de Chat Exemplo',
    endpoint: 'https://api.exemplo.com/v1',
    modelo_id: 'modelo-exemplo-chat',
    chave_referencia: 'keystore:chat-exemplo',
    papel: 'chat',
    ativa: true,
    ordem: 1,
    criado_em: new Date(Date.now() - 10 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 10 * DIAS).toISOString(),
  },
  {
    id: 'config-ia-2',
    usuario_id: USUARIO_ID,
    nome_exibicao: 'Banca de Redação Exemplo',
    endpoint: 'https://api.exemplo.com/v1',
    modelo_id: 'modelo-exemplo-redacao',
    chave_referencia: 'keystore:redacao-exemplo',
    papel: 'redacao',
    ativa: true,
    ordem: 1,
    criado_em: new Date(Date.now() - 9 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 9 * DIAS).toISOString(),
  },
]

const preferencias: Preferencia = {
  usuario_id: USUARIO_ID,
  idioma_padrao: 'pt',
  lembrete_hora: '18:00',
  modo_sobrevivencia: false,
  criado_em: agora(),
  atualizado_em: agora(),
}

const perfis: Perfil[] = [
  {
    id: USUARIO_ID,
    nome_exibicao: 'Lucas',
    criado_em: new Date(Date.now() - 20 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 20 * DIAS).toISOString(),
  },
]

const filaSync: import('./types').FilaSync[] = []

const colaDeBolso: ColaDeBolso[] = [
  {
    id: 'cola-1',
    topico_id: 'topico-1',
    titulo: 'Interpretação de texto — leitura atenta',
    conteudo: 'Resumo de exemplo para o tópico de interpretação de texto.',
    termos_busca: ['interpretação', 'leitura', 'texto'],
    atualizado_em: agora(),
  },
]

const propostasRedacao: PropostaRedacao[] = [
  {
    id: 'proposta-1',
    ano: 2023,
    edicao: 'regular',
    titulo: 'Desafios para a invisibilidade do trabalho de cuidado no Brasil',
    texto_proposta: null,
    imagem_webp: null,
  },
]

/* ------------------------------------------------------------------ */
/* Implementação                                                      */
/* ------------------------------------------------------------------ */

export class MockRepositorio implements Repositorio {
  async getSessoesAbertas(usuarioId: UsuarioId): Promise<Sessao[]> {
    return sessoes.filter((s) => s.usuario_id === usuarioId && s.status === 'aberta')
  }

  async getSessao(sessaoId: string): Promise<Sessao | null> {
    return sessoes.find((s) => s.id === sessaoId) ?? null
  }

  async criarSessao(dados: NovaSessao): Promise<Sessao> {
    const sessao: Sessao = {
      id: novoId(),
      usuario_id: dados.usuario_id,
      tipo: dados.tipo,
      status: 'aberta',
      arquivada: false,
      idioma_texto: dados.idioma_texto,
      filtros_json: dados.filtros_json,
      ordem_questoes: [],
      versao_acervo: dados.versao_acervo,
      tempo_limite_min: dados.tempo_limite_min ?? null,
      inicio: agora(),
      fim: null,
      criado_em: agora(),
      atualizado_em: agora(),
    }
    sessoes.push(sessao)
    return sessao
  }

  async atualizarSessao(sessaoId: string, dados: Partial<Sessao>): Promise<Sessao> {
    const sessao = await this.getSessao(sessaoId)
    if (!sessao) throw new Error(`Sessão não encontrada: ${sessaoId}`)
    Object.assign(sessao, dados, { atualizado_em: agora() })
    return sessao
  }

  async concluirSessao(sessaoId: string): Promise<void> {
    const sessao = await this.getSessao(sessaoId)
    if (!sessao) throw new Error(`Sessão não encontrada: ${sessaoId}`)
    sessao.status = 'concluida'
    sessao.fim = agora()
    sessao.atualizado_em = agora()
  }

  async abandonarSessao(sessaoId: string): Promise<void> {
    const sessao = await this.getSessao(sessaoId)
    if (!sessao) throw new Error(`Sessão não encontrada: ${sessaoId}`)
    sessao.status = 'abandonada'
    sessao.fim = agora()
    sessao.atualizado_em = agora()
  }

  async getRascunhoSessao(sessaoId: string): Promise<RascunhoSessao | null> {
    return rascunhos.find((r) => r.sessao_id === sessaoId) ?? null
  }

  async salvarRascunhoSessao(
    sessaoId: string,
    respostas: Record<string, { alternativa: string; chutei: boolean }>,
  ): Promise<RascunhoSessao> {
    const existente = rascunhos.find((r) => r.sessao_id === sessaoId)
    if (existente) {
      existente.respostas_json = respostas
      existente.atualizado_em = agora()
      return existente
    }
    const sessao = await this.getSessao(sessaoId)
    const rascunho: RascunhoSessao = {
      id: novoId(),
      sessao_id: sessaoId,
      usuario_id: sessao?.usuario_id ?? USUARIO_ID,
      respostas_json: respostas,
      idioma_texto: sessao?.idioma_texto ?? 'pt',
      criado_em: agora(),
      atualizado_em: agora(),
    }
    rascunhos.push(rascunho)
    return rascunho
  }

  async registrarTentativa(
    tentativa: Omit<Tentativa, 'id' | 'criado_em'>,
  ): Promise<Tentativa> {
    const nova: Tentativa = { ...tentativa, id: novoId(), criado_em: agora() }
    tentativas.push(nova)
    return nova
  }

  async getTentativasDaSessao(sessaoId: string): Promise<Tentativa[]> {
    return tentativas.filter((t) => t.sessao_id === sessaoId)
  }

  async getMarcacoesQuestao(usuarioId: UsuarioId): Promise<MarcacaoQuestao[]> {
    return marcacoes.filter((m) => m.usuario_id === usuarioId)
  }

  async salvarMarcacaoQuestao(
    usuarioId: UsuarioId,
    questaoId: string,
    marcacoesLista: string[],
    origem: 'ia_sugerida' | 'pessoa',
  ): Promise<MarcacaoQuestao> {
    const existente = marcacoes.find(
      (m) => m.usuario_id === usuarioId && m.questao_id === questaoId,
    )
    if (existente) {
      existente.marcacoes = marcacoesLista as MarcacaoErro[]
      existente.origem = origem
      existente.atualizado_em = agora()
      return existente
    }
    const nova: MarcacaoQuestao = {
      id: novoId(),
      usuario_id: usuarioId,
      questao_id: questaoId,
      marcacoes: marcacoesLista as MarcacaoErro[],
      origem,
      criado_em: agora(),
      atualizado_em: agora(),
    }
    marcacoes.push(nova)
    return nova
  }

  async getRevisoes(usuarioId: UsuarioId): Promise<Revisao[]> {
    return revisoes.filter((r) => r.usuario_id === usuarioId)
  }

  async getRevisoesVencidas(usuarioId: UsuarioId): Promise<Revisao[]> {
    const momento = Date.now()
    return revisoes.filter(
      (r) => r.usuario_id === usuarioId && Date.parse(r.proxima_revisao_em) <= momento,
    )
  }

  async atualizarRevisao(
    usuarioId: UsuarioId,
    questaoId: string,
    dados: Partial<Revisao>,
  ): Promise<Revisao> {
    const revisao = revisoes.find(
      (r) => r.usuario_id === usuarioId && r.questao_id === questaoId,
    )
    if (!revisao) throw new Error(`Revisão não encontrada: ${questaoId}`)
    Object.assign(revisao, dados)
    return revisao
  }

  async getRedacoes(usuarioId: UsuarioId): Promise<Redacao[]> {
    return redacoes.filter((r) => r.usuario_id === usuarioId)
  }

  async getRedacao(redacaoId: string): Promise<Redacao | null> {
    return redacoes.find((r) => r.id === redacaoId) ?? null
  }

  async criarRedacao(dados: NovaRedacao): Promise<Redacao> {
    const redacao: Redacao = {
      id: novoId(),
      usuario_id: dados.usuario_id,
      tipo: dados.tipo,
      proposta_id: dados.proposta_id,
      proposta_ano: dados.proposta_ano,
      proposta_edicao: dados.proposta_edicao,
      titulo: dados.titulo,
      texto: dados.texto,
      status: 'rascunho',
      enviada_em: null,
      criado_em: agora(),
      atualizado_em: agora(),
    }
    redacoes.push(redacao)
    return redacao
  }

  async atualizarTextoRedacao(redacaoId: string, texto: string): Promise<Redacao> {
    const redacao = await this.getRedacao(redacaoId)
    if (!redacao) throw new Error(`Redação não encontrada: ${redacaoId}`)
    redacao.texto = texto
    redacao.atualizado_em = agora()
    return redacao
  }

  async enviarRedacao(redacaoId: string): Promise<Redacao> {
    const redacao = await this.getRedacao(redacaoId)
    if (!redacao) throw new Error(`Redação não encontrada: ${redacaoId}`)
    redacao.status = 'enviada'
    redacao.enviada_em = agora()
    redacao.atualizado_em = agora()
    return redacao
  }

  async getCorrecoesDaRedacao(redacaoId: string): Promise<Correcao[]> {
    return correcoes.filter((c) => c.redacao_id === redacaoId)
  }

  async registrarCorrecao(dados: NovaCorrecao): Promise<Correcao> {
    const correcao: Correcao = {
      id: novoId(),
      redacao_id: dados.redacao_id,
      usuario_id: dados.usuario_id,
      tipo: dados.tipo,
      status: dados.status,
      ias_responderam: 0,
      ias_total: dados.ias_total,
      notas_competencias: dados.notas_competencias,
      total: null,
      parcial_esqueleto: dados.parcial_esqueleto,
      divergencia_alta: dados.divergencia_alta,
      criado_em: agora(),
      atualizado_em: agora(),
    }
    correcoes.push(correcao)
    return correcao
  }

  async getCorrecaoPorIA(correcaoId: string): Promise<CorrecaoPorIA[]> {
    return correcoesPorIA.filter((c) => c.correcao_id === correcaoId)
  }

  async getConfigsIA(usuarioId: UsuarioId, papel?: PapelIA): Promise<ConfigIA[]> {
    let lista = configsIA.filter((c) => c.usuario_id === usuarioId)
    if (papel) lista = lista.filter((c) => c.papel === papel || c.papel === 'ambos')
    return lista
  }

  async salvarConfigIA(
    config: Omit<ConfigIA, 'id' | 'criado_em' | 'atualizado_em'>,
  ): Promise<ConfigIA> {
    const existente = configsIA.find(
      (c) => c.usuario_id === config.usuario_id && c.nome_exibicao === config.nome_exibicao,
    )
    if (existente) {
      Object.assign(existente, config, { atualizado_em: agora() })
      return existente
    }
    const nova: ConfigIA = {
      ...config,
      id: novoId(),
      criado_em: agora(),
      atualizado_em: agora(),
    }
    configsIA.push(nova)
    return nova
  }

  async getPreferencias(usuarioId: UsuarioId): Promise<Preferencia | null> {
    return preferencias.usuario_id === usuarioId ? preferencias : null
  }

  async salvarPreferencias(
    preferencia: Omit<Preferencia, 'criado_em' | 'atualizado_em'>,
  ): Promise<Preferencia> {
    Object.assign(preferencias, preferencia, { atualizado_em: agora() })
    return preferencias
  }

  async getQuestoes(filtros: FiltroQuestoes = {}): Promise<Questao[]> {
    let lista = [...questoes]
    if (filtros.ano !== undefined) lista = lista.filter((q) => q.ano === filtros.ano)
    if (filtros.disciplina) lista = lista.filter((q) => q.disciplina === filtros.disciplina)
    if (filtros.topico_id) lista = lista.filter((q) => q.topico_id === filtros.topico_id)
    if (filtros.idioma_texto) {
      lista = lista.filter((q) => q.idioma_texto === filtros.idioma_texto)
    }
    if (filtros.status) lista = lista.filter((q) => q.status === filtros.status)
    if (filtros.classificacao_confirmada !== undefined) {
      lista = lista.filter(
        (q) => q.classificacao_confirmada === filtros.classificacao_confirmada,
      )
    }
    if (filtros.offset) lista = lista.slice(filtros.offset)
    if (filtros.limite) lista = lista.slice(0, filtros.limite)
    return lista
  }

  async getQuestao(questaoId: string): Promise<Questao | null> {
    return questoesPorId.get(questaoId) ?? null
  }

  async getVersaoAcervoAtual(): Promise<string | null> {
    return VERSAO_ACERVO
  }

  async getColaDeBolso(topicoId?: TopicoId): Promise<ColaDeBolso[]> {
    if (topicoId) return colaDeBolso.filter((c) => c.topico_id === topicoId)
    return colaDeBolso
  }

  async getPropostasRedacao(): Promise<PropostaRedacao[]> {
    return propostasRedacao
  }

  async getPerfil(usuarioId: UsuarioId): Promise<Perfil | null> {
    return perfis.find((p) => p.id === usuarioId) ?? null
  }

  async getFilaSync(usuarioId: UsuarioId): Promise<import('./types').FilaSync[]> {
    void usuarioId
    return [...filaSync]
  }

  async adicionarFilaSync(
    item: Omit<import('./types').FilaSync, 'id' | 'criado_em' | 'tentativas_envio'>,
  ): Promise<import('./types').FilaSync> {
    const entrada: import('./types').FilaSync = {
      ...item,
      id: novoId(),
      criado_em: agora(),
      tentativas_envio: 0,
    }
    filaSync.push(entrada)
    return entrada
  }
}

export const repositorio = new MockRepositorio()

export default repositorio
