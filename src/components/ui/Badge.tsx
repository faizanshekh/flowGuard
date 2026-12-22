import type { HTMLAttributes, ReactNode } from 'react'

export type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  children: ReactNode
}

export function Badge({ variant = 'neutral', children, className = '', ...props }: BadgeProps) {
  const variants: Record<BadgeVariant, string> = {
    success: 'border-[#d3eadb] bg-fg-success-bg text-fg-success',
    warning: 'border-[#f1dfb5] bg-fg-warning-bg text-fg-warning',
    error: 'border-[#f1d2cf] bg-fg-error-bg text-fg-error',
    info: 'border-[#d4e2f7] bg-fg-info-bg text-fg-info',
    neutral: 'border-fg-border bg-fg-surface-muted text-fg-secondary',
  }
  const classes = `inline-flex min-h-[23px] max-w-full items-center rounded-full border px-[9px] py-0.5 text-[11px] font-semibold leading-[1.3] [overflow-wrap:anywhere] ${variants[variant]} ${className}`
  return <span className={classes} {...props}>{children}</span>
}
