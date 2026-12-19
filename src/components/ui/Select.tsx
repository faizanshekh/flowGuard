import { useId } from 'react'
import type { SelectHTMLAttributes } from 'react'

export interface SelectOption {
  label: string
  value: string
  disabled?: boolean
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  options: SelectOption[]
  placeholder?: string
  error?: string
}

export function Select({ label, options, placeholder, error, id, className = '', ...props }: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const messageId = `${selectId}-error`
  return (
    <div className="ui-field">
      <label className="ui-label" htmlFor={selectId}>{label}</label>
      <select className={['ui-control', 'ui-select', error && 'ui-control--error', className].filter(Boolean).join(' ')} id={selectId} aria-invalid={Boolean(error)} aria-describedby={error ? messageId : undefined} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
      </select>
      {error && <p className="ui-field__message ui-field__message--error" id={messageId}>{error}</p>}
    </div>
  )
}
