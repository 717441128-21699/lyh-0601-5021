export function formatDuration(minutes: number | null): string {
  if (minutes === null || minutes === undefined) return '--'
  if (minutes < 60) return `${minutes}分钟`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours < 24) return `${hours}小时${mins > 0 ? mins + '分钟' : ''}`
  const days = Math.floor(hours / 24)
  const remainHours = hours % 24
  return `${days}天${remainHours > 0 ? remainHours + '小时' : ''}`
}

export function formatMoney(amount: number): string {
  return `¥${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatDate(dateStr: string | null, format = 'YYYY-MM-DD HH:mm'): string {
  if (!dateStr) return '--'
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  
  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
}

export function getLevelColor(level: string): string {
  switch (level) {
    case 'VIP': return 'text-amber-600 bg-amber-50 border-amber-200'
    case 'Premium': return 'text-sky-600 bg-sky-50 border-sky-200'
    case 'Standard': return 'text-slate-600 bg-slate-50 border-slate-200'
    default: return 'text-slate-600 bg-slate-50 border-slate-200'
  }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'open': return 'text-red-600 bg-red-50 border-red-200'
    case 'responding': return 'text-amber-600 bg-amber-50 border-amber-200'
    case 'resolved': return 'text-green-600 bg-green-50 border-green-200'
    case 'closed': return 'text-slate-500 bg-slate-50 border-slate-200'
    case 'approved': return 'text-green-600 bg-green-50 border-green-200'
    case 'rejected': return 'text-red-600 bg-red-50 border-red-200'
    case 'pending': return 'text-amber-600 bg-amber-50 border-amber-200'
    case 'escalated': return 'text-red-600 bg-red-50 border-red-200'
    case 'active': return 'text-green-600 bg-green-50 border-green-200'
    case 'expired': return 'text-slate-500 bg-slate-50 border-slate-200'
    case 'draft': return 'text-slate-500 bg-slate-50 border-slate-200'
    default: return 'text-slate-600 bg-slate-50 border-slate-200'
  }
}

export function getStatusText(status: string): string {
  const map: Record<string, string> = {
    open: '待处理',
    responding: '处理中',
    resolved: '已解决',
    closed: '已关闭',
    approved: '已通过',
    rejected: '已驳回',
    pending: '待审批',
    escalated: '已升级',
    active: '生效中',
    expired: '已过期',
    draft: '草稿',
    high: '高',
    medium: '中',
    low: '低',
    response: '响应超时',
    resolution: '解决超时',
    both: '双重超时',
  }
  return map[status] || status
}

export function getLevelText(level: string): string {
  const map: Record<string, string> = {
    VIP: 'VIP',
    Premium: '高级',
    Standard: '标准',
    supervisor: '主管',
    director: '总监',
  }
  return map[level] || level
}
