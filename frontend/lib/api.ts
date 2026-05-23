import axios from 'axios'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const api = axios.create({ baseURL: API_BASE, headers: { 'Content-Type': 'application/json' } })

export const fetchPortfolioSummary = (advisorId = 'adv-001') =>
  api.get(`/api/portfolio/${advisorId}/summary`).then(r => r.data)

export const fetchClients = (advisorId = 'adv-001', params?: object) =>
  api.get(`/api/clients/${advisorId}`, { params }).then(r => r.data)

export const fetchClient360 = (clientId: string) =>
  api.get(`/api/clients/${clientId}/360`).then(r => r.data)

export const fetchComplianceAlerts = (advisorId = 'adv-001') =>
  api.get('/api/compliance/alerts', { params: { advisor_id: advisorId } }).then(r => r.data)

export const fetchComplianceRules = () =>
  api.get('/api/compliance/rules').then(r => r.data)

export const runPretradeCheck = (data: object) =>
  api.post('/api/compliance/pretrade', data).then(r => r.data)

export const fetchAuditLog = (advisorId = 'adv-001') =>
  api.get('/api/compliance/audit-log', { params: { advisor_id: advisorId } }).then(r => r.data)

export const searchResearch = (data: object) =>
  api.post('/api/research/search', data).then(r => r.data)

export const fetchResearchDocs = () =>
  api.get('/api/research/documents').then(r => r.data)

export const fetchSuggestedPrompts = () =>
  api.get('/api/chat/suggested-prompts').then(r => r.data)

export const fetchRecentAlerts = (advisorId = 'adv-001') =>
  api.get('/api/alerts/recent', { params: { advisor_id: advisorId } }).then(r => r.data)

export const fetchNBA = (advisorId = 'adv-001') =>
  api.get(`/api/clients/${advisorId}/nba`).then(r => r.data)

export const fetchHealth = () =>
  api.get('/health').then(r => r.data)

export const fetchRevenueOpportunities = (advisorId = 'adv-001', urgencyFilter?: string) =>
  api.post('/api/revenue/recommendations', {
    advisor_id: advisorId,
    limit: 10,
    ...(urgencyFilter ? { urgency_filter: urgencyFilter } : {}),
  }).then(r => r.data)

export const updateOpportunityStatus = (clientId: string, status: string) =>
  api.patch(`/api/revenue/recommendations/${clientId}/status?status=${status}`).then(r => r.data)

export const runPortfolioSimulation = (data: {
  client_id: string
  advisor_id?: string
  initial_value: number
  years: number
  risk_profile: string
  monthly_contribution?: number
}) => api.post('/api/simulation/simulate', data).then(r => r.data)


export async function* streamChat(message: string, sessionId: string, advisorId = 'adv-001') {
  const response = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, session_id: sessionId, advisor_id: advisorId }),
  })
  if (!response.body) return
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    const text = decoder.decode(value)
    const lines = text.split('\n').filter(l => l.startsWith('data: '))
    for (const line of lines) {
      try {
        const data = JSON.parse(line.slice(6))
        yield data
      } catch { /* skip malformed */ }
    }
  }
}
