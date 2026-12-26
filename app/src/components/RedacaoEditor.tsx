import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react'
import {
  repositorio,
  type BlocosEsqueleto,
  type PropostaRedacao,
  type Redacao,
} from '../data'
import type { BackHandler } from '../nav/useNavigation'
import { Button } from './Button'
import { ConfirmDialog } from './ConfirmDialog'
import {
  ArrowBackIcon,
  BookIcon,
  DocumentIcon,
  HelpIcon,
  LightbulbIcon,
  MoreHorizontalIcon,
  NotesIcon,
  TargetIcon,
  TrashIcon,
} from './icons'
import { VerPropostaModal } from './VerPropostaModal'
import './RedacaoEditor.css'

const AUTOSAVE_MS = 400
const MAX_CARACTERES_COMPLETA = 2400
const MIN_CARACTERES_COMPLETA = 450
const CARACTERES_POR_LINHA = 78
const RECUO_PARAGRAFO = 5
const RECUO = ' '.repeat(RECUO_PARAGRAFO)
const LIMITE_LINHAS = 30

const BLOCOS_VAZIOS: BlocosEsqueleto = {
  tese: '',
  repertorio: '',
  argumento_1: '',
  argumento_2: '',
  proposta: '',
}

type CampoEsqueleto = {
  id: keyof BlocosEsqueleto
  titulo: string
  placeholder: string
  limite: number
  icone: ReactNode
}

const CAMPOS_ESQUELETO: CampoEsqueleto[] = [
  {
    id: 'tese',
    titulo: 'Tese',
    placeholder: 'Seu ponto de vista sobre o tema...',
    limite: 200,
    icone: <TargetIcon className="redacao-editor__bloco-icon" />,
  },
  {
    id: 'repertorio',
    titulo: 'Repertório sociocultural',
    placeholder: 'Referência ligada à discussão...',
    limite: 200,
    icone: <BookIcon filled={false} className="redacao-editor__bloco-icon" />,
  },
  {
    id: 'argumento_1',
    titulo: 'Argumento 1',
    placeholder: 'Primeira ideia e justificativa...',
    limite: 300,
    icone: <NotesIcon className="redacao-editor__bloco-icon" />,
  },
  {
    id: 'argumento_2',
    titulo: 'Argumento 2',
    placeholder: 'Segunda ideia e justificativa...',
    limite: 300,
    icone: <NotesIcon className="redacao-editor__bloco-icon" />,
  },
  {
    id: 'proposta',
    titulo: 'Proposta de intervenção',
    placeholder: 'Agente, ação, meio, finalidade e detalhamento...',
    limite: 400,
    icone: <LightbulbIcon className="redacao-editor__bloco-icon" />,
  },
]

type Confirmacao = 'enviar' | 'excluir' | null

export type RedacaoEditorProps = {
  redacao: Redacao
  proposta: PropostaRedacao | null
  onRegisterBackHandler?: (handler: BackHandler | null) => void
  onVoltar: () => void
  onAbrirGuia: (redacao: Redacao) => void
  onExcluido: () => void
  onEnviado: () => void
  onAviso: (mensagem: string) => void
}

function normalizarBlocos(blocos: BlocosEsqueleto | null): BlocosEsqueleto {
  return { ...BLOCOS_VAZIOS, ...(blocos ?? {}) }
}

function serializarBlocos(blocos: BlocosEsqueleto): string {
  return JSON.stringify([
    blocos.tese,
    blocos.repertorio,
    blocos.argumento_1,
    blocos.argumento_2,
    blocos.proposta,
  ])
}

/**
 * Cada parágrafo (linha manual) tem 5 caracteres de recuo, agora reais no
 * texto. A linha quebrada arredonda para cima dentro do próprio parágrafo e
 * só depois soma.
 */
function contarLinhas(texto: string): number {
  if (texto.trim().length === 0) return 0
  return texto
    .split('\n')
    .reduce(
      (total, paragrafo) =>
        total +
        Math.ceil((paragrafo.trimStart().length + RECUO_PARAGRAFO) / CARACTERES_POR_LINHA),
      0,
    )
}

/**
 * Garante o recuo de 5 espaços depois de cada quebra de linha recém-inserida
 * (Enter do Android ou colagem), sem mexer em quebras antigas nem impedir o
 * Backspace de apagar os espaços.
 */
function aplicarRecuoNasQuebras(
  anterior: string,
  valor: string,
  caret: number,
): { valor: string; caret: number } {
  const minLen = Math.min(anterior.length, valor.length)
  let prefixo = 0
  while (prefixo < minLen && anterior[prefixo] === valor[prefixo]) prefixo++
  let sufixo = 0
  while (
    sufixo < minLen - prefixo &&
    anterior[anterior.length - 1 - sufixo] === valor[valor.length - 1 - sufixo]
  ) {
    sufixo++
  }

  const inicio = prefixo
  const fim = valor.length - sufixo
  const inserido = valor.slice(inicio, fim)
  if (!inserido.includes('\n')) return { valor, caret }

  const inseridoComRecuo = inserido.replace(/\n(?! {5})/g, `\n${RECUO}`)
  if (inseridoComRecuo === inserido) return { valor, caret }

  const novoValor = valor.slice(0, inicio) + inseridoComRecuo + valor.slice(fim)
  const delta = inseridoComRecuo.length - inserido.length
  const novoCaret = caret >= fim ? caret + delta : Math.min(caret + delta, novoValor.length)
  return { valor: novoValor, caret: novoCaret }
}

function inicioDaDiferenca(anterior: string, candidato: string): number {
  const minLen = Math.min(anterior.length, candidato.length)
  let inicio = 0
  while (inicio < minLen && anterior[inicio] === candidato[inicio]) inicio++
  return inicio
}

/**
 * Quando a entrada passa das 30 linhas, aceita o maior prefixo do trecho
 * inserido que ainda cabe (colagem grande é cortada; digitação que estoura é
 * descartada). Nunca deixa uma quebra de linha sem os 5 espaços de recuo.
 */
function limitarInseridoAoLimite(
  anterior: string,
  candidato: string,
  limiteLinhas: number,
): { valor: string; caret: number } {
  const minLen = Math.min(anterior.length, candidato.length)
  let prefixo = 0
  while (prefixo < minLen && anterior[prefixo] === candidato[prefixo]) prefixo++
  let sufixo = 0
  while (
    sufixo < minLen - prefixo &&
    anterior[anterior.length - 1 - sufixo] === candidato[candidato.length - 1 - sufixo]
  ) {
    sufixo++
  }

  const inicio = prefixo
  const fim = candidato.length - sufixo
  const inserido = candidato.slice(inicio, fim)

  let baixo = 0
  let alto = inserido.length
  let melhor = 0
  while (baixo <= alto) {
    const meio = Math.floor((baixo + alto) / 2)
    const tentativa =
      anterior.slice(0, inicio) + inserido.slice(0, meio) + anterior.slice(inicio)
    if (contarLinhas(tentativa) <= limiteLinhas) {
      melhor = meio
      baixo = meio + 1
    } else {
      alto = meio - 1
    }
  }

  let prefixoAceito = inserido.slice(0, melhor)
  const quebraParcial = prefixoAceito.match(/\n {0,4}$/)
  if (quebraParcial) {
    prefixoAceito = prefixoAceito.slice(0, prefixoAceito.length - quebraParcial[0].length)
  }

  const valor = anterior.slice(0, inicio) + prefixoAceito + anterior.slice(inicio)
  return { valor, caret: inicio + prefixoAceito.length }
}

export function RedacaoEditor({
  redacao,
  proposta,
  onRegisterBackHandler,
  onVoltar,
  onAbrirGuia,
  onExcluido,
  onEnviado,
  onAviso,
}: RedacaoEditorProps) {
  const esqueleto = redacao.tipo === 'esqueleto_guiado'

  /* ------------------------------ Autosave ------------------------------ */

  const [texto, setTexto] = useState(() =>
    redacao.texto.length === 0 ? RECUO : redacao.texto,
  )
  const textoRef = useRef(texto)
  const ultimoTextoSalvoRef = useRef(redacao.texto)
  const timerTextoRef = useRef<number | null>(null)
  const folhaRef = useRef<HTMLTextAreaElement | null>(null)
  const caretPendenteRef = useRef<number | null>(null)

  const blocosIniciais = normalizarBlocos(redacao.blocos_esqueleto)
  const [blocos, setBlocos] = useState<BlocosEsqueleto>(blocosIniciais)
  const blocosRef = useRef(blocosIniciais)
  const ultimosBlocosSalvosRef = useRef(serializarBlocos(blocosIniciais))
  const timerBlocosRef = useRef<number | null>(null)

  const salvarTextoAgora = useCallback(async (): Promise<boolean> => {
    if (timerTextoRef.current !== null) {
      window.clearTimeout(timerTextoRef.current)
      timerTextoRef.current = null
    }
    const valor = textoRef.current
    if (valor === ultimoTextoSalvoRef.current) return true
    const anterior = ultimoTextoSalvoRef.current
    ultimoTextoSalvoRef.current = valor
    try {
      await repositorio.atualizarTextoRedacao(redacao.id, valor)
      return true
    } catch {
      ultimoTextoSalvoRef.current = anterior
      return false
    }
  }, [redacao.id])

  const salvarBlocosAgora = useCallback(async (): Promise<boolean> => {
    if (timerBlocosRef.current !== null) {
      window.clearTimeout(timerBlocosRef.current)
      timerBlocosRef.current = null
    }
    const atuais = blocosRef.current
    const serializado = serializarBlocos(atuais)
    if (serializado === ultimosBlocosSalvosRef.current) return true
    const anterior = ultimosBlocosSalvosRef.current
    ultimosBlocosSalvosRef.current = serializado
    try {
      await repositorio.atualizarBlocosEsqueleto(redacao.id, { ...atuais })
      return true
    } catch {
      ultimosBlocosSalvosRef.current = anterior
      return false
    }
  }, [redacao.id])

  const salvarPendente = useCallback(async (): Promise<boolean> => {
    if (esqueleto) return salvarBlocosAgora()
    return salvarTextoAgora()
  }, [esqueleto, salvarBlocosAgora, salvarTextoAgora])

  const agendarSalvamentoTexto = useCallback(() => {
    if (timerTextoRef.current !== null) window.clearTimeout(timerTextoRef.current)
    timerTextoRef.current = window.setTimeout(() => {
      timerTextoRef.current = null
      void salvarTextoAgora()
    }, AUTOSAVE_MS)
  }, [salvarTextoAgora])

  const agendarSalvamentoBlocos = useCallback(() => {
    if (timerBlocosRef.current !== null) window.clearTimeout(timerBlocosRef.current)
    timerBlocosRef.current = window.setTimeout(() => {
      timerBlocosRef.current = null
      void salvarBlocosAgora()
    }, AUTOSAVE_MS)
  }, [salvarBlocosAgora])

  // Aplica o caret pendente depois que o React atualiza o valor do textarea.
  useLayoutEffect(() => {
    const caret = caretPendenteRef.current
    if (caret === null) return
    caretPendenteRef.current = null
    const el = folhaRef.current
    if (!el) return
    const posicao = Math.min(caret, el.value.length)
    el.setSelectionRange(posicao, posicao)
  }, [texto])

  // Redação nova abre com o cursor no fim dos 5 espaços do primeiro parágrafo.
  useEffect(() => {
    if (redacao.texto.length !== 0) return
    const el = folhaRef.current
    if (!el) return
    el.setSelectionRange(RECUO.length, RECUO.length)
  }, [redacao.texto.length])

  // Flush de segurança se o editor for desmontado com debounce pendente.
  useEffect(() => {
    return () => {
      if (timerTextoRef.current === null) return
      window.clearTimeout(timerTextoRef.current)
      timerTextoRef.current = null
      const valor = textoRef.current
      if (valor === ultimoTextoSalvoRef.current) return
      ultimoTextoSalvoRef.current = valor
      void repositorio.atualizarTextoRedacao(redacao.id, valor)
    }
  }, [redacao.id])

  useEffect(() => {
    return () => {
      if (timerBlocosRef.current === null) return
      window.clearTimeout(timerBlocosRef.current)
      timerBlocosRef.current = null
      const atuais = blocosRef.current
      const serializado = serializarBlocos(atuais)
      if (serializado === ultimosBlocosSalvosRef.current) return
      ultimosBlocosSalvosRef.current = serializado
      void repositorio.atualizarBlocosEsqueleto(redacao.id, { ...atuais })
    }
  }, [redacao.id])

  /* ------------------------------- Ações -------------------------------- */

  const [menuAberto, setMenuAberto] = useState(false)
  const [verPropostaAberto, setVerPropostaAberto] = useState(false)
  const [lightboxAberto, setLightboxAberto] = useState(false)
  const [confirmacao, setConfirmacao] = useState<Confirmacao>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const processandoRef = useRef(false)

  const voltar = useCallback(async () => {
    await salvarPendente()
    onVoltar()
  }, [onVoltar, salvarPendente])

  function redacaoAtualizada(): Redacao {
    if (esqueleto) {
      return { ...redacao, blocos_esqueleto: { ...blocosRef.current } }
    }
    return { ...redacao, texto: textoRef.current }
  }

  async function abrirGuia() {
    setMenuAberto(false)
    await salvarPendente()
    onAbrirGuia(redacaoAtualizada())
  }

  function pedirExclusao() {
    setMenuAberto(false)
    setConfirmacao('excluir')
  }

  async function confirmarExclusao() {
    setConfirmacao(null)
    if (processandoRef.current) return
    processandoRef.current = true
    if (timerTextoRef.current !== null) {
      window.clearTimeout(timerTextoRef.current)
      timerTextoRef.current = null
    }
    if (timerBlocosRef.current !== null) {
      window.clearTimeout(timerBlocosRef.current)
      timerBlocosRef.current = null
    }
    try {
      await repositorio.excluirRedacao(redacao.id)
      onExcluido()
    } catch {
      processandoRef.current = false
      onAviso('Não foi possível excluir o rascunho.')
    }
  }

  async function confirmarEnvio() {
    setConfirmacao(null)
    if (processandoRef.current) return
    processandoRef.current = true
    try {
      const salvo = await salvarPendente()
      if (!salvo) {
        processandoRef.current = false
        onAviso('Não foi possível salvar o rascunho. Tente novamente.')
        return
      }
      await repositorio.enviarRedacao(redacao.id)
      onEnviado()
    } catch {
      processandoRef.current = false
      onAviso('Não foi possível enviar a redação. Tente novamente.')
    }
  }

  /* ------------------------------- Efeitos ------------------------------- */

  useEffect(() => {
    if (!menuAberto) return
    function onPointerDown(event: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuAberto(false)
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuAberto(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuAberto])

  useEffect(() => {
    if (!onRegisterBackHandler) return
    onRegisterBackHandler(() => {
      if (lightboxAberto) {
        setLightboxAberto(false)
        return true
      }
      if (confirmacao) {
        setConfirmacao(null)
        return true
      }
      if (menuAberto) {
        setMenuAberto(false)
        return true
      }
      if (verPropostaAberto) {
        setVerPropostaAberto(false)
        return true
      }
      void voltar()
      return true
    })
    return () => onRegisterBackHandler(null)
  }, [confirmacao, lightboxAberto, menuAberto, onRegisterBackHandler, verPropostaAberto, voltar])

  /* ------------------------------- Derivados ----------------------------- */

  function alterarTexto(event: ChangeEvent<HTMLTextAreaElement>) {
    const el = event.target
    const anterior = textoRef.current
    const bruto = el.value.slice(0, MAX_CARACTERES_COMPLETA)
    const caretBruto = Math.min(el.selectionStart ?? bruto.length, bruto.length)
    const { valor: comRecuo, caret: caretComRecuo } = aplicarRecuoNasQuebras(
      anterior,
      bruto,
      caretBruto,
    )

    const linhasAnterior = contarLinhas(anterior)
    const quebrasAnterior = (anterior.match(/\n/g) ?? []).length
    const quebrasNovas = (comRecuo.match(/\n/g) ?? []).length
    const inseriuQuebra = quebrasNovas > quebrasAnterior

    let valorFinal = comRecuo
    let caretFinal = caretComRecuo
    let bloqueado = false

    // Rascunho legado acima de 30 linhas ainda pode ser reduzido, mas não crescer.
    const limiteEfetivo = Math.max(LIMITE_LINHAS, linhasAnterior)

    if (inseriuQuebra && linhasAnterior >= LIMITE_LINHAS) {
      // Com o contador em 30/30, não abre parágrafo novo.
      bloqueado = true
    } else if (contarLinhas(comRecuo) > limiteEfetivo) {
      const limitado = limitarInseridoAoLimite(anterior, comRecuo, limiteEfetivo)
      valorFinal = limitado.valor
      caretFinal = limitado.caret
      if (valorFinal === anterior) bloqueado = true
    }

    if (bloqueado) {
      const posicao = inicioDaDiferenca(anterior, comRecuo)
      requestAnimationFrame(() => {
        const campo = folhaRef.current
        if (!campo) return
        if (campo.value !== anterior) campo.value = anterior
        campo.setSelectionRange(posicao, posicao)
      })
      return
    }

    if (valorFinal === anterior) return

    if (caretFinal !== caretBruto) caretPendenteRef.current = caretFinal
    textoRef.current = valorFinal
    setTexto(valorFinal)
    agendarSalvamentoTexto()
  }

  function aoFocarFolha() {
    const el = folhaRef.current
    if (!el) return
    if (textoRef.current.length === 0) {
      textoRef.current = RECUO
      caretPendenteRef.current = RECUO.length
      setTexto(RECUO)
      agendarSalvamentoTexto()
      return
    }
    if (textoRef.current === RECUO) {
      const posicao = RECUO.length
      requestAnimationFrame(() => {
        folhaRef.current?.setSelectionRange(posicao, posicao)
      })
    }
  }

  function alterarBloco(campo: keyof BlocosEsqueleto, valor: string) {
    const proximos = { ...blocosRef.current, [campo]: valor }
    blocosRef.current = proximos
    setBlocos(proximos)
    agendarSalvamentoBlocos()
  }

  const textoLimpo = texto.trim()
  const caracteres = textoLimpo.length
  const palavras = caracteres === 0 ? 0 : textoLimpo.split(/\s+/).length
  const linhas = contarLinhas(texto)
  const podeEnviar = caracteres >= MIN_CARACTERES_COMPLETA

  const preenchidos = CAMPOS_ESQUELETO.reduce(
    (total, campo) => total + (blocos[campo.id].trim().length > 0 ? 1 : 0),
    0,
  )
  const podeEnviarEsqueleto = preenchidos === CAMPOS_ESQUELETO.length

  return (
    <section
      className="redacao-editor"
      aria-label={esqueleto ? 'Editor do esqueleto' : 'Editor da redação'}
    >
      <header className="redacao-editor__header">
        <button
          type="button"
          className="redacao-editor__icon-btn"
          aria-label="Voltar"
          onClick={() => void voltar()}
        >
          <ArrowBackIcon className="redacao-editor__back-icon" />
        </button>

        <div className="redacao-editor__header-actions">
          {proposta ? (
            <button
              type="button"
              className="redacao-editor__chip"
              onClick={() => setVerPropostaAberto(true)}
            >
              <DocumentIcon className="redacao-editor__chip-icon" />
              <span>Ver proposta</span>
            </button>
          ) : null}

          <button
            type="button"
            className="redacao-editor__icon-btn"
            aria-label="Rever guia"
            onClick={() => void abrirGuia()}
          >
            <HelpIcon className="redacao-editor__action-icon" />
          </button>

          <div className="redacao-editor__menu-wrap" ref={menuRef}>
            <button
              type="button"
              className="redacao-editor__icon-btn"
              aria-label="Mais opções"
              aria-haspopup="menu"
              aria-expanded={menuAberto}
              onClick={() => setMenuAberto((valor) => !valor)}
            >
              <MoreHorizontalIcon className="redacao-editor__action-icon" />
            </button>

            {menuAberto ? (
              <div
                className="redacao-editor__menu"
                role="menu"
                aria-label="Opções do rascunho"
              >
                <button
                  type="button"
                  role="menuitem"
                  className="redacao-editor__menu-item"
                  onClick={pedirExclusao}
                >
                  <TrashIcon className="redacao-editor__menu-icon" />
                  <span>Excluir rascunho</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {esqueleto ? (
        <div className="redacao-editor__blocos">
          {CAMPOS_ESQUELETO.map((campo) => (
            <CampoBloco
              key={campo.id}
              campo={campo}
              valor={blocos[campo.id]}
              onChange={(valor) => alterarBloco(campo.id, valor)}
            />
          ))}
        </div>
      ) : (
        <main className="redacao-editor__main">
          <div className="redacao-editor__folha">
            <textarea
              ref={folhaRef}
              className="redacao-editor__folha-input"
              value={texto}
              onChange={alterarTexto}
              onFocus={aoFocarFolha}
              placeholder="Escreva ou cole seu texto..."
              maxLength={MAX_CARACTERES_COMPLETA}
              spellCheck={false}
              autoCorrect="off"
              autoComplete="off"
              lang="pt-BR"
              aria-label="Texto da redação"
            />
          </div>
        </main>
      )}

      <footer className="redacao-editor__footer">
        {esqueleto ? (
          <div className="redacao-editor__contador">
            <strong>{preenchidos}/5 blocos</strong>
          </div>
        ) : (
          <div className="redacao-editor__contador">
            <strong>
              {linhas}/{LIMITE_LINHAS} linhas
            </strong>
            <span>
              {' '}
              · {palavras} palavra{palavras === 1 ? '' : 's'}
            </span>
          </div>
        )}

        <Button
          className="redacao-editor__enviar"
          disabled={esqueleto ? !podeEnviarEsqueleto : !podeEnviar}
          onClick={() => setConfirmacao('enviar')}
        >
          Enviar
        </Button>
      </footer>

      {verPropostaAberto && proposta ? (
        <VerPropostaModal
          proposta={proposta}
          lightboxAberto={lightboxAberto}
          onAbrirLightbox={() => setLightboxAberto(true)}
          onFecharLightbox={() => setLightboxAberto(false)}
          onFechar={() => {
            setLightboxAberto(false)
            setVerPropostaAberto(false)
          }}
        />
      ) : null}

      {confirmacao === 'enviar' ? (
        <ConfirmDialog
          title={esqueleto ? 'Enviar esqueleto?' : 'Enviar redação?'}
          message={
            esqueleto
              ? 'Após o envio, não será possível editar os blocos.'
              : 'Após o envio, não será possível editar o texto.'
          }
          confirmLabel="Enviar"
          cancelLabel="Voltar"
          onConfirm={() => void confirmarEnvio()}
          onCancel={() => setConfirmacao(null)}
        />
      ) : null}

      {confirmacao === 'excluir' ? (
        <ConfirmDialog
          title="Excluir rascunho?"
          message="Essa ação remove o rascunho definitivamente deste aparelho."
          confirmLabel="Excluir"
          cancelLabel="Cancelar"
          onConfirm={() => void confirmarExclusao()}
          onCancel={() => setConfirmacao(null)}
        />
      ) : null}
    </section>
  )
}

function CampoBloco({
  campo,
  valor,
  onChange,
}: {
  campo: CampoEsqueleto
  valor: string
  onChange: (valor: string) => void
}) {
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const inputId = `redacao-bloco-${campo.id}`
  const caracteres = valor.length
  const acimaDoLimite = caracteres > campo.limite

  useLayoutEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.max(el.scrollHeight, 22)}px`
  }, [valor])

  return (
    <article className="redacao-editor__bloco">
      <div className="redacao-editor__bloco-head">
        <label className="redacao-editor__bloco-label" htmlFor={inputId}>
          {campo.icone}
          <span>{campo.titulo}</span>
        </label>
        <span
          className={`redacao-editor__bloco-contador${
            acimaDoLimite ? ' redacao-editor__bloco-contador--acima' : ''
          }`}
          aria-label={`${caracteres} de ${campo.limite} caracteres sugeridos`}
        >
          {caracteres}/{campo.limite}
        </span>
      </div>
      <textarea
        id={inputId}
        ref={inputRef}
        className="redacao-editor__bloco-input"
        value={valor}
        placeholder={campo.placeholder}
        rows={1}
        spellCheck={false}
        autoCorrect="off"
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
      />
    </article>
  )
}
