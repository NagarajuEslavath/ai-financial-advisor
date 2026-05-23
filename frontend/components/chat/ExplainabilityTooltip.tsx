'use client'
import { useState } from 'react'
import { X, HelpCircle, ShieldCheck, Database, Link2, CheckCircle2, ChevronRight } from 'lucide-react'

type Factor = {
  factor_name: string
  factor_value: string
  influence_direction: 'positive' | 'negative' | 'neutral'
  influence_weight: number
  data_source: string
  rule_reference: string | null
}

type Explainability = {
  intent: string
  confidence_score: number
  primary_factors: Factor[]
  reasoning_chain: string[]
  data_sources_used: string[]
  model_version: string
  generated_at: string
}

// ─── Confidence gauge ─────────────────────────────────────────
function ConfidenceGauge({ score }: { score: number }) {
  const pct = Math.round(score * 100)
  const color = pct >= 90 ? '#10b981' : pct >= 75 ? '#6366f1' : pct >= 60 ? '#f59e0b' : '#f87171'
  const circumference = 2 * Math.PI * 26
  const strokeDash = (pct / 100) * circumference

  return (
    <div className="flex items-center gap-3">
      <div className="relative w-14 h-14">
        <svg className="w-14 h-14 -rotate-90" viewBox="0 0 60 60">
          <circle cx="30" cy="30" r="26" stroke="#2a2d3e" strokeWidth="5" fill="none" />
          <circle
            cx="30" cy="30" r="26" stroke={color} strokeWidth="5" fill="none"
            strokeDasharray={`${strokeDash} ${circumference}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 0.8s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold text-white">{pct}%</span>
        </div>
      </div>
      <div>
        <div className="text-xs font-semibold text-white">AI Confidence</div>
        <div className="text-[10px] text-slate-500">
          {pct >= 90 ? 'Very high confidence'
           : pct >= 75 ? 'High confidence'
           : pct >= 60 ? 'Moderate confidence'
           : 'Low confidence — verify independently'}
        </div>
      </div>
    </div>
  )
}

// ─── Factor bar ───────────────────────────────────────────────
function FactorBar({ factor, maxWeight }: { factor: Factor; maxWeight: number }) {
  const widthPct = (factor.influence_weight / maxWeight) * 100
  const barColor =
    factor.influence_direction === 'positive' ? '#10b981'
    : factor.influence_direction === 'negative' ? '#f87171'
    : '#6366f1'

  return (
    <div className="group">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: barColor }} />
          <span className="text-xs text-slate-300 font-medium">{factor.factor_name}</span>
          {factor.rule_reference && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/20 font-mono">
              {factor.rule_reference}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-500 font-mono">{factor.factor_value}</span>
          <span className="text-[10px] font-bold tabular-nums" style={{ color: barColor }}>
            {(factor.influence_weight * 100).toFixed(1)}%
          </span>
        </div>
      </div>
      <div className="h-1.5 bg-[#2a2d3e] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${widthPct}%`, background: barColor, opacity: 0.85 }}
        />
      </div>
      <div className="text-[10px] text-slate-600 mt-0.5">Source: {factor.data_source}</div>
    </div>
  )
}

// ─── Main ExplainabilityTooltip ───────────────────────────────
export function ExplainabilityTooltip({ explainability }: { explainability: Explainability }) {
  const [open, setOpen] = useState(false)

  if (!explainability) return null

  const maxWeight = Math.max(...explainability.primary_factors.map(f => f.influence_weight))

  const intentLabel: Record<string, string> = {
    PORTFOLIO_QUERY:  'Portfolio Analysis',
    CLIENT_INTEL:     'Client Intelligence',
    COMPLIANCE_CHECK: 'Compliance Evaluation',
    RESEARCH_SEARCH:  'Research Retrieval',
    MARKET_QUERY:     'Market Analysis',
    GENERAL:          'General Query',
  }

  return (
    <div className="relative">
      {/* Trigger button */}
      <button
        id="explain-why-btn"
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium transition-all border ${
          open
            ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-300'
            : 'bg-[#1a1d2e] border-[#2a2d3e] text-slate-500 hover:text-indigo-400 hover:border-indigo-500/30 hover:bg-indigo-500/10'
        }`}
      >
        <HelpCircle size={10} />
        Why?
      </button>

      {/* Panel */}
      {open && (
        <div className="absolute bottom-full left-0 mb-2 w-[420px] max-w-[90vw] bg-[#1a1d2e] border border-[#3a3d4e] rounded-2xl shadow-2xl shadow-black/60 z-50 overflow-hidden animate-slide-up">
          {/* Panel header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2d3e] bg-gradient-to-r from-indigo-500/10 to-purple-500/10">
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-indigo-400" />
              <span className="text-sm font-semibold text-white">AI Explainability</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/20">
                {intentLabel[explainability.intent] || explainability.intent}
              </span>
            </div>
            <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-slate-300 transition-colors">
              <X size={14} />
            </button>
          </div>

          <div className="p-4 space-y-4 max-h-[500px] overflow-y-auto scrollbar-thin">
            {/* Confidence gauge */}
            <ConfidenceGauge score={explainability.confidence_score} />

            {/* Factor influence bars */}
            <div>
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2.5 flex items-center gap-1.5">
                <div className="w-3 h-px bg-slate-600" />
                Key Influencing Factors
                <div className="flex-1 h-px bg-slate-700/50" />
              </div>
              <div className="space-y-3">
                {explainability.primary_factors.map((f, i) => (
                  <FactorBar key={i} factor={f} maxWeight={maxWeight} />
                ))}
              </div>
              <div className="flex items-center gap-4 mt-3 text-[10px] text-slate-600">
                <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Positive influence</span>
                <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-400" /> Negative influence</span>
                <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-indigo-400" /> Neutral</span>
              </div>
            </div>

            {/* Reasoning chain */}
            <div>
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2.5 flex items-center gap-1.5">
                <div className="w-3 h-px bg-slate-600" />
                Reasoning Chain
                <div className="flex-1 h-px bg-slate-700/50" />
              </div>
              <div className="space-y-1.5">
                {explainability.reasoning_chain.map((step, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <div className="w-4 h-4 rounded-full bg-[#2a2d3e] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-[9px] font-bold text-slate-400">{i + 1}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed flex-1">{step}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Data sources */}
            <div>
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <div className="w-3 h-px bg-slate-600" />
                Data Sources Used
                <div className="flex-1 h-px bg-slate-700/50" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {explainability.data_sources_used.map((src, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0f1117] border border-[#2a2d3e] text-[10px] text-slate-400"
                  >
                    <Database size={8} className="text-slate-600" />
                    {src}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 border-t border-[#2a2d3e] bg-[#0f1117] flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-600">
              <CheckCircle2 size={10} className="text-emerald-500/50" />
              <span>Model: {explainability.model_version}</span>
            </div>
            <span className="text-[10px] text-slate-600">
              {new Date(explainability.generated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
