// Implementação FALSA do repositório (dados de desenvolvimento).
// Coerente com a Fase 1: sessão aberta de estudo, revisões vencidas, fila do
// Caderno de Erros com carências, redação em rascunho e uma corrigida,
// configs de IA, preferências com idioma padrão e lembrete 18h.
//
// Esta implementação é trocada pela real na Fase 5 sem reescrever a UI.

import { LIMITE_QUESTOES_ESTUDO, LIMITE_SESSOES_ABERTAS } from './repository'
import type {
  FiltroQuestoes,
  FiltroTopicos,
  NovaCorrecao,
  NovaRedacao,
  NovaSessao,
  Repositorio,
  SessaoExcluida,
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
  RespostaRascunho,
  Revisao,
  Redacao,
  Sessao,
  Tentativa,
  Topico,
  TopicoId,
  UsuarioId,
} from './types'

export const USUARIO_DESENVOLVIMENTO = 'dev-usuario-0000-0000-000000000001'

const USUARIO_ID = USUARIO_DESENVOLVIMENTO
const VERSAO_ACERVO = 'enem-2009-2026-v1'
const DIAS = 24 * 60 * 60 * 1000

/** Maior carência entre as marcações (10 d só Atenção/Conta; 21 d com Conteúdo/Distrator). */
function carenciaDeMarcacoes(marcacoes: readonly string[]): number {
  if (marcacoes.length === 0) return 10
  return Math.max(
    ...marcacoes.map((marcacao) =>
      marcacao === 'Conteúdo' || marcacao === 'Distrator/Interpretação' ? 21 : 10,
    ),
  )
}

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

// Taxonomia falsa, com nomes reais da Matriz de Referência do INEP. A entidade
// `topicos` já estava em docs/modelo-de-dados.md; a fixture entra na 2.3c porque
// a tela Estudo precisa do filtro de tópicos (pedido do dono, 2026-12-11).
const TOPICOS_FALSY: Array<{ area: string; subarea: string; nomes: string[] }> = [
  {
    area: 'Linguagens',
    subarea: 'Língua Portuguesa',
    nomes: [
      'Interpretação de texto',
      'Gêneros textuais e suportes',
      'Variação linguística',
      'Coesão e coerência',
    ],
  },
  {
    area: 'Linguagens',
    subarea: 'Literatura',
    nomes: [
      'Modernismo e Semana de 22',
      'Literatura contemporânea',
      'Escolas literárias do século XIX',
    ],
  },
  {
    area: 'Matemática',
    subarea: 'Matemática',
    nomes: [
      'Razão, proporção e regra de três',
      'Porcentagem e juros',
      'Geometria plana e espacial',
      'Funções',
      'Estatística e probabilidade',
    ],
  },
  {
    area: 'Ciências da Natureza',
    subarea: 'Química',
    nomes: ['Estequiometria', 'Soluciones e concentração', 'Eletroquímica', 'Química orgânica'],
  },
  {
    area: 'Ciências da Natureza',
    subarea: 'Física',
    nomes: ['Cinemática', 'Dinâmica e leis de Newton', 'Energia e potência', 'Eletricidade e circuitos'],
  },
  {
    area: 'Ciências da Natureza',
    subarea: 'Biologia',
    nomes: [
      'Ecologia e ciclos biogeoquímicos',
      'Genética e hereditariedade',
      'Fisiologia humana',
      'Microbiologia e saúde pública',
    ],
  },
  {
    area: 'Ciências Humanas',
    subarea: 'História',
    nomes: ['Brasil República', 'Era Vargas e Ditadura Militar', 'Idade Contemporânea', 'Mundo Antigo e Medieval'],
  },
  {
    area: 'Ciências Humanas',
    subarea: 'Geografia',
    nomes: [
      'Geografia urbana e mobilidade',
      'Climatologia e vegetação',
      'Globalização e trabalho',
      'Geopolítica e território',
    ],
  },
  {
    area: 'Linguagens',
    subarea: 'Língua Estrangeira',
    nomes: [
      'Inglês: compreensão textual',
      'Espanhol: compreensão textual',
      'Vocabulário e estruturas da língua',
      'Gêneros textuais em língua estrangeira',
    ],
  },
  {
    area: 'Ciências Humanas',
    subarea: 'Filosofia',
    nomes: [
      'Filosofia antiga e medieval',
      'Ética e política',
      'Filosofia moderna e contemporânea',
      'Lógica e argumentação',
    ],
  },
  {
    area: 'Ciências Humanas',
    subarea: 'Sociologia',
    nomes: [
      'Cidadania e direitos',
      'Trabalho e desigualdade social',
      'Movimentos sociais',
      'Cultura, identidade e consumo',
    ],
  },
]

const MATERIAS_ACERVO: Array<{ disciplina: string; subarea: string }> = [
  { disciplina: 'Linguagens', subarea: 'Língua Portuguesa' },
  { disciplina: 'Linguagens', subarea: 'Literatura' },
  { disciplina: 'Linguagens', subarea: 'Língua Estrangeira' },
  { disciplina: 'Ciências Humanas', subarea: 'História' },
  { disciplina: 'Ciências Humanas', subarea: 'Geografia' },
  { disciplina: 'Ciências Humanas', subarea: 'Filosofia' },
  { disciplina: 'Ciências Humanas', subarea: 'Sociologia' },
  { disciplina: 'Ciências da Natureza', subarea: 'Física' },
  { disciplina: 'Ciências da Natureza', subarea: 'Química' },
  { disciplina: 'Ciências da Natureza', subarea: 'Biologia' },
  { disciplina: 'Matemática', subarea: 'Matemática' },
]

const EDICOES_ACERVO = [
  2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012,
  2011, 2010, 2009,
]

const LETRAS = ['A', 'B', 'C', 'D', 'E']

const topicos: Topico[] = []
const topicosPorSubarea = new Map<string, Topico[]>()

{
  let contador = 0
  for (const { area, subarea, nomes } of TOPICOS_FALSY) {
    const lista: Topico[] = nomes.map((nome, indice) => {
      contador += 1
      return {
        id: `topico-${contador}`,
        area,
        subarea,
        nome,
        referencia_inep: `${subarea.slice(0, 3).toUpperCase()}-${indice + 1}`,
      }
    })
    topicos.push(...lista)
    topicosPorSubarea.set(subarea, lista)
  }
}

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
      const topicosDaArea = topicosPorSubarea.get(area) ?? []
      const topico = topicosDaArea[i % topicosDaArea.length]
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
        topico_id: topico?.id ?? null,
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

  // 2023 mantém as 48 questões legadas (IDs e conteúdos realistas das fixtures) e
  // ganha as três matérias novas no fim da edição.
  const subareasLegado = new Set(lista.map((q) => q.subarea))
  let indiceEdicao2023 = lista.length
  for (const { disciplina, subarea } of MATERIAS_ACERVO) {
    if (subareasLegado.has(subarea)) continue
    indiceEdicao2023++
    posicao++
    const topicosDaSubarea = topicosPorSubarea.get(subarea) ?? []
    const topico = topicosDaSubarea[posicao % topicosDaSubarea.length]
    const correta = LETRAS[posicao % LETRAS.length]
    lista.push({
      id: `2023-${String(indiceEdicao2023).padStart(3, '0')}`,
      ano: 2023,
      edicao: 'regular',
      posicao,
      variante_chave: `2023-${indiceEdicao2023}`,
      idioma_texto: 'pt',
      disciplina,
      area: subarea,
      subarea,
      topico_id: topico?.id ?? null,
      classificacao_confirmada: true,
      status: 'normal',
      mensagem_anulacao: null,
      contexto: `Enunciado de exemplo da questão ${indiceEdicao2023} do ENEM 2023 (${subarea}, ${disciplina}).`,
      arquivos: [],
      alternativas: alternativasDe(correta),
      correta,
    })
  }

  function adicionarEdicao(ano: number, porSubarea: number) {
    let indiceEdicao = 0
    for (const { disciplina, subarea } of MATERIAS_ACERVO) {
      const topicosDaSubarea = topicosPorSubarea.get(subarea) ?? []
      for (let i = 0; i < porSubarea; i++) {
        indiceEdicao++
        posicao++
        const topico = topicosDaSubarea[(indiceEdicao + ano) % topicosDaSubarea.length]
        const correta = LETRAS[(posicao + ano) % LETRAS.length]
        lista.push({
          id: `${ano}-${String(indiceEdicao).padStart(3, '0')}`,
          ano,
          edicao: 'regular',
          posicao,
          variante_chave: `${ano}-${indiceEdicao}`,
          idioma_texto: 'pt',
          disciplina,
          area: subarea,
          subarea,
          topico_id: topico?.id ?? null,
          classificacao_confirmada: true,
          status: 'normal',
          mensagem_anulacao: null,
          contexto: `Enunciado de exemplo da questão ${indiceEdicao} do ENEM ${ano} (${subarea}, ${disciplina}).`,
          arquivos: [],
          alternativas: alternativasDe(correta),
          correta,
        })
      }
    }
  }

  for (const ano of EDICOES_ACERVO) {
    if (ano === 2023) continue
    adicionarEdicao(ano, 2)
  }

  return lista
})()

const QUESTOES_REALISTAS: Record<string, Partial<Questao>> = {
  '2023-001': {
    contexto:
      'Nas crônicas urbanas contemporâneas, o narrador frequentemente desloca o olhar do grande acontecimento histórico para os gestos mínimos do cotidiano — a espera no ponto de ônibus, a conversa interrompida na padaria, o bilhete deixado sobre a mesa.\n\nEsse recurso estilístico cumpre a função de aproximar a experiência estética do leitor comum, transformando o banal em matéria de reflexão sobre o tempo e a memória.',
    alternativas: [
      { letra: 'A', texto: 'Substituir a linguagem coloquial por construções arcaicas e solenes.', arquivo: null },
      { letra: 'B', texto: 'Valorizar cenas cotidianas como chave para representar tensões humanas e sociais.', arquivo: null },
      { letra: 'C', texto: 'Eliminar a presença do narrador para garantir neutralidade jornalística absoluta.', arquivo: null },
      { letra: 'D', texto: 'Restringir o vocabulário a termos técnicos da sociologia urbana contemporânea.', arquivo: null },
      { letra: 'E', texto: 'Priorizar descrições extensas de paisagens rurais em detrimento do espaço urbano.', arquivo: null },
    ],
    correta: 'B',
  },
  '2023-003': {
    contexto:
      'TEXTO I — A língua falada nas periferias das grandes metrópoles brasileiras incorpora gírias, cadências rítmicas e neologismos que, longe de representarem empobrecimento comunicativo, revelam alta capacidade de criação lexical e pertencimento identitário.\n\nTEXTO II — Ao analisar produções culturais de jovens estudantes, linguistas observam que o domínio de múltiplas variedades — da norma culta exigida em documentos oficiais às expressões locais — amplia a competência discursiva e fortalece a autonomia do falante em diferentes esferas sociais.\n\nConsiderando os dois textos, a relação entre variedade linguística e participação social evidencia que o ensino de Língua Portuguesa deve:',
    alternativas: [
      {
        letra: 'A',
        texto: 'Corrigir sistematicamente qualquer registro informal usado fora da escola, substituindo-o por um único padrão rígido de escrita acadêmica.',
        arquivo: null,
      },
      {
        letra: 'B',
        texto: 'Tratar as gírias urbanas como desvios transitórios que tendem a desaparecer com o avanço da escolarização formal.',
        arquivo: null,
      },
      {
        letra: 'C',
        texto: 'Reconhecer a legitimidade das variedades populares enquanto promove o acesso crítico à norma-padrão para ampliar as possibilidades de atuação do sujeito.',
        arquivo: null,
      },
      {
        letra: 'D',
        texto: 'Limitar o trabalho pedagógico à leitura de textos literários clássicos do século XIX, evitando gêneros digitais e orais contemporâneos.',
        arquivo: null,
      },
      {
        letra: 'E',
        texto: 'Adotar exclusivamente a oralidade regional em avaliações oficiais, dispensando o aprendizado das convenções ortográficas.',
        arquivo: null,
      },
    ],
    correta: 'C',
  },
  '2023-013': {
    contexto:
      'Em um laboratório de hidráulica, um reservatório é abastecido por duas torneiras. Sozinha, a torneira A enche o tanque em 6 horas, e a torneira B enche o mesmo tanque em 4 horas. A vazão combinada corresponde à soma das razões \\frac{1}{t_{A}} + \\frac{1}{t_{B}} = \\frac{1}{t_{total}}.\n\nSe ambas forem abertas simultaneamente com o tanque inicialmente vazio, o tempo total t_{total} necessário para enchê-lo será, em horas:',
    alternativas: [
      { letra: 'A', texto: '\\frac{5}{12}', arquivo: null },
      { letra: 'B', texto: '\\frac{10}{6}', arquivo: null },
      { letra: 'C', texto: '\\frac{12}{7}', arquivo: null },
      { letra: 'D', texto: '\\frac{12}{5} (ou 2,4 horas)', arquivo: null },
      { letra: 'E', texto: '\\frac{24}{5}', arquivo: null },
    ],
    correta: 'D',
  },
  '2023-025': {
    contexto:
      'Um objeto parte do repouso (v_{0} = 0) sobre uma pista retilínea com aceleração constante a = 4 m/s^{2}. Pela função horária da posição S = S_{0} + v_{0}t + \\frac{1}{2}at^{2}, qual a distância percorrida nos primeiros 5 segundos?',
    alternativas: [
      { letra: 'A', texto: '10 m, pois S = \\frac{1}{2} \\cdot 4 \\cdot 5', arquivo: null },
      { letra: 'B', texto: '25 m, pois S = 5^{2}', arquivo: null },
      { letra: 'C', texto: '50 m, pois S = \\frac{1}{2} \\cdot 4 \\cdot 5^{2}', arquivo: null },
      { letra: 'D', texto: '100 m, pois S = 4 \\cdot 5^{2}', arquivo: null },
      { letra: 'E', texto: '20 m, pois v = a \\cdot t', arquivo: null },
    ],
    correta: 'C',
  },
}

for (const q of questoes) {
  const override = QUESTOES_REALISTAS[q.id]
  if (override) Object.assign(q, override)
}

const questoesPorId = new Map(questoes.map((q) => [q.id, q]))

/* ------------------------------------------------------------------ */
/* Cenário de desenvolvimento do Caderno de Erros (temporário)        */
/* ------------------------------------------------------------------ */

export type CenarioCaderno = 'populado' | 'vazio'

let cenarioCaderno: CenarioCaderno = 'populado'

export function getCenarioCaderno(): CenarioCaderno {
  return cenarioCaderno
}

/** Escolhe a fixture do Caderno. Controle temporário; sai na Fase 2.3g. */
export function setCenarioCaderno(cenario: CenarioCaderno): CenarioCaderno {
  cenarioCaderno = cenario
  return cenarioCaderno
}

function diasIso(dias: number) {
  return new Date(Date.now() + dias * DIAS).toISOString()
}

function montarRevisao(
  questaoId: string,
  marcacoes: Revisao['marcacoes'],
  emDias: number,
  status: Revisao['status'] = 'na_fila',
  acertos = 0,
): Revisao {
  const carencia = carenciaDeMarcacoes(marcacoes)
  return {
    usuario_id: USUARIO_ID,
    questao_id: questaoId,
    marcacoes,
    proxima_revisao_em: diasIso(emDias),
    acertos_consecutivos: acertos,
    sessao_ultimo_acerto: null,
    ultima_resposta_em: diasIso(emDias - carencia),
    status,
  }
}

// Vencidas: 5 (3d, 2d, 1d atrasadas e duas de hoje), na ordem da referência.
const CADERNO_VENCIDAS: Revisao[] = [
  montarRevisao('2023-013', ['Atenção/Conta', 'Conteúdo'], -3),
  montarRevisao('2024-007', ['Distrator/Interpretação'], -2),
  montarRevisao('2022-019', ['Conteúdo'], -1),
  montarRevisao('2023-005', ['Distrator/Interpretação'], 0),
  montarRevisao('2021-021', ['Atenção/Conta'], 0),
]

// Pendências de classificação: 3 (aparecem só na faixa do hub).
const CADERNO_SEM_CLASSIFICACAO: Revisao[] = [
  montarRevisao('2023-006', [], -4, 'sem_classificacao'),
  montarRevisao('2023-015', [], -6, 'sem_classificacao'),
  montarRevisao('2024-009', [], -8, 'sem_classificacao'),
]

// Próximas: 9 (a prévia do hub mostra as duas primeiras).
// Datas variadas dentro do maior prazo possível (21 d); para Atenção/Conta,
// no máximo 10 d, pois a próxima revisão parte da última resposta.
const CADERNO_PROXIMAS: Revisao[] = [
  montarRevisao('2023-001', ['Distrator/Interpretação'], 8),
  montarRevisao('2021-022', ['Atenção/Conta'], 4),
  montarRevisao('2023-009', ['Conteúdo'], 14),
  montarRevisao('2024-012', ['Atenção/Conta'], 9),
  montarRevisao('2022-005', ['Conteúdo'], 19),
  montarRevisao('2023-021', ['Distrator/Interpretação'], 2),
  montarRevisao('2025-004', ['Atenção/Conta'], 7),
  montarRevisao('2022-014', ['Conteúdo'], 21),
  montarRevisao('2024-019', ['Distrator/Interpretação'], 12),
]

// Já revisadas (status fora_da_fila): 8.
const CADERNO_REVISADAS: Revisao[] = [
  '2023-002',
  '2023-004',
  '2023-007',
  '2023-011',
  '2022-002',
  '2022-004',
  '2021-005',
  '2020-004',
].map((id, indice) => montarRevisao(id, ['Conteúdo'], -30 - indice, 'fora_da_fila', 1))

const revisoesAlteradas = new Map<string, Revisao>()

/** Fonte única de revisões do mock: Início e Caderno de Erros leem daqui. */
function revisoesDoCaderno(): Revisao[] {
  const base =
    cenarioCaderno === 'vazio'
      ? [...CADERNO_PROXIMAS, ...CADERNO_REVISADAS]
      : [
          ...CADERNO_VENCIDAS,
          ...CADERNO_SEM_CLASSIFICACAO,
          ...CADERNO_PROXIMAS,
          ...CADERNO_REVISADAS,
        ]
  const mapa = new Map<string, Revisao>()
  for (const revisao of base) {
    mapa.set(revisao.questao_id, {
      ...revisao,
      ...(revisoesAlteradas.get(revisao.questao_id) ?? {}),
    })
  }
  for (const [questaoId, alterada] of revisoesAlteradas) {
    if (!mapa.has(questaoId)) mapa.set(questaoId, { ...alterada })
  }
  return [...mapa.values()]
}

/* ------------------------------------------------------------------ */
/* Estado falso em memória                                            */
/* ------------------------------------------------------------------ */

const sessaoEstudoPadrao: Sessao = {
  id: 'sessao-aberta-estudo',
  usuario_id: USUARIO_ID,
  tipo: 'estudo',
  status: 'aberta',
  arquivada: false,
  idioma_texto: 'pt',
  filtros_json: { disciplinas: ['Linguagens', 'Matemática'], modo_selecao: 'ordem_padrao' },
  ordem_questoes: questoes
    .filter(
      (q) =>
        q.ano === 2023 &&
        ['Língua Portuguesa', 'Literatura', 'Matemática'].includes(q.subarea) &&
        q.status === 'normal',
    )
    .map((q) => q.id),
  // O rascunho padrão já tem respostas em rascunho e confirmadas; a retomada cai na questão 3.
  posicao_atual: 2,
  versao_acervo: VERSAO_ACERVO,
  tempo_limite_min: null,
  inicio: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  fim: null,
  criado_em: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  atualizado_em: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
}

const rascunhoEstudoPadrao: RascunhoSessao = {
  id: 'rascunho-sessao-aberta-estudo',
  sessao_id: 'sessao-aberta-estudo',
  usuario_id: USUARIO_ID,
  respostas_json: {
    '2023-001': { alternativa: 'B', chutei: false, confirmada: true },
    '2023-002': { alternativa: 'D', chutei: true },
    '2023-004': { alternativa: 'A', chutei: false, confirmada: true },
  },
  idioma_texto: 'pt',
  criado_em: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
  atualizado_em: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
}

// O padrão não abre sessão para que a aba Estudo caia direto na Nova sessão.
// Os cenários temporários de desenvolvimento do Início restauram a fixture.
const sessoes: Sessao[] = []
const rascunhos: RascunhoSessao[] = []

const TENTATIVAS_SEM_CLASSIFICACAO: Tentativa[] = ['2023-006', '2023-015', '2024-009'].map(
  (questaoId, indice) => {
    const questao = questoes.find((item) => item.id === questaoId)
    const errada = questao && questao.correta === 'A' ? 'B' : 'A'
    return {
      id: `tentativa-legado-${indice + 1}`,
      usuario_id: USUARIO_ID,
      sessao_id: 'sessao-legado-sem-classificacao',
      questao_id: questaoId,
      alternativa_escolhida: errada,
      acertou: false,
      chutei: false,
      marcacoes_erro: [],
      respondida_em: new Date(Date.now() - (4 + indice) * DIAS).toISOString(),
      criado_em: new Date(Date.now() - (4 + indice) * DIAS).toISOString(),
    }
  },
)

// Tentativa que levou cada questão a `fora_da_fila` (Já revisadas). Em uma delas
// o acerto foi com chute, para exercitar a regra de elegibilidade do Estudo.
const TENTATIVAS_REVISADAS: Tentativa[] = CADERNO_REVISADAS.map((revisao, indice) => {
  const questao = questoesPorId.get(revisao.questao_id)
  const correta = questao?.correta ?? 'A'
  const respondidaEm = revisao.ultima_resposta_em
  return {
    id: `tentativa-revisada-${indice + 1}`,
    usuario_id: USUARIO_ID,
    sessao_id: 'sessao-legado-revisada',
    questao_id: revisao.questao_id,
    alternativa_escolhida: correta,
    acertou: true,
    chutei: revisao.questao_id === '2023-004',
    marcacoes_erro: [],
    respondida_em: respondidaEm,
    criado_em: respondidaEm,
  }
})

const tentativas: Tentativa[] = [...TENTATIVAS_SEM_CLASSIFICACAO, ...TENTATIVAS_REVISADAS]

/** Última tentativa errada da questão (base para reabrir a classificação). */
export function getUltimaTentativaErrada(questaoId: string): Tentativa | null {
  const erradas = tentativas
    .filter((tentativa) => tentativa.questao_id === questaoId && !tentativa.acertou)
    .sort((a, b) => Date.parse(b.respondida_em) - Date.parse(a.respondida_em))
  return erradas[0] ?? null
}

/** Última tentativa de acerto (base da leitura de Já revisadas e do chutei). */
export function getUltimaTentativaAcerto(questaoId: string): Tentativa | null {
  const acertos = tentativas
    .filter((tentativa) => tentativa.questao_id === questaoId && tentativa.acertou)
    .sort((a, b) => Date.parse(b.respondida_em) - Date.parse(a.respondida_em))
  return acertos[0] ?? null
}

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
/* Latência falsa (TEMPORÁRIO — controle de teste da 2.3c)             */
/* ------------------------------------------------------------------ */

// Serve só para ver o skeleton inline no aparelho. Desligado por padrão;
// `DevEstadoEstudo` liga e o controle sai na 2.3g (docs/pendencias.md).
let latenciaMockMs = 0

export function getLatenciaMock(): number {
  return latenciaMockMs
}

export function setLatenciaMock(ms: number): number {
  latenciaMockMs = ms
  return latenciaMockMs
}

async function esperar() {
  if (latenciaMockMs > 0) await new Promise((resolve) => setTimeout(resolve, latenciaMockMs))
}

// TEMPORÁRIO: força lista vazia nas buscas com filtro, para conferir o estado
// "vazio" da tela Estudo no aparelho. `getQuestoes()` sem filtros segue intacto.
let acervoVazioMock = false

export function getAcervoVazioMock(): boolean {
  return acervoVazioMock
}

export function setAcervoVazioMock(valor: boolean): boolean {
  acervoVazioMock = valor
  return acervoVazioMock
}

/* ------------------------------------------------------------------ */
/* Cenários de desenvolvimento do Início (temporário)                 */
/* ------------------------------------------------------------------ */

export type CenarioInicio = 'vazio' | 'normal' | 'cheio'

function clonarSessao(sessao: Sessao): Sessao {
  return {
    ...sessao,
    filtros_json: { ...sessao.filtros_json },
    ordem_questoes: [...sessao.ordem_questoes],
  }
}

function clonarRascunho(rascunho: RascunhoSessao): RascunhoSessao {
  return {
    ...rascunho,
    respostas_json: { ...rascunho.respostas_json },
  }
}

let cenarioInicio: CenarioInicio = 'normal'

export function getCenarioInicio(): CenarioInicio {
  return cenarioInicio
}

/**
 * Troca os dados falsos do Início entre vazio, normal e cheio.
 * Controle temporário de desenvolvimento; sai junto com a tela
 * Configurações da Fase 2.3g.
 */
export function aplicarCenarioInicio(cenario: CenarioInicio): CenarioInicio {
  cenarioInicio = cenario
  // Início e Caderno compartilham a mesma fonte de revisões.
  cenarioCaderno = cenario === 'vazio' ? 'vazio' : 'populado'

  sessoes.length = 0
  rascunhos.length = 0

  if (cenario === 'vazio') return cenarioInicio

  sessoes.push(clonarSessao(sessaoEstudoPadrao))
  rascunhos.push(clonarRascunho(rascunhoEstudoPadrao))

  if (cenario === 'cheio') {
    const agoraMs = Date.now()

    // Segunda sessão aberta: Prova Inteira "ENEM 2023" do 1º dia
    // (Linguagens + Ciências Humanas, as duas áreas gerais do dia) com 3/26
    // respondidas (27 questões no dia, 1 anulada fora das contagens).
    const areasDia1 = ['Linguagens', 'Ciências Humanas']
    const ordemProva = questoes
      .filter(
        (questao) =>
          questao.ano === 2023 &&
          questao.status === 'normal' &&
          areasDia1.includes(questao.disciplina),
      )
      .sort((a, b) => {
        const ordemA = areasDia1.indexOf(a.disciplina)
        const ordemB = areasDia1.indexOf(b.disciplina)
        return ordemA !== ordemB ? ordemA - ordemB : a.posicao - b.posicao
      })
      .map((questao) => questao.id)
    const inicioProva = new Date(agoraMs - 3 * 60 * 60 * 1000).toISOString()
    const atualizadoProva = new Date(agoraMs - 60 * 60 * 1000).toISOString()
    const sessaoProva: Sessao = {
      id: 'sessao-aberta-prova',
      usuario_id: USUARIO_ID,
      tipo: 'prova_inteira',
      status: 'aberta',
      arquivada: false,
      idioma_texto: 'pt',
      filtros_json: {
        tipo: 'prova_inteira',
        ano: 2023,
        edicao: 'regular',
        modo_selecao: 'ordem_padrao',
      },
      ordem_questoes: ordemProva,
      posicao_atual: 0,
      versao_acervo: VERSAO_ACERVO,
      tempo_limite_min: 330,
      inicio: inicioProva,
      fim: null,
      criado_em: inicioProva,
      atualizado_em: atualizadoProva,
    }
    sessoes.push(sessaoProva)
    rascunhos.push({
      id: 'rascunho-sessao-aberta-prova',
      sessao_id: sessaoProva.id,
      usuario_id: USUARIO_ID,
      respostas_json: {
        [ordemProva[0]]: { alternativa: 'A', chutei: false },
        [ordemProva[1]]: { alternativa: 'C', chutei: false },
        [ordemProva[2]]: { alternativa: 'B', chutei: true },
      },
      idioma_texto: 'pt',
      criado_em: inicioProva,
      atualizado_em: atualizadoProva,
    })
  }

  return cenarioInicio
}

/* ------------------------------------------------------------------ */
/* Implementação                                                      */
/* ------------------------------------------------------------------ */

export class MockRepositorio implements Repositorio {
  async getSessoesAbertas(usuarioId: UsuarioId): Promise<Sessao[]> {
    await esperar()
    return sessoes.filter((s) => s.usuario_id === usuarioId && s.status === 'aberta')
  }

  async getSessoesConcluidas(
    usuarioId: UsuarioId,
    incluirArquivadas = false,
  ): Promise<Sessao[]> {
    await esperar()
    return sessoes.filter(
      (s) =>
        s.usuario_id === usuarioId &&
        s.status === 'concluida' &&
        (incluirArquivadas || !s.arquivada),
    )
  }

  async getSessao(sessaoId: string): Promise<Sessao | null> {
    return sessoes.find((s) => s.id === sessaoId) ?? null
  }

  async criarSessao(dados: NovaSessao): Promise<Sessao> {
    const abertasDoTipo = sessoes.filter(
      (s) =>
        s.usuario_id === dados.usuario_id &&
        s.status === 'aberta' &&
        s.tipo === dados.tipo,
    ).length
    if (abertasDoTipo >= LIMITE_SESSOES_ABERTAS[dados.tipo]) {
      throw new Error(
        `Limite de ${LIMITE_SESSOES_ABERTAS[dados.tipo]} sessão(ões) aberta(s) do tipo ${dados.tipo} atingido.`,
      )
    }
    const sessao: Sessao = {
      id: novoId(),
      usuario_id: dados.usuario_id,
      tipo: dados.tipo,
      status: 'aberta',
      arquivada: false,
      idioma_texto: dados.idioma_texto,
      filtros_json: dados.filtros_json,
      ordem_questoes: [],
      posicao_atual: 0,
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
    if (
      sessao.tipo === 'estudo' &&
      dados.ordem_questoes !== undefined &&
      dados.ordem_questoes.length > LIMITE_QUESTOES_ESTUDO
    ) {
      throw new Error(`Sessão de estudo aceita no máximo ${LIMITE_QUESTOES_ESTUDO} questões.`)
    }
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

  async excluirSessao(sessaoId: string): Promise<SessaoExcluida> {
    const indice = sessoes.findIndex((s) => s.id === sessaoId)
    if (indice < 0) throw new Error(`Sessão não encontrada: ${sessaoId}`)
    const sessao = clonarSessao(sessoes[indice])
    const rascunho = rascunhos.find((r) => r.sessao_id === sessaoId)
    const snapshot: SessaoExcluida = {
      sessao,
      rascunho: rascunho ? clonarRascunho(rascunho) : null,
    }

    sessoes.splice(indice, 1)
    const indiceRascunho = rascunhos.findIndex((r) => r.sessao_id === sessaoId)
    if (indiceRascunho >= 0) rascunhos.splice(indiceRascunho, 1)
    for (let i = tentativas.length - 1; i >= 0; i--) {
      if (tentativas[i].sessao_id === sessaoId) tentativas.splice(i, 1)
    }
    return snapshot
  }

  async restaurarSessaoExcluida(dados: SessaoExcluida): Promise<void> {
    if (!sessoes.some((s) => s.id === dados.sessao.id)) {
      sessoes.push(clonarSessao(dados.sessao))
    }
    if (dados.rascunho) {
      const rascunho = dados.rascunho
      if (!rascunhos.some((r) => r.sessao_id === rascunho.sessao_id)) {
        rascunhos.push(clonarRascunho(rascunho))
      }
    }
  }

  async getRascunhoSessao(sessaoId: string): Promise<RascunhoSessao | null> {
    await esperar()
    return rascunhos.find((r) => r.sessao_id === sessaoId) ?? null
  }

  async salvarRascunhoSessao(
    sessaoId: string,
    respostas: Record<string, RespostaRascunho>,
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

    // Elegibilidade do Estudo (docs/vinganca-de-erros.md): acerto sem chute tira
    // a questão da fila; erro devolve com a carência da maior marcação.
    const existente = revisoesDoCaderno().find(
      (r) => r.usuario_id === tentativa.usuario_id && r.questao_id === tentativa.questao_id,
    )
    if (existente) {
      if (nova.acertou && !nova.chutei) {
        revisoesAlteradas.set(nova.questao_id, {
          ...existente,
          status: 'fora_da_fila',
          acertos_consecutivos: existente.acertos_consecutivos + 1,
          sessao_ultimo_acerto: nova.sessao_id,
          ultima_resposta_em: nova.respondida_em,
        })
      } else if (!nova.acertou) {
        const marcacoesAtuais =
          nova.marcacoes_erro.length > 0 ? nova.marcacoes_erro : existente.marcacoes
        const semClassificacao = marcacoesAtuais.length === 0
        const carencia = carenciaDeMarcacoes(marcacoesAtuais)
        revisoesAlteradas.set(nova.questao_id, {
          ...existente,
          marcacoes: [...marcacoesAtuais],
          status: semClassificacao ? 'sem_classificacao' : 'na_fila',
          acertos_consecutivos: 0,
          proxima_revisao_em: semClassificacao
            ? nova.respondida_em
            : new Date(Date.parse(nova.respondida_em) + carencia * DIAS).toISOString(),
          ultima_resposta_em: nova.respondida_em,
        })
      }
    } else if (!nova.acertou) {
      // Erro em questão fora da fila: abre o ciclo (ou fica pendente de classificação).
      const marcacoesAtuais = [...nova.marcacoes_erro]
      const semClassificacao = marcacoesAtuais.length === 0
      const carencia = carenciaDeMarcacoes(marcacoesAtuais)
      revisoesAlteradas.set(nova.questao_id, {
        usuario_id: nova.usuario_id,
        questao_id: nova.questao_id,
        marcacoes: marcacoesAtuais,
        proxima_revisao_em: semClassificacao
          ? nova.respondida_em
          : new Date(Date.parse(nova.respondida_em) + carencia * DIAS).toISOString(),
        acertos_consecutivos: 0,
        sessao_ultimo_acerto: null,
        ultima_resposta_em: nova.respondida_em,
        status: semClassificacao ? 'sem_classificacao' : 'na_fila',
      })
    }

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
    return revisoesDoCaderno().filter((r) => r.usuario_id === usuarioId)
  }

  async getRevisoesVencidas(usuarioId: UsuarioId): Promise<Revisao[]> {
    const momento = Date.now()
    return revisoesDoCaderno().filter(
      (r) =>
        r.usuario_id === usuarioId &&
        r.status === 'na_fila' &&
        Date.parse(r.proxima_revisao_em) <= momento,
    )
  }

  async atualizarRevisao(
    usuarioId: UsuarioId,
    questaoId: string,
    dados: Partial<Revisao>,
  ): Promise<Revisao> {
    const revisao = revisoesDoCaderno().find(
      (r) => r.usuario_id === usuarioId && r.questao_id === questaoId,
    )
    if (!revisao) throw new Error(`Revisão não encontrada: ${questaoId}`)
    const atualizada: Revisao = {
      ...revisao,
      ...dados,
      usuario_id: revisao.usuario_id,
      questao_id: revisao.questao_id,
    }
    revisoesAlteradas.set(questaoId, atualizada)
    return { ...atualizada }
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
    await esperar()
    if (acervoVazioMock && Object.keys(filtros).length > 0) return []
    let lista = [...questoes]
    if (filtros.ano !== undefined) lista = lista.filter((q) => q.ano === filtros.ano)
    if (filtros.disciplina) lista = lista.filter((q) => q.disciplina === filtros.disciplina)
    if (filtros.disciplinas?.length) {
      const selecionadas = new Set(filtros.disciplinas)
      lista = lista.filter((q) => selecionadas.has(q.disciplina))
    }
    if (filtros.topico_id) lista = lista.filter((q) => q.topico_id === filtros.topico_id)
    if (filtros.topicos?.length) {
      const selecionados = new Set(filtros.topicos)
      lista = lista.filter((q) => q.topico_id !== null && selecionados.has(q.topico_id))
    }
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
    await esperar()
    return questoesPorId.get(questaoId) ?? null
  }

  async getTopicos(filtros: FiltroTopicos = {}): Promise<Topico[]> {
    await esperar()
    let lista = [...topicos]
    if (filtros.area) lista = lista.filter((t) => t.area === filtros.area)
    if (filtros.areas?.length) {
      const selecionadas = new Set(filtros.areas)
      lista = lista.filter((t) => selecionadas.has(t.area))
    }
    return lista
  }

  async getVersaoAcervoAtual(): Promise<string | null> {
    await esperar()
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

/* ------------------------------------------------------------------ */
/* Simulação temporária de elegibilidade do Estudo (Configurações)    */
/* ------------------------------------------------------------------ */

const SESSAO_SIMULACAO_ELEGIBILIDADE = 'dev-elegibilidade'

/** Registra um acerto em questão livre de fixtures, para testar a aba Estudo. */
export async function simularAcertoElegibilidade(
  questaoId: string,
  chutei: boolean,
): Promise<void> {
  const questao = questoesPorId.get(questaoId)
  if (!questao) return
  await repositorio.registrarTentativa({
    usuario_id: USUARIO_ID,
    sessao_id: SESSAO_SIMULACAO_ELEGIBILIDADE,
    questao_id: questaoId,
    alternativa_escolhida: questao.correta,
    acertou: true,
    chutei,
    marcacoes_erro: [],
    respondida_em: new Date().toISOString(),
  })
}

/** Desfaz as simulações de elegibilidade (volta ao estado das fixtures). */
export function limparSimulacaoElegibilidade(): void {
  for (let i = tentativas.length - 1; i >= 0; i--) {
    if (tentativas[i].sessao_id === SESSAO_SIMULACAO_ELEGIBILIDADE) tentativas.splice(i, 1)
  }
  revisoesAlteradas.delete('2023-003')
  revisoesAlteradas.delete('2023-008')
}
