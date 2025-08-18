# Database Schema Overview

This document summarises the core tables and relationships in the database.  It is not exhaustive but provides enough context for Cursor AI to understand the domain without being overwhelmed【556499062990429†L130-L145】.  Detailed DDLs are defined in the codebase migrations.

## Fiscal & Budgeting

- **`fiscal_year`**: primary key `id`, year number, `start_date`, `end_date`, and `status` (`planning`, `approved`, `locked`, `closed`).  One fiscal year can have many budget heads, estimates, plans and projects.
- **`budget_head`**: references `fiscal_year`.  Contains a `code`, `name` and `rate_per_student`.  Each budget head defines how much funding per student is allocated for a given purpose.
- **`enrollment`**: references `fiscal_year` and stores student counts by grade or level.  Used to calculate estimates.
- **`budget_estimate`**: references `fiscal_year` and `budget_head`.  Stores the estimated amount for each head (carry‑over + per‑student allocation).

## Planning

- **`policy`**: groups long‑term goals with fields like `title`, `description` and `fiscal_year_id`.
- **`policy_goal`**, **`policy_indicator`**: link metrics (KPIs) to policies.
- **`plan`**, **`plan_task`**: represent plans and their tasks.  Plans belong to a policy; tasks belong to a plan.  Each has a `status` field.
- **`project`**: links to a plan and fiscal year.  Contains fields such as `code`, `title`, `owner_user_id`, `objective`, `status`, `approved_at`.
- **`project_budget`**: links a project to a budget head.  Contains planned and actual amounts (`amount_planned`, `committed`, `obligated`, `accrued`, `paid`).  Enforcement of budget availability occurs in this table.

## Procurement

- **`proc_method`**: lists procurement methods with codes and names.
- **`vendor`**: stores suppliers (name, tax ID, address, contact, bank account).
- **`pr`** (Purchase Requisition): references `project` and `proc_method`.  Contains `pr_no`, `purpose`, `total_request` and `status`.  Each PR has multiple `pr_item` entries.
- **`pr_item`**: references `pr`.  Contains description, quantity, unit, unit_price and amount (generated).
- **`po_contract`**: references `pr` and `vendor`.  Contains `po_no`, `contract_no`, `total_amount` and `status`.  Each contract can have multiple goods receipts.
- **`gr`** (Goods Receipt): references `po_contract`.  Contains `gr_no`, `gr_date`, `accepted_amount` and `status`.  Each GR has multiple `gr_item` entries.
- **`gr_item`**: references `gr`.  Contains description, quantity, unit, unit_price and amount.

## Inventory

- **`inv_item`**: master list of stock items with `code`, `name`, `unit` and `category`.
- **`inv_lot`**: references `inv_item` and `gr_item`.  Contains `qty_received`, `qty_on_hand` and `unit_cost`.
- **`inv_txn`**: records inventory movements.  Contains `item_id`, transaction `type` (receive, issue, adjust), `ref_type`, `ref_id`, `qty`, `unit_cost`, and `created_at`.

## Finance

- **`ap_invoice`**: references `po_contract` and `vendor`.  Contains invoice number, date, amount, VAT, withholding tax, net amount and status (`pending`, `verified`, `approved_for_payment`, `paid`).
- **`payment`**: references `ap_invoice` and contains payment details (payment number, date, method `cheque`/`transfer`, cheque number, bank account, amount, status).
- **`bank_account`**: stores bank account names, banks and numbers.
- **`money_register`**: records financial register entries.  Columns include `register_type`, `date`, `money_type`, `description`, `document_type`, `document_no`, `income`, `expense`, `balance`, `received_date`, `converted_date`, `deposit_reference`, `deposit_amount`, `refund_amount`, `balance_deposit`, `deposit_slip_no`, `date_deposited` and `notes`.
- **`daily_cash_report`**: summarises cash balances across registers per day.

## User & Audit

- **`user`**: stores account details and hashed passwords.  Links to roles.
- **`role`** and **`permission`**: define available roles and permissions; mapping stored in a join table (e.g. `role_permission`).
- **`audit_log`**: captures actions performed by users.  Contains `user_id`, `action`, `module`, `record_id`, timestamp, IP address and before/after data snapshots.

This schema ensures referential integrity and supports the budgeting, procurement, inventory and finance workflows described elsewhere.  When adding new entities or relationships, follow similar conventions and define foreign keys explicitly.
