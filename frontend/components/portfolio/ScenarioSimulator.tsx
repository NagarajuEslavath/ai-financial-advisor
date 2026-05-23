'use client'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { runPortfolioSimulation } from '@/lib/api'
import { ProjectionChart } from './ProjectionChart'
import { BarChart3, Play, RefreshCw, TrendingUp, SlidersHorizontal } from 'lucide-react'

const RISK_PROFILES = [
  { value: 'conservative',    label: 'Conservative',    color: 'text-blue-400',    bg: 'bg-blue-500/20',    desc: 'Capital preservation focus' },
  { value: 'moderate',        label: 'Moderate',        color: 'text-indigo-400',  bg: 'bg-indigo-500/20',  desc: 'Balanced growth & safety' },
  { value: 'aggressive',      label: 'Aggressive',      color: 'text-purple-400',  bg: 'bg-purple-500/20',  desc: 'Growth-oriented strategy' },
  { value: 'very_aggressive', label: 'Very Aggressive', color: 'text-pink-400',    bg: 'bg-pink-500/20',    desc: 'Maximum growth potential' },
]

const YEAR_OPTIONS = [5, 10, 15, 20, 30]

function fmt(n: number) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `$${(n / 1e3).toFixed(0)}K`
  return `$${n}`
}

function SliderInput({
  label, value, onChange, min, max, step, display,
}: {
  label: string; value: number; onChange: (v: number) => void
  min: number; max: number; step: number; display: string
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs text-slate-400">{label}</label>
        <span className="text-sm font-bold text-white tabular-nums">{display}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-[#2a2d3e] rounded-full appearance-none cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-indigo-500 [&::-webkit-slider-thumb]:cursor-pointer
          [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-indigo-500/40"
      />
      <div className="flex justify-between text-[10px] text-slate-600 mt-1">
        <span>{fmt(min)}</span><span>{fmt(max)}</span>
      </div>
    </div>
  )
}

export function ScenarioSimulator({ clientId = 'cli-001-01' }: { clientId?: string }) {
  const [initialValue, setInitialValue]         = useState(1_000_000)
  const [years, setYears]                       = useState(10)
  const [riskProfile, setRiskProfile]           = useState('moderate')
  const [monthlyContrib, setMonthlyContrib]     = useState(0)
  const [hasRun, setHasRun]                     = useState(false)

  const mutation = useMutation({
    mutationFn: () => runPortfolioSimulation({
      client_id: clientId,
      initial_value: initialValue,
      years,
      risk_profile: riskProfile,
      monthly_contribution: monthlyContrib,
    }),
    onSuccess: () => setHasRun(true),
  })

  const handleRun = () => mutation.mutate()

  const selectedProfile = RISK_PROFILES.find(r => r.value === riskProfile)!

  return (
    <div className="card space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20 flex items-center justify-center">
            <BarChart3 size={17} className="text-indigo-400" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Portfolio Scenario Simulator</h2>
            <p className="text-[10px] text-slate-500">Monte Carlo · 1,000 paths · Bull / Base / Bear</p>
          </div>
        </div>
        {hasRun && (
          <button
            onClick={() => { setHasRun(false); mutation.reset() }}
            className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1 transition-colors"
          >
            <RefreshCw size={12} /> Reset
          </button>
        )}
      </div>

      {/* Controls */}
      {!hasRun && (
        <div className="space-y-5">
          {/* Risk Profile selector */}
          <div>
            <label className="text-xs text-slate-400 block mb-2 flex items-center gap-1">
              <SlidersHorizontal size={11} /> Risk Profile
            </label>
            <div className="grid grid-cols-2 gap-2">
              {RISK_PROFILES.map(p => (
                <button
                  key={p.value}
                  onClick={() => setRiskProfile(p.value)}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    riskProfile === p.value
                      ? `border-indigo-500/60 ${p.bg} shadow-lg shadow-indigo-500/10`
                      : 'border-[#2a2d3e] bg-[#0f1117] hover:border-[#3a3d4e]'
                  }`}
                >
                  <div className={`text-xs font-semibold mb-0.5 ${riskProfile === p.value ? p.color : 'text-slate-300'}`}>
                    {p.label}
                  </div>
                  <div className="text-[10px] text-slate-500">{p.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-4 bg-[#0f1117] rounded-xl p-4 border border-[#2a2d3e]">
            <SliderInput
              label="Initial Portfolio Value"
              value={initialValue}
              onChange={setInitialValue}
              min={100_000}
              max={20_000_000}
              step={100_000}
              display={fmt(initialValue)}
            />
            <SliderInput
              label="Monthly Contribution"
              value={monthlyContrib}
              onChange={setMonthlyContrib}
              min={0}
              max={50_000}
              step={500}
              display={monthlyContrib === 0 ? 'None' : fmt(monthlyContrib) + '/mo'}
            />
          </div>

          {/* Years selector */}
          <div>
            <label className="text-xs text-slate-400 block mb-2">Projection Horizon</label>
            <div className="flex gap-2">
              {YEAR_OPTIONS.map(y => (
                <button
                  key={y}
                  onClick={() => setYears(y)}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${
                    years === y
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                      : 'bg-[#0f1117] border border-[#2a2d3e] text-slate-400 hover:text-white hover:border-indigo-500/30'
                  }`}
                >
                  {y}yr
                </button>
              ))}
            </div>
          </div>

          {/* Summary preview */}
          <div className="flex items-center justify-between px-4 py-3 bg-[#0f1117] rounded-xl border border-[#2a2d3e]">
            <div className="text-xs text-slate-400">
              <span className="text-white font-semibold">{fmt(initialValue)}</span> portfolio ·{' '}
              <span className={selectedProfile.color}>{selectedProfile.label}</span> ·{' '}
              <span className="text-white font-semibold">{years} year</span> horizon
              {monthlyContrib > 0 && (
                <span> · <span className="text-emerald-400">{fmt(monthlyContrib)}/mo</span> contributions</span>
              )}
            </div>
          </div>

          {/* Run button */}
          <button
            id="run-simulation-btn"
            onClick={handleRun}
            disabled={mutation.isPending}
            className="w-full btn-primary py-3.5 text-sm font-semibold glow-indigo disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {mutation.isPending ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Running 1,000 Monte Carlo paths…
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Play size={15} /> Run Simulation
              </span>
            )}
          </button>
        </div>
      )}

      {/* Results */}
      {hasRun && mutation.data && (
        <div className="space-y-4">
          {/* Params recap */}
          <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-500">
            <TrendingUp size={11} className="text-indigo-400" />
            <span className="text-white font-medium">{fmt(initialValue)}</span>
            <span>·</span>
            <span className={selectedProfile.color}>{selectedProfile.label}</span>
            <span>·</span>
            <span className="text-white font-medium">{years}-year</span>
            {monthlyContrib > 0 && (
              <><span>·</span><span className="text-emerald-400">{fmt(monthlyContrib)}/mo contributions</span></>
            )}
          </div>
          <ProjectionChart
            scenarios={mutation.data.scenarios}
            initialValue={initialValue}
            years={years}
          />
        </div>
      )}

      {mutation.isError && (
        <div className="text-center py-6 text-red-400 text-sm">
          Simulation failed. Ensure the backend is running at localhost:8000.
        </div>
      )}
    </div>
  )
}
