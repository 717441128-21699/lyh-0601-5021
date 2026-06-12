import { useEffect, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { formatDate, getStatusColor, getStatusText, getLevelColor } from '@/utils/format'
import { Plus, Upload, FileText, Calendar, Clock, DollarSign, CheckCircle, X, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { CustomerLevelCode, SLAContract } from '@shared/types'

export default function Contracts() {
  const { contracts, loading, fetchContracts, createContract, activateContract } = useAppStore()
  const [showUpload, setShowUpload] = useState(false)
  const [newContract, setNewContract] = useState<Partial<SLAContract>>({
    customerName: '',
    customerId: '',
    customerLevel: 'Standard' as CustomerLevelCode,
    responseSla: 60,
    resolutionSla: 480,
    finePerViolation: 500,
    fineMultiplier: 1.2,
    effectiveDate: '',
    expiryDate: '',
  })

  useEffect(() => {
    fetchContracts()
  }, [])

  const handleCreate = () => {
    createContract(newContract)
    setShowUpload(false)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const level = newContract.customerLevel
      setNewContract({
        ...newContract,
        responseSla: level === 'VIP' ? 15 : level === 'Premium' ? 30 : 60,
        resolutionSla: level === 'VIP' ? 120 : level === 'Premium' ? 240 : 480,
        finePerViolation: level === 'VIP' ? 2000 : level === 'Premium' ? 1000 : 500,
      })
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {['全部', '生效中', '已过期', '草稿'].map((tab, i) => (
            <button
              key={tab}
              className={cn(
                'px-4 py-2 text-sm rounded-lg font-medium transition-colors',
                i === 0
                  ? 'bg-sky-50 text-sky-600'
                  : 'text-slate-600 hover:bg-slate-100'
              )}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            <Upload className="w-4 h-4" />
            上传合同
          </button>
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-sky-500 rounded-lg hover:bg-sky-600"
          >
            <Plus className="w-4 h-4" />
            新建合同
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading.contracts ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-5 border border-slate-100 animate-pulse">
              <div className="h-5 bg-slate-100 rounded w-32 mb-3" />
              <div className="h-4 bg-slate-100 rounded w-full mb-2" />
              <div className="h-4 bg-slate-100 rounded w-2/3" />
            </div>
          ))
        ) : (
          contracts.map((contract) => (
            <div
              key={contract.id}
              className="bg-white rounded-xl p-5 border border-slate-100 hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center',
                    contract.status === 'active' ? 'bg-emerald-50' : 'bg-slate-100'
                  )}>
                    <FileText className={cn(
                      'w-5 h-5',
                      contract.status === 'active' ? 'text-emerald-600' : 'text-slate-400'
                    )} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 text-sm">{contract.contractNo}</h3>
                    <span className={cn('px-1.5 py-0.5 text-xs rounded border font-medium', getStatusColor(contract.status))}>
                      {getStatusText(contract.status)}
                    </span>
                  </div>
                </div>
                <button className="p-1.5 text-slate-400 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">客户名称</span>
                  <span className="text-sm font-medium text-slate-700">{contract.customerName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">客户等级</span>
                  <span className={cn('px-2 py-0.5 text-xs rounded border font-medium', getLevelColor(contract.customerLevel))}>
                    {contract.customerLevel}
                  </span>
                </div>
                <div className="h-px bg-slate-100" />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
                      <Clock className="w-3 h-3" />
                      响应SLA
                    </div>
                    <p className="text-sm font-semibold text-slate-700">{contract.responseSla}分钟</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
                      <Clock className="w-3 h-3" />
                      解决SLA
                    </div>
                    <p className="text-sm font-semibold text-slate-700">{contract.resolutionSla}分钟</p>
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
                    <DollarSign className="w-3 h-3" />
                    违规罚款
                  </div>
                  <p className="text-sm font-semibold text-slate-700">¥{contract.finePerViolation} / 次</p>
                </div>
                <div className="h-px bg-slate-100" />
                <div className="flex items-center gap-1 text-slate-400 text-xs">
                  <Calendar className="w-3 h-3" />
                  <span>
                    {formatDate(contract.effectiveDate, 'YYYY-MM-DD')} ~ {formatDate(contract.expiryDate, 'YYYY-MM-DD')}
                  </span>
                </div>
              </div>

              {contract.status === 'draft' && (
                <button
                  onClick={() => activateContract(contract.id)}
                  className="w-full py-2 text-sm text-emerald-600 bg-emerald-50 rounded-lg hover:bg-emerald-100 font-medium transition-colors"
                >
                  <CheckCircle className="w-4 h-4 inline mr-1.5" />
                  激活合同
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {showUpload && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg mx-4 shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-800">新建SLA合同</h3>
              <button
                onClick={() => setShowUpload(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div
                className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-sky-400 hover:bg-sky-50/30 transition-colors cursor-pointer"
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <p className="text-sm text-slate-600 font-medium">点击或拖拽上传合同文件</p>
                <p className="text-xs text-slate-400 mt-1">支持 PDF、Word 格式，系统将自动提取关键条款</p>
                <input
                  id="file-upload"
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileUpload}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-slate-600 font-medium block mb-1.5">客户名称</label>
                  <input
                    type="text"
                    value={newContract.customerName}
                    onChange={(e) => setNewContract({ ...newContract, customerName: e.target.value })}
                    className="w-full h-9 px-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-400"
                    placeholder="请输入客户名称"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-600 font-medium block mb-1.5">客户等级</label>
                  <select
                    value={newContract.customerLevel}
                    onChange={(e) => setNewContract({ ...newContract, customerLevel: e.target.value as any })}
                    className="w-full h-9 px-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  >
                    <option value="VIP">VIP</option>
                    <option value="Premium">高级</option>
                    <option value="Standard">标准</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-slate-600 font-medium block mb-1.5">响应SLA (分钟)</label>
                  <input
                    type="number"
                    value={newContract.responseSla}
                    onChange={(e) => setNewContract({ ...newContract, responseSla: Number(e.target.value) })}
                    className="w-full h-9 px-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-600 font-medium block mb-1.5">解决SLA (分钟)</label>
                  <input
                    type="number"
                    value={newContract.resolutionSla}
                    onChange={(e) => setNewContract({ ...newContract, resolutionSla: Number(e.target.value) })}
                    className="w-full h-9 px-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-600 font-medium block mb-1.5">单次罚款 (元)</label>
                  <input
                    type="number"
                    value={newContract.finePerViolation}
                    onChange={(e) => setNewContract({ ...newContract, finePerViolation: Number(e.target.value) })}
                    className="w-full h-9 px-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-600 font-medium block mb-1.5">累计倍率</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newContract.fineMultiplier}
                    onChange={(e) => setNewContract({ ...newContract, fineMultiplier: Number(e.target.value) })}
                    className="w-full h-9 px-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-600 font-medium block mb-1.5">生效日期</label>
                  <input
                    type="date"
                    value={newContract.effectiveDate}
                    onChange={(e) => setNewContract({ ...newContract, effectiveDate: e.target.value })}
                    className="w-full h-9 px-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-600 font-medium block mb-1.5">到期日期</label>
                  <input
                    type="date"
                    value={newContract.expiryDate}
                    onChange={(e) => setNewContract({ ...newContract, expiryDate: e.target.value })}
                    className="w-full h-9 px-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-400"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100">
              <button
                onClick={() => setShowUpload(false)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleCreate}
                className="px-4 py-2 text-sm text-white bg-sky-500 rounded-lg hover:bg-sky-600 transition-colors"
              >
                创建合同
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
