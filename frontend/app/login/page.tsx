'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Bot, Eye, EyeOff, Lock, Mail, TrendingUp, Shield, Users, BarChart3 } from 'lucide-react'

const DEMO_USERS = [
  { email: 'sarah.mitchell@wealthfirm.com', password: 'Advisor@123', name: 'Sarah Mitchell', role: 'Advisor · New York' },
  { email: 'james.thornton@wealthfirm.com', password: 'Advisor@123', name: 'James Thornton', role: 'Advisor · Chicago' },
  { email: 'marcus.chen@wealthfirm.com',    password: 'Comply@123',  name: 'Marcus Chen',    role: 'Compliance · Boston' },
]

const FEATURES = [
  { icon: BarChart3, label: '$1.6B+ AUM Managed', color: 'text-indigo-400' },
  { icon: Shield,    label: '20 Compliance Rules', color: 'text-emerald-400' },
  { icon: Users,     label: '50+ Client Profiles',  color: 'text-purple-400' },
  { icon: TrendingUp,label: 'Real-time AI Insights', color: 'text-cyan-400' },
]

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    const user = DEMO_USERS.find(u => u.email === email && u.password === password)
    if (user) {
      localStorage.setItem('advisor_user', JSON.stringify(user))
      router.push('/dashboard')
    } else {
      setError('Invalid credentials. Use a demo account below.')
    }
    setLoading(false)
  }

  const quickLogin = (u: typeof DEMO_USERS[0]) => {
    setEmail(u.email)
    setPassword(u.password)
  }

  return (
    <div className="min-h-screen bg-[#0f1117] flex items-stretch">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-gradient-to-br from-[#1a1d2e] to-[#0f1117] border-r border-[#2a2d3e] p-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Bot size={20} className="text-white" />
          </div>
          <div>
            <div className="text-base font-bold text-white tracking-tight">Advisor AI</div>
            <div className="text-xs text-slate-400">Enterprise Intelligence Platform</div>
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <h1 className="text-4xl font-bold text-white leading-tight mb-4">
              Your intelligent<br />financial co-pilot
            </h1>
            <p className="text-slate-400 leading-relaxed max-w-sm">
              AI-powered portfolio insights, real-time compliance monitoring, and client intelligence — all in one platform.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {FEATURES.map(({ icon: Icon, label, color }) => (
              <div key={label} className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
                <Icon size={18} className={color} />
                <span className="text-sm text-slate-300 font-medium">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-slate-500">All systems operational · v1.0.0</span>
        </div>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Bot size={18} className="text-white" />
            </div>
            <div className="text-base font-bold text-white">Advisor AI</div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
            <p className="text-slate-400 text-sm">Sign in to your advisor dashboard</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Email address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-3.5 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="advisor@wealthfirm.com"
                  className="input pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-3.5 text-slate-500" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input pl-10 pr-10"
                  required
                />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-400">
                <Shield size={14} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email || !password}
              className="btn-primary w-full justify-center py-3 text-base font-semibold"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : 'Sign In'}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-[#2a2d3e]" />
              <span className="text-xs text-slate-600 font-medium">DEMO ACCOUNTS</span>
              <div className="flex-1 h-px bg-[#2a2d3e]" />
            </div>
            <div className="space-y-2">
              {DEMO_USERS.map(u => (
                <button
                  key={u.email}
                  onClick={() => quickLogin(u)}
                  className="w-full flex items-center justify-between p-3 rounded-lg bg-[#1a1d2e] border border-[#2a2d3e] hover:border-indigo-500/40 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
                      {u.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-medium text-white">{u.name}</div>
                      <div className="text-xs text-slate-500">{u.role}</div>
                    </div>
                  </div>
                  <span className="text-xs text-slate-600 group-hover:text-indigo-400 transition-colors">Use →</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
