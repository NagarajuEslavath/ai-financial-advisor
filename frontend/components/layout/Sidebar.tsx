'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, MessageSquare, Users, BarChart3, Shield, BookOpen, Bell, Settings, Bot, ChevronRight, TrendingUp } from 'lucide-react'

const nav = [
  { href: '/dashboard',  label: 'Dashboard',   icon: LayoutDashboard },
  { href: '/chat',       label: 'AI Chat',      icon: MessageSquare },
  { href: '/clients',    label: 'Clients',      icon: Users },
  { href: '/portfolio',  label: 'Portfolio',    icon: BarChart3 },
  { href: '/compliance', label: 'Compliance',   icon: Shield },
  { href: '/research',   label: 'Research',     icon: BookOpen },
]

export function Sidebar() {
  const path = usePathname()
  return (
    <aside className="w-64 flex-shrink-0 bg-[#1a1d2e] border-r border-[#2a2d3e] flex flex-col h-screen">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-[#2a2d3e]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Bot size={18} className="text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-white tracking-tight">Advisor AI</div>
            <div className="text-xs text-slate-400">Intelligent Agent</div>
          </div>
        </div>
      </div>

      {/* Advisor Info */}
      <div className="px-4 py-3 border-b border-[#2a2d3e]">
        <div className="flex items-center gap-3 p-2.5 rounded-lg bg-indigo-600/10 border border-indigo-500/20">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-xs font-bold text-white">SM</div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-white truncate">Sarah Mitchell</div>
            <div className="text-xs text-slate-400">New York · Advisor</div>
          </div>
        </div>
      </div>

      {/* AUM Quick Stat */}
      <div className="px-4 py-3 border-b border-[#2a2d3e]">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 mb-0.5">Total AUM</div>
            <div className="text-base font-bold text-white">$485.2M</div>
          </div>
          <div className="flex items-center gap-1 text-emerald-400 text-sm font-medium">
            <TrendingUp size={14} />
            <span>+0.59%</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto scrollbar-thin">
        <div className="text-xs text-slate-600 uppercase font-medium tracking-wider px-2 mb-2">Navigation</div>
        {nav.map(({ href, label, icon: Icon }) => {
          const active = path === href || path.startsWith(href + '/')
          return (
            <Link key={href} href={href}
              className={active ? 'sidebar-link-active' : 'sidebar-link'}>
              <Icon size={17} />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight size={14} className="text-indigo-400" />}
            </Link>
          )
        })}
      </nav>

      {/* Bottom actions */}
      <div className="px-3 py-3 border-t border-[#2a2d3e] space-y-0.5">
        <button className="sidebar-link w-full"><Bell size={17} /><span>Alerts</span><span className="ml-auto bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">3</span></button>
        <button className="sidebar-link w-full"><Settings size={17} /><span>Settings</span></button>
        <div className="mt-2 px-2 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
          <span className="text-xs text-emerald-400 font-medium">All systems operational</span>
        </div>
      </div>
    </aside>
  )
}
