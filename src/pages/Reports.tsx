import { useEffect, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { formatMoney, formatDuration } from '@/utils/format'
import {
  FileText,
  Download,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Calendar,
  ChevronLeft,
  ChevronRight,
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
  PieChart as RePieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from 'recharts'

export default function Reports() {
  const { dailyReports, monthlyReport, loading, fetchDailyReports, fetchMonthlyReport } = useAppStore()
  const [activeTab, setActiveTab] = useState<'daily' | 'monthly'>('daily')

  useEffect(() => {
    fetchDailyReports(30)
    fetchMonthlyReport()
  }, [])

  const dailyTrend = dailyReports.slice(0, 14).reverse().map(r => ({
    date: r.date.slice(5),
    达标率: r.complianceRate,
    工单量: r.totalTickets,
    违规数: r.violationCount,
  }))

  const violationTypeData = [
    { name: '响应超时', value: 42, color: '#F59E0B' },
    { name: '解决超时', value: 35, color: '#EF4444' },
    { name: '双重超时', value: 23, color: '#8B5CF6' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('daily')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 text-sm rounded-md font-medium transition-all',
              activeTab === 'daily' ? 'bg-white text-sky-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            )}
          >
            <Calendar className="w-4 h-4" />
            日报
          </button>
          <button
            onClick={() => setActiveTab('monthly')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 text-sm rounded-md font-medium transition-all',
              activeTab === 'monthly' ? 'bg-white text-sky-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            )}
          >
            <BarChart3 className="w-4 h-4" />
            月报
          </button>
        </div>

        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">
            <Download className="w-4 h-4" />
            导出Excel
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-sky-500 rounded-lg hover:bg-sky-600">
            <FileText className="w-4 h-4" />
            导出PDF
          </button>
        </div>
      </div>

      {activeTab === 'daily' ? (
        <DailyReportView dailyReports={dailyReports} dailyTrend={dailyTrend} violationTypeData={violationTypeData} loading={loading.dailyReports} />
      ) : (
        <MonthlyReportView monthlyReport={monthlyReport} loading={loading.monthlyReport} />
      )}
    </div>
  )
}

function DailyReportView({ dailyReports, dailyTrend, violationTypeData, loading }: {
  dailyReports: any[]
  dailyTrend: any[]
  violationTypeData: any[]
  loading: boolean
}) {
  const todayData = dailyReports[0]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="总工单量" value={todayData?.totalTickets || 0} icon={BarChart3} color="sky" />
        <StatCard title="SLA达标率" value={`${todayData?.complianceRate || 0}%`} icon={TrendingUp} color="green" />
        <StatCard title="平均响应时长" value={formatDuration(todayData?.avgResponseTime)} icon={Calendar} color="amber" />
        <StatCard title="平均解决时长" value={formatDuration(todayData?.avgResolutionTime)} icon={PieChart} color="violet" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-800 mb-4">达标率趋势</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrend} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} domain={[60, 100]} />
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                <Area type="monotone" dataKey="达标率" stroke="#0EA5E9" strokeWidth={2} fill="url(#colorRate)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-800 mb-4">违规类型分布</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie data={violationTypeData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                  {violationTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
              </RePieChart>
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

      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-semibold text-slate-800 mb-4">客户达标情况</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-slate-600">客户名称</th>
                <th className="text-center px-4 py-3 font-medium text-slate-600">工单量</th>
                <th className="text-center px-4 py-3 font-medium text-slate-600">违规数</th>
                <th className="text-center px-4 py-3 font-medium text-slate-600">达标率</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 w-48">趋势</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {todayData?.byCustomer?.map((customer: any, idx: number) => (
                <tr key={customer.customerId} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-700">
                    <span className="w-5 h-5 inline-flex items-center justify-center bg-slate-100 rounded-full text-xs text-slate-500 mr-2">
                      {idx + 1}
                    </span>
                    {customer.customerName}
                  </td>
                  <td className="px-4 py-3 text-center text-slate-600">{customer.totalTickets}</td>
                  <td className="px-4 py-3 text-center text-red-600 font-medium">{customer.violationCount}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn(
                      'font-medium',
                      customer.complianceRate >= 95 ? 'text-emerald-600' :
                      customer.complianceRate >= 85 ? 'text-amber-600' : 'text-red-600'
                    )}>
                      {customer.complianceRate}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          customer.complianceRate >= 95 ? 'bg-emerald-500' :
                          customer.complianceRate >= 85 ? 'bg-amber-500' : 'bg-red-500'
                        )}
                        style={{ width: `${customer.complianceRate}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function MonthlyReportView({ monthlyReport, loading }: { monthlyReport: any | null; loading: boolean }) {
  if (!monthlyReport) {
    return (
      <div className="bg-white rounded-xl p-10 text-center text-slate-500">
        加载中...
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-r from-sky-500 to-blue-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">2025年6月 SLA服务报告</h3>
            <p className="text-sky-100 text-sm mt-1">月度服务质量汇总与绩效分析</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold">{monthlyReport.complianceRate}%</p>
            <p className="text-sky-200 text-sm">整体达标率</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500">总工单量</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{monthlyReport.totalTickets}</p>
          <div className="flex items-center gap-1 mt-2 text-xs">
            {monthlyReport.comparedToLastMonth.ticketCountDelta > 0 ? (
              <TrendingUp className="w-3.5 h-3.5 text-red-500" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-emerald-500" />
            )}
            <span className={monthlyReport.comparedToLastMonth.ticketCountDelta > 0 ? 'text-red-500' : 'text-emerald-500'}>
              {Math.abs(monthlyReport.comparedToLastMonth.ticketCountDelta)}%
            </span>
            <span className="text-slate-400">较上月</span>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500">罚款总额</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{formatMoney(monthlyReport.totalFineAmount)}</p>
          <div className="flex items-center gap-1 mt-2 text-xs">
            {monthlyReport.comparedToLastMonth.fineAmountDelta < 0 ? (
              <TrendingDown className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <TrendingUp className="w-3.5 h-3.5 text-red-500" />
            )}
            <span className={monthlyReport.comparedToLastMonth.fineAmountDelta < 0 ? 'text-emerald-500' : 'text-red-500'}>
              {Math.abs(monthlyReport.comparedToLastMonth.fineAmountDelta)}%
            </span>
            <span className="text-slate-400">较上月</span>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500">平均响应时长</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{formatDuration(monthlyReport.avgResponseTime)}</p>
          <div className="flex items-center gap-1 mt-2 text-xs">
            <TrendingDown className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-emerald-500">12.5%</span>
            <span className="text-slate-400">较上月</span>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500">补偿积分</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{monthlyReport.totalCompensationPoints.toLocaleString()}</p>
          <div className="flex items-center gap-1 mt-2 text-xs">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-emerald-500">8.3%</span>
            <span className="text-slate-400">较上月</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-semibold text-slate-800 mb-4">月度达标率趋势</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyReport.dailyTrend} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="date"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => v.slice(5)}
              />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} domain={[70, 100]} />
              <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
              <Line type="monotone" dataKey="达标率" stroke="#0EA5E9" strokeWidth={2} dot={false} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-semibold text-slate-800 mb-4">客户绩效排名</h3>
        <div className="space-y-3">
          {monthlyReport.customerRankings.map((customer: any) => (
            <div key={customer.customerId} className="flex items-center gap-4 p-3 rounded-lg hover:bg-slate-50">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm',
                customer.rank === 1 && 'bg-amber-100 text-amber-600',
                customer.rank === 2 && 'bg-slate-100 text-slate-600',
                customer.rank === 3 && 'bg-orange-100 text-orange-600',
                customer.rank > 3 && 'bg-slate-50 text-slate-500'
              )}>
                {customer.rank}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-slate-700">{customer.customerName}</span>
                  <span className={cn(
                    'font-semibold',
                    customer.complianceRate >= 95 ? 'text-emerald-600' :
                    customer.complianceRate >= 85 ? 'text-amber-600' : 'text-red-600'
                  )}>
                    {customer.complianceRate}%
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      customer.complianceRate >= 95 ? 'bg-emerald-500' :
                      customer.complianceRate >= 85 ? 'bg-amber-500' : 'bg-red-500'
                    )}
                    style={{ width: `${customer.complianceRate}%` }}
                  />
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-500">{customer.violationCount} 次违规</p>
                <p className="text-xs text-slate-400">{customer.customerLevel}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon: Icon, color }: {
  title: string
  value: string | number
  icon: React.ElementType
  color: 'sky' | 'green' | 'amber' | 'violet'
}) {
  const colors = {
    sky: 'from-sky-500 to-blue-600',
    green: 'from-emerald-500 to-green-600',
    amber: 'from-amber-500 to-orange-600',
    violet: 'from-violet-500 to-purple-600',
  }

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <div className={cn('w-9 h-9 rounded-lg bg-gradient-to-br flex items-center justify-center', colors[color])}>
          <Icon className="w-4 h-4 text-white" />
        </div>
      </div>
      <p className="text-2xl font-bold text-slate-800 mt-2">{value}</p>
    </div>
  )
}
