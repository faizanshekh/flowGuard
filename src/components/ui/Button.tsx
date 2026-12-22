import { LoaderCircle } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
}

export function Button({
  variant = 'primary', size = 'md', loading = false, leadingIcon, trailingIcon,
  className = '', children, disabled, ...props
}: ButtonProps) {
  const variantClasses: Record<ButtonVariant, string> = {
    primary: 'bg-fg-brand text-white hover:enabled:bg-fg-brand-hover',
    secondary: 'bg-fg-brand-subtle text-fg-brand-hover hover:enabled:bg-[#dcefe5]',
    outline: 'border-fg-border-strong bg-white text-fg-primary hover:enabled:bg-fg-surface-muted',
    ghost: 'bg-transparent text-fg-secondary hover:enabled:bg-fg-surface-muted hover:enabled:text-fg-primary',
    destructive: 'bg-fg-error text-white hover:enabled:bg-[#992d2a]',
  }
  const sizeClasses: Record<ButtonSize, string> = {
    sm: 'min-h-8 px-2.5 text-xs',
    md: 'min-h-[38px] px-3.5 text-[13px]',
    lg: 'min-h-11 px-[18px] text-sm',
  }
  const classes = `ui-button inline-flex max-w-full min-w-0 flex-none items-center justify-center gap-2 rounded-fg-md border border-transparent text-center font-semibold leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-brand disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`

  return (
    <button className={classes} type="button" disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading ? <LoaderCircle className="animate-spin" size={16} aria-hidden="true" /> : leadingIcon}
      {children}
      {!loading && trailingIcon}
    </button>
  )
}
