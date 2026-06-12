import {
  Ticket,
  Violation,
  FineApproval,
  SLAContract,
  CustomerLevel,
  DailyReport,
  MonthlyReport,
  OperationLog,
  AlertItem,
  CustomerLevelCode,
  ViolationType,
} from '../../shared/types';

export const customerLevels: CustomerLevel[] = [
  {
    id: 'level_vip',
    name: 'VIP客户',
    code: 'VIP',
    description: '最高优先级客户，提供7x24小时专属服务',
    responseSla: 15,
    resolutionSla: 120,
    fineBase: 2000,
    fineMultiplierStep: 0.5,
    maxFineMultiplier: 5,
  },
  {
    id: 'level_premium',
    name: '高级客户',
    code: 'Premium',
    description: '重要客户，提供工作日优先响应服务',
    responseSla: 30,
    resolutionSla: 240,
    fineBase: 1000,
    fineMultiplierStep: 0.3,
    maxFineMultiplier: 3,
  },
  {
    id: 'level_standard',
    name: '标准客户',
    code: 'Standard',
    description: '普通客户，提供标准工作日服务',
    responseSla: 60,
    resolutionSla: 480,
    fineBase: 500,
    fineMultiplierStep: 0.2,
    maxFineMultiplier: 2,
  },
];

const customers = [
  { id: 'c001', name: '华为技术有限公司', level: 'VIP' as CustomerLevelCode },
  { id: 'c002', name: '阿里巴巴集团', level: 'VIP' as CustomerLevelCode },
  { id: 'c003', name: '腾讯科技', level: 'Premium' as CustomerLevelCode },
  { id: 'c004', name: '字节跳动', level: 'Premium' as CustomerLevelCode },
  { id: 'c005', name: '美团点评', level: 'Standard' as CustomerLevelCode },
  { id: 'c006', name: '京东集团', level: 'Premium' as CustomerLevelCode },
  { id: 'c007', name: '小米科技', level: 'Standard' as CustomerLevelCode },
  { id: 'c008', name: '网易公司', level: 'Standard' as CustomerLevelCode },
];

const ticketTitles = [
  '系统登录异常，无法正常访问',
  '数据导出功能报错',
  '接口响应时间过长',
  '用户权限配置问题',
  '数据库连接超时',
  '页面加载缓慢',
  '报表数据不准确',
  '邮件通知功能异常',
  '文件上传失败',
  '定时任务未执行',
  '系统升级后功能异常',
  '支付接口回调失败',
  '消息推送延迟',
  '缓存数据不一致',
  '日志查询报错',
];

function randomFromArray<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function formatDate(date: Date): string {
  return date.toISOString();
}

export function generateMockTickets(count = 50): Ticket[] {
  const tickets: Ticket[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const customer = randomFromArray(customers);
    const createdAt = new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000);
    
    const levelConfig = customerLevels.find(l => l.code === customer.level);
    const responseSla = levelConfig?.responseSla || 60;
    const resolutionSla = levelConfig?.resolutionSla || 480;

    const isViolated = Math.random() < 0.35;
    const responseTime = isViolated
      ? Math.round(responseSla * (1 + Math.random() * 0.8))
      : Math.round(responseSla * (0.3 + Math.random() * 0.5));
    
    const resolutionTime = isViolated
      ? Math.round(resolutionSla * (1 + Math.random() * 0.6))
      : Math.round(resolutionSla * (0.4 + Math.random() * 0.5));

    const firstResponseAt = new Date(createdAt.getTime() + responseTime * 60 * 1000);
    const resolvedAt = new Date(firstResponseAt.getTime() + resolutionTime * 60 * 1000);

    const violationType: ViolationType = isViolated
      ? (Math.random() > 0.5 ? 'response' : (Math.random() > 0.5 ? 'resolution' : 'both'))
      : null;

    const status: Ticket['status'] = resolvedAt < now 
      ? randomFromArray(['resolved', 'closed']) as Ticket['status']
      : (firstResponseAt < now ? 'responding' : 'open');

    tickets.push({
      id: `ticket_${Date.now()}_${i}`,
      ticketNo: `TK${new Date(createdAt).getFullYear()}${String(i + 1001).padStart(6, '0')}`,
      title: randomFromArray(ticketTitles),
      customerId: customer.id,
      customerName: customer.name,
      customerLevel: customer.level,
      status,
      priority: randomFromArray(['high', 'medium', 'low']),
      createdAt: formatDate(createdAt),
      firstResponseAt: status !== 'open' ? formatDate(firstResponseAt) : null,
      resolvedAt: status === 'resolved' || status === 'closed' ? formatDate(resolvedAt) : null,
      responseTime: status !== 'open' ? responseTime : null,
      resolutionTime: status === 'resolved' || status === 'closed' ? resolutionTime : null,
      slaCompliant: status === 'resolved' || status === 'closed' ? !isViolated : null,
      violationType: status === 'resolved' || status === 'closed' ? violationType : null,
      description: '用户反馈系统使用过程中遇到问题，需要技术支持协助排查解决。',
    });
  }

  return tickets.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function generateMockViolations(tickets: Ticket[]): Violation[] {
  const violations: Violation[] = [];
  
  tickets.forEach(ticket => {
    if (!ticket.slaCompliant && ticket.violationType) {
      const levelConfig = customerLevels.find(l => l.code === ticket.customerLevel);
      const responseSla = levelConfig?.responseSla || 60;
      const resolutionSla = levelConfig?.resolutionSla || 480;

      if (ticket.violationType === 'response' || ticket.violationType === 'both') {
        violations.push({
          id: `violation_${ticket.id}_response`,
          ticketId: ticket.id,
          ticketNo: ticket.ticketNo,
          customerId: ticket.customerId,
          customerName: ticket.customerName,
          customerLevel: ticket.customerLevel,
          violationType: 'response',
          actualValue: ticket.responseTime || 0,
          slaThreshold: responseSla,
          exceedAmount: (ticket.responseTime || 0) - responseSla,
          detectedAt: ticket.firstResponseAt || ticket.createdAt,
        });
      }

      if (ticket.violationType === 'resolution' || ticket.violationType === 'both') {
        violations.push({
          id: `violation_${ticket.id}_resolution`,
          ticketId: ticket.id,
          ticketNo: ticket.ticketNo,
          customerId: ticket.customerId,
          customerName: ticket.customerName,
          customerLevel: ticket.customerLevel,
          violationType: 'resolution',
          actualValue: ticket.resolutionTime || 0,
          slaThreshold: resolutionSla,
          exceedAmount: (ticket.resolutionTime || 0) - resolutionSla,
          detectedAt: ticket.resolvedAt || ticket.createdAt,
        });
      }
    }
  });

  return violations.sort((a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime());
}

export function generateMockApprovals(violations: Violation[]): FineApproval[] {
  const approvals: FineApproval[] = [];
  
  const byCustomer: Record<string, Violation[]> = {};
  violations.slice(0, 15).forEach(v => {
    if (!byCustomer[v.customerId]) {
      byCustomer[v.customerId] = [];
    }
    byCustomer[v.customerId].push(v);
  });

  let idx = 0;
  Object.entries(byCustomer).forEach(([customerId, vios]) => {
    const level = vios[0].customerLevel;
    const levelConfig = customerLevels.find(l => l.code === level);
    const baseFine = levelConfig?.fineBase || 500;
    
    const totalFine = vios.reduce((sum, v, i) => {
      const multiplier = Math.min(1 + i * (levelConfig?.fineMultiplierStep || 0.2), levelConfig?.maxFineMultiplier || 3);
      return sum + baseFine * multiplier;
    }, 0);

    const currentLevel: 'supervisor' | 'director' = totalFine > 5000 ? 'director' : 'supervisor';
    const isApproved = Math.random() > 0.4;
    const isRejected = !isApproved && Math.random() > 0.5;
    const isEscalated = !isApproved && !isRejected && Math.random() > 0.7;

    const records = [];
    records.push({
      id: `ar_${idx}_1`,
      approvalId: '',
      level: 'supervisor' as const,
      approver: isApproved || isRejected ? '张主管' : '',
      action: (isApproved || isRejected ? (isRejected ? 'rejected' : 'approved') : 'pending') as 'approved' | 'rejected' | 'pending',
      comment: isApproved ? '情况属实，同意罚款' : (isRejected ? '特殊情况，不予处罚' : ''),
      approvedAt: isApproved || isRejected ? new Date(Date.now() - 86400000).toISOString() : null,
    });

    if (totalFine > 5000) {
      records.push({
        id: `ar_${idx}_2`,
        approvalId: '',
        level: 'director' as const,
        approver: isApproved ? '李总监' : '',
        action: (isApproved ? 'approved' : 'pending') as 'approved' | 'rejected' | 'pending',
        comment: isApproved ? '同意主管意见' : '',
        approvedAt: isApproved ? new Date(Date.now() - 43200000).toISOString() : null,
      });
    }

    const approval: FineApproval = {
      id: `approval_${idx}`,
      approvalNo: `FA-2025${String(1001 + idx).padStart(5, '0')}`,
      customerId,
      customerName: vios[0].customerName,
      customerLevel: level,
      violationCount: vios.length,
      fineAmount: Math.round(totalFine * 100) / 100,
      status: isApproved ? 'approved' : (isRejected ? 'rejected' : (isEscalated ? 'escalated' : 'pending')),
      currentLevel,
      createdAt: new Date(Date.now() - (idx + 1) * 86400000).toISOString(),
      escalatedAt: isEscalated ? new Date(Date.now() - 3600000).toISOString() : null,
      violations: vios,
      approvalRecords: records,
    };
    approval.approvalRecords.forEach(r => r.approvalId = approval.id);
    approvals.push(approval);
    idx++;
  });

  return approvals;
}

export function generateMockContracts(): SLAContract[] {
  return customers.slice(0, 6).map((customer, idx) => ({
    id: `contract_${idx}`,
    contractNo: `SLA-2025${String(1001 + idx).padStart(4, '0')}`,
    customerId: customer.id,
    customerName: customer.name,
    customerLevel: customer.level,
    responseSla: customerLevels.find(l => l.code === customer.level)?.responseSla || 60,
    resolutionSla: customerLevels.find(l => l.code === customer.level)?.resolutionSla || 480,
    finePerViolation: customerLevels.find(l => l.code === customer.level)?.fineBase || 500,
    fineMultiplier: 1.2,
    effectiveDate: '2025-01-01',
    expiryDate: '2025-12-31',
    status: idx < 4 ? 'active' : (idx === 4 ? 'expired' : 'draft'),
    createdAt: new Date(Date.now() - (idx + 10) * 86400000).toISOString(),
  }));
}

export function generateMockDailyReports(days = 30): DailyReport[] {
  const reports: DailyReport[] = [];
  const now = new Date();

  for (let i = 0; i < days; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    const baseRate = 82 + Math.random() * 15;
    const totalTickets = 30 + Math.floor(Math.random() * 40);
    const compliantTickets = Math.floor(totalTickets * baseRate / 100);
    const violationCount = totalTickets - compliantTickets;

    reports.push({
      date: dateStr,
      totalTickets,
      compliantTickets,
      complianceRate: Math.round(baseRate * 100) / 100,
      avgResponseTime: Math.round(20 + Math.random() * 25),
      avgResolutionTime: Math.round(120 + Math.random() * 100),
      violationCount,
      violationByType: {
        response: Math.floor(violationCount * 0.4),
        resolution: Math.floor(violationCount * 0.35),
        both: Math.floor(violationCount * 0.25),
      },
      byCustomer: customers.slice(0, 5).map(c => ({
        customerId: c.id,
        customerName: c.name,
        complianceRate: Math.round((75 + Math.random() * 20) * 100) / 100,
        violationCount: Math.floor(Math.random() * 5),
        totalTickets: Math.floor(5 + Math.random() * 10),
      })),
    });
  }

  return reports;
}

export function generateMockMonthlyReport(): MonthlyReport {
  const dailyTrend = generateMockDailyReports(30).reverse().map(r => ({
    date: r.date,
    complianceRate: r.complianceRate,
    violationCount: r.violationCount,
  }));

  const rankings = customers.map((c, idx) => ({
    customerId: c.id,
    customerName: c.name,
    customerLevel: c.level,
    complianceRate: Math.round((70 + (customers.length - idx) * 3 + Math.random() * 5) * 100) / 100,
    violationCount: Math.floor(5 + idx * 3 + Math.random() * 5),
    rank: idx + 1,
  })).sort((a, b) => b.complianceRate - a.complianceRate).map((r, i) => ({ ...r, rank: i + 1 }));

  const totalTickets = dailyTrend.reduce((sum, d) => sum + d.violationCount / 0.2, 0);
  const avgCompliance = dailyTrend.reduce((sum, d) => sum + d.complianceRate, 0) / dailyTrend.length;

  return {
    month: '2025-06',
    totalTickets: Math.floor(totalTickets),
    complianceRate: Math.round(avgCompliance * 100) / 100,
    avgResponseTime: 28,
    avgResolutionTime: 195,
    totalFineAmount: 128500,
    totalCompensationPoints: 85000,
    customerRankings: rankings,
    comparedToLastMonth: {
      complianceRateDelta: 2.5,
      fineAmountDelta: -15.3,
      ticketCountDelta: 8.2,
    },
    dailyTrend,
  };
}

export function generateMockLogs(): OperationLog[] {
  const modules = ['工单管理', 'SLA合同管理', '审批中心', '报告中心', '系统设置'];
  const actions = ['创建', '更新', '删除', '审批通过', '审批驳回', '导出', '同步', '上传'];
  const users = ['admin', '张主管', '李总监', '王运营'];

  const logs: OperationLog[] = [];
  for (let i = 0; i < 50; i++) {
    const module = randomFromArray(modules);
    const action = randomFromArray(actions);
    logs.push({
      id: `log_${i}`,
      userId: `user_${i}`,
      userName: randomFromArray(users),
      action,
      module,
      targetId: `target_${i}`,
      detail: `${action}了${module}中的一条记录`,
      ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
      createdAt: new Date(Date.now() - i * 3600000 * 2).toISOString(),
    });
  }
  return logs;
}

export function generateMockAlerts(): AlertItem[] {
  return [
    {
      id: 'alert_1',
      type: 'critical',
      title: '连续三天达标率低于80%',
      message: '华为技术有限公司连续3天SLA达标率低于80%，请及时关注。',
      customerName: '华为技术有限公司',
      createdAt: new Date(Date.now() - 1800000).toISOString(),
    },
    {
      id: 'alert_2',
      type: 'warning',
      title: '审批单即将超时',
      message: '罚款单 FA-202501003 距离48小时超时还有2小时，请尽快处理。',
      customerName: '阿里巴巴集团',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'alert_3',
      type: 'warning',
      title: '今日违规数量突增',
      message: '今日违规工单数量较昨日增长50%，请关注服务质量。',
      customerName: '系统通知',
      createdAt: new Date(Date.now() - 7200000).toISOString(),
    },
    {
      id: 'alert_4',
      type: 'info',
      title: '月度报告已生成',
      message: '6月份SLA服务报告已生成，请在报告中心查看。',
      customerName: '系统通知',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];
}
