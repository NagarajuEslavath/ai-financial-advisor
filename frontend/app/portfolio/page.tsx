'use client'
import { useQuery } from '@tanstack/react-query'
import { fetchPortfolioSummary } from '@/lib/api'
import { BarChart3, TrendingUp, TrendingDown, RefreshCw, AlertTriangle } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Legend } from 'recharts'
import { useState, useEffect } from 'react'
import { ScenarioSimulator } from '@/components/portfolio/ScenarioSimulator'

const COLORS = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#14b8a6']

function LiveTicker({ ticker, price, change }: { ticker: string; price: number; change: number }) {
  const [current, setCurrent] = useState(price)
  useEffect(() => {
    const t = setInterval(() => setCurrent(p => +(p + (Math.random() - 0.48) * 0.5).toFixed(2)), 2500)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#0f1117] border border-[#2a2d3e] hover:border-indigo-500/30 transition-all">
      <span className="font-mono text-sm font-bold text-indigo-400 w-14">{ticker}</span>
      <span className="text-sm font-medium text-white">${current.toFixed(2)}</span>
      <span className={`text-xs font-medium flex items-center gap-1 ${change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
        {change >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}{change >= 0 ? '+' : ''}{change.toFixed(2)}%
      </span>
    </div>
  )
}

export default function PortfolioPage() {
  const { data: portfolio, isLoading, refetch } = useQuery({ queryKey: ['portfolio'], queryFn: () => fetchPortfolioSummary(), refetchInterval: 30000 })
  const assetAlloc = portfolio?.asset_allocation || [{ class:'Equity',weight:62 },{ class:'Fixed Income',weight:18 },{ class:'ETF',weight:12 },{ class:'Alternatives',weight:5 },{ class:'Cash',weight:3 }]
  const sectors = portfolio?.sector_allocation || []
  const topGainers = portfolio?.top_gainers || []
  const topLosers = portfolio?.top_losers || []

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><BarChart3 size={22} className="text-indigo-400" /> Portfolio Analytics</h1><p className="text-slate-400 text-sm mt-0.5">Real-time book performance and risk exposure</p></div>
        <button onClick={() => refetch()} className="btn-secondary text-sm"><RefreshCw size={14} /> Refresh</button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label:'Total AUM', value: portfolio ? `$${(portfolio.total_aum/1e6).toFixed(1)}M` : '$485.2M', change: '+$2.87M today', up: true },
          { label:'Daily P&L', value: portfolio ? `${portfolio.daily_pnl_pct > 0 ? '+' : ''}${portfolio.daily_pnl_pct}%` : '+0.59%', change: 'vs S&P +0.48%', up: true },
          { label:'YTD Return', value: portfolio ? `${portfolio.ytd_return}%` : '12.4%', change: 'benchmark 11.8%', up: true },
          { label:'Risk Score', value: portfolio?.risk_score || '6.8', change: 'Moderate-Aggressive', up: null },
        ].map(k => (
          <div key={k.label} className="metric-card">
            <div className="metric-label">{k.label}</div>
            <div className="metric-value mt-1">{k.value}</div>
            {k.up !== null ? <div className={k.up ? 'metric-change-up' : 'metric-change-down'}>{k.change}</div> : <div className="text-sm text-slate-500">{k.change}</div>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asset Allocation */}
        <div className="card">
          <h2 className="section-title">Asset Allocation</h2>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={200}>
              <PieChart><Pie data={assetAlloc} dataKey="weight" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} stroke="none">
                {assetAlloc.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie><Tooltip formatter={(v: any) => [`${v}%`]} contentStyle={{ background:'#1a1d2e', border:'1px solid #2a2d3e', borderRadius:'8px', color:'#f1f5f9' }} /></PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {assetAlloc.map((a: any, i: number) => (
                <div key={a.class} className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} /><span className="text-sm text-slate-300">{a.class}</span></div>
                  <span className="text-sm font-medium text-white">{a.weight}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sector Exposure */}
        <div className="card">
          <h2 className="section-title">Sector Exposure</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={sectors.slice(0, 6)} layout="vertical" margin={{ left: 20 }}>
              <XAxis type="number" tickFormatter={v => `${v}%`} tick={{ fill:'#64748b', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="sector" type="category" tick={{ fill:'#94a3b8', fontSize:11 }} axisLine={false} tickLine={false} width={120} />
              <Tooltip formatter={(v: any) => [`${v}%`]} contentStyle={{ background:'#1a1d2e', border:'1px solid #2a2d3e', borderRadius:'8px', color:'#f1f5f9' }} />
              <Bar dataKey="weight" fill="#6366f1" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Live Tickers */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title mb-0 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Live Positions</h2>
          <span className="text-xs text-slate-500">Simulated feed · updates every 2.5s</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
          {[['NVDA',875.40,3.21],['AAPL',182.50,0.85],['MSFT',415.20,1.12],['GOOGL',176.30,-0.43],['AMZN',198.70,1.55],['JPM',198.60,0.32],['SPY',508.20,0.72],['QQQ',435.80,1.04]].map(([t, p, c]) => (
            <LiveTicker key={t as string} ticker={t as string} price={p as number} change={c as number} />
          ))}
        </div>
      </div>

      {/* Top Movers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="section-title flex items-center gap-2"><TrendingUp size={16} className="text-emerald-400" /> Top Gainers</h2>
          <div className="space-y-2">
            {(topGainers.length ? topGainers : [{ ticker:'NVDA', pnl_pct:3.21, unrealized_pnl:48200, market_value:875400 },{ ticker:'AMZN', pnl_pct:1.55, unrealized_pnl:21000, market_value:198700 },{ ticker:'MSFT', pnl_pct:1.12, unrealized_pnl:35900, market_value:415200 }]).map((h: any) => (
              <div key={h.ticker} className="flex items-center justify-between p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                <div className="flex items-center gap-3"><span className="font-mono font-bold text-emerald-400 w-14">{h.ticker}</span><span className="text-xs text-slate-400">+${(h.unrealized_pnl||0).toLocaleString()}</span></div>
                <span className="text-emerald-400 font-bold">+{(h.pnl_pct||0).toFixed(2)}%</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h2 className="section-title flex items-center gap-2"><TrendingDown size={16} className="text-red-400" /> Top Losers</h2>
          <div className="space-y-2">
            {(topLosers.length ? topLosers : [{ ticker:'TSLA', pnl_pct:-2.14, unrealized_pnl:-18400, market_value:215600 },{ ticker:'XOM', pnl_pct:-1.02, unrealized_pnl:-9200, market_value:118200 },{ ticker:'GOOGL', pnl_pct:-0.43, unrealized_pnl:-4800, market_value:176300 }]).map((h: any) => (
              <div key={h.ticker} className="flex items-center justify-between p-3 rounded-lg bg-red-500/5 border border-red-500/20">
                <div className="flex items-center gap-3"><span className="font-mono font-bold text-red-400 w-14">{h.ticker}</span><span className="text-xs text-slate-400">${(h.unrealized_pnl||0).toLocaleString()}</span></div>
                <span className="text-red-400 font-bold">{(h.pnl_pct||0).toFixed(2)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Concentration Alerts */}
      {portfolio?.concentration_alerts?.length > 0 && (
        <div className="card border-yellow-500/20 bg-yellow-500/5">
          <h2 className="section-title flex items-center gap-2 text-yellow-400"><AlertTriangle size={17} /> Concentration Alerts</h2>
          <div className="space-y-2">
            {portfolio.concentration_alerts.map((a: string, i: number) => (
              <div key={i} className="flex items-center gap-3 text-sm text-slate-300"><span className="text-yellow-400">⚠</span>{a}</div>
            ))}
          </div>
        </div>
      )}

      {/* Scenario Simulator — Feature 2 */}
      <ScenarioSimulator clientId="cli-001-01" />
    </div>
  )
}
