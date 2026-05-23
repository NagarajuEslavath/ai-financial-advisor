// Shared UI component primitives

import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: any[]) {
  return twMerge(clsx(inputs))
}

// ── Badge ─────────────────────────────────────────────
interface BadgeProps {
  severity?: 'critical' | 'high' | 'medium' | 'low' | 'pass' | 'fail' | 'warn'
  children: React.ReactNode
  className?: string
}

export function Badge({ severity, children, className }: BadgeProps) {
  const map = {
    critical: 'badge-critical',
    high:     'badge-high',
    medium:   'badge-medium',
    low:      'badge-low',
    pass:     'badge-pass',
    fail:     'badge-fail',
    warn:     'badge-warn',
  }
  return (
    <span className={cn('badge', severity ? map[severity] : '', className)}>
      {children}
    </span>
  )
}

// ── Spinner ───────────────────────────────────────────
export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const s = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' }[size]
  return <div className={`${s} border-2 border-indigo-500 border-t-transparent rounded-full animate-spin`} />
}

// ── EmptyState ────────────────────────────────────────
interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
}

export function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon && <div className="mb-3 text-slate-600">{icon}</div>}
      <div className="text-slate-400 font-medium">{title}</div>
      {description && <div className="text-slate-600 text-sm mt-1">{description}</div>}
    </div>
  )
}

// ── Skeleton ──────────────────────────────────────────
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse bg-[#2a2d3e] rounded', className)} />
}

// ── SeverityDot ───────────────────────────────────────
export function SeverityDot({ severity }: { severity: string }) {
  const map: Record<string, string> = {
    critical: 'bg-red-400',
    high:     'bg-orange-400',
    medium:   'bg-yellow-400',
    low:      'bg-emerald-400',
  }
  return <div className={`w-2 h-2 rounded-full flex-shrink-0 ${map[severity] || 'bg-slate-400'}`} />
}

// ── StatusPill ────────────────────────────────────────
export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    open:         'bg-red-500/20 text-red-400 border-red-500/30',
    under_review: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    resolved:     'bg-green-500/20 text-green-400 border-green-500/30',
    pending:      'bg-slate-500/20 text-slate-400 border-slate-500/30',
    approved:     'bg-green-500/20 text-green-400 border-green-500/30',
    flagged:      'bg-red-500/20 text-red-400 border-red-500/30',
  }
  return (
    <span className={`badge border text-[11px] ${map[status] || 'badge'}`}>
      {status.replace('_', ' ')}
    </span>
  )
}

// ── PnlDisplay ────────────────────────────────────────
export function PnlDisplay({ value, suffix = '%' }: { value: number; suffix?: string }) {
  const positive = value >= 0
  return (
    <span className={positive ? 'metric-change-up' : 'metric-change-down'}>
      {positive ? '+' : ''}{value.toFixed(2)}{suffix}
    </span>
  )
}
