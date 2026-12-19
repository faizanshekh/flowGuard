import type { ButtonHTMLAttributes, ReactNode } from 'react'

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label: string
  icon: ReactNode
  tooltip?: string
  size?: 'sm' | 'md' | 'lg'
}

export function IconButton({ label, icon, tooltip, size = 'md', className = '', ...props }: IconButtonProps) {
  const classes = ['ui-icon-button', `ui-icon-button--${size}`, className].filter(Boolean).join(' ')
  return <button className={classes} type="button" aria-label={label} title={tooltip ?? label} {...props}>{icon}</button>
}
