'use client'
import { useState, useRef, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { streamChat, fetchSuggestedPrompts } from '@/lib/api'
import { Send, Bot, User, Copy, RefreshCw, Sparkles } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { useVoice, MicButton, TTSToggle, VoiceStatusBar } from '@/components/chat/VoiceControls'
import { ExplainabilityTooltip } from '@/components/chat/ExplainabilityTooltip'

// ─── Types ────────────────────────────────────────────────────
type Explainability = {
  intent: string
  confidence_score: number
  primary_factors: any[]
  reasoning_chain: string[]
  data_sources_used: string[]
  model_version: string
  generated_at: string
}

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  intent?: string
  explainability?: Explainability
}

// ─── TypingIndicator ──────────────────────────────────────────
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-1 py-2">
      {[0, 1, 2].map(i => (
        <div key={i} className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </div>
  )
}

// ─── ChatMessage ──────────────────────────────────────────────
function ChatMessage({ msg }: { msg: Message }) {
  const isUser = msg.role === 'user'
  const copy   = () => navigator.clipboard.writeText(msg.content)

  return (
    <div className={`flex gap-3 animate-slide-up ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        isUser ? 'bg-indigo-600' : 'bg-gradient-to-br from-indigo-500 to-purple-600'
      }`}>
        {isUser ? <User size={15} className="text-white" /> : <Bot size={15} className="text-white" />}
      </div>

      {/* Bubble */}
      <div className={`max-w-[78%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? 'bg-indigo-600 text-white rounded-tr-sm'
            : 'bg-[#1a1d2e] border border-[#2a2d3e] text-slate-200 rounded-tl-sm'
        }`}>
          {isUser ? msg.content : (
            <div className="prose prose-invert prose-sm max-w-none prose-p:my-1 prose-headings:text-white prose-headings:font-semibold prose-strong:text-white prose-table:text-sm prose-code:text-indigo-300">
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            </div>
          )}
        </div>

        {/* Meta row */}
        <div className={`flex items-center gap-2 text-[11px] text-slate-600 ${isUser ? 'flex-row-reverse' : ''}`}>
          <span suppressHydrationWarning>
            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          {msg.intent && (
            <span className="px-1.5 py-0.5 rounded bg-[#2a2d3e] text-slate-400">{msg.intent}</span>
          )}
          {!isUser && (
            <button onClick={copy} className="hover:text-slate-300 transition-colors" title="Copy response">
              <Copy size={11} />
            </button>
          )}
          {/* Explainability "Why?" button — shown for all AI messages */}
          {!isUser && msg.explainability && (
            <ExplainabilityTooltip explainability={msg.explainability} />
          )}
        </div>
      </div>
    </div>
  )
}

// ─── ChatPage ─────────────────────────────────────────────────
export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content: "Hello, Sarah! I'm Advisor AI, your intelligent co-pilot.\n\nI have full visibility into your **$485.2M book** across 47 client relationships. How can I help you today?\n\n💡 Try: *\"Summarize my book today\"* or *\"Which clients need rebalancing?\"*",
      timestamp: new Date(),
      intent: 'GENERAL',
    }
  ])
  const [input, setInput]         = useState('')
  const [streaming, setStreaming] = useState(false)
  const [sessionId]               = useState(() => `sess-${Date.now()}`)
  const [ttsEnabled, setTtsEnabled] = useState(false)   // opt-in: off by default

  const bottomRef  = useRef<HTMLDivElement>(null)
  const inputRef   = useRef<HTMLTextAreaElement>(null)

  const { data: promptsData } = useQuery({ queryKey: ['prompts'], queryFn: fetchSuggestedPrompts })
  const prompts: string[] = promptsData?.prompts || []

  // ── Voice ──────────────────────────────────────────────────
  const { listening, speaking, sttSupported, ttsSupported, toggleListening, speak, stopSpeaking } = useVoice({
    onTranscript: (text) => {
      setInput(prev => prev ? `${prev} ${text}` : text)
    },
    ttsEnabled,
  })

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  // ── Send ───────────────────────────────────────────────────
  const send = async (text?: string) => {
    const msg = (text || input).trim()
    if (!msg || streaming) return
    setInput('')

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: msg, timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setStreaming(true)

    const aiId  = `${Date.now()}-ai`
    const aiMsg: Message = { id: aiId, role: 'assistant', content: '', timestamp: new Date() }
    setMessages(prev => [...prev, aiMsg])

    let finalContent = ''
    try {
      for await (const chunk of streamChat(msg, sessionId)) {
        if (chunk.token) {
          finalContent += chunk.token
          setMessages(prev => prev.map(m =>
            m.id === aiId ? { ...m, content: m.content + chunk.token } : m
          ))
        }
        if (chunk.intent && !chunk.explainability) {
          setMessages(prev => prev.map(m =>
            m.id === aiId ? { ...m, intent: chunk.intent } : m
          ))
        }
        // Capture explainability from the final done event
        if (chunk.done && chunk.explainability) {
          setMessages(prev => prev.map(m =>
            m.id === aiId ? { ...m, intent: chunk.intent || m.intent, explainability: chunk.explainability } : m
          ))
          // Speak AI response aloud if TTS enabled
          if (ttsEnabled && finalContent) {
            speak(finalContent)
          }
        }
      }
    } catch {
      setMessages(prev => prev.map(m =>
        m.id === aiId
          ? { ...m, content: m.content || "I'm having trouble connecting. Please ensure the backend is running at localhost:8000." }
          : m
      ))
    }
    setStreaming(false)
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <div className="flex flex-col h-screen bg-[#0f1117]">
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="border-b border-[#2a2d3e] px-6 py-4 bg-[#1a1d2e] flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Bot size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-white">Advisor AI Concierge</h1>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Claude Sonnet 4 · Session active · {messages.length - 1} messages
            </div>
          </div>
        </div>

        {/* Header controls */}
        <div className="flex items-center gap-2">
          <TTSToggle
            enabled={ttsEnabled}
            speaking={speaking}
            onToggle={() => setTtsEnabled(p => !p)}
            onStop={stopSpeaking}
            supported={ttsSupported}
          />
          <button
            onClick={() => setMessages([messages[0]])}
            className="btn-secondary text-xs py-1.5"
          >
            <RefreshCw size={13} /> New Session
          </button>
        </div>
      </div>

      {/* ── Suggested Prompts ───────────────────────────────── */}
      {messages.length <= 1 && prompts.length > 0 && (
        <div className="px-6 py-3 flex gap-2 overflow-x-auto scrollbar-thin flex-shrink-0 border-b border-[#2a2d3e]">
          {prompts.map((p, i) => (
            <button
              key={i}
              onClick={() => send(p)}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1a1d2e] border border-[#2a2d3e] hover:border-indigo-500/50 text-xs text-slate-300 hover:text-white transition-all"
            >
              <Sparkles size={11} className="text-indigo-400" />{p}
            </button>
          ))}
        </div>
      )}

      {/* ── Messages ────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-6 py-4 space-y-5">
        {messages.map(m => <ChatMessage key={m.id} msg={m} />)}

        {/* Typing indicator while streaming with empty content */}
        {streaming && messages[messages.length - 1]?.content === '' && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0">
              <Bot size={15} className="text-white" />
            </div>
            <div className="bg-[#1a1d2e] border border-[#2a2d3e] rounded-2xl rounded-tl-sm px-4 py-3">
              <TypingIndicator />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* ── Input area ─────────────────────────────────────── */}
      <div className="border-t border-[#2a2d3e] px-6 py-4 bg-[#1a1d2e] flex-shrink-0">
        {/* Voice status bar */}
        <div className="max-w-4xl mx-auto mb-2">
          <VoiceStatusBar listening={listening} speaking={speaking} />
        </div>

        <div className="flex items-end gap-3 max-w-4xl mx-auto">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder={listening ? 'Listening… speak your query' : 'Ask about portfolio, clients, compliance, research…'}
              rows={1}
              className={`input resize-none py-3 pr-12 max-h-40 overflow-y-auto transition-all ${
                listening ? 'border-red-500/40 bg-red-500/5' : ''
              }`}
              style={{ minHeight: '48px' }}
            />
            {/* Mic button inside input */}
            <div className="absolute right-3 top-3">
              <MicButton
                listening={listening}
                sttSupported={sttSupported}
                onToggle={toggleListening}
              />
            </div>
          </div>

          {/* Send button */}
          <button
            onClick={() => send()}
            disabled={!input.trim() || streaming}
            className="btn-primary px-4 py-3 disabled:opacity-40"
          >
            <Send size={16} />
          </button>
        </div>

        <div className="text-center mt-2 text-[11px] text-slate-600">
          Shift+Enter for new line · Click{' '}
          <span className="text-indigo-400">TTS</span> to enable voice responses ·{' '}
          <span className="text-slate-500">AI responses may contain errors — verify before acting</span>
        </div>
      </div>
    </div>
  )
}
