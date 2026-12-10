export type RouteId = 'inicio' | 'estudo' | 'prova' | 'erros' | 'redacao' | 'configuracoes'

export type Route = {
  id: RouteId
  /** Rótulo curto da barra inferior. */
  label: string
  /** Título completo da tela. */
  title: string
}

export const BAR_ROUTES = [
  { id: 'inicio', label: 'Início', title: 'Início' },
  { id: 'estudo', label: 'Estudo', title: 'Estudo' },
  { id: 'prova', label: 'Prova', title: 'Prova Inteira' },
  { id: 'erros', label: 'Erros', title: 'Caderno de Erros' },
  { id: 'redacao', label: 'Redação', title: 'Redação' },
] as const satisfies Route[]

export type BarRouteId = (typeof BAR_ROUTES)[number]['id']

export const SETTINGS_ROUTE: Route = {
  id: 'configuracoes',
  label: 'Configurações',
  title: 'Configurações',
}

export const ROUTES: Route[] = [...BAR_ROUTES, SETTINGS_ROUTE]

export function findRoute(id: RouteId): Route {
  return ROUTES.find((route) => route.id === id) ?? ROUTES[0]
}
