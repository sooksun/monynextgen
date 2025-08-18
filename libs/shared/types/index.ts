// Shared types across the application

export enum UserRole {
  DIRECTOR = 'director',
  POLICY_PLANNER = 'policy_planner',
  PROJECT_OWNER = 'project_owner',
  PROCUREMENT_OFFICER = 'procurement_officer',
  FINANCE_OFFICER = 'finance_officer',
  INTERNAL_AUDITOR = 'internal_auditor',
  INVENTORY_OFFICER = 'inventory_officer',
}

export enum ApprovalStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  LOCKED = 'locked',
}

export enum BudgetStatus {
  PLANNED = 'planned',
  COMMITTED = 'committed',
  OBLIGATED = 'obligated',
  ACCRUED = 'accrued',
  PAID = 'paid',
}

export enum ProcurementMethod {
  DIRECT = 'direct',           // เฉพาะเจาะจง
  QUOTATION = 'quotation',     // สอบราคา
  E_MARKET = 'e_market',       // e-market
  E_BIDDING = 'e_bidding',     // e-bidding
  AUCTION = 'auction',         // ประมูล
}

export enum MoneyType {
  BUDGET = 'budget',                    // เงินงบประมาณ
  NON_BUDGET = 'non_budget',           // เงินนอกงบประมาณ
  DEPOSIT = 'deposit',                  // เงินฝากมัดจำ
  DOCUMENT_CASH = 'document_cash',      // เอกสารแทนตัวเงิน
  REVENUE = 'revenue',                  // การรับและนำส่งรายได้
}

export enum TransactionType {
  INCOME = 'income',           // รับ
  EXPENSE = 'expense',         // จ่าย
  TRANSFER = 'transfer',       // โอน
  ADJUSTMENT = 'adjustment',   // ปรับปรุง
}

export enum DocumentType {
  INVOICE = 'invoice',
  RECEIPT = 'receipt',
  CONTRACT = 'contract',
  PURCHASE_ORDER = 'purchase_order',
  GOODS_RECEIPT = 'goods_receipt',
  PAYMENT_VOUCHER = 'payment_voucher',
}

// Common interface for entities with audit fields
export interface AuditableEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
}