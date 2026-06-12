export type CustomerLevelCode = 'VIP' | 'Premium' | 'Standard';

export type TicketStatus = 'open' | 'responding' | 'resolved' | 'closed';
export type TicketPriority = 'high' | 'medium' | 'low';
export type ViolationType = 'response' | 'resolution' | 'both' | null;

export interface Ticket {
  id: string;
  ticketNo: string;
  title: string;
  customerId: string;
  customerName: string;
  customerLevel: CustomerLevelCode;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  firstResponseAt: string | null;
  resolvedAt: string | null;
  responseTime: number | null;
  resolutionTime: number | null;
  slaCompliant: boolean | null;
  violationType: ViolationType;
  description?: string;
}

export interface CustomerLevel {
  id: string;
  name: string;
  code: CustomerLevelCode;
  description: string;
  responseSla: number;
  resolutionSla: number;
  fineBase: number;
  fineMultiplierStep: number;
  maxFineMultiplier: number;
}

export interface SLAContract {
  id: string;
  contractNo: string;
  customerId: string;
  customerName: string;
  customerLevel: CustomerLevelCode;
  responseSla: number;
  resolutionSla: number;
  finePerViolation: number;
  fineMultiplier: number;
  effectiveDate: string;
  expiryDate: string;
  status: 'active' | 'expired' | 'draft';
  fileUrl?: string;
  createdAt: string;
}

export interface Violation {
  id: string;
  ticketId: string;
  ticketNo: string;
  customerId: string;
  customerName: string;
  customerLevel: CustomerLevelCode;
  violationType: Exclude<ViolationType, null>;
  actualValue: number;
  slaThreshold: number;
  exceedAmount: number;
  detectedAt: string;
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'escalated';
export type ApprovalLevel = 'supervisor' | 'director';

export interface ApprovalRecord {
  id: string;
  approvalId: string;
  level: ApprovalLevel;
  approver: string;
  action: 'approved' | 'rejected' | 'pending';
  comment: string;
  approvedAt: string | null;
}

export interface FineApproval {
  id: string;
  approvalNo: string;
  customerId: string;
  customerName: string;
  customerLevel: CustomerLevelCode;
  violationCount: number;
  fineAmount: number;
  status: ApprovalStatus;
  currentLevel: ApprovalLevel;
  createdAt: string;
  escalatedAt: string | null;
  violations: Violation[];
  approvalRecords: ApprovalRecord[];
}

export interface DailyReport {
  date: string;
  totalTickets: number;
  compliantTickets: number;
  complianceRate: number;
  avgResponseTime: number;
  avgResolutionTime: number;
  violationCount: number;
  violationByType: { response: number; resolution: number; both: number };
  byCustomer: Array<{
    customerId: string;
    customerName: string;
    complianceRate: number;
    violationCount: number;
    totalTickets: number;
  }>;
}

export interface MonthlyReport {
  month: string;
  totalTickets: number;
  complianceRate: number;
  avgResponseTime: number;
  avgResolutionTime: number;
  totalFineAmount: number;
  totalCompensationPoints: number;
  customerRankings: Array<{
    customerId: string;
    customerName: string;
    customerLevel: CustomerLevelCode;
    complianceRate: number;
    violationCount: number;
    rank: number;
  }>;
  comparedToLastMonth: {
    complianceRateDelta: number;
    fineAmountDelta: number;
    ticketCountDelta: number;
  };
  dailyTrend: Array<{
    date: string;
    complianceRate: number;
    violationCount: number;
  }>;
}

export interface OperationLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  module: string;
  targetId: string | null;
  detail: string;
  ip: string;
  createdAt: string;
}

export interface DashboardStats {
  totalTickets: number;
  complianceRate: number;
  todayViolations: number;
  pendingApprovals: number;
  monthlyFineAmount: number;
  avgResponseTime: number;
  avgResolutionTime: number;
  criticalAlerts: number;
}

export interface AlertItem {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  customerName: string;
  createdAt: string;
}
