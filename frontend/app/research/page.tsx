'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { searchResearch, fetchResearchDocs } from '@/lib/api'
import { BookOpen, Search, Sparkles, Bookmark, ExternalLink, Tag, Calendar } from 'lucide-react'

const typeColors: any = { research_report:'bg-indigo-500/20 text-indigo-400 border-indigo-500/30', earnings_report:'bg-purple-500/20 text-purple-400 border-purple-500/30', market_commentary:'bg-cyan-500/20 text-cyan-400 border-cyan-500/30', product_sheet:'bg-amber-500/20 text-amber-400 border-amber-500/30', compliance_manual:'bg-red-500/20 text-red-400 border-red-500/30' }

export default function ResearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [synthesis, setSynthesis] = useState('')
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const { data: docsData } = useQuery({ queryKey: ['docs'], queryFn: fetchResearchDocs })
  const docs = docsData?.documents || []

  const runSearch = async (q?: string) => {
    const s = q || query
    if (!s.trim()) return
    setLoading(true); setSearched(true)
    try {
      const r = await searchResearch({ query: s, advisor_id: 'adv-001', top_k: 5 })
      setResults(r.results || [])
      setSynthesis(r.ai_synthesis || '')
    } finally { setLoading(false) }
  }

  const sampleQueries = ['NVDA earnings impact','Fed rate policy 2025','Private credit opportunities','ESG portfolio construction','Healthcare sector outlook']

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><BookOpen size={22} className="text-indigo-400" /> Research Search</h1><p className="text-slate-400 text-sm mt-0.5">Semantic search across research reports, notes, and market commentary</p></div>

      <div className="card space-y-3">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-3.5 text-slate-500" />
            <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && runSearch()} placeholder="Find research on NVDA Q3 earnings impact, rate policy, ESG..." className="input pl-10 pr-4 py-3" />
          </div>
          <button onClick={() => runSearch()} disabled={loading || !query.trim()} className="btn-primary px-5 py-3">
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Sparkles size={15} />}
            Search
          </button>
        </div>
        <div className="flex gap-2 flex-wrap">
          {sampleQueries.map(q => (
            <button key={q} onClick={() => { setQuery(q); runSearch(q) }} className="text-xs px-3 py-1.5 rounded-full bg-[#0f1117] border border-[#2a2d3e] text-slate-400 hover:text-white hover:border-indigo-500/40 transition-all">{q}</button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-16">
          <div className="text-center space-y-3">
            <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <div className="text-sm text-slate-400">Searching knowledge base + generating AI synthesis...</div>
          </div>
        </div>
      )}

      {!loading && searched && results.length > 0 && (
        <div className="space-y-4">
          {synthesis && (
            <div className="card border-indigo-500/30 bg-indigo-500/5">
              <div className="flex items-center gap-2 mb-3"><Sparkles size={16} className="text-indigo-400" /><span className="text-sm font-semibold text-indigo-300">AI-Generated Synthesis</span></div>
              <p className="text-sm text-slate-300 leading-relaxed">{synthesis}</p>
            </div>
          )}
          <div className="space-y-3">
            {results.map((r: any) => (
              <div key={r.id} className="card-hover">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className={`badge border ${typeColors[r.document_type] || 'badge'}`}>{r.document_type?.replace(/_/g,' ')}</span>
                      <span className="text-xs font-bold text-indigo-400">{Math.round(r.relevance_score * 100)}% relevant</span>
                    </div>
                    <h3 className="text-base font-semibold text-white mb-2">{r.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{r.ai_summary}</p>
                    <div className="flex items-center gap-3 mt-3 flex-wrap">
                      {r.ticker_tags?.map((t: string) => <span key={t} className="flex items-center gap-1 text-xs text-slate-500 bg-[#0f1117] px-2 py-0.5 rounded border border-[#2a2d3e]"><Tag size={10} />{t}</span>)}
                      {r.published_at && <span className="flex items-center gap-1 text-xs text-slate-500"><Calendar size={10} />{r.published_at}</span>}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <button className="btn-secondary text-xs py-1.5"><Bookmark size={12} /></button>
                    <button className="btn-secondary text-xs py-1.5"><ExternalLink size={12} /></button>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-[#2a2d3e]">
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-slate-600">Relevance Score</div>
                    <div className="w-48 bg-[#0f1117] rounded-full h-1.5"><div className="h-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500" style={{ width: `${r.relevance_score * 100}%` }} /></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!searched && (
        <div>
          <h2 className="section-title">Knowledge Base Documents</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {docs.map((d: any) => (
              <div key={d.id} className="card-hover flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-indigo-500/20 flex items-center justify-center flex-shrink-0"><BookOpen size={15} className="text-indigo-400" /></div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-white truncate">{d.title}</h3>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className={`badge border text-[10px] ${typeColors[d.document_type] || ''}`}>{d.document_type?.replace(/_/g,' ')}</span>
                    {d.ticker_tags?.slice(0, 3).map((t: string) => <span key={t} className="text-[10px] text-slate-500">{t}</span>)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-1"><Calendar size={9} />{d.published_at}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
