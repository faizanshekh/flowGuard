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
    <header className="flex min-w-0 items-end justify-between gap-5 max-[960px]:flex-col max-[960px]:items-start">
      <div className="min-w-0">
        {breadcrumbs && breadcrumbs.length > 0 && <nav className="mb-[10px] text-[11px] text-fg-muted" aria-label="Breadcrumb">
          <ol className="m-0 flex list-none flex-wrap items-center gap-[6px] p-0">{breadcrumbs.map((item, index) => <li className="inline-flex items-center gap-[6px]" key={`${item.label}-${index}`}>
            {index > 0 && <ChevronRight size={13} aria-hidden="true" />}
            {item.href && index < breadcrumbs.length - 1 ? <Link className="text-fg-secondary no-underline hover:text-fg-brand-hover hover:underline" to={item.href}>{item.label}</Link> : <span aria-current={index === breadcrumbs.length - 1 ? 'page' : undefined}>{item.label}</span>}
          </li>)}</ol>
        </nav>}
        <h1 className="m-0 text-[25px] font-semibold tracking-[-.7px] leading-[1.25] text-fg-primary [overflow-wrap:anywhere] max-[480px]:text-[23px]">{title}</h1>
        {description && <p className="mt-[7px] mb-0 max-w-[680px] text-[13px] leading-[1.55] text-fg-secondary [overflow-wrap:anywhere]">{description}</p>}
      </div>
      {actions && <div className="flex w-auto flex-wrap items-center gap-2 max-[960px]:w-full">{actions}</div>}
    </header>
  )
}
