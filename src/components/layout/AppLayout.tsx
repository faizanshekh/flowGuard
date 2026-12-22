import { useState } from 'react'
import { Bell, Menu, Search } from 'lucide-react'
import { Outlet } from 'react-router'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="flex min-h-screen">
      <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />
      {menuOpen && <button className="fixed inset-0 z-[15] border-0 bg-black/30 min-[761px]:hidden" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <div className="ml-[248px] flex min-w-0 flex-1 flex-col max-[760px]:ml-0">
        <header className="sticky top-0 z-10 flex h-[68px] flex-none items-center justify-between border-b border-fg-border bg-white/95 px-[34px] max-[760px]:h-[60px] max-[760px]:px-[17px]">
          <button className="-ml-1.5 hidden size-[34px] place-items-center rounded-md text-[#66746d] hover:bg-fg-surface-muted max-[760px]:grid" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={20} /></button>
          <div className="mr-auto flex items-center gap-[10px] text-xs text-[#8a9691] max-[760px]:ml-[9px]"><span>Workspace</span><span className="text-[#c1cbc6]">/</span><strong className="font-semibold text-[#35423c]">FlowGuard</strong></div>
          <div className="flex items-center gap-[19px] max-[760px]:gap-[7px]">
            <button className="flex items-center gap-[9px] rounded-md border border-[#e9eeeb] bg-white px-[9px] py-[7px] text-xs text-[#87938d] max-[760px]:size-[34px] max-[760px]:justify-center max-[760px]:p-0" aria-label="Search"><Search size={17} /><span className="max-[760px]:hidden">Search</span><kbd className="ml-3 rounded border border-[#e9eeeb] bg-fg-background px-[5px] py-0.5 font-sans text-[10px] text-[#94a09a] max-[760px]:hidden">⌘ K</kbd></button>
            <button className="relative grid size-[34px] place-items-center rounded-md text-[#66746d] hover:bg-fg-surface-muted" aria-label="Notifications"><Bell size={19} /><i className="absolute top-[7px] right-[7px] size-[6px] rounded-full border border-white bg-[#e8875c]" /></button>
            <div className="grid size-[31px] place-items-center rounded-full border border-[#d9e9e0] bg-[#edf6f1] text-[10px] font-bold text-[#327358]" aria-label="User profile">FG</div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-[42px] py-[39px] max-[760px]:px-[19px] max-[760px]:py-[29px]"><Outlet /></main>
      </div>
    </div>
  )
}
