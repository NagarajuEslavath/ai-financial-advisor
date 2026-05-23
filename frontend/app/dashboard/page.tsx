'use client'
import { useQuery } from '@tanstack/react-query'
import { fetchPortfolioSummary, fetchComplianceAlerts, fetchRecentAlerts } from '@/lib/api'
import { TrendingUp, TrendingDown, AlertTriangle, Users, DollarSign, Activity, ChevronRight, Bot, Clock, Zap, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { RevenueOpportunities } from '@/components/dashboard/RevenueOpportunities'

function MetricCard({ label, value, change, changeDir, icon: Icon, color }: any) {
  return (
    <div className="card-hover group">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={18} />
        </div>
        {change && (
          <span className={changeDir === 'up' ? 'metric-change-up flex items-center gap-1' : 'metric-change-down flex items-center gap-1'}>
            {changeDir === 'up' ? <TrendingUp size={13} /> : <TrendingDown size={13} />}{change}
          </span>
        )}
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-label mt-0.5">{label}</div>
    </div>
  )
}

function AlertBadge({ severity }: { severity: string }) {
  const map: any = { critical: 'badge-critical', high: 'badge-high', medium: 'badge-medium', low: 'badge-low' }
  return <span className={map[severity] || 'badge'}>{severity}</span>
}

export default function Dashboard() {
  const { data: portfolio } = useQuery({ queryKey: ['portfolio'], queryFn: () => fetchPortfolioSummary() })
  const { data: alertsData } = useQuery({ queryKey: ['alerts'], queryFn: () => fetchRecentAlerts() })
  const { data: complianceData } = useQuery({ queryKey: ['compliance'], queryFn: () => fetchComplianceAlerts() })

  const alerts = alertsData?.alerts || []
  const compliance = complianceData?.alerts || []

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-slate-500 font-medium">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Good morning, Sarah 👋</h1>
          <p className="text-slate-400 text-sm mt-0.5">Here's your book snapshot for today.</p>
        </div>
        <Link href="/chat" className="btn-primary glow-indigo">
          <Bot size={16} /> Ask Advisor AI
        </Link>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total AUM" value={portfolio ? `$${(portfolio.total_aum / 1e6).toFixed(1)}M` : '$485.2M'} change="+0.59%" changeDir="up" icon={DollarSign} color="bg-indigo-500/20 text-indigo-400" />
        <MetricCard label="Daily P&L" value={portfolio ? `$${(portfolio.daily_pnl / 1000).toFixed(0)}K` : '+$2.87M'} change="+0.59%" changeDir="up" icon={TrendingUp} color="bg-emerald-500/20 text-emerald-400" />
        <MetricCard label="YTD Return" value={portfolio ? `${portfolio.ytd_return}%` : '12.4%'} change="vs 11.8% benchmark" changeDir="up" icon={Activity} color="bg-purple-500/20 text-purple-400" />
        <MetricCard label="Clients" value={portfolio?.client_count || '47'} change="3 need attention" changeDir="down" icon={Users} color="bg-yellow-500/20 text-yellow-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alerts Panel */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title mb-0 flex items-center gap-2"><AlertTriangle size={18} className="text-yellow-400" /> Today's Alerts</h2>
            <Link href="/compliance" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">View all <ChevronRight size={12} /></Link>
          </div>
          <div className="space-y-2">
            {alerts.slice(0, 6).map((a: any) => (
              <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg bg-[#0f1117] border border-[#2a2d3e] hover:border-indigo-500/30 transition-all">
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${a.severity === 'critical' ? 'bg-red-400' : a.severity === 'high' ? 'bg-orange-400' : a.severity === 'medium' ? 'bg-yellow-400' : 'bg-emerald-400'}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-medium text-white">{a.title}</span>
                    <AlertBadge severity={a.severity} />
                  </div>
                  <p className="text-xs text-slate-400 truncate">{a.message}</p>
                  <div className="flex items-center gap-1 mt-1 text-[11px] text-slate-600">
                    <Clock size={10} />{new Date(a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
            {alerts.length === 0 && <div className="text-center py-8 text-slate-500 text-sm">Loading alerts...</div>}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <div className="card">
            <h2 className="section-title flex items-center gap-2"><Zap size={17} className="text-indigo-400" /> Quick Actions</h2>
            <div className="space-y-2">
              {[
                { label: 'Prep for client meeting', href: '/chat', hint: 'AI briefing' },
                { label: 'Check portfolio risk', href: '/portfolio', hint: 'Risk analysis' },
                { label: 'Run compliance scan', href: '/compliance', hint: 'Pre-trade check' },
                { label: 'Search research', href: '/research', hint: 'RAG search' },
              ].map(a => (
                <Link key={a.label} href={a.href} className="flex items-center justify-between p-3 rounded-lg bg-[#0f1117] border border-[#2a2d3e] hover:border-indigo-500/40 hover:bg-indigo-500/5 transition-all group">
                  <span className="text-sm text-slate-300 group-hover:text-white">{a.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600">{a.hint}</span>
                    <ArrowUpRight size={14} className="text-slate-600 group-hover:text-indigo-400 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Opportunities — Feature 1 */}
      <RevenueOpportunities advisorId="adv-001" />

      {/* Compliance Summary */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title mb-0">Compliance Summary</h2>
          <Link href="/compliance" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">Details <ChevronRight size={12} /></Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Open Violations', value: compliance.filter((a: any) => a.status === 'open').length || 4, color: 'text-red-400' },
            { label: 'Under Review', value: compliance.filter((a: any) => a.status === 'under_review').length || 2, color: 'text-yellow-400' },
            { label: 'Critical', value: compliance.filter((a: any) => a.severity === 'critical').length || 2, color: 'text-red-400' },
            { label: 'Rules Active', value: 20, color: 'text-emerald-400' },
          ].map(s => (
            <div key={s.label} className="text-center p-3 rounded-lg bg-[#0f1117] border border-[#2a2d3e]">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-slate-400 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
