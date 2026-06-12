import { useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { formatMoney, formatDuration } from '@/utils/format'
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  CheckCircle2,
  DollarSign,
  FileWarning,
  BarChart3,
  Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'

export default function Dashboard() {
  const {
    dashboardStats,
    dailyReports,
    alerts,
    monthlyReport,
    loading,
    fetchDashboard,
    fetchDailyReports,
    fetchMonthlyReport,
  } = useAppStore()

  useEffect(() => {
    fetchDashboard()
    fetchDailyReports(14)
    fetchMonthlyReport()
  }, [])

  const stats = dashboardStats
  const trendData = dailyReports.slice(0, 14).reverse().map(r => ({
    date: r.date.slice(5),
    达标率: r.complianceRate,
    违规数: r.violationCount,
  }))

  const violationTypeData = [
    { name: '响应超时', value: 42, color: '#F59E0B' },
    { name: '解决超时', value: 35, color: '#EF4444' },
    { name: '双重超时', value: 23, color: '#8B5CF6' },
  ]

  const customerRankData = monthlyReport?.customerRankings.slice(0, 5).map((c, i) => ({
    name: c.customerName.slice(0, 4),
    达标率: c.complianceRate,
    rank: i + 1,
  })) || []

  const StatCard = ({
    title,
    value,
    icon: Icon,
    trend,
    trendUp,
    color = 'sky',
    subtitle,
  }: {
    title: string
    value: string | number
    icon: React.ElementType
    trend?: string
    trendUp?: boolean
    color?: 'sky' | 'green' | 'amber' | 'red' | 'purple'
    subtitle?: string
  }) => {
    const colorClasses = {
      sky: 'from-sky-500 to-blue-600',
      green: 'from-emerald-500 to-green-600',
      amber: 'from-amber-500 to-orange-600',
      red: 'from-red-500 to-rose-600',
      purple: 'from-violet-500 to-purple-600',
    }

    return (
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">{title}</p>
            <p className="text-2xl font-bold text-slate-800 mt-2">{value}</p>
            {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
          </div>
          <div className={cn(
            'w-11 h-11 rounded-xl bg-gradient-to-br flex items-center justify-center',
            colorClasses[color]
          )}>
            <Icon className="w-5 h-5 text-white" />
          </div>
        </div>
        {trend && (
          <div className="flex items-center gap-1 mt-3 pt-3 border-t border-slate-50">
            {trendUp ? (
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-red-500" />
            )}
            <span className={cn('text-xs font-medium', trendUp ? 'text-emerald-600' : 'text-red-500')}>
              {trend}
            </span>
            <span className="text-xs text-slate-400">较上周</span>
          </div>
        )}
      </div>
    )
  }

  if (loading.dashboard || !stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl p-5 h-32 animate-pulse">
            <div className="h-4 bg-slate-100 rounded w-20 mb-3" />
            <div className="h-8 bg-slate-100 rounded w-24" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="SLA达标率"
          value={`${stats.complianceRate}%`}
          icon={CheckCircle2}
          trend="+2.3%"
          trendUp
          color="green"
          subtitle="本月累计"
        />
        <StatCard
          title="今日违规"
          value={stats.todayViolations}
          icon={AlertTriangle}
          trend="-15%"
          trendUp={false}
          color="amber"
          subtitle="较昨日"
        />
        <StatCard
          title="待审批"
          value={stats.pendingApprovals}
          icon={FileWarning}
          color="red"
          subtitle="罚款建议单"
        />
        <StatCard
          title="本月罚款总额"
          value={formatMoney(stats.monthlyFineAmount)}
          icon={DollarSign}
          trend="-8.5%"
          trendUp={false}
          color="purple"
          subtitle="已审批通过"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800">SLA达标率趋势</h3>
            <div className="flex gap-2">
              {['7天', '14天', '30天'].map((tab) => (
                <button
                  key={tab}
                  className={cn(
                    'px-3 py-1 text-xs rounded-md font-medium transition-colors',
                    tab === '14天'
                      ? 'bg-sky-50 text-sky-600'
                      : 'text-slate-500 hover:text-slate-700'
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} domain={[60, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="达标率"
                  stroke="#0EA5E9"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#0EA5E9' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-800 mb-4">违规类型分布</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={violationTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {violationTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {violationTypeData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-600">{item.name}</span>
                </div>
                <span className="font-medium text-slate-700">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-800 mb-4">客户达标率排行</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={customerRankData} layout="vertical" margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} width={60} />
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                <Bar dataKey="达标率" fill="#0EA5E9" radius={[0, 6, 6, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800">实时告警</h3>
            <span className="px-2 py-0.5 text-xs bg-red-50 text-red-600 rounded-full font-medium">
              {alerts.filter(a => a.type === 'critical').length} 条严重
            </span>
          </div>
          <div className="space-y-3">
            {alerts.slice(0, 4).map((alert) => (
              <div
                key={alert.id}
                className={cn(
                  'p-3 rounded-lg border transition-all cursor-pointer hover:shadow-sm',
                  alert.type === 'critical' && 'bg-red-50/50 border-red-100',
                  alert.type === 'warning' && 'bg-amber-50/50 border-amber-100',
                  alert.type === 'info' && 'bg-sky-50/50 border-sky-100'
                )}
              >
                <div className="flex items-start gap-2.5">
                  <Zap className={cn(
                    'w-4 h-4 mt-0.5 flex-shrink-0',
                    alert.type === 'critical' && 'text-red-500',
                    alert.type === 'warning' && 'text-amber-500',
                    alert.type === 'info' && 'text-sky-500'
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 line-clamp-1">{alert.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{alert.message}</p>
                    <p className="text-xs text-slate-400 mt-1.5">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {formatTimeAgo(alert.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-4 py-2 text-sm text-sky-600 hover:text-sky-700 font-medium">
            查看全部告警 →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
              <Clock className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">平均响应时长</p>
              <p className="text-xl font-bold text-slate-800">
                {formatDuration(stats.avgResponseTime)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-sky-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">平均解决时长</p>
              <p className="text-xl font-bold text-slate-800">
                {formatDuration(stats.avgResolutionTime)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-violet-50 flex items-center justify-center">
              <FileWarning className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">重大告警</p>
              <p className="text-xl font-bold text-slate-800">{stats.criticalAlerts} 条</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function formatTimeAgo(dateStr: string): string {
  const now = new Date().getTime()
  const date = new Date(dateStr).getTime()
  const diff = now - date
  
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  return `${days}天前`
}
