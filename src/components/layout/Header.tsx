import { Bell, User, Search, RefreshCw } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/utils/format'

export function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  const { alerts, currentUser, syncTickets } = useAppStore()
  const [showNotifications, setShowNotifications] = useState(false)
  const [syncing, setSyncing] = useState(false)

  const handleSync = async () => {
    setSyncing(true)
    await syncTickets()
    setTimeout(() => setSyncing(false), 500)
  }

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-10">
      <div>
        <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="搜索工单、客户..."
            className="w-56 h-9 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-400 transition-all"
          />
        </div>

        <button
          onClick={handleSync}
          className="flex items-center gap-2 px-3 h-9 text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <RefreshCw className={cn('w-4 h-4', syncing && 'animate-spin')} />
          <span className="hidden sm:inline">同步工单</span>
        </button>

        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Bell className="w-5 h-5 text-slate-600" />
            {alerts.filter(a => a.type === 'critical').length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-11 w-80 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-100">
                <h3 className="font-semibold text-slate-800 text-sm">告警通知</h3>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={cn(
                      'px-4 py-3 border-b border-slate-50 hover:bg-slate-50 cursor-pointer',
                      alert.type === 'critical' && 'bg-red-50/50'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        'w-2 h-2 rounded-full mt-1.5 flex-shrink-0',
                        alert.type === 'critical' && 'bg-red-500 animate-pulse',
                        alert.type === 'warning' && 'bg-amber-500',
                        alert.type === 'info' && 'bg-sky-500'
                      )} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">{alert.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{alert.message}</p>
                        <p className="text-xs text-slate-400 mt-1">{formatDate(alert.createdAt)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-slate-700">{currentUser?.name}</p>
            <p className="text-xs text-slate-500">管理员</p>
          </div>
        </div>
      </div>
    </header>
  )
}
