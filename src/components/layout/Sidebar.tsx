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
    <aside className={`sidebar${open ? ' sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Workflow size={19} strokeWidth={2.2} /></div><span>FlowGuard</span></div>
      <p className="brand-tagline">Monitor AI workflows. Review exceptions. Keep humans in control.</p>
      <div className="workspace-label">WORKSPACE</div>
      <nav aria-label="Main navigation" className="nav-list">
        {navigation.map(({ label, to, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer"><div className="status-dot" /><span>All systems operational</span></div>
    </aside>
  )
}
