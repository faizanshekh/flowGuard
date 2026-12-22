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
    <div className="grid min-w-0 gap-[7px]">
      <label className="text-xs font-semibold text-[#34423b]" htmlFor={selectId}>{label}</label>
      <select className={`min-h-[39px] w-full cursor-pointer rounded-fg-md border bg-white px-[11px] py-[9px] text-[13px] text-fg-primary shadow-fg-sm outline-none transition-[border-color,box-shadow] hover:enabled:border-[#aabbb1] focus-visible:border-fg-brand focus-visible:shadow-[0_0_0_3px_rgba(22,131,93,.15)] disabled:cursor-not-allowed disabled:bg-fg-surface-muted disabled:text-fg-muted ${error ? 'border-[#d97a74] focus-visible:border-fg-error focus-visible:shadow-[0_0_0_3px_rgba(179,59,55,.14)]' : 'border-fg-border-strong'} ${className}`} id={selectId} aria-invalid={Boolean(error)} aria-describedby={error ? messageId : undefined} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
      </select>
      {error && <p className="m-0 text-[11px] leading-[1.45] text-fg-error [overflow-wrap:anywhere]" id={messageId}>{error}</p>}
    </div>
  )
}
