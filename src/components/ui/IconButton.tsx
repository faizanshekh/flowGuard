import type { ButtonHTMLAttributes, ReactNode } from 'react'

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label: string
  icon: ReactNode
  tooltip?: string
  size?: 'sm' | 'md' | 'lg'
}

export function IconButton({ label, icon, tooltip, size = 'md', className = '', ...props }: IconButtonProps) {
  const sizeClasses = { sm: 'size-8', md: 'size-[38px]', lg: 'size-11' }
  return <button className={`inline-grid ${sizeClasses[size]} place-items-center rounded-fg-md bg-transparent text-fg-secondary transition-colors hover:bg-fg-surface-muted hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-brand disabled:cursor-not-allowed disabled:opacity-50 ${className}`} type="button" aria-label={label} title={tooltip ?? label} {...props}>{icon}</button>
}
