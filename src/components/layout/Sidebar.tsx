import { Activity, BarChart3, ClipboardList, LayoutDashboard, Settings, ShieldCheck, Workflow } from 'lucide-react'
import { NavLink } from 'react-router'

const navigation = [
  { label: 'Overview', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Exceptions', to: '/exceptions', icon: ShieldCheck },
  { label: 'Executions', to: '/executions', icon: Activity },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'Audit History', to: '/audit-history', icon: ClipboardList },
  { label: 'Settings', to: '/settings', icon: Settings },
]

type SidebarProps = { open: boolean; onNavigate: () => void }

export function Sidebar({ open, onNavigate }: SidebarProps) {
  return (
    <aside className={`fixed inset-y-0 left-0 z-20 flex w-[248px] flex-col border-r border-fg-border bg-white px-4 pt-[27px] pb-[18px] shadow-fg-md transition-transform duration-200 ${open ? 'max-[900px]:translate-x-0' : 'max-[900px]:-translate-x-full'}`}>
      <div className="flex items-center gap-[10px] px-[10px] text-[19px] font-bold tracking-[-.6px] text-fg-primary"><div className="grid size-[31px] place-items-center rounded-[9px] bg-[#e6f4ee] text-fg-brand"><Workflow size={19} strokeWidth={2.2} /></div><span>FlowGuard</span></div>
      <p className="mt-[9px] mb-[30px] ml-[51px] mr-[10px] text-[10px] leading-[1.55] text-[#85928b]">Monitor AI workflows. Review exceptions. Keep humans in control.</p>
      <div className="px-[11px] pb-[11px] text-[10px] font-bold tracking-[1.05px] text-[#98a39e]">WORKSPACE</div>
      <nav aria-label="Main navigation" className="grid gap-1">
        {navigation.map(({ label, to, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate} className={({ isActive }) => `flex min-h-[42px] items-center gap-3 rounded-[7px] px-[11px] text-[13px] font-medium no-underline transition-colors ${isActive ? 'bg-fg-brand-subtle font-semibold text-[#14734f]' : 'text-fg-secondary hover:bg-fg-surface-muted hover:text-fg-primary'}`}>
            <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto flex items-center gap-2 border-t border-fg-border px-[9px] pt-[18px] pb-0.5 text-[11px] text-[#718078]"><div className="size-[7px] rounded-full bg-[#29a36a] shadow-[0_0_0_3px_#e8f6ee]" aria-hidden="true" /><span>Sample data workspace</span></div>
    </aside>
  )
}
