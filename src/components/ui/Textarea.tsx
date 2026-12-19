import { useId } from 'react'
import type { TextareaHTMLAttributes } from 'react'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  helperText?: string
  error?: string
}

export function Textarea({ label, helperText, error, id, className = '', ...props }: TextareaProps) {
  const generatedId = useId()
  const textareaId = id ?? generatedId
  const messageId = `${textareaId}-message`
  const message = error ?? helperText
  return (
    <div className="ui-field">
      <label className="ui-label" htmlFor={textareaId}>{label}</label>
      <textarea className={['ui-control', 'ui-textarea', error && 'ui-control--error', className].filter(Boolean).join(' ')} id={textareaId} aria-invalid={Boolean(error)} aria-describedby={message ? messageId : undefined} {...props} />
      {message && <p className={`ui-field__message${error ? ' ui-field__message--error' : ''}`} id={messageId}>{message}</p>}
    </div>
  )
}
