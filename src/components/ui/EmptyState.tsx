import type { ReactNode } from 'react'

export interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex min-h-[250px] flex-col items-center justify-center p-7 text-center max-[480px]:min-h-[220px] max-[480px]:px-4 max-[480px]:py-6">
      {icon && <div className="grid size-11 place-items-center rounded-fg-lg border border-[#e1eee7] bg-[#f4faf6] text-fg-brand" aria-hidden="true">{icon}</div>}
      <h2 className="mt-[15px] mb-[5px] text-sm font-semibold text-[#34423b] [overflow-wrap:anywhere]">{title}</h2>
      <p className="m-0 max-w-[440px] text-xs leading-[1.55] text-fg-muted [overflow-wrap:anywhere]">{description}</p>
      {action && <div className="mt-[17px]">{action}</div>}
    </div>
  )
}
