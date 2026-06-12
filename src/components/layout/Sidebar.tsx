import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Ticket,
  FileText,
  CheckSquare,
  BarChart3,
  Settings,
  ShieldAlert,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { path: '/dashboard', label: '监控仪表盘', icon: LayoutDashboard },
  { path: '/tickets', label: '工单管理', icon: Ticket },
  { path: '/contracts', label: 'SLA合同管理', icon: FileText },
  { path: '/approvals', label: '审批中心', icon: CheckSquare },
  { path: '/reports', label: '报告中心', icon: BarChart3 },
  { path: '/settings', label: '系统设置', icon: Settings },
]

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 bottom-0 w-60 bg-slate-900 text-slate-200 flex flex-col z-20">
      <div className="h-16 flex items-center px-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white text-base tracking-wide">SLA Monitor</h1>
            <p className="text-xs text-slate-400">服务水平监控系统</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-4 px-3 overflow-y-auto">
        <div className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-sky-500/15 text-sky-400 border-l-2 border-sky-400'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                )
              }
            >
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="text-xs text-slate-500 text-center">
          v1.0.0 · © 2025
        </div>
      </div>
    </aside>
  )
}
