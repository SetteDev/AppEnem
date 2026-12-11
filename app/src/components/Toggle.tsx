import { useId } from 'react'
import './Toggle.css'

type Props = {
  checked: boolean
  label: string
  description?: string
  disabled?: boolean
  onChange: (checked: boolean) => void
}

export function Toggle({ checked, label, description, disabled = false, onChange }: Props) {
  const labelId = useId()
  const descriptionId = useId()

  return (
    <div className="toggle">
      <div className="toggle__text">
        <p className="toggle__label" id={labelId}>
          {label}
        </p>
        {description ? (
          <p className="toggle__description" id={descriptionId}>
            {description}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        className="toggle__control"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={description ? descriptionId : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
      >
        <span className="toggle__track" aria-hidden="true">
          <span className="toggle__thumb" />
        </span>
      </button>
    </div>
  )
}
