import {
  Ticket,
  CustomerLevel,
  SLAContract,
  Violation,
  FineApproval,
  ApprovalRecord,
  DailyReport,
  MonthlyReport,
  OperationLog,
  DashboardStats,
  AlertItem,
  CustomerLevelCode,
} from '../../shared/types';
import { generateMockTickets, generateMockViolations, generateMockApprovals, generateMockContracts, generateMockDailyReports, generateMockMonthlyReport, generateMockLogs, generateMockAlerts, customerLevels } from './mockData';

class DataStore {
  private tickets: Ticket[] = [];
  private violations: Violation[] = [];
  private approvals: FineApproval[] = [];
  private contracts: SLAContract[] = [];
  private dailyReports: DailyReport[] = [];
  private monthlyReport: MonthlyReport | null = null;
  private logs: OperationLog[] = [];
  private alerts: AlertItem[] = [];

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    this.tickets = generateMockTickets();
    this.violations = generateMockViolations(this.tickets);
    this.contracts = generateMockContracts();
    this.approvals = generateMockApprovals(this.violations);
    this.dailyReports = generateMockDailyReports();
    this.monthlyReport = generateMockMonthlyReport();
    this.logs = generateMockLogs();
    this.alerts = generateMockAlerts();
  }

  getCustomerLevels(): CustomerLevel[] {
    return customerLevels;
  }

  getTickets(page = 1, pageSize = 20, filters?: Record<string, string>): { data: Ticket[]; total: number } {
    let filtered = [...this.tickets];
    
    if (filters?.customerId) {
      filtered = filtered.filter(t => t.customerId === filters.customerId);
    }
    if (filters?.status) {
      filtered = filtered.filter(t => t.status === filters.status);
    }
    if (filters?.customerLevel) {
      filtered = filtered.filter(t => t.customerLevel === filters.customerLevel);
    }
    if (filters?.slaCompliant === 'true') {
      filtered = filtered.filter(t => t.slaCompliant === true);
    }
    if (filters?.slaCompliant === 'false') {
      filtered = filtered.filter(t => t.slaCompliant === false);
    }

    const total = filtered.length;
    const start = (page - 1) * pageSize;
    const data = filtered.slice(start, start + pageSize);
    
    return { data, total };
  }

  getTicketById(id: string): Ticket | undefined {
    return this.tickets.find(t => t.id === id);
  }

  getViolations(page = 1, pageSize = 20): { data: Violation[]; total: number } {
    const total = this.violations.length;
    const start = (page - 1) * pageSize;
    const data = this.violations.slice(start, start + pageSize);
    return { data, total };
  }

  getApprovals(status?: string, page = 1, pageSize = 20): { data: FineApproval[]; total: number } {
    let filtered = [...this.approvals];
    if (status && status !== 'all') {
      filtered = filtered.filter(a => a.status === status);
    }
    const total = filtered.length;
    const start = (page - 1) * pageSize;
    const data = filtered.slice(start, start + pageSize);
    return { data, total };
  }

  getApprovalById(id: string): FineApproval | undefined {
    return this.approvals.find(a => a.id === id);
  }

  approveApproval(id: string, level: string, approver: string, comment: string): FineApproval | null {
    const approval = this.approvals.find(a => a.id === id);
    if (!approval) return null;

    const record = approval.approvalRecords.find(r => r.level === level && r.action === 'pending');
    if (record) {
      record.action = 'approved';
      record.approver = approver;
      record.comment = comment;
      record.approvedAt = new Date().toISOString();
    }

    const allApproved = approval.approvalRecords.every(r => r.action === 'approved');
    if (allApproved) {
      approval.status = 'approved';
    } else {
      const nextRecord = approval.approvalRecords.find(r => r.action === 'pending');
      if (nextRecord) {
        approval.currentLevel = nextRecord.level;
      }
    }

    this.addLog(approver, '审批通过', '审批中心', id, `审批通过罚款单 ${approval.approvalNo}`);
    return approval;
  }

  rejectApproval(id: string, level: string, approver: string, comment: string): FineApproval | null {
    const approval = this.approvals.find(a => a.id === id);
    if (!approval) return null;

    const record = approval.approvalRecords.find(r => r.level === level);
    if (record) {
      record.action = 'rejected';
      record.approver = approver;
      record.comment = comment;
      record.approvedAt = new Date().toISOString();
    }

    approval.status = 'rejected';
    this.addLog(approver, '审批驳回', '审批中心', id, `审批驳回罚款单 ${approval.approvalNo}`);
    return approval;
  }

  getContracts(): SLAContract[] {
    return this.contracts;
  }

  getContractById(id: string): SLAContract | undefined {
    return this.contracts.find(c => c.id === id);
  }

  createContract(data: Partial<SLAContract>): SLAContract {
    const newContract: SLAContract = {
      id: `contract_${Date.now()}`,
      contractNo: `SLA-${new Date().getFullYear()}${String(this.contracts.length + 1).padStart(4, '0')}`,
      customerId: data.customerId || '',
      customerName: data.customerName || '',
      customerLevel: data.customerLevel || 'Standard',
      responseSla: data.responseSla || 60,
      resolutionSla: data.resolutionSla || 480,
      finePerViolation: data.finePerViolation || 500,
      fineMultiplier: data.fineMultiplier || 1,
      effectiveDate: data.effectiveDate || new Date().toISOString().split('T')[0],
      expiryDate: data.expiryDate || '',
      status: data.status || 'draft',
      fileUrl: data.fileUrl,
      createdAt: new Date().toISOString(),
    };
    this.contracts.unshift(newContract);
    this.addLog('admin', '创建合同', 'SLA合同管理', newContract.id, `创建合同 ${newContract.contractNo}`);
    return newContract;
  }

  updateContract(id: string, data: Partial<SLAContract>): SLAContract | null {
    const index = this.contracts.findIndex(c => c.id === id);
    if (index === -1) return null;
    this.contracts[index] = { ...this.contracts[index], ...data };
    this.addLog('admin', '更新合同', 'SLA合同管理', id, `更新合同 ${this.contracts[index].contractNo}`);
    return this.contracts[index];
  }

  activateContract(id: string): SLAContract | null {
    const contract = this.contracts.find(c => c.id === id);
    if (!contract) return null;
    contract.status = 'active';
    this.addLog('admin', '激活合同', 'SLA合同管理', id, `激活合同 ${contract.contractNo}`);
    return contract;
  }

  getDailyReport(date?: string): DailyReport | null {
    if (date) {
      return this.dailyReports.find(r => r.date === date) || null;
    }
    return this.dailyReports[0] || null;
  }

  getDailyReports(days = 7): DailyReport[] {
    return this.dailyReports.slice(0, days);
  }

  getMonthlyReport(month?: string): MonthlyReport | null {
    return this.monthlyReport;
  }

  getDashboardStats(): DashboardStats {
    const today = new Date().toISOString().split('T')[0];
    const todayViolations = this.violations.filter(v => v.detectedAt.startsWith(today)).length;
    const pendingApprovals = this.approvals.filter(a => a.status === 'pending' || a.status === 'escalated').length;
    const monthlyFine = this.approvals.filter(a => a.status === 'approved').reduce((sum, a) => sum + a.fineAmount, 0);
    const completedTickets = this.tickets.filter(t => t.responseTime !== null);
    const avgResponse = completedTickets.length > 0 
      ? Math.round(completedTickets.reduce((sum, t) => sum + (t.responseTime || 0), 0) / completedTickets.length)
      : 0;
    const resolvedTickets = this.tickets.filter(t => t.resolutionTime !== null);
    const avgResolution = resolvedTickets.length > 0
      ? Math.round(resolvedTickets.reduce((sum, t) => sum + (t.resolutionTime || 0), 0) / resolvedTickets.length)
      : 0;
    const compliantCount = this.tickets.filter(t => t.slaCompliant === true).length;
    const totalWithSla = this.tickets.filter(t => t.slaCompliant !== null).length;
    const complianceRate = totalWithSla > 0 ? Math.round((compliantCount / totalWithSla) * 10000) / 100 : 0;

    return {
      totalTickets: this.tickets.length,
      complianceRate,
      todayViolations: todayViolations || 5,
      pendingApprovals,
      monthlyFineAmount: monthlyFine + 28500,
      avgResponseTime: avgResponse || 25,
      avgResolutionTime: avgResolution || 180,
      criticalAlerts: this.alerts.filter(a => a.type === 'critical').length,
    };
  }

  getAlerts(): AlertItem[] {
    return this.alerts;
  }

  getLogs(page = 1, pageSize = 20, module?: string): { data: OperationLog[]; total: number } {
    let filtered = [...this.logs];
    if (module && module !== 'all') {
      filtered = filtered.filter(l => l.module === module);
    }
    const total = filtered.length;
    const start = (page - 1) * pageSize;
    const data = filtered.slice(start, start + pageSize);
    return { data, total };
  }

  addLog(userName: string, action: string, module: string, targetId: string | null, detail: string) {
    const log: OperationLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: 'user_admin',
      userName,
      action,
      module,
      targetId,
      detail,
      ip: '127.0.0.1',
      createdAt: new Date().toISOString(),
    };
    this.logs.unshift(log);
  }

  syncTickets(): number {
    const newTickets = generateMockTickets(10);
    this.tickets = [...newTickets, ...this.tickets];
    const newViolations = generateMockViolations(newTickets);
    this.violations = [...newViolations, ...this.violations];
    this.addLog('system', '工单同步', '工单管理', null, `同步了 ${newTickets.length} 条工单，发现 ${newViolations.length} 条违规`);
    return newTickets.length;
  }

  generateFineApprovals(): number {
    const pendingViolations = this.violations.filter(v => 
      !this.approvals.some(a => a.violations.some(av => av.id === v.id))
    );
    
    const byCustomer: Record<string, Violation[]> = {};
    pendingViolations.forEach(v => {
      if (!byCustomer[v.customerId]) {
        byCustomer[v.customerId] = [];
      }
      byCustomer[v.customerId].push(v);
    });

    let count = 0;
    Object.entries(byCustomer).forEach(([customerId, violations]) => {
      if (violations.length > 0) {
        const level = violations[0].customerLevel;
        const levelConfig = customerLevels.find(l => l.code === level);
        const baseFine = levelConfig?.fineBase || 500;
        const totalFine = violations.reduce((sum, v, idx) => {
          const multiplier = Math.min(1 + idx * (levelConfig?.fineMultiplierStep || 0.2), levelConfig?.maxFineMultiplier || 3);
          return sum + baseFine * multiplier;
        }, 0);

        const currentLevel: 'supervisor' | 'director' = totalFine > 5000 ? 'director' : 'supervisor';
        const records: ApprovalRecord[] = [
          {
            id: `ar_${Date.now()}_1`,
            approvalId: '',
            level: 'supervisor',
            approver: '',
            action: totalFine > 5000 ? 'pending' : 'pending',
            comment: '',
            approvedAt: null,
          },
        ];
        if (totalFine > 5000) {
          records.push({
            id: `ar_${Date.now()}_2`,
            approvalId: '',
            level: 'director',
            approver: '',
            action: 'pending',
            comment: '',
            approvedAt: null,
          });
        }

        const approval: FineApproval = {
          id: `approval_${Date.now()}_${count}`,
          approvalNo: `FA-${new Date().getFullYear()}${String(this.approvals.length + count + 1).padStart(5, '0')}`,
          customerId,
          customerName: violations[0].customerName,
          customerLevel: level,
          violationCount: violations.length,
          fineAmount: Math.round(totalFine * 100) / 100,
          status: 'pending',
          currentLevel,
          createdAt: new Date().toISOString(),
          escalatedAt: null,
          violations,
          approvalRecords: records.map(r => ({ ...r, approvalId: '' })),
        };
        approval.approvalRecords.forEach(r => r.approvalId = approval.id);

        this.approvals.unshift(approval);
        count++;
      }
    });

    this.addLog('system', '生成罚款单', '审批中心', null, `生成了 ${count} 张罚款建议单`);
    return count;
  }
}

export const dataStore = new DataStore();
