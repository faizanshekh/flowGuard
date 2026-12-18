type SectionPageProps = { title: string }

export function SectionPage({ title }: SectionPageProps) {
  return (
    <section className="page-section">
      <div className="page-heading">
        <div><p className="eyebrow">WORKSPACE</p><h1>{title}</h1></div>
      </div>
      <div className="empty-state">
        <div className="empty-state-mark"><span /></div>
        <h2>{title} workspace</h2>
        <p>This area is ready for the next stage of FlowGuard.</p>
      </div>
    </section>
  )
}
