import type { HTMLAttributes, ReactNode } from 'react'

export interface CardProps extends HTMLAttributes<HTMLElement> {
  title?: string
  description?: string
  children: ReactNode
}

export function Card({ title, description, children, className = '', ...props }: CardProps) {
  const classes = ['ui-card', className].filter(Boolean).join(' ')
  return (
    <section className={`min-w-0 overflow-hidden rounded-fg-lg border border-fg-border bg-white shadow-fg-sm ${classes}`} {...props}>
      {(title || description) && <header className="px-5 pt-[18px] max-[480px]:px-4 max-[480px]:pt-4">
        {title && <h2 className="m-0 text-sm font-semibold text-fg-primary [overflow-wrap:anywhere]">{title}</h2>}
        {description && <p className="mt-[5px] mb-0 text-xs leading-normal text-fg-muted [overflow-wrap:anywhere]">{description}</p>}
      </header>}
      <div className={`ui-card__content px-5 ${title || description ? 'pt-[14px] max-[480px]:pt-3' : 'pt-[18px]'} pb-5 max-[480px]:px-4 max-[480px]:pb-4`}>{children}</div>
    </section>
  )
}
