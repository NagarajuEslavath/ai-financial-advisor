'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchClients, fetchClient360 } from '@/lib/api'
import { Search, Users, TrendingUp, Calendar, ChevronRight, X, DollarSign, Shield, Target, Zap } from 'lucide-react'

const segmentColors: any = { ultra_hni:'bg-purple-500/20 text-purple-400 border-purple-500/30', hni:'bg-indigo-500/20 text-indigo-400 border-indigo-500/30', mass_affluent:'bg-blue-500/20 text-blue-400 border-blue-500/30', mass_market:'bg-slate-500/20 text-slate-400 border-slate-500/30', institutional:'bg-amber-500/20 text-amber-400 border-amber-500/30' }
const riskColors: any = { conservative:'text-emerald-400', moderate:'text-blue-400', aggressive:'text-orange-400', very_aggressive:'text-red-400' }

function Client360Modal({ clientId, onClose }: { clientId: string; onClose: () => void }) {
  const { data: client, isLoading } = useQuery({ queryKey: ['client360', clientId], queryFn: () => fetchClient360(clientId) })
  if (isLoading) return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="card w-full max-w-3xl mx-4 flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
      </div>
    </div>
  )
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-3xl max-h-[90vh] overflow-y-auto scrollbar-thin animate-slide-up">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-white">{client?.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className={`badge border ${segmentColors[client?.segment] || ''}`}>{client?.segment?.replace('_',' ').toUpperCase()}</span>
              <span className={`text-sm font-medium ${riskColors[client?.risk_profile]}`}>{client?.risk_profile}</span>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5"><X size={20} /></button>
        </div>
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[{ label:'AUM', value:`$${((client?.aum||0)/1e6).toFixed(1)}M`, icon: DollarSign, color:'text-emerald-400' }, { label:'Risk Score', value:`${client?.risk_score}/10`, icon: Shield, color:'text-orange-400' }, { label:'Last Contact', value:client?.last_contact || 'N/A', icon: Calendar, color:'text-blue-400' }].map(m => (
            <div key={m.label} className="p-3 rounded-lg bg-[#0f1117] border border-[#2a2d3e] text-center">
              <m.icon size={16} className={`mx-auto mb-1 ${m.color}`} />
              <div className="text-base font-bold text-white">{m.value}</div>
              <div className="text-xs text-slate-400">{m.label}</div>
            </div>
          ))}
        </div>
        {client?.concentration_risk?.length > 0 && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/5 border border-red-500/20">
            <div className="text-xs font-medium text-red-400 mb-2 flex items-center gap-1.5"><Shield size={12} /> Concentration Alerts</div>
            {client.concentration_risk.map((r: string, i: number) => <div key={i} className="text-xs text-slate-400">• {r}</div>)}
          </div>
        )}
        <div className="mb-4">
          <div className="text-sm font-semibold text-white mb-2">Top Holdings</div>
          <div className="space-y-1.5">
            {(client?.top_holdings || []).slice(0, 5).map((h: any) => (
              <div key={h.ticker} className="flex items-center justify-between p-2.5 rounded-lg bg-[#0f1117] border border-[#2a2d3e]">
                <div className="flex items-center gap-2"><span className="font-mono text-sm text-indigo-400 w-12">{h.ticker}</span><span className="text-xs text-slate-400">{h.sector}</span></div>
                <div className="text-right"><div className="text-sm font-medium text-white">${h.market_value?.toLocaleString()}</div><div className={`text-xs ${h.pnl_pct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{h.pnl_pct >= 0 ? '+' : ''}{h.pnl_pct?.toFixed(2)}%</div></div>
              </div>
            ))}
          </div>
        </div>
        <div className="mb-4">
          <div className="text-sm font-semibold text-white mb-2 flex items-center gap-2"><Zap size={14} className="text-purple-400" /> Life Events</div>
          {(client?.life_events || []).map((e: any, i: number) => (
            <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-purple-500/5 border border-purple-500/20 mb-1.5">
              <div className="text-xs text-purple-300 font-medium capitalize">{e.event_type.replace('_',' ')}</div>
              <div className="text-xs text-slate-400 ml-auto">{Math.round(e.confidence_score * 100)}% confidence</div>
            </div>
          ))}
        </div>
        <div>
          <div className="text-sm font-semibold text-white mb-2 flex items-center gap-2"><Target size={14} className="text-amber-400" /> Next-Best Actions</div>
          {(client?.nba_recommendations || []).map((n: any, i: number) => (
            <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/20 mb-1.5">
              <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-amber-400">{n.priority}</div>
              <div><div className="text-xs font-medium text-white">{n.action_type}</div><div className="text-xs text-slate-400">{n.rationale}</div></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function ClientsPage() {
  const [search, setSearch] = useState('')
  const [segment, setSegment] = useState('')
  const [selected360, setSelected360] = useState<string | null>(null)
  const { data, isLoading } = useQuery({ queryKey: ['clients', search, segment], queryFn: () => fetchClients('adv-001', { search: search || undefined, segment: segment || undefined }) })
  const clients = data?.clients || []

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      {selected360 && <Client360Modal clientId={selected360} onClose={() => setSelected360(null)} />}
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><Users size={22} className="text-indigo-400" /> Client Intelligence</h1><p className="text-slate-400 text-sm mt-0.5">360° view across your book of business</p></div>
      </div>
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-64">
          <Search size={15} className="absolute left-3 top-3 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search clients..." className="input pl-9" />
        </div>
        <select value={segment} onChange={e => setSegment(e.target.value)} className="input w-44">
          <option value="">All Segments</option>
          <option value="ultra_hni">Ultra HNI</option>
          <option value="hni">HNI</option>
          <option value="mass_affluent">Mass Affluent</option>
          <option value="institutional">Institutional</option>
        </select>
      </div>
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-[#2a2d3e]">
              <tr className="px-5 py-3">
                {['Client', 'Segment', 'AUM', 'Risk Profile', 'Risk Score', 'Last Contact', 'Actions'].map(h => (
                  <th key={h} className="table-header text-left px-5 py-3 first:rounded-tl-xl">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a2d3e]">
              {isLoading ? Array(6).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={7} className="px-5 py-4"><div className="h-4 bg-[#2a2d3e] rounded animate-pulse" /></td></tr>
              )) : clients.map((c: any) => (
                <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-600/30 flex items-center justify-center text-xs font-bold text-indigo-400">{c.name.split(' ').map((n: string) => n[0]).join('')}</div>
                      <div><div className="text-sm font-medium text-white">{c.name}</div><div className="text-xs text-slate-500">{c.email}</div></div>
                    </div>
                  </td>
                  <td className="px-5 py-4"><span className={`badge border ${segmentColors[c.segment]}`}>{c.segment?.replace('_',' ')}</span></td>
                  <td className="px-5 py-4 text-sm font-medium text-white">${(c.aum / 1e6).toFixed(1)}M</td>
                  <td className="px-5 py-4"><span className={`text-sm font-medium ${riskColors[c.risk_profile]}`}>{c.risk_profile}</span></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-[#0f1117] rounded-full h-1.5 w-16"><div className="h-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-orange-500" style={{ width: `${(c.risk_score / 10) * 100}%` }} /></div>
                      <span className="text-xs text-slate-400">{c.risk_score}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4"><span className="text-sm text-slate-400">{c.last_contact}</span></td>
                  <td className="px-5 py-4">
                    <button onClick={() => setSelected360(c.id)} className="btn-secondary text-xs py-1.5">360 View <ChevronRight size={12} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
