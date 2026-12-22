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
    <div className="grid min-w-0 gap-[7px]">
      <label className="text-xs font-semibold text-[#34423b]" htmlFor={inputId}>{label}</label>
      <input className={`min-h-[39px] w-full rounded-fg-md border bg-white px-[11px] py-[9px] text-[13px] text-fg-primary shadow-fg-sm outline-none transition-[border-color,box-shadow] placeholder:text-[#9ba7a1] hover:enabled:border-[#aabbb1] focus-visible:border-fg-brand focus-visible:shadow-[0_0_0_3px_rgba(22,131,93,.15)] disabled:cursor-not-allowed disabled:bg-fg-surface-muted disabled:text-fg-muted ${error ? 'border-[#d97a74] focus-visible:border-fg-error focus-visible:shadow-[0_0_0_3px_rgba(179,59,55,.14)]' : 'border-fg-border-strong'} ${className}`} id={inputId} aria-invalid={Boolean(error)} aria-describedby={message ? messageId : undefined} {...props} />
      {message && <p className={`m-0 text-[11px] leading-[1.45] [overflow-wrap:anywhere] ${error ? 'text-fg-error' : 'text-fg-muted'}`} id={messageId}>{message}</p>}
    </div>
  )
}
