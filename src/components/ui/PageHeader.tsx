import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

export interface BreadcrumbItem {
  label: string
  href?: string
}

export interface PageHeaderProps {
  title: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
  actions?: ReactNode
}

export function PageHeader({ title, description, breadcrumbs, actions }: PageHeaderProps) {
  return (
    <header className="ui-page-header">
      <div className="ui-page-header__copy">
        {breadcrumbs && breadcrumbs.length > 0 && <nav className="ui-breadcrumbs" aria-label="Breadcrumb">
          <ol>{breadcrumbs.map((item, index) => <li key={`${item.label}-${index}`}>
            {index > 0 && <ChevronRight size={13} aria-hidden="true" />}
            {item.href && index < breadcrumbs.length - 1 ? <Link to={item.href}>{item.label}</Link> : <span aria-current={index === breadcrumbs.length - 1 ? 'page' : undefined}>{item.label}</span>}
          </li>)}</ol>
        </nav>}
        <h1 className="ui-page-header__title">{title}</h1>
        {description && <p className="ui-page-header__description">{description}</p>}
      </div>
      {actions && <div className="ui-page-header__actions">{actions}</div>}
    </header>
  )
}
