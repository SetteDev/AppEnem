import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { ChevronIcon, CloseIcon } from './icons'
import './ColaDeBolsoSheet.css'

type Termo = { simbolo: string; descricao: string }
type Formula = { titulo: string; expressoes: string[]; termos: Termo[]; nota: string }
type Topico = { nome: string; formulas: Formula[] }

type Props = {
  subareas: string[]
  subareaAtual?: string | null
  onClose: () => void
}

export type ColaDeBolsoHandle = {
  voltar: () => boolean
  fechar: () => void
}

const FECHAR_COLA_MS = 240
const ARRASTO_FECHAR_PX = 90

type Drag = {
  id: number
  startX: number
  startY: number
  startScroll: number
  offset: number
  maxDistance: number
  dragging: boolean
  edge: boolean
  scrollEl: HTMLElement | null
}
const MATERIAS_CONCEITUAIS = new Set([
  'Língua Portuguesa',
  'Literatura',
  'Língua Estrangeira',
  'História',
  'Geografia',
  'Filosofia',
  'Sociologia',
  'Biologia',
])

function rotuloConteudo(subarea: string, quantidade: number) {
  const substantivo = MATERIAS_CONCEITUAIS.has(subarea) ? 'resumo' : 'fórmula'
  return `${quantidade} ${substantivo}${quantidade === 1 ? '' : 's'}`
}

const COLA_DADOS: Record<string, Topico[]> = {
  Matemática: [
    {
      nome: 'Função Quadrática',
      formulas: [
        {
          titulo: 'Coordenadas do Vértice',
          expressoes: ['Xv = −b / 2a', 'Yv = −Δ / 4a'],
          termos: [
            { simbolo: 'Xv, Yv', descricao: 'Coordenadas do vértice da parábola' },
            { simbolo: 'a, b, c', descricao: 'Coeficientes de f(x) = ax² + bx + c' },
            { simbolo: 'Δ', descricao: 'Discriminante (b² − 4ac)' },
          ],
          nota: 'Se **a > 0**, o vértice é ponto de mínimo. Se **a < 0**, é ponto de máximo.',
        },
        {
          titulo: 'Fórmula de Bhaskara',
          expressoes: ['x = (−b ± √Δ) / 2a'],
          termos: [
            { simbolo: 'Δ', descricao: 'Discriminante: b² − 4ac' },
            { simbolo: 'a, b, c', descricao: 'Coeficientes da equação do 2º grau' },
          ],
          nota: 'Δ > 0: duas raízes reais. Δ = 0: uma raiz dupla. Δ < 0: nenhuma raiz real.',
        },
      ],
    },
    {
      nome: 'Progressão Aritmética',
      formulas: [
        {
          titulo: 'Termo Geral',
          expressoes: ['an = a1 + (n − 1) · r'],
          termos: [
            { simbolo: 'an', descricao: 'Termo de posição n' },
            { simbolo: 'a1', descricao: 'Primeiro termo' },
            { simbolo: 'r', descricao: 'Razão da PA' },
          ],
          nota: 'A razão é a diferença constante entre termos consecutivos: **r = an − a(n−1)**.',
        },
        {
          titulo: 'Soma dos Termos',
          expressoes: ['Sn = (a1 + an) · n / 2'],
          termos: [
            { simbolo: 'Sn', descricao: 'Soma dos n primeiros termos' },
            { simbolo: 'n', descricao: 'Quantidade de termos somados' },
          ],
          nota: 'Vale para qualquer PA finita; use o termo geral para descobrir **an** quando necessário.',
        },
      ],
    },
    {
      nome: 'Geometria Espacial',
      formulas: [
        {
          titulo: 'Volume do Prisma',
          expressoes: ['V = Ab · h'],
          termos: [
            { simbolo: 'Ab', descricao: 'Área da base' },
            { simbolo: 'h', descricao: 'Altura do prisma' },
          ],
          nota: 'Em prismas retos, a altura coincide com a aresta lateral.',
        },
        {
          titulo: 'Volume da Pirâmide',
          expressoes: ['V = (Ab · h) / 3'],
          termos: [
            { simbolo: 'Ab', descricao: 'Área da base' },
            { simbolo: 'h', descricao: 'Altura da pirâmide' },
          ],
          nota: 'A pirâmide ocupa **um terço** do volume do prisma de mesma base e altura.',
        },
      ],
    },
    {
      nome: 'Trigonometria',
      formulas: [
        {
          titulo: 'Relação Fundamental',
          expressoes: ['sen²x + cos²x = 1'],
          termos: [
            { simbolo: 'sen x', descricao: 'Seno do ângulo x' },
            { simbolo: 'cos x', descricao: 'Cosseno do ângulo x' },
          ],
          nota: 'Vale para todo ângulo real e sustenta as demais identidades trigonométricas.',
        },
        {
          titulo: 'Lei dos Cossenos',
          expressoes: ['a² = b² + c² − 2bc · cos A'],
          termos: [
            { simbolo: 'a', descricao: 'Lado oposto ao ângulo A' },
            { simbolo: 'b, c', descricao: 'Lados que formam o ângulo A' },
          ],
          nota: 'Use quando conhecer dois lados e o ângulo entre eles, ou os três lados.',
        },
      ],
    },
    {
      nome: 'Análise Combinatória',
      formulas: [
        {
          titulo: 'Arranjo Simples',
          expressoes: ['A(n,p) = n! / (n − p)!'],
          termos: [
            { simbolo: 'n', descricao: 'Total de elementos disponíveis' },
            { simbolo: 'p', descricao: 'Quantidade escolhida' },
          ],
          nota: 'A ordem importa. Para combinações, divida por **p!**.',
        },
        {
          titulo: 'Combinação Simples',
          expressoes: ['C(n,p) = n! / [p! · (n − p)!]'],
          termos: [
            { simbolo: 'n', descricao: 'Total de elementos' },
            { simbolo: 'p', descricao: 'Quantidade escolhida' },
          ],
          nota: 'Usada quando a ordem dos elementos escolhidos **não** altera o resultado.',
        },
      ],
    },
    {
      nome: 'Probabilidade',
      formulas: [
        {
          titulo: 'Probabilidade Clássica',
          expressoes: ['P(A) = n(A) / n(Ω)'],
          termos: [
            { simbolo: 'n(A)', descricao: 'Casos favoráveis ao evento A' },
            { simbolo: 'n(Ω)', descricao: 'Total de casos possíveis' },
          ],
          nota: 'Todos os casos do espaço amostral precisam ser **igualmente prováveis**.',
        },
        {
          titulo: 'Probabilidade da União',
          expressoes: ['P(A ∪ B) = P(A) + P(B) − P(A ∩ B)'],
          termos: [
            { simbolo: 'A ∪ B', descricao: 'Acontece A ou B' },
            { simbolo: 'A ∩ B', descricao: 'Acontece A e B' },
          ],
          nota: 'Subtraia a interseção para não contar os eventos duas vezes.',
        },
      ],
    },
  ],
  Física: [
    {
      nome: 'Cinemática',
      formulas: [
        {
          titulo: 'Movimento Uniforme',
          expressoes: ['S = S0 + v · t'],
          termos: [
            { simbolo: 'S', descricao: 'Posição final' },
            { simbolo: 'v', descricao: 'Velocidade constante' },
            { simbolo: 't', descricao: 'Intervalo de tempo' },
          ],
          nota: 'Use quando a velocidade não muda e a trajetória é conhecida.',
        },
        {
          titulo: 'Movimento Uniformemente Variado',
          expressoes: ['v = v0 + a · t', 'S = S0 + v0t + at²/2'],
          termos: [
            { simbolo: 'a', descricao: 'Aceleração constante' },
            { simbolo: 'v0', descricao: 'Velocidade inicial' },
          ],
          nota: 'A aceleração é constante; o gráfico **v × t** é uma reta.',
        },
      ],
    },
    {
      nome: 'Dinâmica',
      formulas: [
        {
          titulo: 'Segunda Lei de Newton',
          expressoes: ['Fr = m · a'],
          termos: [
            { simbolo: 'Fr', descricao: 'Força resultante' },
            { simbolo: 'm', descricao: 'Massa do corpo' },
            { simbolo: 'a', descricao: 'Aceleração' },
          ],
          nota: 'A força resultante e a aceleração têm a mesma direção e sentido.',
        },
        {
          titulo: 'Força de Atrito',
          expressoes: ['Fat = μ · N'],
          termos: [
            { simbolo: 'μ', descricao: 'Coeficiente de atrito' },
            { simbolo: 'N', descricao: 'Força normal' },
          ],
          nota: 'O atrito estático máximo é maior que o atrito cinético.',
        },
      ],
    },
    {
      nome: 'Eletricidade',
      formulas: [
        {
          titulo: 'Lei de Ohm',
          expressoes: ['U = R · i'],
          termos: [
            { simbolo: 'U', descricao: 'Diferença de potencial' },
            { simbolo: 'R', descricao: 'Resistência elétrica' },
            { simbolo: 'i', descricao: 'Corrente elétrica' },
          ],
          nota: 'Válida para resistores ôhmicos à temperatura constante.',
        },
        {
          titulo: 'Potência Elétrica',
          expressoes: ['P = U · i = U² / R'],
          termos: [
            { simbolo: 'P', descricao: 'Potência dissipada' },
            { simbolo: 'U', descricao: 'Tensão' },
            { simbolo: 'i', descricao: 'Corrente' },
          ],
          nota: 'Em resistores, a potência também pode ser escrita como **R · i²**.',
        },
      ],
    },
  ],
  Química: [
    {
      nome: 'Estequiometria',
      formulas: [
        {
          titulo: 'Quantidade de Matéria',
          expressoes: ['n = m / M'],
          termos: [
            { simbolo: 'n', descricao: 'Número de mols' },
            { simbolo: 'm', descricao: 'Massa da amostra' },
            { simbolo: 'M', descricao: 'Massa molar' },
          ],
          nota: 'A proporção entre reagentes e produtos segue os coeficientes da equação balanceada.',
        },
        {
          titulo: 'Rendimento',
          expressoes: ['η = (mreal / mteórica) · 100%'],
          termos: [
            { simbolo: 'mreal', descricao: 'Massa obtida' },
            { simbolo: 'mteórica', descricao: 'Massa prevista' },
          ],
          nota: 'O rendimento nunca deve ultrapassar **100%** em condições ideais.',
        },
      ],
    },
    {
      nome: 'Soluções',
      formulas: [
        {
          titulo: 'Concentração Comum',
          expressoes: ['C = m / V'],
          termos: [
            { simbolo: 'C', descricao: 'Concentração em g/L' },
            { simbolo: 'm', descricao: 'Massa do soluto' },
            { simbolo: 'V', descricao: 'Volume da solução' },
          ],
          nota: 'Mantenha massa e volume nas unidades correspondentes.',
        },
        {
          titulo: 'Diluição',
          expressoes: ['C1 · V1 = C2 · V2'],
          termos: [
            { simbolo: 'C1, V1', descricao: 'Solução inicial' },
            { simbolo: 'C2, V2', descricao: 'Solução final' },
          ],
          nota: 'Na diluição, a quantidade de soluto permanece constante.',
        },
      ],
    },
    {
      nome: 'Termoquímica',
      formulas: [
        {
          titulo: 'Variação de Entalpia',
          expressoes: ['ΔH = Hprodutos − Hreagentes'],
          termos: [
            { simbolo: 'ΔH', descricao: 'Variação de entalpia' },
            { simbolo: 'H', descricao: 'Entalpia dos participantes' },
          ],
          nota: 'ΔH < 0 indica reação exotérmica; ΔH > 0, endotérmica.',
        },
      ],
    },
  ],
  Biologia: [
    {
      nome: 'Genética',
      formulas: [
        {
          titulo: 'Primeira Lei de Mendel',
          expressoes: ['F2 = 3 : 1'],
          termos: [
            { simbolo: 'F2', descricao: 'Descendência do cruzamento heterozigoto' },
            { simbolo: '3 : 1', descricao: 'Proporção fenotípica clássica' },
          ],
          nota: 'A proporção **3:1** ocorre para um par de genes com dominância completa.',
        },
        {
          titulo: 'Probabilidade Genética',
          expressoes: ['P = (1/2)^n'],
          termos: [
            { simbolo: 'n', descricao: 'Número de características independentes' },
          ],
          nota: 'Multiplique as probabilidades de eventos independentes.',
        },
      ],
    },
    {
      nome: 'Ecologia',
      formulas: [
        {
          titulo: 'Densidade Populacional',
          expressoes: ['D = N / A'],
          termos: [
            { simbolo: 'N', descricao: 'Número de indivíduos' },
            { simbolo: 'A', descricao: 'Área ou volume ocupado' },
          ],
          nota: 'A densidade ajuda a comparar populações de tamanhos diferentes.',
        },
        {
          titulo: 'Crescimento Populacional',
          expressoes: ['ΔN = (N + B) − (M + E)'],
          termos: [
            { simbolo: 'B', descricao: 'Nascimentos' },
            { simbolo: 'M', descricao: 'Mortes' },
            { simbolo: 'E', descricao: 'Emigração' },
          ],
          nota: 'Imigração também deve ser somada quando o ambiente é aberto.',
        },
      ],
    },
    {
      nome: 'Citologia',
      formulas: [
        {
          titulo: 'Síntese de Proteínas',
          expressoes: ['DNA → RNA → Proteína'],
          termos: [
            { simbolo: 'DNA', descricao: 'Molécula que guarda a informação' },
            { simbolo: 'RNA', descricao: 'Intermediário da tradução' },
          ],
          nota: 'A transcrição ocorre no núcleo; a tradução, nos ribossomos.',
        },
      ],
    },
  ],
  'Língua Portuguesa': [
    {
      nome: 'Funções da Linguagem',
      formulas: [
        {
          titulo: 'Função Referencial',
          expressoes: ['Foco no referente'],
          termos: [
            { simbolo: 'referente', descricao: 'Assunto ou informação transmitida' },
          ],
          nota: 'Predomina em notícias, textos didáticos e relatos objetivos.',
        },
        {
          titulo: 'Função Conativa',
          expressoes: ['Foco no interlocutor'],
          termos: [
            { simbolo: 'interlocutor', descricao: 'Pessoa a quem o texto se dirige' },
          ],
          nota: 'Aparece em propagandas, ordens e chamadas ao leitor.',
        },
      ],
    },
    {
      nome: 'Figuras de Linguagem',
      formulas: [
        {
          titulo: 'Metáfora',
          expressoes: ['A é B'],
          termos: [
            { simbolo: 'A, B', descricao: 'Termos comparados sem conectivo' },
          ],
          nota: 'Diferente da comparação, a metáfora não usa **como** ou **tal qual**.',
        },
        {
          titulo: 'Metonímia',
          expressoes: ['Autor pelo obra'],
          termos: [
            { simbolo: 'autor', descricao: 'Elemento tomado pelo todo' },
          ],
          nota: 'A substituição ocorre por proximidade de sentido, não por semelhança.',
        },
      ],
    },
    {
      nome: 'Coesão e Coerência',
      formulas: [
        {
          titulo: 'Coesão Referencial',
          expressoes: ['Retomada por pronome'],
          termos: [
            { simbolo: 'pronome', descricao: 'Retoma um termo já apresentado' },
          ],
          nota: 'Evite repetições desnecessárias sem perder a clareza do referente.',
        },
      ],
    },
  ],
  Literatura: [
    {
      nome: 'Modernismo',
      formulas: [
        {
          titulo: 'Primeira Fase',
          expressoes: ['1922 — ruptura'],
          termos: [{ simbolo: '1922', descricao: 'Semana de Arte Moderna' }],
          nota: 'Marcada por experimentalismo, verso livre e crítica à tradição.',
        },
        {
          titulo: 'Segunda Fase',
          expressoes: ['1930 — romance social'],
          termos: [{ simbolo: '1930', descricao: 'Romance de 30' }],
          nota: 'Aproxima a literatura das questões sociais e regionais.',
        },
      ],
    },
    {
      nome: 'Realismo',
      formulas: [
        {
          titulo: 'Características',
          expressoes: ['Crítica social + objetividade'],
          termos: [{ simbolo: 'objetividade', descricao: 'Observação da realidade' }],
          nota: 'O narrador evita idealizações românticas e expõe contradições sociais.',
        },
      ],
    },
    {
      nome: 'Romantismo',
      formulas: [
        {
          titulo: 'Gerações',
          expressoes: ['1ª: nacionalista', '2ª: ultrarromântica', '3ª: condoreira'],
          termos: [{ simbolo: 'gerações', descricao: 'Fases do Romantismo brasileiro' }],
          nota: 'A idealização da mulher e o escapismo são marcas da segunda geração.',
        },
      ],
    },
  ],
  'Língua Estrangeira': [
    {
      nome: 'Reading Strategies',
      formulas: [
        {
          titulo: 'Skimming',
          expressoes: ['Main idea → rápida'],
          termos: [{ simbolo: 'main idea', descricao: 'Ideia geral do texto' }],
          nota: 'Use skimming para localizar o tema antes de ler detalhes.',
        },
        {
          titulo: 'Scanning',
          expressoes: ['Specific information → busca'],
          termos: [{ simbolo: 'specific', descricao: 'Informação específica' }],
          nota: 'Procure números, nomes e palavras-chave sem ler tudo.',
        },
      ],
    },
    {
      nome: 'Verb Tenses',
      formulas: [
        {
          titulo: 'Present Perfect',
          expressoes: ['have/has + past participle'],
          termos: [{ simbolo: 'have/has', descricao: 'Auxiliar do present perfect' }],
          nota: 'Conecta uma ação passada a um resultado ou período presente.',
        },
      ],
    },
    {
      nome: 'Vocabulary in Context',
      formulas: [
        {
          titulo: 'Cognatos',
          expressoes: ['Palavras semelhantes'],
          termos: [{ simbolo: 'cognato', descricao: 'Palavra parecida entre idiomas' }],
          nota: 'Nem todo cognato tem o mesmo sentido; confirme pelo contexto.',
        },
      ],
    },
  ],
  História: [
    {
      nome: 'Brasil Colônia',
      formulas: [
        {
          titulo: 'Economia Açucareira',
          expressoes: ['Latifúndio + monocultura + escravidão'],
          termos: [{ simbolo: 'plantation', descricao: 'Modelo exportador colonial' }],
          nota: 'A produção açucareira organizou a ocupação do litoral nordestino.',
        },
      ],
    },
    {
      nome: 'Era Vargas',
      formulas: [
        {
          titulo: 'Estado Novo',
          expressoes: ['1937–1945'],
          termos: [{ simbolo: '1937', descricao: 'Início do Estado Novo' }],
          nota: 'Centralização política, censura e intervenção econômica marcaram o período.',
        },
      ],
    },
    {
      nome: 'Guerra Fria',
      formulas: [
        {
          titulo: 'Bipolaridade',
          expressoes: ['EUA × URSS'],
          termos: [{ simbolo: 'bipolar', descricao: 'Ordem mundial dividida em dois blocos' }],
          nota: 'Conflitos indiretos e corrida armamentista caracterizaram a disputa.',
        },
      ],
    },
  ],
  Geografia: [
    {
      nome: 'Climatologia',
      formulas: [
        {
          titulo: 'Fatores Climáticos',
          expressoes: ['Latitude + altitude + maritimidade'],
          termos: [{ simbolo: 'latitude', descricao: 'Distância em relação ao Equador' }],
          nota: 'A combinação dos fatores explica diferenças de temperatura e umidade.',
        },
      ],
    },
    {
      nome: 'Geopolítica',
      formulas: [
        {
          titulo: 'Globalização',
          expressoes: ['Fluxos + redes + mercados'],
          termos: [{ simbolo: 'fluxos', descricao: 'Circulação de pessoas, bens e informações' }],
          nota: 'A globalização amplia conexões, mas mantém desigualdades regionais.',
        },
      ],
    },
    {
      nome: 'Urbanização',
      formulas: [
        {
          titulo: 'Êxodo Rural',
          expressoes: ['Campo → cidade'],
          termos: [{ simbolo: 'êxodo', descricao: 'Migração do campo para a cidade' }],
          nota: 'No Brasil, foi acelerado pela industrialização do século XX.',
        },
      ],
    },
  ],
  Filosofia: [
    {
      nome: 'Ética',
      formulas: [
        {
          titulo: 'Imperativo Categórico',
          expressoes: ['Universalidade + dever'],
          termos: [{ simbolo: 'dever', descricao: 'Ação orientada pela razão' }],
          nota: 'Para Kant, a máxima da ação deve poder ser universalizada.',
        },
      ],
    },
    {
      nome: 'Epistemologia',
      formulas: [
        {
          titulo: 'Método Cartesiano',
          expressoes: ['Dúvida → evidência'],
          termos: [{ simbolo: 'evidência', descricao: 'Ideia clara e distinta' }],
          nota: 'A dúvida metódica é um instrumento para alcançar fundamentos seguros.',
        },
      ],
    },
    {
      nome: 'Filosofia Política',
      formulas: [
        {
          titulo: 'Contrato Social',
          expressoes: ['Indivíduos → soberania'],
          termos: [{ simbolo: 'soberania', descricao: 'Poder legítimo coletivo' }],
          nota: 'A legitimidade política é explicada pela vontade geral ou pelo pacto.',
        },
      ],
    },
  ],
  Sociologia: [
    {
      nome: 'Clássicos',
      formulas: [
        {
          titulo: 'Fato Social',
          expressoes: ['Exterior + coercitivo'],
          termos: [{ simbolo: 'fato social', descricao: 'Maneira de agir coletiva' }],
          nota: 'Durkheim propõe estudar os fatos sociais como coisas objetivas.',
        },
      ],
    },
    {
      nome: 'Desigualdade Social',
      formulas: [
        {
          titulo: 'Estratificação',
          expressoes: ['Classe + status + poder'],
          termos: [{ simbolo: 'estratificação', descricao: 'Hierarquia social' }],
          nota: 'As desigualdades se combinam e se reproduzem em diferentes esferas.',
        },
      ],
    },
    {
      nome: 'Cultura e Identidade',
      formulas: [
        {
          titulo: 'Socialização',
          expressoes: ['Indivíduo → sociedade'],
          termos: [{ simbolo: 'socialização', descricao: 'Aprendizado de normas e valores' }],
          nota: 'A identidade se constrói na relação entre indivíduo e grupos sociais.',
        },
      ],
    },
  ],
}

function renderNota(texto: string) {
  return texto.split(/(\*\*[^*]+\*\*)/g).map((parte, indice) =>
    parte.startsWith('**') && parte.endsWith('**') ? (
      <strong key={indice}>{parte.slice(2, -2)}</strong>
    ) : (
      <span key={indice}>{parte}</span>
    ),
  )
}

export const ColaDeBolsoSheet = forwardRef<ColaDeBolsoHandle, Props>(function ColaDeBolsoSheet(
  { subareas, subareaAtual, onClose },
  ref,
) {
  const abas = useMemo(
    () => (subareas.length > 0 ? subareas : Object.keys(COLA_DADOS)),
    [subareas],
  )
  const [subareaAtiva, setSubareaAtiva] = useState(() =>
    subareaAtual && abas.includes(subareaAtual) ? subareaAtual : (abas[0] ?? 'Matemática'),
  )
  const [topicoAtivo, setTopicoAtivo] = useState<Topico | null>(null)
  const [formulaAtiva, setFormulaAtiva] = useState<Formula | null>(null)
  const [nivel, setNivel] = useState<1 | 2 | 3>(1)
  const [fechando, setFechando] = useState(false)
  const [montado, setMontado] = useState(false)
  const fechandoRef = useRef(false)
  const timerRef = useRef<number | null>(null)
  const panelRef = useRef<HTMLElement | null>(null)
  const dragRef = useRef<Drag | null>(null)
  const ignorarClickRef = useRef(false)

  const topicos = COLA_DADOS[subareaAtiva] ?? COLA_DADOS.Matemática

  useEffect(() => {
    const id = requestAnimationFrame(() => setMontado(true))
    return () => {
      cancelAnimationFrame(id)
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const fechar = useCallback(() => {
    if (fechandoRef.current) return
    fechandoRef.current = true
    dragRef.current = null
    const panel = panelRef.current
    if (panel) {
      panel.style.removeProperty('transition')
      panel.style.removeProperty('transform')
    }
    setFechando(true)
    timerRef.current = window.setTimeout(() => {
      onClose()
    }, FECHAR_COLA_MS)
  }, [onClose])

  function abrirTopico(topico: Topico) {
    setTopicoAtivo(topico)
    setNivel(2)
  }

  function abrirFormula(formula: Formula) {
    setFormulaAtiva(formula)
    setNivel(3)
  }

  const voltarNivel = useCallback(() => {
    if (nivel === 3) {
      setNivel(2)
      setFormulaAtiva(null)
      return true
    }
    if (nivel === 2) {
      setNivel(1)
      setTopicoAtivo(null)
      return true
    }
    fechar()
    return true
  }, [nivel, fechar])

  useImperativeHandle(ref, () => ({ voltar: voltarNivel, fechar }), [voltarNivel, fechar])

  const aoApagarBackdrop = () => {
    if (ignorarClickRef.current) {
      ignorarClickRef.current = false
      return
    }
    if (fechandoRef.current) return
    if (nivel === 2) {
      setNivel(1)
      setTopicoAtivo(null)
      return
    }
    fechar()
  }

  const aoApontarBaixo = (event: React.PointerEvent<HTMLDivElement>) => {
    if (fechandoRef.current || dragRef.current) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const panel = panelRef.current
    if (!panel) return
    const edge =
      event.pointerType !== 'mouse' &&
      (event.clientX < 24 || window.innerWidth - event.clientX < 24)
    const alvo = event.target as HTMLElement
    const scrollEl = panel.contains(alvo)
      ? (alvo.closest('.cola-list, .cola-formulas') as HTMLElement | null)
      : null
    dragRef.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startScroll: scrollEl?.scrollTop ?? panel.scrollTop,
      offset: 0,
      maxDistance: 0,
      dragging: false,
      edge,
      scrollEl,
    }
  }

  const aoApontarMover = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    const panel = panelRef.current
    if (!drag || !panel || drag.edge || event.pointerId !== drag.id) return

    const dy = event.clientY - drag.startY
    const dx = event.clientX - drag.startX
    drag.maxDistance = Math.max(drag.maxDistance, Math.hypot(dx, dy))

    if (!drag.dragging) {
      if (drag.maxDistance < 4) return
      drag.dragging = true
      ignorarClickRef.current = true
      panel.style.transition = 'none'
      event.currentTarget.setPointerCapture(event.pointerId)
    }

    let offset: number
    if (drag.scrollEl) {
      const maxScroll = Math.max(drag.scrollEl.scrollHeight - drag.scrollEl.clientHeight, 0)
      const scroll = Math.min(Math.max(drag.startScroll - dy, 0), maxScroll)
      drag.scrollEl.scrollTop = scroll
      const remaining = dy + (scroll - drag.startScroll)
      offset = Math.max(remaining, 0)
    } else {
      offset = Math.max(dy, 0)
    }

    drag.offset = offset
    panel.style.transform = offset === 0 ? '' : `translateY(${offset}px)`
  }

  const aoApontarCima = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    const panel = panelRef.current
    if (!drag || !panel || event.pointerId !== drag.id) return

    dragRef.current = null
    if (drag.edge) return

    panel.style.removeProperty('transition')
    if (drag.dragging && drag.offset >= ARRASTO_FECHAR_PX) {
      fechar()
    } else {
      panel.style.removeProperty('transform')
    }
    window.setTimeout(() => {
      ignorarClickRef.current = false
    }, 0)
  }

  const aoApontarCancelar = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    const panel = panelRef.current
    if (!drag || event.pointerId !== drag.id) return
    dragRef.current = null
    if (panel) {
      panel.style.removeProperty('transition')
      panel.style.removeProperty('transform')
    }
    ignorarClickRef.current = false
  }

  const estado = montado && !fechando ? 'open' : 'closed'

  return (
    <>
      <div
        className="cola-backdrop"
        data-state={estado}
        onClick={aoApagarBackdrop}
        onPointerDown={aoApontarBaixo}
        onPointerMove={aoApontarMover}
        onPointerUp={aoApontarCima}
        onPointerCancel={aoApontarCancelar}
      >
        <section
          ref={panelRef}
          className="cola-sheet"
          data-state={estado}
          role="dialog"
          aria-modal="true"
          aria-label="Cola de Bolso"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="cola-sheet__handle-zone">
            <div className="cola-sheet__handle" aria-hidden="true" />
          </div>

          {nivel === 1 ? (
            <>
              <h2 className="cola-sheet__title">Cola de Bolso</h2>

              <div className="cola-tabs" role="tablist" aria-label="Disciplinas da Cola">
                {abas.map((subarea) => (
                  <button
                    key={subarea}
                    type="button"
                    role="tab"
                    className="cola-tab"
                    aria-selected={subarea === subareaAtiva}
                    onClick={() => setSubareaAtiva(subarea)}
                  >
                    {subarea}
                  </button>
                ))}
              </div>

              <div className="cola-list">
                {topicos.map((topico) => (
                  <button
                    key={topico.nome}
                    type="button"
                    className="cola-list__item"
                    onClick={() => abrirTopico(topico)}
                  >
                    <span className="cola-list__name">{topico.nome}</span>
                    <span className="cola-list__meta">
                      {rotuloConteudo(subareaAtiva, topico.formulas.length)}
                      <ChevronIcon className="cola-chevron" />
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <header className="cola-topic-head">
                <button
                  type="button"
                  className="cola-topic-back"
                  aria-label="Voltar para os tópicos"
                  onClick={() => {
                    setNivel(1)
                    setTopicoAtivo(null)
                  }}
                >
                  <ChevronIcon className="cola-chevron-back" />
                </button>
                <h2 className="cola-sheet__title">{topicoAtivo?.nome}</h2>
              </header>

              <div className="cola-formulas">
                {topicoAtivo?.formulas.map((formula) => (
                  <button
                    key={formula.titulo}
                    type="button"
                    className="cola-formula"
                    onClick={() => abrirFormula(formula)}
                  >
                    <span className="cola-formula__body">
                      <span className="cola-formula__label">{formula.titulo}</span>
                      <span className="cola-formula__expr">{formula.expressoes[0]}</span>
                    </span>
                    <ChevronIcon className="cola-chevron" />
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {nivel === 3 && formulaAtiva ? (
        <div
          className="cola-modal-backdrop"
          onClick={() => {
            setNivel(2)
            setFormulaAtiva(null)
          }}
        >
          <div
            className="cola-modal"
            role="dialog"
            aria-modal="true"
            aria-label={formulaAtiva.titulo}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cola-modal__head">
              <span className="cola-modal__topic">{topicoAtivo?.nome}</span>
              <button
                type="button"
                className="cola-modal__close"
                aria-label="Fechar detalhes da fórmula"
                onClick={() => {
                  setNivel(2)
                  setFormulaAtiva(null)
                }}
              >
                <CloseIcon className="cola-modal__close-icon" />
              </button>
            </div>

            <h3 className="cola-modal__title">{formulaAtiva.titulo}</h3>

            <div className="cola-modal__expressions">
              {formulaAtiva.expressoes.map((expressao) => (
                <span key={expressao}>{expressao}</span>
              ))}
            </div>

            <p className="cola-modal__terms-title">O que significa cada termo</p>
            <ul className="cola-modal__terms">
              {formulaAtiva.termos.map((termo) => (
                <li key={`${termo.simbolo}-${termo.descricao}`}>
                  <span className="cola-modal__symbol">{termo.simbolo}</span>
                  <span>{termo.descricao}</span>
                </li>
              ))}
            </ul>

            <p className="cola-modal__note">{renderNota(formulaAtiva.nota)}</p>
          </div>
        </div>
      ) : null}
    </>
  )
})