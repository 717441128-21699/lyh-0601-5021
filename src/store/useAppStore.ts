import { create } from 'zustand'
import { Ticket, Violation, FineApproval, SLAContract, DailyReport, MonthlyReport, DashboardStats, AlertItem, CustomerLevel, OperationLog } from '../../shared/types'

interface AppState {
  dashboardStats: DashboardStats | null
  alerts: AlertItem[]
  tickets: Ticket[]
  ticketsTotal: number
  violations: Violation[]
  violationsTotal: number
  approvals: FineApproval[]
  approvalsTotal: number
  contracts: SLAContract[]
  customerLevels: CustomerLevel[]
  dailyReports: DailyReport[]
  monthlyReport: MonthlyReport | null
  logs: OperationLog[]
  logsTotal: number
  loading: Record<string, boolean>
  currentUser: { name: string; role: string } | null

  setLoading: (key: string, value: boolean) => void
  fetchDashboard: () => Promise<void>
  fetchTickets: (page?: number, pageSize?: number, filters?: Record<string, string>) => Promise<void>
  fetchViolations: (page?: number, pageSize?: number) => Promise<void>
  fetchApprovals: (status?: string, page?: number, pageSize?: number) => Promise<void>
  fetchContracts: () => Promise<void>
  fetchCustomerLevels: () => Promise<void>
  fetchDailyReports: (days?: number) => Promise<void>
  fetchMonthlyReport: () => Promise<void>
  fetchLogs: (page?: number, pageSize?: number, module?: string) => Promise<void>
  syncTickets: () => Promise<number>
  generateApprovals: () => Promise<number>
  approveApproval: (id: string, level: string, comment?: string) => Promise<boolean>
  rejectApproval: (id: string, level: string, comment?: string) => Promise<boolean>
  createContract: (data: Partial<SLAContract>) => Promise<SLAContract | null>
  activateContract: (id: string) => Promise<boolean>
}

export const useAppStore = create<AppState>((set, get) => ({
  dashboardStats: null,
  alerts: [],
  tickets: [],
  ticketsTotal: 0,
  violations: [],
  violationsTotal: 0,
  approvals: [],
  approvalsTotal: 0,
  contracts: [],
  customerLevels: [],
  dailyReports: [],
  monthlyReport: null,
  logs: [],
  logsTotal: 0,
  loading: {},
  currentUser: { name: '管理员', role: 'admin' },

  setLoading: (key, value) => set(state => ({
    loading: { ...state.loading, [key]: value }
  })),

  fetchDashboard: async () => {
    set({ loading: { ...get().loading, dashboard: true } })
    try {
      const res = await fetch('/api/reports/dashboard')
      const data = await res.json()
      if (data.success) {
        set({ dashboardStats: data.data.stats, alerts: data.data.alerts })
      }
    } finally {
      set({ loading: { ...get().loading, dashboard: false } })
    }
  },

  fetchTickets: async (page = 1, pageSize = 20, filters = {}) => {
    set({ loading: { ...get().loading, tickets: true } })
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), ...filters })
      const res = await fetch(`/api/tickets?${params}`)
      const data = await res.json()
      if (data.success) {
        set({ tickets: data.data, ticketsTotal: data.total })
      }
    } finally {
      set({ loading: { ...get().loading, tickets: false } })
    }
  },

  fetchViolations: async (page = 1, pageSize = 20) => {
    set({ loading: { ...get().loading, violations: true } })
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
      const res = await fetch(`/api/violations?${params}`)
      const data = await res.json()
      if (data.success) {
        set({ violations: data.data, violationsTotal: data.total })
      }
    } finally {
      set({ loading: { ...get().loading, violations: false } })
    }
  },

  fetchApprovals: async (status = 'all', page = 1, pageSize = 20) => {
    set({ loading: { ...get().loading, approvals: true } })
    try {
      const params = new URLSearchParams({ status, page: String(page), pageSize: String(pageSize) })
      const res = await fetch(`/api/approvals?${params}`)
      const data = await res.json()
      if (data.success) {
        set({ approvals: data.data, approvalsTotal: data.total })
      }
    } finally {
      set({ loading: { ...get().loading, approvals: false } })
    }
  },

  fetchContracts: async () => {
    set({ loading: { ...get().loading, contracts: true } })
    try {
      const res = await fetch('/api/contracts')
      const data = await res.json()
      if (data.success) {
        set({ contracts: data.data })
      }
    } finally {
      set({ loading: { ...get().loading, contracts: false } })
    }
  },

  fetchCustomerLevels: async () => {
    try {
      const res = await fetch('/api/settings/customer-levels')
      const data = await res.json()
      if (data.success) {
        set({ customerLevels: data.data })
      }
    } catch (e) {
      console.error(e)
    }
  },

  fetchDailyReports: async (days = 7) => {
    set({ loading: { ...get().loading, dailyReports: true } })
    try {
      const res = await fetch(`/api/reports/daily?days=${days}`)
      const data = await res.json()
      if (data.success) {
        set({ dailyReports: data.data })
      }
    } finally {
      set({ loading: { ...get().loading, dailyReports: false } })
    }
  },

  fetchMonthlyReport: async () => {
    set({ loading: { ...get().loading, monthlyReport: true } })
    try {
      const res = await fetch('/api/reports/monthly')
      const data = await res.json()
      if (data.success) {
        set({ monthlyReport: data.data })
      }
    } finally {
      set({ loading: { ...get().loading, monthlyReport: false } })
    }
  },

  fetchLogs: async (page = 1, pageSize = 20, module = 'all') => {
    set({ loading: { ...get().loading, logs: true } })
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), module })
      const res = await fetch(`/api/settings/logs?${params}`)
      const data = await res.json()
      if (data.success) {
        set({ logs: data.data, logsTotal: data.total })
      }
    } finally {
      set({ loading: { ...get().loading, logs: false } })
    }
  },

  syncTickets: async () => {
    try {
      const res = await fetch('/api/tickets/sync', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        get().fetchTickets()
        get().fetchDashboard()
        return data.synced
      }
      return 0
    } catch {
      return 0
    }
  },

  generateApprovals: async () => {
    try {
      const res = await fetch('/api/approvals/generate', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        get().fetchApprovals()
        get().fetchDashboard()
        return data.count
      }
      return 0
    } catch {
      return 0
    }
  },

  approveApproval: async (id, level, comment = '') => {
    try {
      const res = await fetch(`/api/approvals/${id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level, approver: get().currentUser?.name, comment }),
      })
      const data = await res.json()
      if (data.success) {
        get().fetchApprovals()
        get().fetchDashboard()
        return true
      }
      return false
    } catch {
      return false
    }
  },

  rejectApproval: async (id, level, comment = '') => {
    try {
      const res = await fetch(`/api/approvals/${id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level, approver: get().currentUser?.name, comment }),
      })
      const data = await res.json()
      if (data.success) {
        get().fetchApprovals()
        get().fetchDashboard()
        return true
      }
      return false
    } catch {
      return false
    }
  },

  createContract: async (data) => {
    try {
      const res = await fetch('/api/contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await res.json()
      if (result.success) {
        get().fetchContracts()
        return result.data
      }
      return null
    } catch {
      return null
    }
  },

  activateContract: async (id) => {
    try {
      const res = await fetch(`/api/contracts/${id}/activate`, { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        get().fetchContracts()
        return true
      }
      return false
    } catch {
      return false
    }
  },
}))
