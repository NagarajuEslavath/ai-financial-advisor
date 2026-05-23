'use client'
import { useEffect, useRef, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Bell, X, CheckCheck } from 'lucide-react'
import { SeverityDot } from '@/components/ui'

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000'

export function AlertsPanel() {
  const { alerts, unreadAlerts, addAlert, markAlertRead, clearAlerts } = useAppStore()
  const [open, setOpen] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    // Connect WebSocket for live alerts
    const connect = () => {
      try {
        const ws = new WebSocket(`${WS_URL}/api/alerts/stream`)
        wsRef.current = ws
        ws.onmessage = (e) => {
          try {
            const alert = JSON.parse(e.data)
            addAlert({ ...alert, read: false })
          } catch {}
        }
        ws.onclose = () => setTimeout(connect, 5000) // reconnect
      } catch {
        // WebSocket not available — skip
      }
    }
    connect()
    return () => wsRef.current?.close()
  }, [addAlert])

  return (
    <div className="relative">
      <button
        id="alerts-bell"
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg hover:bg-white/5 transition-colors"
      >
        <Bell size={18} className="text-slate-400" />
        {unreadAlerts > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
            {unreadAlerts > 9 ? '9+' : unreadAlerts}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-10 w-96 bg-[#1a1d2e] border border-[#2a2d3e] rounded-xl shadow-2xl shadow-black/50 z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2d3e]">
            <div className="flex items-center gap-2">
              <Bell size={15} className="text-slate-400" />
              <span className="text-sm font-semibold text-white">Live Alerts</span>
              {unreadAlerts > 0 && (
                <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">{unreadAlerts}</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={clearAlerts} className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1">
                <CheckCheck size={12} /> Clear
              </button>
              <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-slate-300">
                <X size={15} />
              </button>
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto scrollbar-thin">
            {alerts.length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-sm">No alerts yet</div>
            ) : (
              alerts.slice(0, 20).map(a => (
                <button
                  key={a.id}
                  onClick={() => markAlertRead(a.id)}
                  className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-white/5 transition-colors border-b border-[#2a2d3e] last:border-0 text-left ${!a.read ? 'bg-indigo-500/5' : ''}`}
                >
                  <SeverityDot severity={a.severity} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-white truncate">{a.title}</span>
                      {!a.read && <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{a.message}</p>
                    <span className="text-[10px] text-slate-600 mt-1 block">
                      {new Date(a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
