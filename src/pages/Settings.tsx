import { useEffect, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { formatDate } from '@/utils/format'
import { Settings as SettingsIcon, Users, Bell, Shield, Clock, DollarSign, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Settings() {
  const [activeTab, setActiveTab] = useState('levels')
  const { customerLevels, logs, logsTotal, loading, fetchCustomerLevels, fetchLogs } = useAppStore()
  const [logPage, setLogPage] = useState(1)
  const [logModule, setLogModule] = useState('all')

  useEffect(() => {
    fetchCustomerLevels()
  }, [])

  useEffect(() => {
    fetchLogs(logPage, 10, logModule)
  }, [logPage, logModule])

  const settingsTabs = [
    { key: 'levels', label: '客户等级', icon: Users },
    { key: 'notifications', label: '通知设置', icon: Bell },
    { key: 'security', label: '安全设置', icon: Shield },
    { key: 'logs', label: '操作日志', icon: Clock },
  ]

  const modules = ['all', '工单管理', 'SLA合同管理', '审批中心', '报告中心', '系统设置']

  return (
    <div className="flex gap-4">
      <div className="w-56 flex-shrink-0">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <SettingsIcon className="w-4 h-4" />
              系统设置
            </h3>
          </div>
          <nav className="p-2">
            {settingsTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  activeTab === tab.key
                    ? 'bg-sky-50 text-sky-600'
                    : 'text-slate-600 hover:bg-slate-50'
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100" />
              </button>
            ))}
          </nav>
        </div>
      </div>

      <div className="flex-1">
        {activeTab === 'levels' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-semibold text-slate-800">客户等级配置</h3>
                <p className="text-sm text-slate-500 mt-1">配置不同等级客户的SLA阈值和罚款规则</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {customerLevels.map((level) => (
                <div
                  key={level.id}
                  className="border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className={cn(
                      'w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold',
                      level.code === 'VIP' && 'bg-gradient-to-br from-amber-400 to-orange-500 text-white',
                      level.code === 'Premium' && 'bg-gradient-to-br from-sky-400 to-blue-500 text-white',
                      level.code === 'Standard' && 'bg-gradient-to-br from-slate-400 to-slate-500 text-white'
                    )}>
                      {level.code[0]}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800">{level.name}</h4>
                      <p className="text-xs text-slate-500">{level.code}</p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-500 mb-4">{level.description}</p>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        响应SLA
                      </span>
                      <span className="text-sm font-medium text-slate-700">{level.responseSla} 分钟</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        解决SLA
                      </span>
                      <span className="text-sm font-medium text-slate-700">{level.resolutionSla} 分钟</span>
                    </div>
                    <div className="h-px bg-slate-100" />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 flex items-center gap-1.5">
                        <DollarSign className="w-3.5 h-3.5" />
                        基础罚款
                      </span>
                      <span className="text-sm font-medium text-slate-700">¥{level.fineBase}/次</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">累计步长</span>
                      <span className="text-sm font-medium text-slate-700">{level.fineMultiplierStep}x</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">最大倍率</span>
                      <span className="text-sm font-medium text-slate-700">{level.maxFineMultiplier}x</span>
                    </div>
                  </div>

                  <button className="w-full mt-4 py-2 text-sm text-sky-600 bg-sky-50 rounded-lg hover:bg-sky-100 font-medium transition-colors">
                    编辑配置
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <div className="mb-6">
              <h3 className="font-semibold text-slate-800">通知设置</h3>
              <p className="text-sm text-slate-500 mt-1">配置告警通知和审批提醒方式</p>
            </div>

            <div className="space-y-4">
              {[
                { title: '违规告警通知', desc: '当检测到SLA违规时发送通知', defaultChecked: true },
                { title: '审批提醒', desc: '有待审批的罚款单时发送提醒', defaultChecked: true },
                { title: '审批超时提醒', desc: '审批单即将超48小时时发送提醒', defaultChecked: true },
                { title: '日报推送', desc: '每日自动推送SLA达标日报', defaultChecked: false },
                { title: '月报推送', desc: '每月初自动推送SLA月度报告', defaultChecked: true },
                { title: '重大违规告警', desc: '连续3天达标率低于80%时推送企业微信群', defaultChecked: true },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                  <div>
                    <p className="font-medium text-slate-700">{item.title}</p>
                    <p className="text-sm text-slate-500 mt-0.5">{item.desc}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked={item.defaultChecked} className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sky-500"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <div className="mb-6">
              <h3 className="font-semibold text-slate-800">安全设置</h3>
              <p className="text-sm text-slate-500 mt-1">系统安全相关配置</p>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-xl">
                <p className="font-medium text-slate-700">审批金额阈值</p>
                <div className="grid grid-cols-2 gap-4 mt-3">
                  <div>
                    <label className="text-sm text-slate-500 block mb-1">主管审批上限 (元)</label>
                    <input type="number" defaultValue={5000} className="w-full h-9 px-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20" />
                  </div>
                  <div>
                    <label className="text-sm text-slate-500 block mb-1">总监审批上限 (元)</label>
                    <input type="number" defaultValue={20000} className="w-full h-9 px-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20" />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl">
                <p className="font-medium text-slate-700">自动升级设置</p>
                <div className="mt-3">
                  <label className="text-sm text-slate-500 block mb-1">审批超时时间 (小时)</label>
                  <input type="number" defaultValue={48} className="w-40 h-9 px-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20" />
                  <p className="text-xs text-slate-400 mt-1">超时后自动升级至上级并发送短信催办</p>
                </div>
              </div>

              <button className="px-4 py-2 text-sm text-white bg-sky-500 rounded-lg hover:bg-sky-600">
                保存设置
              </button>
            </div>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-800">操作日志</h3>
                <p className="text-sm text-slate-500 mt-1">系统所有操作记录</p>
              </div>
              <select
                value={logModule}
                onChange={(e) => setLogModule(e.target.value)}
                className="h-9 px-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              >
                {modules.map((m) => (
                  <option key={m} value={m}>{m === 'all' ? '全部模块' : m}</option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">操作时间</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">操作人</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">模块</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">操作</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">详情</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">IP地址</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{formatDate(log.createdAt)}</td>
                      <td className="px-4 py-3 font-medium text-slate-700">{log.userName}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 text-xs bg-sky-50 text-sky-600 rounded-full">{log.module}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{log.action}</td>
                      <td className="px-4 py-3 text-slate-500 max-w-xs truncate">{log.detail}</td>
                      <td className="px-4 py-3 text-slate-400 font-mono text-xs">{log.ip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50/50">
              <p className="text-sm text-slate-500">共 {logsTotal} 条记录</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setLogPage(Math.max(1, logPage - 1))}
                  disabled={logPage === 1}
                  className="px-3 py-1.5 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-white disabled:opacity-50"
                >
                  上一页
                </button>
                <span className="px-3 py-1.5 text-sm text-slate-600">{logPage}</span>
                <button
                  onClick={() => setLogPage(logPage + 1)}
                  className="px-3 py-1.5 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-white"
                >
                  下一页
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
