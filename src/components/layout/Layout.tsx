import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { useLocation } from 'react-router-dom'

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: '监控仪表盘', subtitle: '实时掌握SLA服务质量与违规情况' },
  '/tickets': { title: '工单管理', subtitle: '查看和管理所有工单及SLA达标情况' },
  '/contracts': { title: 'SLA合同管理', subtitle: '管理客户服务水平协议与监控规则' },
  '/approvals': { title: '审批中心', subtitle: '处理罚款建议单与审批流程' },
  '/reports': { title: '报告中心', subtitle: '查看和导出SLA达标率报告' },
  '/settings': { title: '系统设置', subtitle: '配置客户等级、规则与操作日志' },
}

export function Layout() {
  const location = useLocation()
  const currentPage = pageTitles[location.pathname] || { title: 'SLA监控系统', subtitle: '' }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <div className="ml-60">
        <Header title={currentPage.title} subtitle={currentPage.subtitle} />
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
