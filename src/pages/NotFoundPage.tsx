import { ArrowLeft, FileQuestion } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState, PageHeader } from '../components/ui'

export function NotFoundPage() {
  return <section className="grid min-w-0 gap-5">
    <PageHeader title="Page not found" breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Not found' }]} />
    <div className="min-w-0 overflow-hidden rounded-fg-lg border border-fg-border bg-white shadow-fg-sm">
      <EmptyState
        icon={<FileQuestion size={20} />}
        title="This page isn't available"
        description="The address may be incorrect, or the page may have moved. Return to Overview to continue."
        action={<Link className="inline-flex min-h-8 items-center justify-center gap-2 rounded-fg-md border border-fg-border-strong bg-white px-2.5 text-xs font-semibold text-fg-primary hover:bg-fg-surface-muted" to="/"><ArrowLeft size={14} /> Back to Overview</Link>}
      />
    </div>
  </section>
}
