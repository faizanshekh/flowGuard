type SectionPageProps = { title: string }

import { Inbox } from 'lucide-react'
import { EmptyState, PageHeader } from '../components/ui'

export function SectionPage({ title }: SectionPageProps) {
  return (
    <section className="page-section">
      <PageHeader title={title} breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: title }]} />
      <div className="mt-[27px] min-w-0 overflow-hidden rounded-fg-lg border border-fg-border bg-white shadow-fg-sm">
        <EmptyState icon={<Inbox size={20} />} title={`${title} workspace`} description="This area is ready for the next stage of FlowGuard." />
      </div>
    </section>
  )
}
