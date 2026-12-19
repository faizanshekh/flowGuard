type SectionPageProps = { title: string }

import { Inbox } from 'lucide-react'
import { EmptyState, PageHeader } from '../components/ui'

export function SectionPage({ title }: SectionPageProps) {
  return (
    <section className="page-section">
      <PageHeader title={title} breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: title }]} />
      <div className="ui-card" style={{ marginTop: 27 }}>
        <EmptyState icon={<Inbox size={20} />} title={`${title} workspace`} description="This area is ready for the next stage of FlowGuard." />
      </div>
    </section>
  )
}
