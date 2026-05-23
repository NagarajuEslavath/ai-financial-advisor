'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchRevenueOpportunities, updateOpportunityStatus } from '@/lib/api'
import { TrendingUp, Zap, Clock, CheckCircle, XCircle, ChevronRight, DollarSign, AlertCircle } from 'lucide-react'

type Opportunity = {
  client_id: string
  client_name: string
  aum: number
  segment: string
  risk_profile: string
  product: string
  action_type: string
  rationale: string
  life_event_trigger: string | null
  estimated_revenue: number
  estimated_aum_increase: number
  priority: number
  urgency: string
  status: string
}

const URGENCY_CONFIG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  immediate:    { label: 'Act Now',       color: 'text-red-400',    bg: 'bg-red-500/15',    border: 'border-red-500/30' },
  this_month:   { label: 'This Month',    color: 'text-amber-400',  bg: 'bg-amber-500/15',  border: 'border-amber-500/30' },
  this_quarter: { label: 'This Quarter',  color: 'text-indigo-400', bg: 'bg-indigo-500/15', border: 'border-indigo-500/30' },
}

const SEGMENT_LABEL: Record<string, string> = {
  ultra_hni: 'Ultra HNI', hni: 'HNI', mass_affluent: 'Mass Affluent',
  mass_market: 'Mass Market', institutional: 'Institutional',
}

function fmt(n: number) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `$${(n / 1e3).toFixed(0)}K`
  return `$${n.toFixed(0)}`
}

function OpportunityCard({ opp, onAction }: { opp: Opportunity; onAction: (id: string, status: string) => void }) {
  const [expanded, setExpanded] = useState(false)
  const urgency = URGENCY_CONFIG[opp.urgency] || URGENCY_CONFIG.this_quarter
  const isDismissed = opp.status === 'dismissed'
  const isInProgress = opp.status === 'in_progress'

  if (isDismissed) return null

  return (
    <div
      className={`group relative rounded-xl border transition-all duration-300 overflow-hidden ${
        isInProgress
          ? 'border-emerald-500/40 bg-emerald-500/5'
          : 'border-[#2a2d3e] bg-[#0f1117] hover:border-indigo-500/40 hover:bg-indigo-500/5'
      }`}
    >
      {/* Priority stripe */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl ${
          opp.urgency === 'immediate' ? 'bg-red-500' :
          opp.urgency === 'this_month' ? 'bg-amber-500' : 'bg-indigo-500'
        }`}
      />

      <div className="pl-4 pr-3 py-3">
        {/* Top row */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <span className="text-sm font-semibold text-white">{opp.client_name}</span>
              <span className="text-[10px] text-slate-500 bg-[#2a2d3e] px-1.5 py-0.5 rounded">
                {SEGMENT_LABEL[opp.segment] || opp.segment}
              </span>
              {opp.life_event_trigger && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${urgency.color} ${urgency.bg} ${urgency.border}`}>
                  {opp.life_event_trigger}
                </span>
              )}
            </div>
            <div className="text-xs text-indigo-400 font-medium">{opp.action_type}</div>
          </div>

          {/* Urgency badge */}
          <span className={`flex-shrink-0 text-[10px] px-2 py-1 rounded-lg font-bold border flex items-center gap-1 ${urgency.color} ${urgency.bg} ${urgency.border}`}>
            {opp.urgency === 'immediate' && <AlertCircle size={9} />}
            {opp.urgency === 'this_month' && <Clock size={9} />}
            {urgency.label}
          </span>
        </div>

        {/* Product & revenue metrics */}
        <div className="flex items-center gap-3 mb-2">
          <div className="flex-1 bg-[#1a1d2e] rounded-lg px-3 py-2">
            <div className="text-[10px] text-slate-500 mb-0.5">Product</div>
            <div className="text-xs font-medium text-white leading-tight">{opp.product}</div>
          </div>
          <div className="bg-[#1a1d2e] rounded-lg px-3 py-2 text-center">
            <div className="text-[10px] text-slate-500 mb-0.5">Est. Revenue</div>
            <div className="text-sm font-bold text-emerald-400">{fmt(opp.estimated_revenue)}<span className="text-[9px] text-slate-500">/yr</span></div>
          </div>
          <div className="bg-[#1a1d2e] rounded-lg px-3 py-2 text-center">
            <div className="text-[10px] text-slate-500 mb-0.5">New AUM</div>
            <div className="text-sm font-bold text-purple-400">{fmt(opp.estimated_aum_increase)}</div>
          </div>
        </div>

        {/* Rationale (expandable) */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full text-left"
        >
          <p className={`text-xs text-slate-400 leading-relaxed transition-all ${expanded ? '' : 'line-clamp-1'}`}>
            {opp.rationale}
          </p>
          {opp.rationale.length > 80 && (
            <span className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5 mt-0.5">
              {expanded ? 'Show less' : 'Read more'} <ChevronRight size={9} className={`transition-transform ${expanded ? 'rotate-90' : ''}`} />
            </span>
          )}
        </button>

        {/* Action buttons */}
        <div className="flex items-center gap-2 mt-3">
          {isInProgress ? (
            <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-medium">
              <CheckCircle size={13} /> In Progress
            </div>
          ) : (
            <button
              id={`nba-action-${opp.client_id}`}
              onClick={() => onAction(opp.client_id, 'in_progress')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
            >
              <TrendingUp size={11} /> Take Action
            </button>
          )}
          <button
            onClick={() => onAction(opp.client_id, 'dismissed')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2a2d3e] hover:bg-[#3a3d4e] text-slate-400 hover:text-slate-200 text-xs transition-colors"
          >
            <XCircle size={11} /> Dismiss
          </button>
          <span className="ml-auto text-[10px] text-slate-600 tabular-nums">#{opp.priority}</span>
        </div>
      </div>
    </div>
  )
}

export function RevenueOpportunities({ advisorId = 'adv-001' }: { advisorId?: string }) {
  const queryClient = useQueryClient()
  const [urgencyFilter, setUrgencyFilter] = useState<string | undefined>(undefined)
  const [localStatuses, setLocalStatuses] = useState<Record<string, string>>({})

  const { data, isLoading } = useQuery({
    queryKey: ['revenue', advisorId, urgencyFilter],
    queryFn: () => fetchRevenueOpportunities(advisorId, urgencyFilter),
    staleTime: 60_000,
  })

  const mutation = useMutation({
    mutationFn: ({ clientId, status }: { clientId: string; status: string }) =>
      updateOpportunityStatus(clientId, status),
    onSuccess: (_, vars) => {
      setLocalStatuses(prev => ({ ...prev, [vars.clientId]: vars.status }))
    },
  })

  const opportunities: Opportunity[] = (data?.opportunities || []).map((o: Opportunity) => ({
    ...o,
    status: localStatuses[o.client_id] ?? o.status,
  }))

  const visible = opportunities.filter(o => o.status !== 'dismissed')
  const totalRevenue = data?.total_estimated_revenue || 0
  const totalAum = data?.total_estimated_aum || 0

  const handleAction = (clientId: string, status: string) => {
    mutation.mutate({ clientId, status })
  }

  return (
    <div className="card">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20 flex items-center justify-center">
            <DollarSign size={15} className="text-emerald-400" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Revenue Opportunities</h2>
            <p className="text-[10px] text-slate-500">AI-powered cross-sell & upsell engine</p>
          </div>
        </div>
        {!isLoading && (
          <div className="text-right">
            <div className="text-xs font-bold text-emerald-400">{fmt(totalRevenue)}<span className="text-[9px] text-slate-500 font-normal">/yr est.</span></div>
            <div className="text-[10px] text-slate-500">{fmt(totalAum)} new AUM</div>
          </div>
        )}
      </div>

      {/* Urgency filter tabs */}
      <div className="flex gap-1.5 mb-4 p-1 bg-[#0f1117] rounded-lg">
        {[
          { key: undefined, label: 'All', icon: Zap },
          { key: 'immediate', label: 'Act Now', icon: AlertCircle },
          { key: 'this_month', label: 'Month', icon: Clock },
          { key: 'this_quarter', label: 'Quarter', icon: TrendingUp },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={String(key)}
            onClick={() => setUrgencyFilter(key)}
            className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-medium transition-all ${
              urgencyFilter === key
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#2a2d3e]'
            }`}
          >
            <Icon size={10} />
            {label}
          </button>
        ))}
      </div>

      {/* Opportunity cards */}
      <div className="space-y-2.5 max-h-[420px] overflow-y-auto scrollbar-thin pr-0.5">
        {isLoading && (
          <div className="space-y-2.5">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-28 rounded-xl bg-[#1a1d2e] animate-pulse" />
            ))}
          </div>
        )}

        {!isLoading && visible.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <CheckCircle size={28} className="text-emerald-500/40 mb-2" />
            <p className="text-slate-400 text-sm font-medium">All caught up!</p>
            <p className="text-slate-600 text-xs mt-1">No pending opportunities for this filter.</p>
          </div>
        )}

        {visible.map(opp => (
          <OpportunityCard key={opp.client_id} opp={opp} onAction={handleAction} />
        ))}
      </div>

      {visible.length > 0 && (
        <div className="mt-3 pt-3 border-t border-[#2a2d3e] flex items-center justify-between text-[11px] text-slate-500">
          <span>{visible.length} opportunities · {opportunities.filter(o => o.status === 'in_progress').length} in progress</span>
          <span className="text-indigo-400">{opportunities.filter(o => o.urgency === 'immediate').length} need immediate action</span>
        </div>
      )}
    </div>
  )
}
