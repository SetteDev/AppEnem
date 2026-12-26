import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import './Button.css'

type Variant = 'primary' | 'secondary' | 'danger'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  children: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'primary', className, children, ...rest },
  ref,
) {
  const classes = ['button', `button--${variant}`, className].filter(Boolean).join(' ')
  return (
    <button ref={ref} type="button" className={classes} {...rest}>
      {children}
    </button>
  )
})
