import { useEffect, useMemo, useRef, useState } from 'react'
import { Activity, Bell, Check, ChevronRight, CircleAlert, CircleCheck, Info, Menu, Search, Settings, ShieldCheck, UserRound, Workflow, X } from 'lucide-react'
import { Link, Outlet, useNavigate } from 'react-router'
import { Sidebar } from './Sidebar'
import { useReviews } from '../../context/useReviews'
import { useSettings } from '../../context/useSettings'
import { exceptionRecords } from '../../data/exceptions'
import { executionRecords } from '../../data/executions'

type Panel = 'search' | 'notifications' | 'profile' | null
type SearchResult = { category: 'Exceptions' | 'Executions' | 'Workflows' | 'Audit history'; title: string; detail: string; status?: string; href: string }
type Notice = { id: string; title: string; description: string; time: string; sortAt: number; status: string; href: string; category: 'newExceptions' | 'failedExecutions' | 'reviewCompleted' | 'dailySummary' }

function relativeTime(value: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60_000))
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  return `${Math.floor(hours / 24)} days ago`
}

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [panel, setPanel] = useState<Panel>(null)
  const [query, setQuery] = useState('')
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set())
  const [profileSection, setProfileSection] = useState<'main' | 'profile' | 'workspace' | 'about'>('main')
  const panelRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { reviews } = useReviews()
  const { settings } = useSettings()

  useEffect(() => {
    if (panel === 'search') searchInputRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setPanel(null); setMenuOpen(false) }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPanel('search')
      }
    }
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !panelRef.current?.contains(event.target)) setPanel(null)
    }
    window.addEventListener('keydown', onKeyDown)
    if (panel) window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [panel])

  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    if (!term) return []
    const matched: SearchResult[] = []
    const categoryCounts = new Map<SearchResult['category'], number>()
    const addResult = (result: SearchResult) => {
      const count = categoryCounts.get(result.category) ?? 0
      if (count >= 3) return
      categoryCounts.set(result.category, count + 1)
      matched.push(result)
    }
    for (const record of exceptionRecords) {
      if (`${record.id} ${record.title} ${record.workflowName} ${record.description}`.toLocaleLowerCase().includes(term)) {
        const review = reviews[record.id]
        const status = review ? review.decision === 'Approved' ? 'Resolved' : 'Rejected' : record.status
        addResult({ category: 'Exceptions', title: record.title, detail: `${record.id} · ${record.workflowName}`, status, href: `/exceptions/${record.id}` })
      }
    }
    for (const record of executionRecords) {
      if (`${record.id} ${record.workflowName} ${record.summary}`.toLocaleLowerCase().includes(term)) {
        addResult({ category: 'Executions', title: record.id, detail: record.workflowName, status: record.status, href: `/executions/${record.id}` })
      }
    }
    const workflows = new Map<string, { label: string; href: string }>()
    for (const record of executionRecords) {
      if (record.workflowName.toLocaleLowerCase().includes(term) && !workflows.has(record.workflowId)) workflows.set(record.workflowId, { label: record.workflowName, href: `/executions/${record.id}` })
    }
    for (const workflow of workflows.values()) addResult({ category: 'Workflows', title: workflow.label, detail: 'Open the latest matching execution', href: workflow.href })
    for (const review of Object.values(reviews)) {
      const exception = exceptionRecords.find((record) => record.id === review.exceptionId)
      const title = exception?.title ?? review.exceptionId
      if (`${review.exceptionId} ${title} ${review.reviewerName} ${review.decision}`.toLocaleLowerCase().includes(term)) {
        addResult({ category: 'Audit history', title: `${review.decision}: ${title}`, detail: `${review.exceptionId} · ${review.reviewerName}`, status: 'Reviewed', href: `/exceptions/${review.exceptionId}` })
      }
    }
    return matched.slice(0, 12)
  }, [query, reviews])

  const notifications = useMemo<Notice[]>(() => {
    const list: Notice[] = []
    if (settings.notifications.newExceptions) {
      for (const record of exceptionRecords.filter((item) => !reviews[item.id] && (item.status === 'Open' || item.status === 'In Review')).slice(0, 5)) {
        list.push({ id: `exception:${record.id}`, title: 'Exception needs review', description: `${record.title} · ${record.workflowName}`, time: relativeTime(record.detectedAt), sortAt: Date.parse(record.detectedAt), status: record.severity, href: `/exceptions/${record.id}`, category: 'newExceptions' })
      }
    }
    if (settings.notifications.failedExecutions) {
      for (const record of executionRecords.filter((item) => item.status === 'Failed')) {
        list.push({ id: `execution:${record.id}`, title: 'Execution failed', description: `${record.id} · ${record.workflowName}`, time: relativeTime(record.startedAt), sortAt: Date.parse(record.startedAt), status: 'Failed', href: `/executions/${record.id}`, category: 'failedExecutions' })
      }
    }
    if (settings.notifications.reviewCompleted) {
      for (const review of Object.values(reviews)) {
        const record = exceptionRecords.find((item) => item.id === review.exceptionId)
        list.push({ id: `review:${review.exceptionId}`, title: `Exception ${review.decision.toLowerCase()}`, description: `${record?.title ?? review.exceptionId} · ${review.reviewerName}`, time: relativeTime(review.reviewedAt), sortAt: Date.parse(review.reviewedAt), status: review.decision, href: `/exceptions/${review.exceptionId}`, category: 'reviewCompleted' })
      }
    }
    if (settings.notifications.dailySummary) {
      list.push({ id: 'summary:overview', title: 'Workflow activity summary', description: `${executionRecords.length} sample executions and ${exceptionRecords.length} exceptions are available in this workspace.`, time: 'Based on sample records', sortAt: 0, status: 'Summary', href: '/', category: 'dailySummary' })
    }
    return list.sort((a, b) => b.sortAt - a.sortAt)
  }, [reviews, settings.notifications])
  const unreadCount = notifications.filter((item) => !readIds.has(item.id)).length

  const openPanel = (next: Exclude<Panel, null>) => setPanel((current) => current === next ? null : next)
  const openResult = (href: string) => { setPanel(null); setQuery(''); navigate(href) }
  const markRead = (id: string) => setReadIds((current) => new Set(current).add(id))

  return (
    <div className="flex min-h-screen">
      <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />
      {menuOpen && <button className="fixed inset-0 z-[15] border-0 bg-black/30 min-[901px]:hidden" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <div className="ml-[248px] flex min-w-0 flex-1 flex-col max-[900px]:ml-0">
        <header className="sticky top-0 z-10 flex h-[68px] flex-none items-center justify-between border-b border-fg-border bg-white/95 px-[34px] max-[900px]:h-[60px] max-[900px]:px-5">
          <button className="-ml-1.5 hidden size-[34px] place-items-center rounded-md text-[#66746d] hover:bg-fg-surface-muted max-[900px]:grid" aria-label="Open navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><Menu size={20} /></button>
          <div className="mr-auto flex items-center gap-[10px] text-xs text-[#8a9691] max-[900px]:ml-[9px]"><span className="max-[420px]:hidden">Workspace</span><span className="text-[#c1cbc6] max-[420px]:hidden">/</span><strong className="max-w-[220px] truncate font-semibold text-[#35423c] max-[900px]:max-w-[min(36vw,220px)]">{settings.workspace.name}</strong></div>
          <div className="flex items-center gap-[19px] max-[760px]:gap-[7px]" ref={panelRef}>
            <button className="flex items-center gap-[9px] rounded-md border border-[#e9eeeb] bg-white px-[9px] py-[7px] text-xs text-[#66746d] hover:bg-fg-surface-muted max-[760px]:size-[34px] max-[760px]:justify-center max-[760px]:p-0" aria-label="Open global search" aria-expanded={panel === 'search'} onClick={() => openPanel('search')}><Search size={17} /><span className="max-[760px]:hidden">Search</span><kbd className="ml-3 rounded border border-[#e9eeeb] bg-fg-background px-[5px] py-0.5 font-sans text-[10px] text-[#94a09a] max-[760px]:hidden">Ctrl K</kbd></button>
            <button className="relative grid size-[34px] place-items-center rounded-md text-[#66746d] hover:bg-fg-surface-muted" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} aria-expanded={panel === 'notifications'} onClick={() => openPanel('notifications')}><Bell size={19} />{unreadCount > 0 && <span className="absolute -top-1 -right-1 grid min-w-[17px] place-items-center rounded-full border border-white bg-fg-brand px-1 text-[9px] font-bold leading-[17px] text-white">{unreadCount > 99 ? '99+' : unreadCount}</span>}</button>
            <button className="grid size-[31px] place-items-center rounded-full border border-[#d9e9e0] bg-[#edf6f1] text-[10px] font-bold text-[#327358] hover:ring-2 hover:ring-[#dcefe5]" aria-label="Open profile menu" aria-expanded={panel === 'profile'} onClick={() => { setProfileSection('main'); openPanel('profile') }}>FG</button>

            {panel === 'search' && <section className="absolute top-[58px] right-0 z-30 w-[min(500px,calc(100vw-24px))] overflow-hidden rounded-fg-lg border border-fg-border bg-white shadow-fg-md max-[900px]:right-[-7px]" aria-label="Global search">
              <div className="flex items-center gap-2 border-b border-fg-border px-3 py-2.5"><Search size={17} className="shrink-0 text-fg-muted" /><input ref={searchInputRef} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && results[0]) openResult(results[0].href) }} placeholder="Search exceptions, executions, workflows..." className="min-w-0 flex-1 border-0 bg-transparent py-1 text-sm text-fg-primary outline-none placeholder:text-fg-muted" aria-label="Search FlowGuard records" /><kbd className="hidden rounded border border-fg-border bg-fg-background px-1.5 py-0.5 text-[10px] text-fg-muted sm:block">ESC</kbd><button className="grid size-7 place-items-center rounded text-fg-muted hover:bg-fg-surface-muted" aria-label="Close search" onClick={() => setPanel(null)}><X size={16} /></button></div>
              <div className="max-h-[min(65vh,480px)] overflow-y-auto p-2">
                {!query.trim() ? <p className="m-0 px-3 py-5 text-center text-xs text-fg-muted">Search exception titles or IDs, workflows, executions, and review history.</p> : results.length === 0 ? <p className="m-0 px-3 py-5 text-center text-sm text-fg-secondary">No records found for “{query.trim()}”.</p> : <>{(['Exceptions', 'Executions', 'Workflows', 'Audit history'] as const).map((category) => {
                  const grouped = results.filter((result) => result.category === category)
                  if (!grouped.length) return null
                  return <div key={category} className="mb-1"><h2 className="m-0 px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[.08em] text-fg-muted">{category}</h2>{grouped.map((result) => <button key={`${category}:${result.title}:${result.href}`} className="flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-2 text-left hover:bg-fg-background" onClick={() => openResult(result.href)}><span className="grid size-8 shrink-0 place-items-center rounded-md bg-fg-brand-subtle text-fg-brand">{category === 'Exceptions' ? <ShieldCheck size={16} /> : category === 'Executions' ? <Activity size={16} /> : category === 'Workflows' ? <Workflow size={16} /> : <Check size={16} />}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-fg-primary">{result.title}</span><span className="block truncate text-[11px] text-fg-muted">{result.detail}</span></span>{result.status && <span className="shrink-0 rounded-full bg-fg-background px-2 py-1 text-[10px] text-fg-secondary">{result.status}</span>}<ChevronRight size={14} className="shrink-0 text-fg-muted" /></button>)}</div>
                })}</>}
              </div>
              <div className="border-t border-fg-border px-3 py-2 text-[10px] text-fg-muted">Search uses the records in this prototype. Press Enter to open the first result.</div>
            </section>}

            {panel === 'notifications' && <section className="absolute top-[58px] right-[38px] z-30 w-[min(400px,calc(100vw-24px))] overflow-hidden rounded-fg-lg border border-fg-border bg-white shadow-fg-md max-[900px]:right-[-7px]" aria-label="Notifications">
              <div className="flex items-center justify-between border-b border-fg-border px-4 py-3"><div><h2 className="m-0 text-sm font-semibold text-fg-primary">Notifications</h2><p className="m-0 mt-0.5 text-[11px] text-fg-muted">Sample activity from this workspace</p></div><button className="text-[11px] font-semibold text-fg-brand hover:underline disabled:cursor-default disabled:text-fg-muted" disabled={unreadCount === 0} onClick={() => setReadIds(new Set(notifications.map((item) => item.id)))}>Mark all as read</button></div>
              <div className="max-h-[min(65vh,460px)] overflow-y-auto">
                {notifications.length === 0 ? <div className="px-4 py-8 text-center"><Bell className="mx-auto mb-2 text-fg-muted" size={20} /><p className="m-0 text-sm font-medium text-fg-primary">No notifications</p><p className="m-0 mt-1 text-xs text-fg-muted">Turn on notification types in Settings to see matching sample activity.</p><Link className="mt-3 inline-block text-xs font-semibold text-fg-brand hover:underline" to="/settings" onClick={() => setPanel(null)}>Open Settings</Link></div> : notifications.map((item) => <div key={item.id} className={`flex gap-2 border-b border-fg-border px-3 py-3 last:border-b-0 ${readIds.has(item.id) ? 'bg-white' : 'bg-[#f5faf7]'}`}><span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${item.category === 'failedExecutions' ? 'bg-[#fff0ef] text-[#c3443d]' : item.category === 'reviewCompleted' ? 'bg-[#edf6f1] text-fg-brand' : 'bg-[#fff6e7] text-[#9c6b14]'}`}>{item.category === 'failedExecutions' ? <CircleAlert size={15} /> : item.category === 'reviewCompleted' ? <CircleCheck size={15} /> : item.category === 'dailySummary' ? <Info size={15} /> : <ShieldCheck size={15} />}</span><div className="min-w-0 flex-1"><Link to={item.href} onClick={() => { markRead(item.id); setPanel(null) }} className="block text-xs font-semibold text-fg-primary no-underline hover:text-fg-brand">{item.title}</Link><p className="m-0 mt-0.5 break-words text-[11px] leading-4 text-fg-secondary">{item.description}</p><div className="mt-1.5 flex items-center justify-between gap-2"><span className="text-[10px] text-fg-muted">{item.time} · {item.status}</span>{!readIds.has(item.id) && <button className="shrink-0 text-[10px] font-semibold text-fg-brand hover:underline" onClick={() => markRead(item.id)}>Mark read</button>}</div></div>{!readIds.has(item.id) && <span className="mt-2 size-1.5 shrink-0 rounded-full bg-fg-brand" aria-label="Unread" />}</div>)}
              </div><div className="border-t border-fg-border px-4 py-2 text-[10px] text-fg-muted">These are local prototype notices, not email or push alerts.</div>
            </section>}

            {panel === 'profile' && <section className="absolute top-[58px] right-0 z-30 w-[min(290px,calc(100vw-24px))] overflow-hidden rounded-fg-lg border border-fg-border bg-white shadow-fg-md max-[900px]:right-[-7px]" aria-label="Profile menu">
              {profileSection === 'main' ? <><div className="flex items-center gap-2 border-b border-fg-border px-3 py-3"><span className="grid size-9 place-items-center rounded-full border border-[#d9e9e0] bg-[#edf6f1] text-xs font-bold text-[#327358]">FG</span><div><strong className="block text-xs text-fg-primary">FlowGuard prototype</strong><span className="text-[10px] text-fg-muted">Sample workspace session</span></div></div><div className="p-1.5"><button className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs text-fg-secondary hover:bg-fg-background" onClick={() => setProfileSection('profile')}><UserRound size={15} /> Profile information</button><button className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs text-fg-secondary hover:bg-fg-background" onClick={() => setProfileSection('workspace')}><Workflow size={15} /> Workspace information</button><Link className="flex items-center gap-2 rounded-md px-2.5 py-2 text-xs text-fg-secondary no-underline hover:bg-fg-background" to="/settings" onClick={() => setPanel(null)}><Settings size={15} /> Settings</Link><button className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs text-fg-secondary hover:bg-fg-background" onClick={() => setProfileSection('about')}><Info size={15} /> About FlowGuard</button></div></> : <div className="p-3"><button className="mb-2 flex items-center gap-1 text-[11px] font-semibold text-fg-brand hover:underline" onClick={() => setProfileSection('main')}><ChevronRight size={13} className="rotate-180" /> Back</button>{profileSection === 'profile' ? <><h2 className="m-0 text-xs font-semibold text-fg-primary">Profile information</h2><p className="mb-0 mt-1 text-xs leading-5 text-fg-secondary">This prototype has no connected user account. Review decisions are recorded with the sample reviewer name shown on the review page.</p></> : profileSection === 'workspace' ? <><h2 className="m-0 text-xs font-semibold text-fg-primary">{settings.workspace.name}</h2><p className="mb-0 mt-1 text-xs leading-5 text-fg-secondary">{settings.workspace.description}</p><Link className="mt-2 inline-flex text-xs font-semibold text-fg-brand hover:underline" to="/settings" onClick={() => setPanel(null)}>Manage workspace settings</Link></> : <><h2 className="m-0 text-xs font-semibold text-fg-primary">FlowGuard</h2><p className="mb-0 mt-1 text-xs leading-5 text-fg-secondary">AI Automation Monitoring &amp; Exception Review. This local prototype uses sample records and session-only interactions.</p></>}</div>}
            </section>}
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] min-w-0 flex-1 px-[42px] py-[39px] max-[1100px]:px-6 max-[900px]:py-7 max-[480px]:px-[19px]"><Outlet /></main>
      </div>
    </div>
  )
}
