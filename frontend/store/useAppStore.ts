import { create } from 'zustand'

interface Alert {
  id: string
  type: string
  severity: string
  title: string
  message: string
  timestamp: string
  read: boolean
}

interface AppState {
  advisorId: string
  advisorName: string
  sessionId: string
  alerts: Alert[]
  unreadAlerts: number
  sidebarOpen: boolean

  setAdvisorId: (id: string) => void
  setAdvisorName: (name: string) => void
  addAlert: (alert: Alert) => void
  markAlertRead: (id: string) => void
  clearAlerts: () => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
}

export const useAppStore = create<AppState>((set) => ({
  advisorId: 'adv-001',
  advisorName: 'Sarah Mitchell',
  sessionId: `sess-${Date.now()}`,
  alerts: [],
  unreadAlerts: 0,
  sidebarOpen: true,

  setAdvisorId: (id) => set({ advisorId: id }),
  setAdvisorName: (name) => set({ advisorName: name }),

  addAlert: (alert) =>
    set((state) => ({
      alerts: [alert, ...state.alerts].slice(0, 50),
      unreadAlerts: state.unreadAlerts + (alert.read ? 0 : 1),
    })),

  markAlertRead: (id) =>
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)),
      unreadAlerts: Math.max(0, state.unreadAlerts - 1),
    })),

  clearAlerts: () => set({ alerts: [], unreadAlerts: 0 }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}))
