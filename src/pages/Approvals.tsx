import { useEffect, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { formatDate, formatMoney, getStatusColor, getStatusText, getLevelColor, getLevelText } from '@/utils/format'
import { CheckCircle, XCircle, Clock, FileWarning, ChevronDown, ChevronUp, User, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Approvals() {
  const { approvals, approvalsTotal, loading, fetchApprovals, approveApproval, rejectApproval, generateApprovals } = useAppStore()
  const [activeTab, setActiveTab] = useState('pending')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [selectedApproval, setSelectedApproval] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    fetchApprovals(activeTab)
  }, [activeTab])

  const handleGenerate = async () => {
    setGenerating(true)
    await generateApprovals()
    setTimeout(() => setGenerating(false), 500)
  }

  const handleApprove = (id: string, level: string) => {
    approveApproval(id, level)
  }

  const handleReject = () => {
    if (selectedApproval) {
      const approval = approvals.find(a => a.id === selectedApproval)
      const level = approval?.currentLevel || 'supervisor'
      rejectApproval(selectedApproval, level, rejectReason)
      setShowRejectModal(false)
      setRejectReason('')
      setSelectedApproval(null)
    }
  }

  const tabs = [
    { key: 'all', label: '全部', count: approvalsTotal },
    { key: 'pending', label: '待我审批', count: approvals.filter(a => a.status === 'pending' || a.status === 'escalated').length },
    { key: 'approved', label: '已通过', count: approvals.filter(a => a.status === 'approved').length },
    { key: 'rejected', label: '已驳回', count: approvals.filter(a => a.status === 'rejected').length },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'px-4 py-1.5 text-sm rounded-md font-medium transition-all',
                activeTab === tab.key
                  ? 'bg-white text-sky-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              )}
            >
              {tab.label}
              <span className={cn(
                'ml-1.5 px-1.5 py-0.5 text-xs rounded-full',
                activeTab === tab.key ? 'bg-sky-100 text-sky-600' : 'bg-slate-200 text-slate-600'
              )}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
        <button
          onClick={handleGenerate}
          className={cn(
            'flex items-center gap-2 px-4 py-2 text-sm text-white bg-sky-500 rounded-lg hover:bg-sky-600 transition-colors',
            generating && 'opacity-70 cursor-not-allowed'
          )}
        >
          <FileWarning className={cn('w-4 h-4', generating && 'animate-spin')} />
          生成罚款单
        </button>
      </div>

      <div className="space-y-3">
        {loading.approvals ? (
          [...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-5 border border-slate-100 animate-pulse">
              <div className="flex justify-between items-center mb-3">
                <div className="h-5 bg-slate-100 rounded w-32" />
                <div className="h-6 bg-slate-100 rounded w-20" />
              </div>
              <div className="h-4 bg-slate-100 rounded w-full" />
            </div>
          ))
        ) : (
          approvals.map((approval) => (
            <div
              key={approval.id}
              className="bg-white rounded-xl border border-slate-100 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div
                className="p-5 cursor-pointer"
                onClick={() => setExpandedId(expandedId === approval.id ? null : approval.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      'w-12 h-12 rounded-xl flex items-center justify-center',
                      approval.status === 'approved' ? 'bg-emerald-50' :
                      approval.status === 'rejected' ? 'bg-red-50' :
                      approval.status === 'escalated' ? 'bg-red-50' : 'bg-amber-50'
                    )}>
                      <FileWarning className={cn(
                        'w-6 h-6',
                        approval.status === 'approved' ? 'text-emerald-500' :
                        approval.status === 'rejected' ? 'text-red-500' :
                        approval.status === 'escalated' ? 'text-red-500' : 'text-amber-500'
                      )} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-slate-800">{approval.approvalNo}</h3>
                        {approval.status === 'escalated' && (
                          <span className="flex items-center gap-1 px-2 py-0.5 text-xs bg-red-100 text-red-600 rounded-full font-medium animate-pulse">
                            <AlertTriangle className="w-3 h-3" />
                            已升级
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-sm text-slate-500">{approval.customerName}</span>
                        <span className={cn('px-1.5 py-0.5 text-xs rounded border font-medium', getLevelColor(approval.customerLevel))}>
                          {approval.customerLevel}
                        </span>
                        <span className="text-sm text-slate-400">·</span>
                        <span className="text-sm text-slate-500">{approval.violationCount} 次违规</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-xs text-slate-500">罚款金额</p>
                      <p className="text-xl font-bold text-slate-800">{formatMoney(approval.fineAmount)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">当前审批</p>
                      <p className="text-sm font-medium text-slate-700">{getLevelText(approval.currentLevel)}</p>
                    </div>
                    <span className={cn('px-3 py-1 text-sm rounded-full border font-medium', getStatusColor(approval.status))}>
                      {getStatusText(approval.status)}
                    </span>
                    {expandedId === approval.id ? (
                      <ChevronUp className="w-5 h-5 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                </div>

                {(approval.status === 'pending' || approval.status === 'escalated') && (
                  <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-100">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedApproval(approval.id)
                        setShowRejectModal(true)
                      }}
                      className="px-4 py-2 text-sm text-red-600 bg-red-50 rounded-lg hover:bg-red-100 font-medium transition-colors"
                    >
                      <XCircle className="w-4 h-4 inline mr-1.5" />
                      驳回
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleApprove(approval.id, approval.currentLevel)
                      }}
                      className="px-4 py-2 text-sm text-white bg-emerald-500 rounded-lg hover:bg-emerald-600 font-medium transition-colors"
                    >
                      <CheckCircle className="w-4 h-4 inline mr-1.5" />
                      通过
                    </button>
                  </div>
                )}
              </div>

              {expandedId === approval.id && (
                <div className="px-5 pb-5 border-t border-slate-100 bg-slate-50/50">
                  <div className="pt-4 space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-slate-700 mb-3">审批流程</h4>
                      <div className="flex items-center gap-2">
                        {approval.approvalRecords.map((record, idx) => (
                          <div key={record.id} className="flex items-center">
                            <div className="flex flex-col items-center">
                              <div className={cn(
                                'w-8 h-8 rounded-full flex items-center justify-center border-2',
                                record.action === 'approved' && 'bg-emerald-500 border-emerald-500 text-white',
                                record.action === 'rejected' && 'bg-red-500 border-red-500 text-white',
                                record.action === 'pending' && 'bg-white border-slate-300 text-slate-400'
                              )}>
                                {record.action === 'approved' && <CheckCircle className="w-4 h-4" />}
                                {record.action === 'rejected' && <XCircle className="w-4 h-4" />}
                                {record.action === 'pending' && <Clock className="w-4 h-4" />}
                              </div>
                              <p className="text-xs text-slate-600 mt-1.5 font-medium">{getLevelText(record.level)}</p>
                              <p className="text-xs text-slate-400 mt-0.5">
                                {record.approvedAt ? formatDate(record.approvedAt, 'MM-DD HH:mm') : '待审批'}
                              </p>
                            </div>
                            {idx < approval.approvalRecords.length - 1 && (
                              <div className={cn(
                                'w-12 h-0.5 mx-2 mb-6',
                                record.action === 'approved' ? 'bg-emerald-400' : 'bg-slate-200'
                              )} />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-slate-700 mb-2">关联违规记录</h4>
                      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="text-left px-3 py-2 font-medium text-slate-600 text-xs">工单号</th>
                              <th className="text-left px-3 py-2 font-medium text-slate-600 text-xs">违规类型</th>
                              <th className="text-left px-3 py-2 font-medium text-slate-600 text-xs">SLA阈值</th>
                              <th className="text-left px-3 py-2 font-medium text-slate-600 text-xs">实际值</th>
                              <th className="text-left px-3 py-2 font-medium text-slate-600 text-xs">超出</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {approval.violations.map((v) => (
                              <tr key={v.id}>
                                <td className="px-3 py-2 font-mono text-sky-600 text-xs">{v.ticketNo}</td>
                                <td className="px-3 py-2 text-slate-600 text-xs">{getStatusText(v.violationType)}</td>
                                <td className="px-3 py-2 text-slate-500 text-xs">{v.slaThreshold}分钟</td>
                                <td className="px-3 py-2 text-red-600 text-xs font-medium">{v.actualValue}分钟</td>
                                <td className="px-3 py-2 text-red-500 text-xs">+{v.exceedAmount}分钟</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {approval.approvalRecords.some(r => r.comment) && (
                      <div>
                        <h4 className="text-sm font-medium text-slate-700 mb-2">审批意见</h4>
                        <div className="space-y-2">
                          {approval.approvalRecords.filter(r => r.comment).map((record) => (
                            <div key={record.id} className="flex items-start gap-2 p-3 bg-white rounded-lg border border-slate-200">
                              <div className="w-7 h-7 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
                                <User className="w-3.5 h-3.5 text-sky-600" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-slate-700">{record.approver}</span>
                                  <span className="text-xs text-slate-400">{getLevelText(record.level)}</span>
                                  <span className="text-xs text-slate-400">·</span>
                                  <span className="text-xs text-slate-400">{formatDate(record.approvedAt)}</span>
                                </div>
                                <p className="text-sm text-slate-600 mt-1">{record.comment}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-md mx-4 shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-800">驳回审批</h3>
            </div>
            <div className="p-5">
              <label className="text-sm text-slate-600 font-medium block mb-2">驳回原因</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full h-28 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 resize-none"
                placeholder="请输入驳回原因..."
              />
            </div>
            <div className="flex justify-end gap-3 px-5 py-4 border-t border-slate-100">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                取消
              </button>
              <button
                onClick={handleReject}
                className="px-4 py-2 text-sm text-white bg-red-500 rounded-lg hover:bg-red-600"
              >
                确认驳回
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
