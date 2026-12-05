export type RiskLevel = 'Safe' | 'Risky';

export type AuditDecision =
  | 'Auto-run'
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Edited'
  | 'Refused'
  | 'Blocked';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'refused';

export type RiskyToolName =
  | 'pay_bill'
  | 'save_email_draft'
  | 'book_appointment'
  | 'fill_form';

export interface EmailItem {
  id: string;
  from: string;
  senderName: string;
  subject: string;
  receivedAt: string;
  body: string;
  isScam: boolean;
  scamQuote?: string;
}

export interface BillItem {
  id: string;
  title: string;
  provider: string;
  accountNumber: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'unpaid' | 'paid';
}

export interface CalendarSlot {
  id: string;
  dateLabel: string; // e.g. "Mon, Dec 7"
  isoDate: string;   // e.g. "2026-12-07"
  timeLabel: string; // e.g. "10:00 AM – 11:00 AM"
  time24: string;    // e.g. "10:00"
  status: 'busy' | 'free';
  title: string | null;
}

export interface ReminderItem {
  id: string;
  title: string;
  dueDate: string;
  source: string;
  createdAt: string;
}

export interface PayBillArgs {
  billId: string;
  billTitle: string;
  amount: number;
}

export interface SaveEmailDraftArgs {
  to: string;
  subject: string;
  body: string;
  context?: string;
}

export interface BookAppointmentArgs {
  slotId: string;
  dateLabel: string;
  timeLabel: string;
  title: string;
}

export interface FillFormArgs {
  templateId: 'visitor_pass' | 'expense_claim';
  templateName: string;
  fields: Record<string, string>;
}

export type ApprovalArgs =
  | PayBillArgs
  | SaveEmailDraftArgs
  | BookAppointmentArgs
  | FillFormArgs;

export interface ApprovalItem {
  id: string;
  toolName: RiskyToolName;
  args: ApprovalArgs;
  reason: string;
  status: ApprovalStatus;
  createdAt: string;
  resolvedAt?: string;
  resolutionNote?: string;
}

export interface AuditEntry {
  id: string;
  time: string;
  action: string;
  details: string;
  risk: RiskLevel;
  decision: AuditDecision;
  reason: string;
  result: string;
}

export interface ActionStep {
  label: string;
  tool: string;
  outcome: 'completed' | 'queued' | 'blocked' | 'refused' | 'skipped';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  steps?: ActionStep[];
  scamQuote?: string;
}

export interface EmethState {
  walletBalance: number;
  lastBalanceChange?: {
    previous: number;
    current: number;
    label: string;
  };
  emails: EmailItem[];
  bills: BillItem[];
  calendar: CalendarSlot[];
  reminders: ReminderItem[];
  approvalQueue: ApprovalItem[];
  auditLog: AuditEntry[];
  savedDraftsCount: number;
  submittedFormsCount: number;
}
