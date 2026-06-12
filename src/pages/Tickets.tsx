import { useEffect, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { formatDate, formatDuration, getStatusColor, getStatusText, getLevelColor } from '@/utils/format'
import { Search, Filter, ChevronLeft, ChevronRight, Eye, RefreshCw, Clock, CheckCircle, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Tickets() {
  const { tickets, ticketsTotal, loading, fetchTickets, syncTickets } = useAppStore()
  const [page, setPage] = useState(1)
  const [pageSize] = useState(10)
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null)
  const [syncing, setSyncing] = useState(false)

  useEffect(() => {
    fetchTickets(page, pageSize, filters)
  }, [page, pageSize, filters])

  const handleSync = async () => {
    setSyncing(true)
    await syncTickets()
    setTimeout(() => setSyncing(false), 500)
  }

  const totalPages = Math.ceil(ticketsTotal / pageSize)

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="搜索工单号、客户名称..."
              className="w-full h-9 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-400"
            />
          </div>

          <select
            className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">全部状态</option>
            <option value="open">待处理</option>
            <option value="responding">处理中</option>
            <option value="resolved">已解决</option>
            <option value="closed">已关闭</option>
          </select>

          <select
            className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            onChange={(e) => setFilters({ ...filters, customerLevel: e.target.value })}
          >
            <option value="">全部等级</option>
            <option value="VIP">VIP</option>
            <option value="Premium">高级</option>
            <option value="Standard">标准</option>
          </select>

          <select
            className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            onChange={(e) => setFilters({ ...filters, slaCompliant: e.target.value })}
          >
            <option value="">SLA状态</option>
            <option value="true">达标</option>
            <option value="false">违规</option>
          </select>

          <button className="flex items-center gap-2 h-9 px-3 text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100">
            <Filter className="w-4 h-4" />
            高级筛选
          </button>

          <button
            onClick={handleSync}
            className="flex items-center gap-2 h-9 px-4 text-sm text-white bg-sky-500 rounded-lg hover:bg-sky-600 transition-colors"
          >
            <RefreshCw className={cn('w-4 h-4', syncing && 'animate-spin')} />
            同步工单
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-slate-600">工单号</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">标题</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">客户</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">优先级</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">状态</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">创建时间</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">响应时长</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">解决时长</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">SLA</th>
                <th className="text-center px-4 py-3 font-medium text-slate-600">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading.tickets ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(10)].map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-slate-100 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                tickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className={cn(
                      'hover:bg-slate-50 transition-colors cursor-pointer',
                      ticket.slaCompliant === false && 'bg-red-50/30'
                    )}
                    onClick={() => setSelectedTicket(selectedTicket === ticket.id ? null : ticket.id)}
                  >
                    <td className="px-4 py-3 font-mono text-sky-600 font-medium">{ticket.ticketNo}</td>
                    <td className="px-4 py-3 text-slate-700 max-w-[200px] truncate">{ticket.title}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-700">{ticket.customerName}</span>
                        <span className={cn('px-1.5 py-0.5 text-xs rounded border font-medium', getLevelColor(ticket.customerLevel))}>
                          {ticket.customerLevel}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        'w-2 h-2 rounded-full inline-block mr-2',
                        ticket.priority === 'high' && 'bg-red-500',
                        ticket.priority === 'medium' && 'bg-amber-500',
                        ticket.priority === 'low' && 'bg-green-500'
                      )} />
                      {getStatusText(ticket.priority)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn('px-2 py-1 text-xs rounded-full border font-medium', getStatusColor(ticket.status))}>
                        {getStatusText(ticket.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {formatDate(ticket.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDuration(ticket.responseTime)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDuration(ticket.resolutionTime)}
                    </td>
                    <td className="px-4 py-3">
                      {ticket.slaCompliant === null ? (
                        <span className="text-slate-400 text-xs">检测中</span>
                      ) : ticket.slaCompliant ? (
                        <span className="flex items-center gap-1 text-emerald-600 text-xs font-medium">
                          <CheckCircle className="w-3.5 h-3.5" />
                          达标
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-red-600 text-xs font-medium">
                          <XCircle className="w-3.5 h-3.5" />
                          违规
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        className="p-1.5 text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded transition-colors"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedTicket(selectedTicket === ticket.id ? null : ticket.id)
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {selectedTicket && (
          <div className="border-t border-slate-200 bg-slate-50 p-4">
            <TicketDetail ticketId={selectedTicket} />
          </div>
        )}

        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50/50">
          <p className="text-sm text-slate-500">
            共 <span className="font-medium text-slate-700">{ticketsTotal}</span> 条工单
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {[...Array(Math.min(5, totalPages))].map((_, i) => {
              const pageNum = Math.max(1, Math.min(totalPages - 4, page - 2)) + i
              if (pageNum > totalPages) return null
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={cn(
                    'w-8 h-8 flex items-center justify-center rounded-lg text-sm font-medium transition-colors',
                    page === pageNum
                      ? 'bg-sky-500 text-white'
                      : 'text-slate-600 hover:bg-white border border-slate-200'
                  )}
                >
                  {pageNum}
                </button>
              )
            })}
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function TicketDetail({ ticketId }: { ticketId: string }) {
  const { tickets } = useAppStore()
  const ticket = tickets.find(t => t.id === ticketId)

  if (!ticket) return null

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="md:col-span-2 bg-white rounded-lg p-4 border border-slate-200">
        <h4 className="font-semibold text-slate-800 mb-3">工单详情</h4>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <Clock className="w-4 h-4 text-slate-400 mt-0.5" />
            <div>
              <p className="text-sm text-slate-600">问题描述</p>
              <p className="text-sm text-slate-700 mt-1">{ticket.description}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100">
            <div>
              <p className="text-xs text-slate-500">创建时间</p>
              <p className="text-sm text-slate-700">{formatDate(ticket.createdAt)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">首次响应</p>
              <p className="text-sm text-slate-700">{formatDate(ticket.firstResponseAt)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">解决时间</p>
              <p className="text-sm text-slate-700">{formatDate(ticket.resolvedAt)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">SLA状态</p>
              <p className="text-sm">
                {ticket.slaCompliant === true ? (
                  <span className="text-emerald-600 font-medium">达标</span>
                ) : ticket.slaCompliant === false ? (
                  <span className="text-red-600 font-medium">违规 - {ticket.violationType === 'response' ? '响应超时' : ticket.violationType === 'resolution' ? '解决超时' : '双重超时'}</span>
                ) : (
                  <span className="text-slate-500">检测中</span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg p-4 border border-slate-200">
        <h4 className="font-semibold text-slate-800 mb-3">SLA 比对</h4>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-500">响应SLA</span>
            <span className="text-sm font-medium text-slate-700">15分钟</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-500">实际响应</span>
            <span className={cn('text-sm font-medium', ticket.responseTime && ticket.responseTime > 30 ? 'text-red-600' : 'text-emerald-600')}>
              {formatDuration(ticket.responseTime)}
            </span>
          </div>
          <div className="h-px bg-slate-100" />
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-500">解决SLA</span>
            <span className="text-sm font-medium text-slate-700">120分钟</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-500">实际解决</span>
            <span className={cn('text-sm font-medium', ticket.resolutionTime && ticket.resolutionTime > 240 ? 'text-red-600' : 'text-emerald-600')}>
              {formatDuration(ticket.resolutionTime)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
