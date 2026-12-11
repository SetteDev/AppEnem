import type { HTMLAttributes, ReactNode } from 'react'
import './Card.css'

type Props = HTMLAttributes<HTMLDivElement> & {
  organic?: boolean
  children: ReactNode
}

export function Card({ organic = false, className, children, ...rest }: Props) {
  const classes = ['card', organic ? 'card--organic' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  )
}
