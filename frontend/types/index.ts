// Shared TypeScript types for Advisor AI

export interface Advisor {
  id: string
  name: string
  email: string
  branch: string
  aum: number
  role: 'advisor' | 'compliance_officer' | 'ops'
}

export interface Client {
  id: string
  advisor_id: string
  name: string
  email: string
  segment: 'ultra_hni' | 'hni' | 'mass_affluent' | 'institutional'
  risk_profile: 'very_aggressive' | 'aggressive' | 'moderate' | 'conservative'
  aum: number
  life_stage: string
  last_contact: string
  onboarded_at: string
  risk_score: number
}

export interface Holding {
  ticker: string
  company_name: string
  sector: string
  quantity: number
  avg_cost: number
  current_price: number
  market_value: number
  unrealized_pnl: number
  pnl_pct: number
}

export interface Transaction {
  id: string
  ticker: string
  type: 'buy' | 'sell' | 'dividend'
  quantity: number
  price: number
  total_value: number
  executed_at: string
  compliance_status: 'approved' | 'flagged'
}

export interface LifeEvent {
  event_type: string
  description: string
  detected_at: string
  confidence_score: number
}

export interface NBARecommendation {
  action_type: string
  rationale: string
  product: string
  priority: number
  status: string
  client_id?: string
  client_name?: string
  aum?: number
}

export interface Client360 extends Client {
  phone: string
  accounts: Account[]
  top_holdings: Holding[]
  recent_transactions: Transaction[]
  life_events: LifeEvent[]
  nba_recommendations: NBARecommendation[]
  concentration_risk: string[]
  advisor_notes: string
}

export interface Account {
  id: string
  account_number: string
  account_type: string
  balance: number
}

export interface PortfolioSummary {
  advisor_id: string
  advisor_name: string
  total_aum: number
  daily_pnl: number
  daily_pnl_pct: number
  ytd_return: number
  risk_score: number
  top_gainers: Holding[]
  top_losers: Holding[]
  sector_allocation: SectorAllocation[]
  asset_allocation: AssetAllocation[]
  concentration_alerts: string[]
  client_count: number
}

export interface SectorAllocation {
  sector: string
  value: number
  weight: number
}

export interface AssetAllocation {
  class: string
  weight: number
}

export interface ComplianceAlert {
  id: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  rule_code: string
  description: string
  advisor_name: string
  client_name: string
  detected_at: string
  status: 'open' | 'under_review' | 'resolved'
  required_action: string
}

export interface ComplianceRule {
  rule_code: string
  description: string
  rule_type: string
  severity: string
  regulation_ref: string
  threshold?: number
}

export interface PreTradeResult {
  verdict: 'PASS' | 'FAIL' | 'WARN'
  rules_checked: number
  rule_results: RuleResult[]
  summary: string
  can_proceed: boolean
}

export interface RuleResult {
  rule_code: string
  rule_type: string
  verdict: string
  reason: string
  regulation_ref: string
  severity: string
}

export interface ResearchDocument {
  id: string
  title: string
  document_type: string
  ticker_tags: string[]
  published_at: string
  relevance_score?: number
  ai_summary?: string
  excerpt?: string
}

export interface LiveAlert {
  id: string
  type: string
  severity: string
  title: string
  message: string
  timestamp: string
  read: boolean
}

export type Severity = 'critical' | 'high' | 'medium' | 'low'
