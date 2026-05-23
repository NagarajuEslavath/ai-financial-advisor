'use client'
import {
  ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts'

type DataPoint = { year: number; p10: number; p25: number; p50: number; p75: number; p90: number }
type Scenario   = { scenario: string; label: string; color: string; final_p50: number; final_p10: number; final_p90: number; data_points: DataPoint[] }

interface ProjectionChartProps {
  scenarios: Scenario[]
  initialValue: number
  years: number
}

function fmt(v: number) {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`
  if (v >= 1e3) return `$${(v / 1e3).toFixed(0)}K`
  return `$${v.toFixed(0)}`
}

// Merge all three scenarios into a single recharts-friendly dataset per year
function buildChartData(scenarios: Scenario[], years: number) {
  const rows: any[] = []
  for (let yr = 0; yr <= years; yr++) {
    const row: any = { year: yr === 0 ? 'Now' : `Yr ${yr}` }
    for (const sc of scenarios) {
      const pt = sc.data_points[yr]
      if (pt) {
        row[`${sc.scenario}_p10`] = pt.p10
        row[`${sc.scenario}_p25`] = pt.p25
        row[`${sc.scenario}_p50`] = pt.p50
        row[`${sc.scenario}_p75`] = pt.p75
        row[`${sc.scenario}_p90`] = pt.p90
        // Band helpers (recharts Area needs [lower, upper] via baseValue trick)
        row[`${sc.scenario}_band_lo`] = pt.p25   // lower edge of shaded band
        row[`${sc.scenario}_band_hi`] = pt.p75 - pt.p25  // height of shaded band
      }
    }
    rows.push(row)
  }
  return rows
}

const SCENARIO_META: Record<string, { dotColor: string; bandOpacity: number }> = {
  bull: { dotColor: '#10b981', bandOpacity: 0.12 },
  base: { dotColor: '#6366f1', bandOpacity: 0.14 },
  bear: { dotColor: '#f59e0b', bandOpacity: 0.12 },
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  const scenarios = ['bull', 'base', 'bear']
  const labels: Record<string, string> = { bull: 'Bull Market', base: 'Base Case', bear: 'Bear Market' }
  const colors: Record<string, string> = { bull: '#10b981', base: '#6366f1', bear: '#f59e0b' }
  return (
    <div className="bg-[#1a1d2e] border border-[#3a3d4e] rounded-xl p-3 shadow-2xl min-w-[200px]">
      <p className="text-xs font-semibold text-slate-400 mb-2 pb-2 border-b border-[#2a2d3e]">{label}</p>
      {scenarios.map(sc => {
        const p50 = payload.find((p: any) => p.dataKey === `${sc}_p50`)?.value
        const p10 = payload.find((p: any) => p.dataKey === `${sc}_p10`)?.value
        const p90 = payload.find((p: any) => p.dataKey === `${sc}_p90`)?.value
        if (!p50) return null
        return (
          <div key={sc} className="flex items-center justify-between gap-4 mb-1.5 last:mb-0">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ background: colors[sc] }} />
              <span className="text-[11px] text-slate-300">{labels[sc]}</span>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-white">{fmt(p50)}</span>
              <span className="text-[10px] text-slate-500 block">{fmt(p10)} – {fmt(p90)}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function ScenarioSummaryCard({ sc, initialValue }: { sc: Scenario; initialValue: number }) {
  const gain = sc.final_p50 - initialValue
  const gainPct = ((sc.final_p50 - initialValue) / initialValue) * 100
  const meta = SCENARIO_META[sc.scenario]
  return (
    <div
      className="flex-1 rounded-xl border p-3 bg-[#0f1117]"
      style={{ borderColor: sc.color + '40' }}
    >
      <div className="flex items-center gap-1.5 mb-2">
        <div className="w-2 h-2 rounded-full" style={{ background: sc.color }} />
        <span className="text-xs font-semibold text-white">{sc.label}</span>
      </div>
      <div className="text-lg font-bold text-white">{fmt(sc.final_p50)}</div>
      <div className="text-[10px] text-slate-500">Median outcome</div>
      <div className="mt-1.5 text-[11px]" style={{ color: gain >= 0 ? '#10b981' : '#f87171' }}>
        {gain >= 0 ? '+' : ''}{fmt(gain)} ({gainPct >= 0 ? '+' : ''}{gainPct.toFixed(0)}%)
      </div>
      <div className="mt-2 text-[10px] text-slate-600">
        Range: {fmt(sc.final_p10)} – {fmt(sc.final_p90)}
      </div>
    </div>
  )
}

export function ProjectionChart({ scenarios, initialValue, years }: ProjectionChartProps) {
  const chartData = buildChartData(scenarios, years)

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="flex gap-3">
        {scenarios.map(sc => (
          <ScenarioSummaryCard key={sc.scenario} sc={sc} initialValue={initialValue} />
        ))}
      </div>

      {/* Chart */}
      <div className="bg-[#0f1117] rounded-xl p-4 border border-[#2a2d3e]">
        <ResponsiveContainer width="100%" height={340}>
          <ComposedChart data={chartData} margin={{ top: 8, right: 16, left: 16, bottom: 0 }}>
            <defs>
              {scenarios.map(sc => (
                <linearGradient key={sc.scenario} id={`grad-${sc.scenario}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={sc.color} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={sc.color} stopOpacity={0.04} />
                </linearGradient>
              ))}
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" vertical={false} />
            <XAxis
              dataKey="year"
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={{ stroke: '#2a2d3e' }}
              tickLine={false}
              interval={Math.max(1, Math.floor(years / 8))}
            />
            <YAxis
              tickFormatter={fmt}
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={72}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Initial value reference line */}
            <ReferenceLine
              y={initialValue}
              stroke="#4b5563"
              strokeDasharray="4 4"
              label={{ value: 'Today', fill: '#6b7280', fontSize: 10, position: 'insideTopLeft' }}
            />

            {/* P10-P90 confidence band (hidden lines used by Areas) */}
            {scenarios.map(sc => (
              <Line key={`${sc.scenario}_p10`} dataKey={`${sc.scenario}_p10`} stroke="none" dot={false} legendType="none" />
            ))}
            {scenarios.map(sc => (
              <Line key={`${sc.scenario}_p90`} dataKey={`${sc.scenario}_p90`} stroke="none" dot={false} legendType="none" />
            ))}

            {/* Shaded confidence bands (P25–P75) */}
            {scenarios.map(sc => (
              <Area
                key={`${sc.scenario}-band`}
                type="monotone"
                dataKey={`${sc.scenario}_p75`}
                stroke="none"
                fill={`url(#grad-${sc.scenario})`}
                fillOpacity={1}
                legendType="none"
                activeDot={false}
                dot={false}
                baseValue={scenarios[0]?.data_points[0]?.[`p25` as keyof DataPoint] as number | undefined}
              />
            ))}

            {/* Median P50 lines — the hero lines */}
            {scenarios.map(sc => (
              <Line
                key={`${sc.scenario}_p50`}
                type="monotone"
                dataKey={`${sc.scenario}_p50`}
                stroke={sc.color}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4, fill: sc.color, strokeWidth: 2, stroke: '#0f1117' }}
                name={sc.label}
              />
            ))}
          </ComposedChart>
        </ResponsiveContainer>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-3">
          {scenarios.map(sc => (
            <div key={sc.scenario} className="flex items-center gap-1.5">
              <div className="w-5 h-0.5 rounded-full" style={{ background: sc.color }} />
              <span className="text-[11px] text-slate-400">{sc.label}</span>
            </div>
          ))}
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-3 rounded-sm bg-indigo-500/20 border border-indigo-500/30" />
            <span className="text-[11px] text-slate-400">P25–P75 band</span>
          </div>
        </div>
      </div>

      {/* Footnote */}
      <p className="text-[10px] text-slate-600 text-center leading-relaxed">
        Monte Carlo simulation · 1,000 paths · Log-normal returns · Past performance does not guarantee future results.
        Projections shown are hypothetical and for illustrative purposes only.
      </p>
    </div>
  )
}
