// Implementação FALSA do repositório (dados de desenvolvimento).
// Coerente com a Fase 1: sessão aberta de estudo, revisões vencidas, fila do
// Caderno de Erros com carências, redação em rascunho e uma corrigida,
// preferências com idioma estrangeiro padrão (`en`) e lembrete 18h.
//
// Esta implementação é trocada pela real na Fase 5 sem reescrever a UI.

import { selecionarUmaPorPosicao } from './selecaoIdioma'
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
  BlocosEsqueleto,
  ColaDeBolso,
  Correcao,
  CorrecaoPorIA,
  MarcacaoErro,
  MarcacaoQuestao,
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

  // Completa o 1º dia de 2023 no acervo falso para o cenário de Prova Inteira
  // chegar a 90 questões válidas (a prova real tem 90 posições por dia).
  const areasDia1 = ['Linguagens', 'Ciências Humanas']
  const materiasDia1 = MATERIAS_ACERVO.filter(({ disciplina }) =>
    areasDia1.includes(disciplina),
  )
  const validasDia1 = lista.filter(
    (q) => q.ano === 2023 && q.status === 'normal' && areasDia1.includes(q.disciplina),
  ).length
  const faltamDia1 = Math.max(0, 90 - validasDia1)
  for (let i = 0; i < faltamDia1; i++) {
    const { disciplina, subarea } = materiasDia1[i % materiasDia1.length]
    const topicosDaSubarea = topicosPorSubarea.get(subarea) ?? []
    const topico = topicosDaSubarea[i % topicosDaSubarea.length]
    const correta = LETRAS[i % LETRAS.length]
    const indiceExtra = 900 + i
    lista.push({
      id: `2023-${indiceExtra}`,
      ano: 2023,
      edicao: 'regular',
      posicao: 900 + i,
      variante_chave: `2023-${indiceExtra}`,
      idioma_texto: 'pt',
      disciplina,
      area: subarea,
      subarea,
      topico_id: topico?.id ?? null,
      classificacao_confirmada: true,
      status: 'normal',
      mensagem_anulacao: null,
      contexto: `Enunciado de exemplo extra ${i + 1} do ENEM 2023 (${subarea}, ${disciplina}).`,
      arquivos: [],
      alternativas: alternativasDe(correta),
      correta,
    })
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
  idioma_texto: 'en',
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
  idioma_texto: 'en',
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

// Fixture de progresso da casca: cinco disciplinas com pelo menos 8 questões
// respondidas para exercitar pontos fortes e focos no progresso sem afetar o
// Caderno de Erros nem a elegibilidade do Estudo.
const TENTATIVAS_PROGRESSO: Tentativa[] = (() => {
  const planos: Array<{
    subarea: string
    respostas: Array<'acerto' | 'chute' | 'erro'>
  }> = [
    {
      subarea: 'Língua Portuguesa',
      respostas: ['acerto', 'acerto', 'acerto', 'acerto', 'acerto', 'acerto', 'acerto', 'chute', 'erro'],
    },
    {
      subarea: 'Geografia',
      respostas: ['acerto', 'acerto', 'acerto', 'acerto', 'acerto', 'acerto', 'erro', 'erro'],
    },
    {
      subarea: 'História',
      respostas: ['acerto', 'acerto', 'acerto', 'erro', 'erro', 'erro', 'erro', 'erro'],
    },
    {
      subarea: 'Matemática',
      respostas: ['acerto', 'acerto', 'acerto', 'acerto', 'acerto', 'erro', 'erro', 'erro', 'erro', 'erro'],
    },
    {
      subarea: 'Literatura',
      respostas: ['acerto', 'acerto', 'chute', 'erro', 'erro', 'erro', 'erro', 'erro'],
    },
  ]
  const lista: Tentativa[] = []
  let indice = 0

  for (const plano of planos) {
    const candidatas = questoes.filter(
      (questao) =>
        questao.ano === 2023 &&
        questao.status === 'normal' &&
        questao.subarea === plano.subarea,
    )
    plano.respostas.forEach((tipo, posicao) => {
      const questao = candidatas[posicao]
      if (!questao) return
      indice += 1
      const data = new Date(Date.now() - (indice + 2) * DIAS).toISOString()
      const acertou = tipo !== 'erro'
      const alternativa = acertou
        ? questao.correta
        : LETRAS.find((letra) => letra !== questao.correta) ?? 'A'
      lista.push({
        id: `tentativa-progresso-${indice}`,
        usuario_id: USUARIO_ID,
        sessao_id: 'sessao-legado-progresso',
        questao_id: questao.id,
        alternativa_escolhida: alternativa,
        acertou,
        chutei: tipo === 'chute',
        marcacoes_erro: [],
        respondida_em: data,
        criado_em: data,
      })
    })
  }

  return lista
})()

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

const TEXTO_COMPLETA_A =
  '     A divisão sexual do trabalho continua marcando profundamente a organização social brasileira. Enquanto o mercado formal valoriza jornadas extensas e produtividade mensurável, as tarefas domésticas e de cuidado permanecem invisibilizadas dentro do espaço privado. Essa invisibilidade não decorre de escolha individual, mas de um arranjo histórico que atribui às mulheres a responsabilidade quase exclusiva por sustentar a vida cotidiana.\n     Nesse sentido, a teoria da economia do cuidado permite compreender o problema como questão estrutural. Autoras como Nancy Fraser apontam que a sobrecarga de trabalho não remunerado limita a autonomia econômica das mulheres e restringe sua participação política. Quando a dedicação ao lar consome a maior parte da jornada diária, restam menos oportunidades de qualificação profissional e de descanso adequado.\n     Além disso, a precarização dos serviços públicos de apoio agrava essa desigualdade. A insuficiência de creches em tempo integral e de centros de apoio a idosos transfere novamente às famílias, sobretudo às mulheres, o custo de garantir bem-estar. O resultado é um ciclo de dependência econômica e de sobrecarga física e mental que se reproduz entre gerações.\n     Por conseguinte, enfrentar a invisibilidade do trabalho de cuidado exige políticas públicas articuladas. Cabe ao Estado investir em creches e serviços de apoio comunitário, além de ampliar a licença parental compartilhada, fiscalizada pela legislação trabalhista. Somente com a corresponsabilidade efetiva entre homens, famílias e governo será possível reconhecer o valor social do cuidado.'

const TEXTO_COMPLETA_B =
  '     Reconhecer a dimensão social do trabalho de cuidado é condição indispensável para avançar na igualdade de gênero. Historicamente, as atividades de alimentação, limpeza e assistência às crianças foram tratadas como obrigação natural feminina, e não como contribuição econômica indispensável ao funcionamento da sociedade. Tal concepção apaga o esforço e oculta os custos sociais dessa dedicação.\n     Sob a ótica da socióloga Arlie Hochschild, a chamada segunda jornada expõe o desequilíbrio que atravessa os lares. Mesmo quando exercem empregos remunerados em tempo integral, muitas mulheres retornam para casa e assumem outra extensa jornada de tarefas domésticas. Essa dupla carga compromete a saúde, limita projetos de carreira e reforça a desigualdade salarial entre os gêneros.\n     Outro fator decisivo reside na distribuição desigual do tempo disponível para lazer e formação. Levantamentos do IBGE demonstram que mulheres dedicam mais horas semanais às atividades domésticas do que os homens. Com menos horas livres, torna-se mais difícil buscar capacitação, participar de redes comunitárias ou apenas preservar o bem-estar psíquico.\n     Diante desse cenário, medidas concretas são urgentes e necessárias. O poder público deve ampliar a rede de creches de período integral e criar programas de incentivo à divisão equitativa das tarefas dentro dos lares, por meio de campanhas educativas nas escolas e na mídia. Apenas assim o reconhecimento do trabalho de cuidado deixará de ser discurso e se tornará prática social.'

const TEXTO_COMPLETA_C =
  '     A invisibilidade que recai sobre o trabalho doméstico e de cuidado revela uma contradição persistente da modernidade. De um lado, a economia formal depende diretamente da reprodução cotidiana da força de trabalho; de outro, as pessoas que garantem essa sustentação raramente recebem reconhecimento financeiro ou prestígio social por sua atuação. Essa contradição atinge especialmente mulheres negras e periféricas.\n     Para elucidar essa realidade, a filósofa Silvia Federici argumenta que o trabalho reprodutivo sustenta os alicerces do próprio sistema produtivo. Ao zelar pela alimentação, pela saúde e pela educação familiar, o cuidado assegura condições materiais para que outras atividades ocorram. Contudo, por ser executado gratuitamente no âmbito doméstico, costuma ser desconsiderado nas estatísticas oficiais de riqueza.\n     Paralelamente, o modelo cultural de masculinidade reforça a permanência desse quadro. A identificação do homem apenas como provedor financeiro reduz sua participação nas tarefas afetivas e domésticas, alimentando estereótipos prejudiciais a todos. Quando instituições e empresas não oferecem licenças parentais igualitárias, consolidam-se expectativas que penalizam a maternidade e desvalorizam o paternar.\n     Portanto, superar a desvalorização do cuidado demanda transformação institucional e cultural simultâneas. São necessários políticas públicas que financiem serviços de cuidado acessíveis e incentivos trabalhistas à licença compartilhada, fiscalizados pelos órgãos competentes, aliados à educação para a igualdade. Desse modo, o cuidado passará a ser entendido como responsabilidade coletiva.'

const REDACOES_BASE: Redacao[] = [
  {
    id: 'redacao-rascunho-completa',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    proposta_id: null,
    proposta_ano: null,
    proposta_edicao: null,
    titulo: 'Tema livre — rascunho',
    texto: 'A cidadania e a participação social no Brasil contemporâneo...',
    blocos_esqueleto: null,
    status: 'rascunho',
    enviada_em: null,
    criado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  {
    id: 'redacao-rascunho-esqueleto',
    usuario_id: USUARIO_ID,
    tipo: 'esqueleto_guiado',
    proposta_id: null,
    proposta_ano: null,
    proposta_edicao: null,
    titulo: 'Esqueleto guiado — rascunho',
    texto: '',
    blocos_esqueleto: {
      tese: 'A tecnologia digital amplia o acesso à informação.',
      repertorio: '',
      argumento_1: '',
      argumento_2: '',
      proposta: '',
    },
    status: 'rascunho',
    enviada_em: null,
    criado_em: new Date(Date.now() - 2 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  {
    id: 'redacao-corrigida-normal',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    proposta_id: 'proposta-1',
    proposta_ano: 2023,
    proposta_edicao: 'regular',
    titulo: 'Desafios para a invisibilidade do trabalho de cuidado no Brasil',
    texto: TEXTO_COMPLETA_A,
    blocos_esqueleto: null,
    status: 'corrigida',
    enviada_em: new Date(Date.now() - 2 * DIAS).toISOString(),
    criado_em: new Date(Date.now() - 5 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 2 * DIAS).toISOString(),
  },
  {
    id: 'redacao-divergencia-simples',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    proposta_id: 'proposta-2',
    proposta_ano: 2024,
    proposta_edicao: 'reaplicacao',
    titulo: 'Desafios da valorização do trabalho de cuidado no Brasil',
    texto: TEXTO_COMPLETA_B,
    blocos_esqueleto: null,
    status: 'corrigida',
    enviada_em: new Date(Date.now() - 3 * DIAS).toISOString(),
    criado_em: new Date(Date.now() - 6 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
  },
  {
    id: 'redacao-divergencia-multipla',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    proposta_id: 'proposta-3',
    proposta_ano: 2025,
    proposta_edicao: 'apostila',
    titulo: 'Invisibilidade do trabalho de cuidado e desigualdade de gênero',
    texto: TEXTO_COMPLETA_C,
    blocos_esqueleto: null,
    status: 'corrigida',
    enviada_em: new Date(Date.now() - 4 * DIAS).toISOString(),
    criado_em: new Date(Date.now() - 7 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 4 * DIAS).toISOString(),
  },
  {
    id: 'redacao-carregando-desempate',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    proposta_id: null,
    proposta_ano: null,
    proposta_edicao: null,
    titulo: 'Tema livre — desempate em aberto',
    texto: TEXTO_COMPLETA_A,
    blocos_esqueleto: null,
    status: 'enviada',
    enviada_em: new Date(Date.now() - 1 * DIAS).toISOString(),
    criado_em: new Date(Date.now() - 2 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  {
    id: 'redacao-parcial-2de3',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    proposta_id: null,
    proposta_ano: null,
    proposta_edicao: null,
    titulo: 'Tema livre — parcial 2 de 3',
    texto: TEXTO_COMPLETA_B,
    blocos_esqueleto: null,
    status: 'enviada',
    enviada_em: new Date(Date.now() - 1 * DIAS).toISOString(),
    criado_em: new Date(Date.now() - 2 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  {
    id: 'redacao-parcial-1de2',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    proposta_id: null,
    proposta_ano: null,
    proposta_edicao: null,
    titulo: 'Tema livre — parcial 1 de 2',
    texto: TEXTO_COMPLETA_C,
    blocos_esqueleto: null,
    status: 'enviada',
    enviada_em: new Date(Date.now() - 1 * DIAS).toISOString(),
    criado_em: new Date(Date.now() - 2 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  {
    id: 'redacao-esqueleto-corrigida',
    usuario_id: USUARIO_ID,
    tipo: 'esqueleto_guiado',
    proposta_id: 'proposta-4',
    proposta_ano: 2023,
    proposta_edicao: 'regular',
    titulo: 'Desafios para a valorização de comunidades e povos tradicionais no Brasil',
    texto: '',
    blocos_esqueleto: {
      tese: 'A valorização dos povos tradicionais no Brasil depende do reconhecimento de seus saberes, territórios e modos de vida pela política pública e pela sociedade.',
      repertorio: 'A Convenção 169 da OIT reconhece o direito desses povos à consulta prévia, ao território e à preservação cultural.',
      argumento_1: 'A exclusão social e o apagamento histórico limitam o acesso dessas comunidades à saúde, à educação e aos serviços básicos.',
      argumento_2: 'O desconhecimento dos saberes tradicionais empobrece o debate público sobre sustentabilidade e diversidade cultural.',
      proposta: 'Criar programas governamentais de fortalecimento comunitário com consulta aos lideranças locais, financiamento adequado e fiscalização do Ministério dos Direitos Humanos.',
    },
    status: 'corrigida',
    enviada_em: new Date(Date.now() - 3 * DIAS).toISOString(),
    criado_em: new Date(Date.now() - 6 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
  },
  {
    id: 'redacao-esqueleto-corrigida-2',
    usuario_id: USUARIO_ID,
    tipo: 'esqueleto_guiado',
    proposta_id: 'proposta-5',
    proposta_ano: 2021,
    proposta_edicao: 'reaplicacao',
    titulo: 'Invisibilidade e registro civil: garantia de acesso à cidadania no Brasil',
    texto: '',
    blocos_esqueleto: {
      tese: 'A falta de registro civil impede milhões de brasileiros de exercerem plenamente a cidadania e exige políticas públicas de inclusão documental.',
      repertorio: 'O artigo 5º da Constituição Federal garante a nacionalidade e os direitos civis fundamentais a todos os brasileiros.',
      argumento_1: 'Sem certidão de nascimento, pessoas em situação de rua ou em comunidades isoladas ficam à margem dos serviços públicos.',
      argumento_2: 'A burocracia dos cartórios e a desinformação sobre o Direito ao Nome perpetuam a invisibilidade jurídica desses grupos.',
      proposta: 'Instituir mutirões itinerantes de registro civil em parceria com defensorias públicas e municípios, com atendimento gratuito e campanhas de orientação nas comunidades.',
    },
    status: 'corrigida',
    enviada_em: new Date(Date.now() - 5 * DIAS).toISOString(),
    criado_em: new Date(Date.now() - 7 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 5 * DIAS).toISOString(),
  },
]

const CORRECOES_BASE: Correcao[] = [
  {
    id: 'correcao-normal',
    redacao_id: 'redacao-corrigida-normal',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    status: 'final',
    ias_responderam: 2,
    ias_total: 2,
    notas_competencias: { C1: 160, C2: 160, C3: 160, C4: 160, C5: 200 },
    total: 840,
    parcial_esqueleto: null,
    divergencia_alta: false,
    competencias_divergentes: [],
    criado_em: new Date(Date.now() - 2 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 2 * DIAS).toISOString(),
  },
  {
    id: 'correcao-divergencia-simples',
    redacao_id: 'redacao-divergencia-simples',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    status: 'final',
    ias_responderam: 3,
    ias_total: 3,
    notas_competencias: { C1: 160, C2: 160, C3: 180, C4: 120, C5: 200 },
    total: 820,
    parcial_esqueleto: null,
    divergencia_alta: true,
    competencias_divergentes: ['C3'],
    criado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
  },
  {
    id: 'correcao-divergencia-multipla',
    redacao_id: 'redacao-divergencia-multipla',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    status: 'final',
    ias_responderam: 3,
    ias_total: 3,
    notas_competencias: { C1: 160, C2: 180, C3: 180, C4: 120, C5: 160 },
    total: 800,
    parcial_esqueleto: null,
    divergencia_alta: true,
    competencias_divergentes: ['C2', 'C3'],
    criado_em: new Date(Date.now() - 4 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 4 * DIAS).toISOString(),
  },
  {
    id: 'correcao-carregando-desempate',
    redacao_id: 'redacao-carregando-desempate',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    status: 'parcial',
    ias_responderam: 2,
    ias_total: 3,
    notas_competencias: { C1: 160, C2: 140, C3: 140, C4: 160, C5: 180 },
    total: null,
    parcial_esqueleto: null,
    divergencia_alta: true,
    competencias_divergentes: ['C2', 'C3'],
    criado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  {
    id: 'correcao-parcial-2de3',
    redacao_id: 'redacao-parcial-2de3',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    status: 'parcial',
    ias_responderam: 2,
    ias_total: 3,
    notas_competencias: { C1: 160, C2: 180, C3: null, C4: 140, C5: 180 },
    total: null,
    parcial_esqueleto: null,
    divergencia_alta: true,
    competencias_divergentes: ['C3'],
    criado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  {
    id: 'correcao-parcial-1de2',
    redacao_id: 'redacao-parcial-1de2',
    usuario_id: USUARIO_ID,
    tipo: 'completa',
    status: 'parcial',
    ias_responderam: 1,
    ias_total: 2,
    notas_competencias: { C1: 160, C2: 160, C3: 160, C4: 120, C5: 200 },
    total: null,
    parcial_esqueleto: null,
    divergencia_alta: false,
    competencias_divergentes: [],
    criado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  {
    id: 'correcao-esqueleto-corrigida',
    redacao_id: 'redacao-esqueleto-corrigida',
    usuario_id: USUARIO_ID,
    tipo: 'esqueleto_guiado',
    status: 'final',
    ias_responderam: 2,
    ias_total: 2,
    notas_competencias: { C1: null, C2: 140, C3: 160, C4: null, C5: 120 },
    total: null,
    parcial_esqueleto: 420,
    divergencia_alta: false,
    competencias_divergentes: [],
    criado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
  },
  {
    id: 'correcao-esqueleto-corrigida-2',
    redacao_id: 'redacao-esqueleto-corrigida-2',
    usuario_id: USUARIO_ID,
    tipo: 'esqueleto_guiado',
    status: 'final',
    ias_responderam: 2,
    ias_total: 2,
    notas_competencias: { C1: null, C2: 120, C3: 160, C4: null, C5: 120 },
    total: null,
    parcial_esqueleto: 400,
    divergencia_alta: false,
    competencias_divergentes: [],
    criado_em: new Date(Date.now() - 5 * DIAS).toISOString(),
    atualizado_em: new Date(Date.now() - 5 * DIAS).toISOString(),
  },
]

/** Histórico extra só do cenário `populado`: 8 correções finais válidas por tipo no Radar. */
const HISTORICO_EVOLUCAO_REDACOES: Redacao[] = [
  ...Array.from({ length: 5 }, (_, indice) => {
    const diasAtras = 6 + indice * 9
    const momento = new Date(Date.now() - diasAtras * DIAS).toISOString()
    return {
      id: `redacao-hist-completa-${indice + 1}`,
      usuario_id: USUARIO_ID,
      tipo: 'completa' as const,
      proposta_id: null,
      proposta_ano: null,
      proposta_edicao: null,
      titulo: `Redação completa · histórico ${indice + 1}`,
      texto: TEXTO_COMPLETA_A,
      blocos_esqueleto: null,
      status: 'corrigida' as const,
      enviada_em: momento,
      criado_em: momento,
      atualizado_em: momento,
    }
  }),
  ...Array.from({ length: 6 }, (_, indice) => {
    const diasAtras = 8 + indice * 8
    const momento = new Date(Date.now() - diasAtras * DIAS).toISOString()
    return {
      id: `redacao-hist-esqueleto-${indice + 1}`,
      usuario_id: USUARIO_ID,
      tipo: 'esqueleto_guiado' as const,
      proposta_id: null,
      proposta_ano: null,
      proposta_edicao: null,
      titulo: `Esqueleto · histórico ${indice + 1}`,
      texto: '',
      blocos_esqueleto: {
        tese: 'Estrutura argumentativa de histórico de estudo.',
        repertorio: '',
        argumento_1: '',
        argumento_2: '',
        proposta: '',
      },
      status: 'corrigida' as const,
      enviada_em: momento,
      criado_em: momento,
      atualizado_em: momento,
    }
  }),
]

const HISTORICO_EVOLUCAO_CORRECOES: Correcao[] = [
  ...Array.from({ length: 5 }, (_, indice) => {
    const momento = new Date(Date.now() - (6 + indice * 9) * DIAS).toISOString()
    const c2 = 120 + (indice % 3) * 40
    const total = 160 + c2 + 160 + 160 + 200
    return {
      id: `correcao-hist-completa-${indice + 1}`,
      redacao_id: `redacao-hist-completa-${indice + 1}`,
      usuario_id: USUARIO_ID,
      tipo: 'completa' as const,
      status: 'final' as const,
      ias_responderam: 2,
      ias_total: 2,
      notas_competencias: { C1: 160, C2: c2, C3: 160, C4: 160, C5: 200 },
      total,
      parcial_esqueleto: null,
      divergencia_alta: false,
      competencias_divergentes: [],
      criado_em: momento,
      atualizado_em: momento,
    }
  }),
  ...Array.from({ length: 6 }, (_, indice) => {
    const momento = new Date(Date.now() - (8 + indice * 8) * DIAS).toISOString()
    const c2 = 120 + (indice % 3) * 40
    const c3 = 160
    const c5 = 120 + (indice % 2) * 40
    return {
      id: `correcao-hist-esqueleto-${indice + 1}`,
      redacao_id: `redacao-hist-esqueleto-${indice + 1}`,
      usuario_id: USUARIO_ID,
      tipo: 'esqueleto_guiado' as const,
      status: 'final' as const,
      ias_responderam: 2,
      ias_total: 2,
      notas_competencias: { C1: null, C2: c2, C3: c3, C4: null, C5: c5 },
      total: null,
      parcial_esqueleto: c2 + c3 + c5,
      divergencia_alta: false,
      competencias_divergentes: [],
      criado_em: momento,
      atualizado_em: momento,
    }
  }),
]

const CORRECOES_POR_IA_BASE: CorrecaoPorIA[] = [
  // correcao-normal (2 de 2, sem divergência)
  {
    id: 'cpia-normal-1',
    correcao_id: 'correcao-normal',
    nome_exibicao: 'Corretor 1',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-1',
    papel: 'principal',
    descartada: null,
    feedback: 'Texto com boa estrutura argumentativa e domínio da norma culta.',
    feedback_competencias: {
      C1: 'Bom vocabulário e concordância precisa ao longo do texto. Houve apenas duas vírgulas ausentes após adjuntos adverbiais deslocados no 2º parágrafo e uma repetição leve de "sociedade".',
      C2: 'Aborda o trabalho de cuidado com clareza e mobiliza a Constituição de 1988 de forma pertinente. Para chegar a 200, vale articular melhor o repertório à tese desde a introdução.',
      C3: 'Projeto de texto consistente e boa defesa da invisibilidade do trabalho de cuidado. No D2, o argumento econômico aparece citado, mas falta desenvolver o motivo pelo qual ele se mantém.',
      C4: 'Houve repetição de "além disso" na abertura dos dois parágrafos de desenvolvimento e retomada fraca entre períodos no 3º parágrafo. Variar com operadores como "ademais" ou "sob essa ótica" resolve bem.',
      C5: 'Apresenta todos os 5 elementos exigidos pelo ENEM de forma articulada: agente, ação, meio/modo, detalhamento da política pública e finalidade clara.',
    },
    competencias_avaliadas: ['C1', 'C2', 'C3', 'C4', 'C5'],
    notas_competencias: { C1: 160, C2: 160, C3: 160, C4: 160, C5: 200 },
    erro: null,
    criado_em: new Date(Date.now() - 2 * DIAS).toISOString(),
  },
  {
    id: 'cpia-normal-2',
    correcao_id: 'correcao-normal',
    nome_exibicao: 'Corretor 2',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-2',
    papel: 'principal',
    descartada: null,
    feedback: 'Argumentação coerente, mas poderia explorar mais o repertório sociocultural.',
    feedback_competencias: {
      C1: 'Norma culta bem dominada, com pontuação adequada na maior parte dos períodos. Faltou revisar duas vírgulas em adjuntos deslocados.',
      C2: 'Compreensão clara do tema, mas o repertório sociocultural aparece pouco explorado ao longo dos parágrafos.',
      C3: 'Argumentação coerente e bem organizada; o segundo argumento poderia dialogar melhor com o repertório citado.',
      C4: 'Coesão satisfatória, com conectivos variados. Há uma retomada pronominal ambígua no terceiro parágrafo.',
      C5: 'Proposta de intervenção completa, com os cinco elementos presentes e bem articulados.',
    },
    competencias_avaliadas: ['C1', 'C2', 'C3', 'C4', 'C5'],
    notas_competencias: { C1: 160, C2: 160, C3: 160, C4: 160, C5: 200 },
    erro: null,
    criado_em: new Date(Date.now() - 2 * DIAS).toISOString(),
  },
  // correcao-divergencia-simples (desempate em C3, descartada a mais distante)
  {
    id: 'cpia-divsimples-1',
    correcao_id: 'correcao-divergencia-simples',
    nome_exibicao: 'Corretor 1',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-1',
    papel: 'principal',
    descartada: { C3: true },
    feedback: 'Texto com argumentação sólida.',
    feedback_competencias: {
      C1: 'Escrita formal adequada, com poucos desvios de pontuação.',
      C2: 'Tema compreendido e delimitado, com repertório pertinente.',
      C3: 'Argumentação frágil: o primeiro argumento fica no senso comum e não se sustenta com repertório.',
      C4: 'Coesão com repetições de conectivos e transições pouco variadas entre os parágrafos.',
      C5: 'Proposta completa, com agente, ação, meio, detalhamento e finalidade.',
    },
    competencias_avaliadas: ['C1', 'C2', 'C3', 'C4', 'C5'],
    notas_competencias: { C1: 160, C2: 160, C3: 80, C4: 120, C5: 200 },
    erro: null,
    criado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
  },
  {
    id: 'cpia-divsimples-2',
    correcao_id: 'correcao-divergencia-simples',
    nome_exibicao: 'Corretor 2',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-2',
    papel: 'principal',
    descartada: { C3: false },
    feedback: 'Repertório sociocultural poderia ser mais rico.',
    feedback_competencias: {
      C1: 'Boa escrita formal, com desvios pontuais de acentuação.',
      C2: 'Compreensão do tema com repertório bem mobilizado.',
      C3: 'Argumentação consistente e bem desenvolvida nos dois parágrafos.',
      C4: 'Coesão adequada, mas com repetição de "além disso" na abertura dos parágrafos.',
      C5: 'Proposta de intervenção completa e detalhada.',
    },
    competencias_avaliadas: ['C1', 'C2', 'C3', 'C4', 'C5'],
    notas_competencias: { C1: 160, C2: 160, C3: 200, C4: 120, C5: 200 },
    erro: null,
    criado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
  },
  {
    id: 'cpia-divsimples-3',
    correcao_id: 'correcao-divergencia-simples',
    nome_exibicao: 'Corretor 3 · Desempate',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-3',
    papel: 'desempate',
    descartada: { C3: false },
    feedback: 'Na análise de desempate, a argumentação tem exemplo pertinente, embora a análise do exemplo seja irregular.',
    feedback_competencias: {
      C3: 'O argumento central é pertinente, mas o desenvolvimento é irregular: há um exemplo concreto sem análise e uma generalização sem comprovação.',
    },
    competencias_avaliadas: ['C3'],
    notas_competencias: { C1: null, C2: null, C3: 160, C4: null, C5: null },
    erro: null,
    criado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
  },
  // correcao-divergencia-multipla (desempate em C2 e C3)
  {
    id: 'cpia-divmultipla-1',
    correcao_id: 'correcao-divergencia-multipla',
    nome_exibicao: 'Corretor 1',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-1',
    papel: 'principal',
    descartada: { C2: true, C3: true },
    feedback: 'Boa estrutura, mas recorte e argumentação ficaram abaixo do esperado.',
    feedback_competencias: {
      C1: 'Escrita formal adequada, com desvios pontuais.',
      C2: 'Recorte do tema amplo, com trechos que se afastam da proposta e repertório citado sem desenvolvimento.',
      C3: 'Argumento central frágil: exemplo isolado sem análise e segunda causa apenas mencionada.',
      C4: 'Transições entre parágrafos pouco variadas e algumas retomadas repetitivas.',
      C5: 'Proposta presente, mas o detalhamento do meio é genérico.',
    },
    competencias_avaliadas: ['C1', 'C2', 'C3', 'C4', 'C5'],
    notas_competencias: { C1: 160, C2: 80, C3: 80, C4: 120, C5: 160 },
    erro: null,
    criado_em: new Date(Date.now() - 4 * DIAS).toISOString(),
  },
  {
    id: 'cpia-divmultipla-2',
    correcao_id: 'correcao-divergencia-multipla',
    nome_exibicao: 'Corretor 2',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-2',
    papel: 'principal',
    descartada: { C2: false, C3: false },
    feedback: 'Argumentação bem articulada com a tese ao longo dos desenvolvimentos.',
    feedback_competencias: {
      C1: 'Boa norma culta, com pontuação adequada na maior parte do texto.',
      C2: 'Tema bem delimitado, com repertório mobilizado de forma pertinente.',
      C3: 'Argumentação bem construída, com repertório articulado à tese.',
      C4: 'Coesão satisfatória, com repetições de conectivos.',
      C5: 'Proposta com os cinco elementos, mas com detalhamento superficial.',
    },
    competencias_avaliadas: ['C1', 'C2', 'C3', 'C4', 'C5'],
    notas_competencias: { C1: 160, C2: 200, C3: 200, C4: 120, C5: 160 },
    erro: null,
    criado_em: new Date(Date.now() - 4 * DIAS).toISOString(),
  },
  {
    id: 'cpia-divmultipla-3',
    correcao_id: 'correcao-divergencia-multipla',
    nome_exibicao: 'Corretor 3 · Desempate',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-3',
    papel: 'desempate',
    descartada: { C2: false, C3: false },
    feedback: 'Competências divergentes avaliadas com o texto inteiro como contexto; as notas mais próximas formam a média.',
    feedback_competencias: {
      C2: 'O texto se mantém no tema proposto e mobiliza repertório pertinente; a delimitação é adequada, ainda que a introdução demore a apresentar a tese.',
      C3: 'A argumentação é consistente: os dois argumentos dialogam com a tese, embora o segundo precise de maior aprofundamento.',
    },
    competencias_avaliadas: ['C2', 'C3'],
    notas_competencias: { C1: null, C2: 160, C3: 160, C4: null, C5: null },
    erro: null,
    criado_em: new Date(Date.now() - 4 * DIAS).toISOString(),
  },
  // correcao-carregando-desempate (C2 e C3 divergem; Corretor 3 ainda não respondeu)
  {
    id: 'cpia-carregando-1',
    correcao_id: 'correcao-carregando-desempate',
    nome_exibicao: 'Corretor 1',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-1',
    papel: 'principal',
    descartada: null,
    feedback: 'Texto com boa organização geral, mas com oscilação na argumentação.',
    feedback_competencias: {
      C1: 'Boa escrita formal, com desvios pontuais de pontuação.',
      C2: 'O tema é reconhecido, mas a delimitação do recorte fica imprecisa em alguns trechos.',
      C3: 'Argumentação bem construída, com repertório articulado à tese.',
      C4: 'Coesão adequada, com conectivos variados.',
      C5: 'Proposta de intervenção com os cinco elementos presentes.',
    },
    competencias_avaliadas: ['C1', 'C2', 'C3', 'C4', 'C5'],
    notas_competencias: { C1: 160, C2: 80, C3: 200, C4: 160, C5: 160 },
    erro: null,
    criado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  {
    id: 'cpia-carregando-2',
    correcao_id: 'correcao-carregando-desempate',
    nome_exibicao: 'Corretor 2',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-2',
    papel: 'principal',
    descartada: null,
    feedback: 'Bom domínio do tema, embora a argumentação perca força na segunda metade.',
    feedback_competencias: {
      C1: 'Escrita formal segura ao longo do texto.',
      C2: 'Compreensão clara do tema, com repertório pertinente e bem mobilizado.',
      C3: 'O segundo argumento não se desenvolve e repete a introdução.',
      C4: 'Boa articulação entre os parágrafos, com conectivos variados.',
      C5: 'Proposta bem detalhada, com agente e finalidade claros.',
    },
    competencias_avaliadas: ['C1', 'C2', 'C3', 'C4', 'C5'],
    notas_competencias: { C1: 200, C2: 200, C3: 80, C4: 160, C5: 200 },
    erro: null,
    criado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  // correcao-parcial-2de3 (desempate falhou)
  {
    id: 'cpia-2de3-1',
    correcao_id: 'correcao-parcial-2de3',
    nome_exibicao: 'Corretor 1',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-1',
    papel: 'principal',
    descartada: null,
    feedback: 'Texto com boa estrutura, mas argumentação irregular na C3.',
    feedback_competencias: {
      C1: 'Boa escrita formal, com desvios pontuais de pontuação.',
      C2: 'Tema bem compreendido, com repertório pertinente.',
      C3: 'Argumento principal mal desenvolvido: a ideia fica resumida, sem exemplos ou repertório que a sustente.',
      C4: 'Coesão adequada, com conectivos variados.',
      C5: 'Proposta de intervenção completa.',
    },
    competencias_avaliadas: ['C1', 'C2', 'C3', 'C4', 'C5'],
    notas_competencias: { C1: 160, C2: 160, C3: 80, C4: 120, C5: 200 },
    erro: null,
    criado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  {
    id: 'cpia-2de3-2',
    correcao_id: 'correcao-parcial-2de3',
    nome_exibicao: 'Corretor 2',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-2',
    papel: 'principal',
    descartada: null,
    feedback: 'Texto bem argumentado e com boa mobilização de repertório.',
    feedback_competencias: {
      C1: 'Norma culta bem dominada ao longo do texto.',
      C2: 'Compreensão clara do tema e repertório bem articulado à tese.',
      C3: 'Argumentação sólida, com dois argumentos desenvolvidos e exemplos pertinentes.',
      C4: 'Boa coesão, com transições variadas entre parágrafos.',
      C5: 'Proposta completa, com meio/modo bem detalhado.',
    },
    competencias_avaliadas: ['C1', 'C2', 'C3', 'C4', 'C5'],
    notas_competencias: { C1: 160, C2: 200, C3: 200, C4: 160, C5: 160 },
    erro: null,
    criado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  {
    id: 'cpia-2de3-3',
    correcao_id: 'correcao-parcial-2de3',
    nome_exibicao: 'Corretor 3 · Desempate',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-3',
    papel: 'desempate',
    descartada: null,
    feedback: null,
    feedback_competencias: null,
    competencias_avaliadas: null,
    notas_competencias: { C1: null, C2: null, C3: null, C4: null, C5: null },
    erro: 'Falha na conexão com o provedor',
    criado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  // correcao-parcial-1de2 (1 corretor principal falhou)
  {
    id: 'cpia-1de2-1',
    correcao_id: 'correcao-parcial-1de2',
    nome_exibicao: 'Corretor 1',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-1',
    papel: 'principal',
    descartada: null,
    feedback: 'Texto com boa estrutura e tema bem compreendido.',
    feedback_competencias: {
      C1: 'Escrita formal adequada, com pontuação precisa na maior parte dos períodos.',
      C2: 'Tema compreendido e delimitado com clareza; o repertório poderia dialogar mais com a tese.',
      C3: 'Argumentação consistente, com os dois argumentos articulados à tese.',
      C4: 'Coesão adequada, com repetição pontual de conectivos.',
      C5: 'Proposta de intervenção com todos os elementos exigidos.',
    },
    competencias_avaliadas: ['C1', 'C2', 'C3', 'C4', 'C5'],
    notas_competencias: { C1: 160, C2: 160, C3: 160, C4: 120, C5: 200 },
    erro: null,
    criado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  {
    id: 'cpia-1de2-2',
    correcao_id: 'correcao-parcial-1de2',
    nome_exibicao: 'Corretor 2',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-2',
    papel: 'principal',
    descartada: null,
    feedback: null,
    feedback_competencias: null,
    competencias_avaliadas: null,
    notas_competencias: { C1: null, C2: null, C3: null, C4: null, C5: null },
    erro: 'Erro inesperado do provedor',
    criado_em: new Date(Date.now() - 1 * DIAS).toISOString(),
  },
  // correcao-esqueleto-corrigida (apenas C2, C3, C5)
  {
    id: 'cpia-esqueleto-1',
    correcao_id: 'correcao-esqueleto-corrigida',
    nome_exibicao: 'Corretor 1',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-1',
    papel: 'principal',
    descartada: null,
    feedback: 'Esqueleto com bom repertório e proposta de intervenção.',
    feedback_competencias: {
      C2: 'Tese clara e repertório pertinente ao tema, mas a relação entre os dois ainda está implícita.',
      C3: 'Argumento 1 bem encaminhado; o argumento 2 precisa de repertório que sustente a afirmação.',
      C5: 'Proposta apresenta agente, ação e finalidade, mas falta detalhamento do meio/modo.',
    },
    competencias_avaliadas: ['C2', 'C3', 'C5'],
    notas_competencias: { C1: null, C2: 120, C3: 160, C4: null, C5: 120 },
    erro: null,
    criado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
  },
  {
    id: 'cpia-esqueleto2-1',
    correcao_id: 'correcao-esqueleto-corrigida-2',
    nome_exibicao: 'Corretor 1',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-1',
    papel: 'principal',
    descartada: null,
    feedback: 'Esqueleto claro sobre registro civil e cidadania.',
    feedback_competencias: {
      C2: 'Tema bem delimitado, embora o repertório ainda possa se conectar melhor à tese.',
      C3: 'Os dois argumentos apresentam boa causa e consequência para o problema.',
      C5: 'Proposta apresenta agente, ação e meio viáveis, com finalidade explícita.',
    },
    competencias_avaliadas: ['C2', 'C3', 'C5'],
    notas_competencias: { C1: null, C2: 120, C3: 160, C4: null, C5: 120 },
    erro: null,
    criado_em: new Date(Date.now() - 5 * DIAS).toISOString(),
  },
  {
    id: 'cpia-esqueleto2-2',
    correcao_id: 'correcao-esqueleto-corrigida-2',
    nome_exibicao: 'Corretor 2',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-2',
    papel: 'principal',
    descartada: null,
    feedback: 'Boa estrutura de esqueleto argumentativo, com proposta pertinente.',
    feedback_competencias: {
      C2: 'Delimitação adequada do tema; convém explicitar mais o recorte jurídico.',
      C3: 'Argumentos coerentes, com bons encadeamentos lógicos.',
      C5: 'Proposta detalhada, com parceria institucional bem definida.',
    },
    competencias_avaliadas: ['C2', 'C3', 'C5'],
    notas_competencias: { C1: null, C2: 120, C3: 160, C4: null, C5: 120 },
    erro: null,
    criado_em: new Date(Date.now() - 5 * DIAS).toISOString(),
  },
  {
    id: 'cpia-esqueleto-2',
    correcao_id: 'correcao-esqueleto-corrigida',
    nome_exibicao: 'Corretor 2',
    provedor: 'exemplo',
    modelo_id: 'modelo-exemplo-correcao-2',
    papel: 'principal',
    descartada: null,
    feedback: 'Estrutura clara, com argumentação que pode se aprofundar mais.',
    feedback_competencias: {
      C2: 'Boa delimitação do tema e tese clara, com repertório aplicado ao ponto.',
      C3: 'O argumento central se sustenta, mas o segundo argumento precisa de maior desenvolvimento.',
      C5: 'Proposta viável e bem delimitada, embora o detalhamento do meio seja breve.',
    },
    competencias_avaliadas: ['C2', 'C3', 'C5'],
    notas_competencias: { C1: null, C2: 160, C3: 160, C4: null, C5: 120 },
    erro: null,
    criado_em: new Date(Date.now() - 3 * DIAS).toISOString(),
  },
]

/* ------------------------------------------------------------------ */
/* Cenários de desenvolvimento da Redação (temporário)                */
/* ------------------------------------------------------------------ */

// Padrão de CenarioCaderno: o controle visual (DevEstadoRedacao em
// Configurações) entra no Lote 1 da Redação e sai na Fase 2.3g.
export type CenarioRedacao =
  | 'populado'
  | 'vazio'
  | 'divergencia_simples'
  | 'divergencia_multipla'
  | 'carregando_desempate'
  | 'parcial_2de3'
  | 'parcial_1de2'

let cenarioRedacao: CenarioRedacao = 'populado'

export function getCenarioRedacao(): CenarioRedacao {
  return cenarioRedacao
}

export function setCenarioRedacao(cenario: CenarioRedacao): CenarioRedacao {
  cenarioRedacao = cenario
  aplicarCenarioRedacao(cenario)
  return cenarioRedacao
}

const RASCUNHOS_IDS = ['redacao-rascunho-completa', 'redacao-rascunho-esqueleto']

/** Filtra as fixtures base por cenário (Hub, Resultado e Radar). */
function dadosCenarioRedacao(cenario: CenarioRedacao): {
  redacoes: Redacao[]
  correcoes: Correcao[]
  correcoesPorIA: CorrecaoPorIA[]
} {
  if (cenario === 'vazio') return { redacoes: [], correcoes: [], correcoesPorIA: [] }

  // Base comum: rascunhos + corrigida normal + esqueleto corrigido.
  const mantidas = new Set<string>([
    ...RASCUNHOS_IDS,
    'redacao-corrigida-normal',
    'redacao-esqueleto-corrigida',
  ])
  if (cenario === 'divergencia_simples') mantidas.add('redacao-divergencia-simples')
  if (cenario === 'divergencia_multipla') mantidas.add('redacao-divergencia-multipla')
  if (cenario === 'carregando_desempate') mantidas.add('redacao-carregando-desempate')
  if (cenario === 'parcial_2de3') mantidas.add('redacao-parcial-2de3')
  if (cenario === 'parcial_1de2') mantidas.add('redacao-parcial-1de2')

  // O cenário `populado` mostra o histórico completo (Hub e Radar ricos).
  const listaRedacoes =
    cenario === 'populado'
      ? [...REDACOES_BASE, ...HISTORICO_EVOLUCAO_REDACOES]
      : REDACOES_BASE.filter((r) => mantidas.has(r.id))
  const idsRedacoes = new Set(listaRedacoes.map((r) => r.id))
  const listaCorrecoes = [
    ...CORRECOES_BASE,
    ...(cenario === 'populado' ? HISTORICO_EVOLUCAO_CORRECOES : []),
  ].filter((c) => idsRedacoes.has(c.redacao_id))
  const idsCorrecoes = new Set(listaCorrecoes.map((c) => c.id))
  const listaPorIA = CORRECOES_POR_IA_BASE.filter((c) => idsCorrecoes.has(c.correcao_id))

  return {
    redacoes: clonarRedacoes(listaRedacoes),
    correcoes: listaCorrecoes.map((c) => ({
      ...c,
      notas_competencias: { ...c.notas_competencias },
      competencias_divergentes: [...c.competencias_divergentes],
    })),
    correcoesPorIA: listaPorIA.map((c) => ({
      ...c,
      notas_competencias: { ...c.notas_competencias },
      descartada: c.descartada ? { ...c.descartada } : null,
      feedback_competencias: c.feedback_competencias ? { ...c.feedback_competencias } : c.feedback_competencias,
      competencias_avaliadas: c.competencias_avaliadas ? [...c.competencias_avaliadas] : null,
    })),
  }
}

function clonarRedacoes(lista: readonly Redacao[]): Redacao[] {
  return lista.map((r) => ({
    ...r,
    blocos_esqueleto: r.blocos_esqueleto ? { ...r.blocos_esqueleto } : null,
  }))
}

const redacoes: Redacao[] = []
const correcoes: Correcao[] = []
const correcoesPorIA: CorrecaoPorIA[] = []

function aplicarCenarioRedacao(cenario: CenarioRedacao): void {
  const dados = dadosCenarioRedacao(cenario)
  redacoes.length = 0
  correcoes.length = 0
  correcoesPorIA.length = 0
  redacoes.push(...dados.redacoes)
  correcoes.push(...dados.correcoes)
  correcoesPorIA.push(...dados.correcoesPorIA)
}

aplicarCenarioRedacao(cenarioRedacao)

/** Média da competência divergente pelas 2 notas mais próximas (ou valor do meio). */
function resultadoDesempateLocal(a: number, b: number, c: number): { media: number; descartado: number } {
  const d12 = Math.abs(a - b)
  const d13 = Math.abs(a - c)
  const d23 = Math.abs(b - c)
  const min = Math.min(d12, d13, d23)
  if (c * 2 === a + b && min > 0) return { media: c, descartado: 1 }
  if (d12 === min) return { media: (a + b) / 2, descartado: 2 }
  if (d13 === min) return { media: (a + c) / 2, descartado: 1 }
  return { media: (b + c) / 2, descartado: 0 }
}

/**
 * Simulação mock do botão `Tentar novamente` da Tela 12: repete apenas os
 * corretores com `erro`, atualiza a MESMA execução de correção e fecha o
 * resultado final quando todas as competências ficam com nota.
 */
export async function repetirCorretoresFalhantes(redacaoId: string): Promise<Correcao | null> {
  const redacao = redacoes.find((item) => item.id === redacaoId)
  const listaCorrecoes = correcoes
    .filter((item) => item.redacao_id === redacaoId)
    .sort((a, b) => Date.parse(b.atualizado_em) - Date.parse(a.atualizado_em))
  const correcao = listaCorrecoes.find((item) => item.status === 'parcial') ?? listaCorrecoes[0]
  if (!redacao || !correcao) return null

  const porIA = correcoesPorIA.filter((item) => item.correcao_id === correcao.id)
  const siglas =
    correcao.tipo === 'esqueleto_guiado' ? ['C2', 'C3', 'C5'] : ['C1', 'C2', 'C3', 'C4', 'C5']
  const principais = porIA.filter((item) => item.papel === 'principal')
  const principalOk = principais.find((item) => !item.erro)

  for (const item of porIA.filter((entry) => entry.erro)) {
    const momento = agora()
    if (item.papel === 'principal') {
      const notasNovas: Record<string, number> = {}
      const feedbacks: Record<string, string> = {}
      for (const sigla of siglas) {
        const base = principalOk?.notas_competencias[sigla] ?? 160
        const ajuste = sigla === 'C2' || sigla === 'C5' ? -40 : 0
        notasNovas[sigla] = Math.min(200, Math.max(40, base + ajuste))
        feedbacks[sigla] = 'Nota atribuída na nova tentativa de correção, após leitura integral do texto.'
      }
      item.notas_competencias = { ...item.notas_competencias, ...notasNovas }
      item.competencias_avaliadas = [...siglas]
      item.feedback = 'Correção concluída com sucesso na nova tentativa.'
      item.feedback_competencias = feedbacks
      item.erro = null
    } else {
      const alvos =
        correcao.competencias_divergentes.length > 0
          ? [...correcao.competencias_divergentes]
          : siglas.filter((sigla) => {
              const a = principais[0]?.notas_competencias[sigla]
              const b = principais[1]?.notas_competencias[sigla]
              return typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) > 80
            })
      const notasNovas: Record<string, number> = {}
      const feedbacks: Record<string, string> = {}
      for (const sigla of alvos) {
        const a = principais[0]?.notas_competencias[sigla] ?? 160
        const b = principais[1]?.notas_competencias[sigla] ?? 160
        const mediaBase = (a + b) / 2
        notasNovas[sigla] = Math.min(200, Math.max(0, Math.round(mediaBase / 40) * 40))
        feedbacks[sigla] = 'Reavaliação de desempate concluída na nova tentativa, com o texto completo como contexto.'
      }
      item.notas_competencias = { ...item.notas_competencias, ...notasNovas }
      item.competencias_avaliadas = [...alvos]
      item.feedback = 'Desempate concluído com sucesso na nova tentativa.'
      item.feedback_competencias = feedbacks
      item.erro = null
    }
    item.criado_em = item.criado_em || momento
  }

  const principaisOk = principais.filter((item) => !item.erro)
  const terceiroOk = porIA.find((item) => item.papel === 'desempate' && !item.erro)
  const completasParaFechar =
    principaisOk.length >= 2 &&
    siglas.every((sigla) => {
      const a = principaisOk[0].notas_competencias[sigla]
      const b = principaisOk[1].notas_competencias[sigla]
      return typeof a === 'number' && typeof b === 'number'
    })

  if (completasParaFechar) {
    const aNotas = principaisOk[0].notas_competencias
    const bNotas = principaisOk[1].notas_competencias
    const cNotas = terceiroOk?.notas_competencias ?? {}
    const notasFinais: Record<string, number | null> = { ...correcao.notas_competencias }
    const divergentesFinais: string[] = []
    const descartePorId = new Map<string, Record<string, boolean>>()

    for (const sigla of siglas) {
      const a = aNotas[sigla] as number
      const b = bNotas[sigla] as number
      const c = cNotas[sigla]
      if (Math.abs(a - b) > 80 && typeof c === 'number') {
        const res = resultadoDesempateLocal(a, b, c)
        notasFinais[sigla] = res.media
        divergentesFinais.push(sigla)
        const ordemIds = [principaisOk[0].id, principaisOk[1].id, terceiroOk!.id]
        ordemIds.forEach((id, indice) => {
          const mapa = descartePorId.get(id) ?? {}
          mapa[sigla] = indice === res.descartado
          descartePorId.set(id, mapa)
        })
      } else {
        notasFinais[sigla] = (a + b) / 2
      }
    }

    correcao.notas_competencias = notasFinais
    correcao.competencias_divergentes = divergentesFinais
    correcao.divergencia_alta = divergentesFinais.length > 0
    correcao.status = 'final'
    correcao.ias_responderam = Math.min(correcao.ias_total, porIA.filter((item) => !item.erro).length)
    const soma = siglas.reduce((acc, sigla) => acc + (notasFinais[sigla] ?? 0), 0)
    correcao.total = correcao.tipo === 'esqueleto_guiado' ? null : soma
    correcao.parcial_esqueleto = correcao.tipo === 'esqueleto_guiado' ? soma : null
    correcao.atualizado_em = agora()

    for (const item of porIA) {
      if (item.papel === 'principal' || item.papel === 'desempate') {
        item.descartada = descartePorId.get(item.id) ?? (item.papel === 'desempate' ? null : item.descartada)
      }
    }

    redacao.status = 'corrigida'
    redacao.atualizado_em = correcao.atualizado_em
  }

  return correcao
}

const preferencias: Preferencia = {
  usuario_id: USUARIO_ID,
  idioma_padrao: 'en',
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
  {
    id: 'proposta-2',
    ano: 2024,
    edicao: 'reaplicacao',
    titulo: 'Desafios da valorização do trabalho de cuidado no Brasil',
    texto_proposta: null,
    imagem_webp: null,
  },
  {
    id: 'proposta-3',
    ano: 2025,
    edicao: 'apostila',
    titulo: 'Invisibilidade do trabalho de cuidado e desigualdade de gênero',
    texto_proposta: null,
    imagem_webp: null,
  },
  {
    id: 'proposta-4',
    ano: 2022,
    edicao: 'regular',
    titulo: 'Desafios para a valorização de comunidades e povos tradicionais no Brasil',
    texto_proposta: null,
    imagem_webp: null,
  },
  {
    id: 'proposta-5',
    ano: 2021,
    edicao: 'reaplicacao',
    titulo: 'Invisibilidade e registro civil: garantia de acesso à cidadania no Brasil',
    texto_proposta: null,
    imagem_webp: null,
  },
  {
    id: 'proposta-6',
    ano: 2020,
    edicao: 'regular',
    titulo: 'O estigma associado às doenças mentais na sociedade brasileira',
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
    // (Linguagens + Ciências Humanas, as duas áreas gerais do dia) com 3/90
    // respondidas (90 questões válidas no dia; a retomada cai na questão 4).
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
      idioma_texto: 'en',
      filtros_json: {
        tipo: 'prova_inteira',
        ano: 2023,
        edicao: 'regular',
        modo_selecao: 'ordem_padrao',
      },
      ordem_questoes: ordemProva,
      posicao_atual: 3,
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
      idioma_texto: 'en',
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
      idioma_texto: sessao?.idioma_texto ?? 'en',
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

  async getTentativas(usuarioId: UsuarioId): Promise<Tentativa[]> {
    await esperar()
    return [...tentativas, ...TENTATIVAS_PROGRESSO].filter(
      (tentativa) => tentativa.usuario_id === usuarioId,
    )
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
      blocos_esqueleto: dados.blocos_esqueleto,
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

  async atualizarBlocosEsqueleto(
    redacaoId: string,
    blocos: Partial<BlocosEsqueleto>,
  ): Promise<Redacao> {
    const redacao = await this.getRedacao(redacaoId)
    if (!redacao) throw new Error(`Redação não encontrada: ${redacaoId}`)
    if (redacao.tipo !== 'esqueleto_guiado') {
      throw new Error(`Redação ${redacaoId} não é do tipo esqueleto_guiado.`)
    }
    const atuais = redacao.blocos_esqueleto ?? {
      tese: '',
      repertorio: '',
      argumento_1: '',
      argumento_2: '',
      proposta: '',
    }
    redacao.blocos_esqueleto = { ...atuais, ...blocos }
    redacao.atualizado_em = agora()
    return redacao
  }

  async enviarRedacao(redacaoId: string): Promise<Redacao> {
    const redacao = await this.getRedacao(redacaoId)
    if (!redacao) throw new Error(`Redação não encontrada: ${redacaoId}`)
    redacao.status = 'enviada'
    redacao.enviada_em = agora()
    redacao.atualizado_em = agora()

    // Simulação da banca no mock: a redação enviada já recebe uma correção
    // final (2 corretores, sem divergência), para a Tela 10 avançar para a
    // Tela 9 depois do carregamento breve.
    const esqueleto = redacao.tipo === 'esqueleto_guiado'
    const notas = esqueleto
      ? { C1: null, C2: 160, C3: 160, C4: null, C5: 120 }
      : { C1: 160, C2: 160, C3: 160, C4: 160, C5: 160 }
    const feedbackCompetencias: Record<string, string> = esqueleto
      ? {
          C2: 'Tese clara e repertório pertinente ao tema, mas a relação entre os dois ainda está implícita.',
          C3: 'Argumento 1 bem encaminhado; o argumento 2 precisa de repertório que sustente a afirmação.',
          C5: 'Proposta apresenta agente, ação e finalidade, mas falta detalhamento do meio/modo.',
        }
      : {
          C1: 'Boa escrita formal, com pontuação adequada e poucos desvios de concordância.',
          C2: 'Tema bem compreendido, com repertório pertinente mobilizado ao longo do texto.',
          C3: 'Argumentação consistente, com os dois argumentos articulados à tese.',
          C4: 'Coesão adequada, com conectivos variados entre os parágrafos.',
          C5: 'Proposta de intervenção completa, com os cinco elementos exigidos.',
        }
    const competenciasAvaliadas = esqueleto ? ['C2', 'C3', 'C5'] : ['C1', 'C2', 'C3', 'C4', 'C5']
    const momento = agora()
    const correcao: Correcao = {
      id: novoId(),
      redacao_id: redacao.id,
      usuario_id: redacao.usuario_id,
      tipo: redacao.tipo,
      status: 'final',
      ias_responderam: 2,
      ias_total: 2,
      notas_competencias: { ...notas },
      total: esqueleto ? null : 800,
      parcial_esqueleto: esqueleto ? 440 : null,
      divergencia_alta: false,
      competencias_divergentes: [],
      criado_em: momento,
      atualizado_em: momento,
    }
    correcoes.push(correcao)
    for (let indice = 0; indice < 2; indice++) {
      correcoesPorIA.push({
        id: novoId(),
        correcao_id: correcao.id,
        nome_exibicao: `Corretor ${indice + 1}`,
        provedor: 'exemplo',
        modelo_id: `modelo-exemplo-correcao-${indice + 1}`,
        papel: 'principal',
        descartada: null,
        feedback:
          indice === 0
            ? 'Texto com boa estrutura argumentativa e domínio da norma culta.'
            : 'Argumentação coerente e bem organizada ao longo dos parágrafos.',
        feedback_competencias: { ...feedbackCompetencias },
        competencias_avaliadas: [...competenciasAvaliadas],
        notas_competencias: { ...notas },
        erro: null,
        criado_em: momento,
      })
    }
    redacao.status = 'corrigida'
    redacao.atualizado_em = momento
    return redacao
  }

  async excluirRedacao(redacaoId: string): Promise<void> {
    const indice = redacoes.findIndex((r) => r.id === redacaoId)
    if (indice < 0) throw new Error(`Redação não encontrada: ${redacaoId}`)
    redacoes.splice(indice, 1)

    const idsCorrecoes = correcoes
      .filter((c) => c.redacao_id === redacaoId)
      .map((c) => c.id)
    for (let i = correcoes.length - 1; i >= 0; i--) {
      if (correcoes[i].redacao_id === redacaoId) correcoes.splice(i, 1)
    }
    for (let i = correcoesPorIA.length - 1; i >= 0; i--) {
      if (idsCorrecoes.includes(correcoesPorIA[i].correcao_id)) correcoesPorIA.splice(i, 1)
    }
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
      competencias_divergentes: [...dados.competencias_divergentes],
      criado_em: agora(),
      atualizado_em: agora(),
    }
    correcoes.push(correcao)
    return correcao
  }

  async getCorrecaoPorIA(correcaoId: string): Promise<CorrecaoPorIA[]> {
    return correcoesPorIA.filter((c) => c.correcao_id === correcaoId)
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
      lista = selecionarUmaPorPosicao(lista, filtros.idioma_texto)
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
