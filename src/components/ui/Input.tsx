import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  helperText?: string
  error?: string
}

export function Input({ label, helperText, error, id, className = '', ...props }: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  const message = error ?? helperText
  return (
    <div className="ui-field">
      <label className="ui-label" htmlFor={inputId}>{label}</label>
      <input className={['ui-control', error && 'ui-control--error', className].filter(Boolean).join(' ')} id={inputId} aria-invalid={Boolean(error)} aria-describedby={message ? messageId : undefined} {...props} />
      {message && <p className={`ui-field__message${error ? ' ui-field__message--error' : ''}`} id={messageId}>{message}</p>}
    </div>
  )
}
