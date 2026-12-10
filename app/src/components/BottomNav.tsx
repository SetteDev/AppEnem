import { BAR_ROUTES, type BarRouteId, type RouteId } from '../nav/routes'
import {
  AlertIcon,
  BookIcon,
  ClipboardIcon,
  HomeIcon,
  PencilIcon,
} from './icons'
import './BottomNav.css'

type IconComponent = (props: { filled: boolean }) => React.ReactElement

const ICONS: Record<BarRouteId, IconComponent> = {
  inicio: HomeIcon,
  estudo: BookIcon,
  prova: ClipboardIcon,
  erros: AlertIcon,
  redacao: PencilIcon,
}

type Props = {
  current: RouteId
  onSelect: (id: RouteId) => void
}

export function BottomNav({ current, onSelect }: Props) {
  return (
    <nav className="bottom-nav" aria-label="Navegação principal">
      {BAR_ROUTES.map((route) => {
        const Icon = ICONS[route.id]
        const selected = route.id === current
        return (
          <button
            key={route.id}
            type="button"
            className="bottom-nav__item"
            aria-current={selected ? 'page' : undefined}
            onClick={() => onSelect(route.id)}
          >
            <span className="bottom-nav__icon">
              <Icon filled={selected} />
            </span>
            <span className="bottom-nav__label">{route.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
