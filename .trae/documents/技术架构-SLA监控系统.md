## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React SPA<br/>(Vite + TypeScript)"]
        A1["仪表盘页面"]
        A2["工单管理"]
        A3["SLA合同管理"]
        A4["审批中心"]
        A5["报告中心"]
        A6["系统设置"]
        A --> A1 & A2 & A3 & A4 & A5 & A6
    end

    subgraph "后端层"
        B["Express API Server<br/>(TypeScript)"]
        B1["工单模块"]
        B2["SLA检测引擎"]
        B3["审批工作流"]
        B4["报告生成器"]
        B5["合同解析器"]
        B6["通知服务"]
        B --> B1 & B2 & B3 & B4 & B5 & B6
    end

    subgraph "数据层"
        C["SQLite 数据库"]
        C1["工单表"]
        C2["SLA合同表"]
        C3["违规记录表"]
        C4["罚款审批表"]
        C5["客户等级表"]
        C6["操作日志表"]
        C --> C1 & C2 & C3 & C4 & C5 & C6
    end

    subgraph "外部服务"
        D["模拟工单系统"]
        E["短信服务(Mock)"]
        F["企业微信推送(Mock)"]
    end

    A <-->|REST API| B
    B <--> C
    B --> D
    B --> E
    B --> F
```

## 2. 技术描述

- **前端框架**：React 18 + TypeScript + Vite 5
- **UI 样式**：Tailwind CSS 3
- **状态管理**：Zustand
- **路由管理**：React Router DOM 6
- **图表库**：Recharts
- **图标库**：Lucide React
- **后端框架**：Express 4 + TypeScript
- **数据库**：SQLite (better-sqlite3)
- **日期处理**：dayjs
- **初始化工具**：vite-init (react-express-ts 模板)

## 3. 路由定义

| 路由路径 | 页面名称 | 说明 |
|----------|----------|------|
| /dashboard | 监控仪表盘 | 系统首页，数据概览与告警 |
| /tickets | 工单管理 | 工单列表与详情，违规标记 |
| /contracts | SLA合同管理 | 合同列表、上传与条款配置 |
| /approvals | 审批中心 | 待审/已审罚款单，审批操作 |
| /reports | 报告中心 | 日报、月报、导出功能 |
| /settings | 系统设置 | 客户等级、规则配置、操作日志 |

## 4. API 定义

### 4.1 工单模块

```typescript
// 工单类型
interface Ticket {
  id: string;
  ticketNo: string;
  title: string;
  customerId: string;
  customerName: string;
  customerLevel: 'VIP' | 'Premium' | 'Standard';
  status: 'open' | 'responding' | 'resolved' | 'closed';
  priority: 'high' | 'medium' | 'low';
  createdAt: string;
  firstResponseAt: string | null;
  resolvedAt: string | null;
  responseTime: number | null; // 分钟
  resolutionTime: number | null; // 分钟
  slaCompliant: boolean | null;
  violationType: 'response' | 'resolution' | 'both' | null;
}

// GET /api/tickets - 获取工单列表
// Query: page, pageSize, customerId, status, dateRange
// Response: { data: Ticket[], total: number }

// GET /api/tickets/:id - 获取工单详情
// Response: Ticket

// POST /api/tickets/sync - 手动触发工单同步
// Response: { synced: number }
```

### 4.2 SLA合同模块

```typescript
interface SLAContract {
  id: string;
  contractNo: string;
  customerId: string;
  customerName: string;
  customerLevel: string;
  responseSla: number; // 响应SLA(分钟)
  resolutionSla: number; // 解决SLA(分钟)
  finePerViolation: number; // 每次违规基础罚款
  fineMultiplier: number; // 累计违规倍率
  effectiveDate: string;
  expiryDate: string;
  status: 'active' | 'expired' | 'draft';
  fileUrl?: string;
  createdAt: string;
}

// GET /api/contracts - 获取合同列表
// POST /api/contracts/upload - 上传合同文件并解析
// PUT /api/contracts/:id - 更新合同条款
// POST /api/contracts/:id/activate - 激活合同
```

### 4.3 违规与审批模块

```typescript
interface Violation {
  id: string;
  ticketId: string;
  ticketNo: string;
  customerId: string;
  customerName: string;
  customerLevel: string;
  violationType: 'response' | 'resolution' | 'both';
  actualValue: number;
  slaThreshold: number;
  exceedAmount: number;
  detectedAt: string;
}

interface FineApproval {
  id: string;
  approvalNo: string;
  customerId: string;
  customerName: string;
  violationCount: number;
  fineAmount: number;
  status: 'pending' | 'approved' | 'rejected' | 'escalated';
  currentLevel: 'supervisor' | 'director';
  createdAt: string;
  escalatedAt: string | null;
  approvals: Array<{
    level: string;
    approver: string;
    action: 'approved' | 'rejected' | 'pending';
    comment: string;
    approvedAt: string | null;
  }>;
}

// GET /api/violations - 违规记录列表
// GET /api/approvals - 审批单列表
// POST /api/approvals/:id/approve - 审批通过
// POST /api/approvals/:id/reject - 审批驳回
// POST /api/approvals/generate - 生成罚款建议单
```

### 4.4 报告模块

```typescript
interface DailyReport {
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
  }>;
}

interface MonthlyReport {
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
    complianceRate: number;
    rank: number;
  }>;
  comparedToLastMonth: {
    complianceRateDelta: number;
    fineAmountDelta: number;
  };
}

// GET /api/reports/daily - 日报数据
// GET /api/reports/monthly - 月报数据
// GET /api/reports/export?type=pdf|excel - 导出报告
```

### 4.5 系统设置模块

```typescript
interface CustomerLevel {
  id: string;
  name: string;
  code: string;
  description: string;
  responseSla: number;
  resolutionSla: number;
  fineBase: number;
  fineMultiplierStep: number;
  maxFineMultiplier: number;
}

interface OperationLog {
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

// GET /api/settings/customer-levels - 获取客户等级列表
// PUT /api/settings/customer-levels/:id - 更新客户等级
// GET /api/settings/logs - 操作日志列表
```

## 5. 服务器架构图

```mermaid
graph LR
    subgraph "Express Server"
        R[路由层 Routes]
        M[中间件 Middleware]
        S[服务层 Services]
        D[数据访问层 DAO]
    end

    R --> M
    M --> S
    S --> D
    D --> DB[(SQLite)]

    subgraph "服务层详情"
        S1[TicketService]
        S2[SLAService]
        S3[ApprovalService]
        S4[ReportService]
        S5[ContractService]
        S6[NotificationService]
        S7[SchedulerService]
    end

    S --> S1 & S2 & S3 & S4 & S5 & S6 & S7
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    CUSTOMER_LEVEL ||--o{ SLA_CONTRACT : "配置"
    SLA_CONTRACT ||--o{ TICKET : "约束"
    TICKET ||--o{ VIOLATION : "产生"
    VIOLATION ||--o{ FINE_APPROVAL : "汇总"
    FINE_APPROVAL ||--o{ APPROVAL_RECORD : "包含"
    USER ||--o{ OPERATION_LOG : "操作"

    CUSTOMER_LEVEL {
        string id PK
        string name
        string code
        int response_sla
        int resolution_sla
        decimal fine_base
        decimal fine_multiplier_step
        decimal max_fine_multiplier
    }

    SLA_CONTRACT {
        string id PK
        string contract_no
        string customer_id
        string customer_name
        string customer_level
        int response_sla
        int resolution_sla
        decimal fine_per_violation
        decimal fine_multiplier
        date effective_date
        date expiry_date
        string status
        text file_url
    }

    TICKET {
        string id PK
        string ticket_no
        string title
        string customer_id
        string customer_name
        string customer_level
        string status
        string priority
        datetime created_at
        datetime first_response_at
        datetime resolved_at
        int response_time
        int resolution_time
        boolean sla_compliant
        string violation_type
    }

    VIOLATION {
        string id PK
        string ticket_id FK
        string ticket_no
        string customer_id
        string customer_name
        string customer_level
        string violation_type
        int actual_value
        int sla_threshold
        int exceed_amount
        datetime detected_at
    }

    FINE_APPROVAL {
        string id PK
        string approval_no
        string customer_id
        string customer_name
        int violation_count
        decimal fine_amount
        string status
        string current_level
        datetime created_at
        datetime escalated_at
    }

    APPROVAL_RECORD {
        string id PK
        string approval_id FK
        string level
        string approver
        string action
        text comment
        datetime approved_at
    }

    OPERATION_LOG {
        string id PK
        string user_id
        string user_name
        string action
        string module
        string target_id
        text detail
        string ip
        datetime created_at
    }
```

### 6.2 初始化数据

预置3个客户等级（VIP/Premium/Standard），若干示例客户和工单数据，用于演示系统功能。
