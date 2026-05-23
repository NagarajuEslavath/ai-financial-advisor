'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchComplianceAlerts, fetchComplianceRules, runPretradeCheck, fetchAuditLog } from '@/lib/api'
import { Shield, AlertTriangle, CheckCircle, XCircle, Search, Filter, Clock } from 'lucide-react'

type Tab = 'pretrade' | 'alerts' | 'rules' | 'audit'

function SeverityBadge({ s }: { s: string }) {
  const m: any = { critical:'badge-critical', high:'badge-high', medium:'badge-medium', low:'badge-low' }
  return <span className={m[s] || 'badge'}>{s}</span>
}

function PretradePanel() {
  const [form, setForm] = useState({ ticker:'AAPL', action:'buy', quantity:'100', estimated_price:'182.50', risk_profile:'moderate' })
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))
  const run = async () => {
    setLoading(true)
    try {
      const r = await runPretradeCheck({ advisor_id:'adv-001', client_id:'cli-001-01', account_id:'acc-001', ticker: form.ticker, action: form.action, quantity: parseFloat(form.quantity), estimated_price: parseFloat(form.estimated_price), risk_profile: form.risk_profile })
      setResult(r)
    } finally { setLoading(false) }
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="card space-y-4">
        <h2 className="section-title">Pre-Trade Compliance Check</h2>
        <div className="space-y-3">
          {[['Ticker Symbol','ticker','text','AAPL'],['Action','action','select',['buy','sell']],['Quantity','quantity','number','100'],['Estimated Price ($)','estimated_price','number','182.50'],['Client Risk Profile','risk_profile','select',['conservative','moderate','aggressive','very_aggressive']]].map(([label, key, type, placeholder]) => (
            <div key={key as string}>
              <label className="text-xs text-slate-400 mb-1 block">{label as string}</label>
              {type === 'select' ? (
                <select value={(form as any)[key as string]} onChange={e => set(key as string, e.target.value)} className="input">
                  {(Array.isArray(placeholder) ? placeholder : []).map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : <input type={type as string} value={(form as any)[key as string]} onChange={e => set(key as string, e.target.value)} placeholder={placeholder as string} className="input" />}
            </div>
          ))}
          <button onClick={run} disabled={loading} className="btn-primary w-full justify-center">
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Shield size={15} />}
            {loading ? 'Running checks...' : 'Run Compliance Check'}
          </button>
        </div>
      </div>
      {result && (
        <div className="card space-y-4">
          <div className={`flex items-center gap-3 p-4 rounded-xl border ${result.verdict === 'PASS' ? 'bg-emerald-500/10 border-emerald-500/30' : result.verdict === 'FAIL' ? 'bg-red-500/10 border-red-500/30' : 'bg-yellow-500/10 border-yellow-500/30'}`}>
            {result.verdict === 'PASS' ? <CheckCircle size={28} className="text-emerald-400" /> : result.verdict === 'FAIL' ? <XCircle size={28} className="text-red-400" /> : <AlertTriangle size={28} className="text-yellow-400" />}
            <div>
              <div className={`text-xl font-bold ${result.verdict === 'PASS' ? 'text-emerald-400' : result.verdict === 'FAIL' ? 'text-red-400' : 'text-yellow-400'}`}>{result.verdict}</div>
              <div className="text-sm text-slate-300">{result.rules_checked} rules checked · {result.can_proceed ? 'Trade may proceed' : 'Trade blocked'}</div>
            </div>
          </div>
          <p className="text-sm text-slate-300">{result.summary}</p>
          <div className="space-y-2">
            <div className="text-xs text-slate-500 font-medium uppercase tracking-wider">Rule Results</div>
            {result.rule_results?.map((r: any, i: number) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-[#0f1117] border border-[#2a2d3e]">
                {r.verdict === 'PASS' ? <CheckCircle size={15} className="text-emerald-400 mt-0.5 flex-shrink-0" /> : r.verdict === 'FAIL' ? <XCircle size={15} className="text-red-400 mt-0.5 flex-shrink-0" /> : <AlertTriangle size={15} className="text-yellow-400 mt-0.5 flex-shrink-0" />}
                <div><div className="text-xs font-medium text-white">{r.rule_code} — {r.rule_type}</div><div className="text-xs text-slate-400">{r.reason}</div>{r.regulation_ref && <div className="text-[11px] text-slate-600 mt-0.5">Ref: {r.regulation_ref}</div>}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function CompliancePage() {
  const [tab, setTab] = useState<Tab>('pretrade')
  const { data: alertsData } = useQuery({ queryKey: ['complianceAlerts'], queryFn: () => fetchComplianceAlerts() })
  const { data: rulesData } = useQuery({ queryKey: ['rules'], queryFn: fetchComplianceRules })
  const { data: auditData } = useQuery({ queryKey: ['audit'], queryFn: () => fetchAuditLog() })
  const alerts = alertsData?.alerts || []
  const rules = rulesData?.rules || []
  const logs = auditData?.logs || []
  const tabs: { id: Tab; label: string }[] = [{ id:'pretrade', label:'Pre-Trade Check' },{ id:'alerts', label:`Violations (${alerts.length})` },{ id:'rules', label:'Policy Rules' },{ id:'audit', label:'Audit Log' }]

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><Shield size={22} className="text-indigo-400" /> Compliance Dashboard</h1><p className="text-slate-400 text-sm mt-0.5">Pre-trade checks, violations, policy rules, audit trail</p></div>
      <div className="flex gap-1 p-1 bg-[#1a1d2e] border border-[#2a2d3e] rounded-xl w-fit">
        {tabs.map(t => <button key={t.id} onClick={() => setTab(t.id)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.id ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>{t.label}</button>)}
      </div>
      {tab === 'pretrade' && <PretradePanel />}
      {tab === 'alerts' && (
        <div className="space-y-3">
          {alerts.map((a: any) => (
            <div key={a.id} className={`card border ${a.severity === 'critical' ? 'border-red-500/30 bg-red-500/5' : a.severity === 'high' ? 'border-orange-500/30 bg-orange-500/5' : 'border-yellow-500/30 bg-yellow-500/5'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1"><div className="flex items-center gap-2 mb-1"><SeverityBadge s={a.severity} /><span className="text-xs text-slate-500 font-mono">{a.rule_code}</span></div><p className="text-sm font-medium text-white">{a.description}</p><p className="text-xs text-slate-400 mt-1">{a.client_name} · {a.advisor_name}</p><p className="text-xs text-slate-500 mt-1 flex items-center gap-1"><Clock size={10} />{new Date(a.detected_at).toLocaleString()}</p></div>
                <div className="text-right flex-shrink-0"><span className={`badge ${a.status === 'open' ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'} border`}>{a.status}</span><p className="text-xs text-slate-400 mt-2">{a.required_action}</p></div>
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === 'rules' && (
        <div className="card overflow-hidden p-0">
          <table className="w-full">
            <thead className="border-b border-[#2a2d3e]">
              <tr>{['Rule Code','Description','Type','Severity','Regulation'].map(h => <th key={h} className="table-header text-left px-5 py-3">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-[#2a2d3e]">
              {rules.map((r: any) => (
                <tr key={r.rule_code} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3 font-mono text-xs text-indigo-400">{r.rule_code}</td>
                  <td className="px-5 py-3 text-sm text-slate-300 max-w-xs">{r.description}</td>
                  <td className="px-5 py-3"><span className="badge bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">{r.rule_type}</span></td>
                  <td className="px-5 py-3"><SeverityBadge s={r.severity} /></td>
                  <td className="px-5 py-3 text-xs text-slate-500">{r.regulation_ref || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === 'audit' && (
        <div className="card overflow-hidden p-0">
          <table className="w-full">
            <thead className="border-b border-[#2a2d3e]">
              <tr>{['Timestamp','Action','Entity','Status'].map(h => <th key={h} className="table-header text-left px-5 py-3">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-[#2a2d3e] text-sm">
              {logs.slice(0, 30).map((l: any) => (
                <tr key={l.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3 text-xs text-slate-400 font-mono">{new Date(l.created_at).toLocaleString()}</td>
                  <td className="px-5 py-3 text-slate-300">{l.action_type.replace(/_/g,' ')}</td>
                  <td className="px-5 py-3 text-slate-500">{l.entity_type}</td>
                  <td className="px-5 py-3"><span className="badge-low">success</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
