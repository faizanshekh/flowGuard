import type { ReactNode } from 'react'

export interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="ui-empty-state">
      {icon && <div className="ui-empty-state__icon" aria-hidden="true">{icon}</div>}
      <h2>{title}</h2>
      <p>{description}</p>
      {action && <div className="ui-empty-state__action">{action}</div>}
    </div>
  )
}
