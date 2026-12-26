type IconProps = {
  filled: boolean
  className?: string
}

const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

export function HomeIcon({ filled, className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      {filled ? (
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M12 2.4 2.6 11.8l1.5 1.5.9-.9V21h5.3v-6.2h3.4V21h5.3v-8.6l.9.9 1.5-1.5L12 2.4Zm0 3.6 5.6 5.6V18.8h-2.1v-6.2H8.5v6.2H6.4v-7.2L12 6Z"
        />
      ) : (
        <g {...STROKE}>
          <path d="M3.6 11.4 12 3.6l8.4 7.8" />
          <path d="M5.8 10.2V20.4h4.4v-6.2h3.6v6.2h4.4V10.2" />
        </g>
      )}
    </svg>
  )
}

export function ArrowBackIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M19.4 12H4.6" />
        <path d="m10.4 5.8-6.2 6.2 6.2 6.2" />
      </g>
    </svg>
  )
}

export function BookIcon({ filled, className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      {filled ? (
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M3.6 4.6c3.3-.9 6-.4 8.4 1.5v13.3c-2.4-1.9-5.1-2.4-8.4-1.5V4.6Zm16.8 0c-3.3-.9-6-.4-8.4 1.5v13.3c2.4-1.9 5.1-2.4 8.4-1.5V4.6ZM5.4 6.4v9.7c2.2-.4 4.1 0 5.9 1.2 1.8-1.2 3.7-1.6 5.9-1.2V6.4c-2.2-.4-4.1 0-5.9 1.2-1.8-1.2-3.7-1.6-5.9-1.2Z"
        />
      ) : (
        <g {...STROKE}>
          <path d="M4.4 4.9c3.1-.8 5.6-.3 7.6 1.4v12.4c-2-1.7-4.5-2.2-7.6-1.4V4.9Z" />
          <path d="M19.6 4.9c-3.1-.8-5.6-.3-7.6 1.4v12.4c2-1.7 4.5-2.2 7.6-1.4V4.9Z" />
        </g>
      )}
    </svg>
  )
}

export function ClipboardIcon({ filled, className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      {filled ? (
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M9.2 2.6h5.6a1.8 1.8 0 0 1 1.8 1.8v.8h2.9a1.8 1.8 0 0 1 1.8 1.8v12.4a1.8 1.8 0 0 1-1.8 1.8H4.5a1.8 1.8 0 0 1-1.8-1.8V7a1.8 1.8 0 0 1 1.8-1.8h2.9v-.8a1.8 1.8 0 0 1 1.8-1.8Zm.8 3.4h4V5.2h-4V6Zm-.7 3.1-1.4 1.4 3.4 3.4 4.8-4.8-1.4-1.4-3.4 3.4-2-2Z"
        />
      ) : (
        <g {...STROKE}>
          <path d="M9.4 5.2h5.2V3.8H9.4v1.4Z" />
          <path d="M9.4 5.2H5.6a1.6 1.6 0 0 0-1.6 1.6v12.2a1.6 1.6 0 0 0 1.6 1.6h12.8a1.6 1.6 0 0 0 1.6-1.6V6.8a1.6 1.6 0 0 0-1.6-1.6h-3.8" />
          <path d="m8.4 11.7 2.2 2.2 4.8-4.8" />
        </g>
      )}
    </svg>
  )
}

export function AlertIcon({ filled, className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      {filled ? (
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M12 2.8a9.2 9.2 0 1 0 0 18.4 9.2 9.2 0 0 0 0-18.4Zm-1.3 4.4h2.6v6.6h-2.6V7.2Zm0 8.1h2.6v2.5h-2.6v-2.5Z"
        />
      ) : (
        <g {...STROKE}>
          <circle cx="12" cy="12" r="8.6" />
          <path d="M12 7.4v5.4" />
          <path d="M12 16.2h.01" />
        </g>
      )}
    </svg>
  )
}

export function PencilIcon({ filled, className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      {filled ? (
        <path
          transform="translate(-3.8 -0.69) scale(1.22)"
          fill="currentColor"
          fillRule="evenodd"
          d="M16.9 3.1a2.3 2.3 0 0 1 3.3 3.2l-.9.9-3.2-3.2.8-1ZM14.7 5.3l3.3 3.2-8.6 8.6-4 .9.9-4 8.4-8.7Z"
        />
      ) : (
        <g {...STROKE} transform="translate(-2 2.25)">
          <path d="m15.2 5.2 3.3 3.3-9 9-4 .9.9-4 8.8-9.2Z" />
          <path d="m17.4 3 1.6-1.6a2.3 2.3 0 0 1 3.2 3.2L20.6 6.2" />
        </g>
      )}
    </svg>
  )
}

function LinguagensIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M6.2 3.4h7.2l4.4 4.4v12.8H6.2V3.4Z" />
        <path d="M13.4 3.4v4.4H18" />
        <path d="M9 12.2h6" />
        <path d="M9 15.6h6" />
        <path d="M9 8.8h2.6" />
      </g>
    </svg>
  )
}

function HumanasIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <circle cx="12" cy="12" r="8.4" />
        <path d="M3.8 12h16.4" />
        <path d="M12 3.6c2.5 2.4 3.8 5.2 3.8 8.4s-1.3 6-3.8 8.4c-2.5-2.4-3.8-5.2-3.8-8.4S9.5 6 12 3.6Z" />
      </g>
    </svg>
  )
}

function MatematicaIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M3.6 15.2 15.2 3.6a1.5 1.5 0 0 1 2.1 0l3.1 3.1a1.5 1.5 0 0 1 0 2.1L8.8 20.4a1.5 1.5 0 0 1-2.1 0l-3.1-3.1a1.5 1.5 0 0 1 0-2.1Z" />
        <path d="m7.4 11.6 1.8 1.8" />
        <path d="m10.1 8.9 1.8 1.8" />
        <path d="m12.8 6.2 1.8 1.8" />
      </g>
    </svg>
  )
}

function NaturezaIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M20.2 3.9c-8.6.1-14.2 4.3-14.2 10.3a4.6 4.6 0 0 0 4.6 4.6c6 0 9.6-5.6 9.6-14.9Z" />
        <path d="M5.6 19.4 19.2 5.1" />
        <path d="M13.2 10.9h4.4" />
      </g>
    </svg>
  )
}

type SubjectArea = 'linguagens' | 'humanas' | 'matematica' | 'natureza'

function getSubjectArea(disciplina: string): SubjectArea | null {
  const nome = disciplina.toLowerCase()
  if (nome.includes('lingua')) return 'linguagens'
  if (nome.includes('matem')) return 'matematica'
  if (nome.includes('natureza')) return 'natureza'
  if (nome.includes('human')) return 'humanas'
  return null
}

export function SubjectIcon({
  disciplina,
  className,
}: {
  disciplina: string
  className?: string
}) {
  const area = getSubjectArea(disciplina)
  if (area === 'linguagens') return <LinguagensIcon className={className} />
  if (area === 'matematica') return <MatematicaIcon className={className} />
  if (area === 'natureza') return <NaturezaIcon className={className} />
  if (area === 'humanas') return <HumanasIcon className={className} />
  return null
}

export function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <circle cx="12" cy="12" r="8.6" />
        <path d="m8.2 12.2 2.5 2.5 5.2-5.4" />
      </g>
    </svg>
  )
}

export function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path {...STROKE} d="m9 5 7 7-7 7" />
    </svg>
  )
}

export function GearIcon({ filled, className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      {filled ? (
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="m13.6 2.5.4 2a7.4 7.4 0 0 1 1.8.8l1.7-1.1 2.8 2.8-1.1 1.7c.3.6.6 1.2.8 1.8l2 .4v4l-2 .4a7.4 7.4 0 0 1-.8 1.8l1.1 1.7-2.8 2.8-1.7-1.1a7.4 7.4 0 0 1-1.8.8l-.4 2h-4l-.4-2a7.4 7.4 0 0 1-1.8-.8l-1.7 1.1-2.8-2.8 1.1-1.7a7.4 7.4 0 0 1-.8-1.8l-2-.4v-4l2-.4a7.4 7.4 0 0 1 .8-1.8L4.7 6.9l2.8-2.8 1.7 1.1a7.4 7.4 0 0 1 1.8-.8l.4-2h4ZM12 9.4a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2Z"
        />
      ) : (
        <g {...STROKE} strokeWidth={1.5}>
          <path d="M12 3.9 13.6 1.8 15.9 2.5 16.2 5.1 17.7 6.3 20.3 5.9 21.5 8 19.9 10 20.1 12 22.2 13.6 21.5 15.9 18.9 16.2 17.7 17.7 18.1 20.3 16 21.5 14 19.9 12 20.1 10.4 22.2 8.1 21.5 7.8 18.9 6.3 17.7 3.7 18.1 2.5 16 4.1 14 3.9 12 1.8 10.4 2.5 8.1 5.1 7.8 6.3 6.3 5.9 3.7 8 2.5 10 4.1Z" />
          <circle cx="12" cy="12" r="3.1" />
        </g>
      )}
    </svg>
  )
}

export function CheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path {...STROKE} strokeWidth={2.2} d="m5.5 12.5 4.2 4.2 8.8-9.2" />
    </svg>
  )
}

export function CloseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE} strokeWidth={2.1}>
        <path d="m6.5 6.5 11 11" />
        <path d="m17.5 6.5-11 11" />
      </g>
    </svg>
  )
}

export function InsightsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M4 19.4V15" />
        <path d="M9.4 19.4v-7.8" />
        <path d="M14.8 19.4V9.6" />
        <path d="M20.2 19.4V5.4" />
        <path d="m3.6 9.4 5.6-4.4 4.4 3 6.4-4.2" />
      </g>
    </svg>
  )
}

export function SearchIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <circle cx="10.8" cy="10.8" r="6.4" />
        <path d="m15.4 15.4 4.4 4.4" />
      </g>
    </svg>
  )
}

export function DocumentPenIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M6.4 3.4h6.4l3.4 3.4v4" />
        <path d="M12.8 3.4V6.8h3.4" />
        <path d="M6.4 3.4v16.2h4.6" />
        <path d="m18.6 11.2 1.9 1.9-5.4 5.4-2.4.5.5-2.4 5.4-5.4Z" />
        <path d="M9 9.6h3.2" />
        <path d="M9 12.8h2.2" />
      </g>
    </svg>
  )
}

export function DocumentIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M6.4 3.4h7.2l4 4v13.2H6.4V3.4Z" />
        <path d="M13.6 3.4v4h4" />
        <path d="M9 11.2h6" />
        <path d="M9 14.6h6" />
        <path d="M9 18h3.8" />
      </g>
    </svg>
  )
}

export function TrashIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M4.6 7h14.8" />
        <path d="M9.4 7V4.6h5.2V7" />
        <path d="M6.6 7l.9 12.4h9l.9-12.4" />
        <path d="M10.2 10.6v5.6" />
        <path d="M13.8 10.6v5.6" />
      </g>
    </svg>
  )
}

export function MoreHorizontalIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <circle cx="6" cy="12" r="1.6" fill="currentColor" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <circle cx="18" cy="12" r="1.6" fill="currentColor" />
    </svg>
  )
}

export function PlusIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE} strokeWidth={2.1}>
        <path d="M12 5.2v13.6" />
        <path d="M5.2 12h13.6" />
      </g>
    </svg>
  )
}

export function GridIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
        <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
      </g>
    </svg>
  )
}

export function GuessIcon({ filled, className }: { filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      {filled ? (
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M12 2.8a9.2 9.2 0 1 0 0 18.4 9.2 9.2 0 0 0 0-18.4Zm-1.2 13.7a1.2 1.2 0 1 1 2.4 0 1.2 1.2 0 0 1-2.4 0Zm1.4-3.1h-1.6v-.5c0-1.1.5-1.8 1.5-2.5.8-.5 1.2-.9 1.2-1.6 0-.8-.6-1.3-1.5-1.3-.9 0-1.5.5-1.7 1.4l-1.6-.4c.4-1.6 1.6-2.5 3.4-2.5 2 0 3.2 1.1 3.2 2.7 0 1.2-.6 2-1.8 2.7-.8.5-1.1.9-1.1 1.6v.4Z"
        />
      ) : (
        <g {...STROKE}>
          <circle cx="12" cy="12" r="8.6" />
          <path d="M9.6 9.3a2.5 2.5 0 0 1 4.7 1.1c0 1.4-2.3 2-2.3 3.3" />
          <path d="M12 16.7h.01" />
        </g>
      )}
    </svg>
  )
}

export function ClockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <circle cx="12" cy="12" r="8.6" />
        <path d="M12 7.2V12l3.2 2" />
      </g>
    </svg>
  )
}

export function TimerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <circle cx="12" cy="13.2" r="7.2" />
        <path d="M12 9.6v3.6l2.5 1.5" />
        <path d="M9.6 3h4.8" />
        <path d="M12 3v3" />
      </g>
    </svg>
  )
}

export function TimerOffIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M9.6 3h4.8" />
        <path d="M12 3v3" />
        <path d="M5.2 8.1a7.2 7.2 0 0 0 9.9 10.2" />
        <path d="M8.3 6.2a7.2 7.2 0 0 1 10.5 6.6c0 1.1-.2 2.1-.7 3" />
        <path d="M12 9.6v3.6l2.5 1.5" />
        <path d="m4 4 16 16" />
      </g>
    </svg>
  )
}

export function HourglassIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M6.6 3.4h10.8" />
        <path d="M6.6 20.6h10.8" />
        <path d="M8 3.4v1.9c0 2.4 1.5 3.9 4 5.7 2.5-1.8 4-3.3 4-5.7V3.4" />
        <path d="M8 20.6v-1.9c0-2.4 1.5-3.9 4-5.7 2.5 1.8 4 3.3 4 5.7v1.9" />
      </g>
    </svg>
  )
}

export function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M4.6 12h14.8" />
        <path d="m13.6 5.8 6.2 6.2-6.2 6.2" />
      </g>
    </svg>
  )
}

export function FilterIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M4 6.4h16" />
        <path d="M7 12h10" />
        <path d="M10 17.6h4" />
      </g>
    </svg>
  )
}

export function VisibilityIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M2.6 12s3.5-6 9.4-6 9.4 6 9.4 6-3.5 6-9.4 6-9.4-6-9.4-6Z" />
        <circle cx="12" cy="12" r="2.6" />
      </g>
    </svg>
  )
}

export function VisibilityOffIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M4.5 7.3C3.2 8.8 2.6 10.4 2.6 12c0 0 3.5 6 9.4 6 1.5 0 2.8-.3 4-.8" />
        <path d="M7.6 5.6C9 5 10.4 4.6 12 4.6c5.9 0 9.4 6 9.4 6s-.6 1.1-1.8 2.5" />
        <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
        <path d="m4 4 16 16" />
      </g>
    </svg>
  )
}

export function ZoomInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <circle cx="10.8" cy="10.8" r="6.4" />
        <path d="m15.4 15.4 4.4 4.4" />
        <path d="M10.8 8v5.6" />
        <path d="M8 10.8h5.6" />
      </g>
    </svg>
  )
}

export function GroupIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <circle cx="9.2" cy="8.6" r="3.2" />
        <path d="M3.6 19c0-3 2.5-5.2 5.6-5.2s5.6 2.2 5.6 5.2" />
        <circle cx="16.4" cy="9.4" r="2.5" />
        <path d="M16.2 14c2.4.1 4.2 1.9 4.2 4.6" />
      </g>
    </svg>
  )
}

export function BalanceIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M12 4v15.4" />
        <path d="M7.8 19.4h8.4" />
        <path d="M4.6 7.4h14.8" />
        <path d="m6.4 7.4-2.6 6a2.8 2.8 0 0 0 5.2 0l-2.6-6Z" />
        <path d="m17.6 7.4-2.6 6a2.8 2.8 0 0 0 5.2 0l-2.6-6Z" />
      </g>
    </svg>
  )
}

export function LockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <rect x="5" y="10.4" width="14" height="9.6" rx="2.2" />
        <path d="M8.2 10.4V7.8a3.8 3.8 0 0 1 7.6 0v2.6" />
        <circle cx="12" cy="15.2" r="1.1" fill="currentColor" stroke="none" />
      </g>
    </svg>
  )
}

export function HelpIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <circle cx="12" cy="12" r="8.6" />
        <path d="M9.6 9.3a2.5 2.5 0 0 1 4.7 1.1c0 1.4-2.3 2-2.3 3.3" />
        <path d="M12 16.7h.01" />
      </g>
    </svg>
  )
}

export function TargetIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <circle cx="12" cy="12" r="8.6" />
        <circle cx="12" cy="12" r="4.8" />
        <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
      </g>
    </svg>
  )
}

export function NotesIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M4.6 7h14.8" />
        <path d="M4.6 12h14.8" />
        <path d="M4.6 17h9.8" />
      </g>
    </svg>
  )
}

export function LightbulbIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M9.4 16.6c-.4-1.6-1.4-2.6-2.4-3.8a6 6 0 1 1 10 0c-1 1.2-2 2.2-2.4 3.8" />
        <path d="M9.4 16.6h5.2" />
        <path d="M9.8 19.6h4.4" />
        <path d="M10.8 21.6h2.4" />
      </g>
    </svg>
  )
}

export function LogoutIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M10.2 4.6H5.8a1.6 1.6 0 0 0-1.6 1.6v11.6a1.6 1.6 0 0 0 1.6 1.6h4.4" />
        <path d="M9.6 12h9.8" />
        <path d="m15.8 8.4 3.6 3.6-3.6 3.6" />
      </g>
    </svg>
  )
}

export function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <path d="M12 4.2v10.2" />
        <path d="m7.8 10.4 4.2 4.2 4.2-4.2" />
        <path d="M4.8 19.4h14.4" />
      </g>
    </svg>
  )
}

export function FactCheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g {...STROKE}>
        <rect x="3.4" y="4.8" width="17.2" height="14.4" rx="2.2" />
        <path d="M7.2 9.2h4" />
        <path d="M7.2 12.6h4" />
        <path d="M7.2 16h2.6" />
        <path d="m13.6 12.4 1.8 1.8 3.2-3.6" />
      </g>
    </svg>
  )
}
