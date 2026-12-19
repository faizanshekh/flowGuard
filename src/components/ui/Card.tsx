import type { HTMLAttributes, ReactNode } from 'react'

export interface CardProps extends HTMLAttributes<HTMLElement> {
  title?: string
  description?: string
  children: ReactNode
}

export function Card({ title, description, children, className = '', ...props }: CardProps) {
  const classes = ['ui-card', className].filter(Boolean).join(' ')
  return (
    <section className={classes} {...props}>
      {(title || description) && <header className="ui-card__header">
        {title && <h2 className="ui-card__title">{title}</h2>}
        {description && <p className="ui-card__description">{description}</p>}
      </header>}
      <div className="ui-card__content">{children}</div>
    </section>
  )
}
