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
    <div className="grid min-w-0 gap-[7px]">
      <label className="text-xs font-semibold text-[#34423b]" htmlFor={textareaId}>{label}</label>
      <textarea className={`min-h-[94px] w-full resize-y rounded-fg-md border bg-white px-[11px] py-[9px] text-[13px] leading-normal text-fg-primary shadow-fg-sm outline-none transition-[border-color,box-shadow] placeholder:text-[#9ba7a1] hover:enabled:border-[#aabbb1] focus-visible:border-fg-brand focus-visible:shadow-[0_0_0_3px_rgba(22,131,93,.15)] disabled:cursor-not-allowed disabled:bg-fg-surface-muted disabled:text-fg-muted ${error ? 'border-[#d97a74] focus-visible:border-fg-error focus-visible:shadow-[0_0_0_3px_rgba(179,59,55,.14)]' : 'border-fg-border-strong'} ${className}`} id={textareaId} aria-invalid={Boolean(error)} aria-describedby={message ? messageId : undefined} {...props} />
      {message && <p className={`m-0 text-[11px] leading-[1.45] [overflow-wrap:anywhere] ${error ? 'text-fg-error' : 'text-fg-muted'}`} id={messageId}>{message}</p>}
    </div>
  )
}
