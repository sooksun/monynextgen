# Workflows

This document describes the main workflows that the system orchestrates.  Mapping out these flows helps Cursor AI understand how different modules interact and what sequence of actions to expect.  The workflows reflect the business processes mandated by Thai regulations【669958596641154†L277-L293】.

## 1. Planning & Budgeting

1. **Create fiscal year** – The planning officer defines a new fiscal year, including dates and budget statuses.
2. **Enter student enrolment** – The officer records student counts by level for the new year.
3. **Define budget heads** – Each head (e.g. lunch programme, learning materials, staff development) is given a per‑student rate.
4. **Calculate budget estimates** – The system calculates total expected revenue for each head: carry‑over from the previous year + (rate per student × total students).
5. **Create policies and plans** – Long‑term goals are defined and broken into plans, tasks and KPIs.
6. **Create projects** – Projects are created under plans and are assigned budget heads and amounts.  Projects start in `draft` status.
7. **Submit and approve projects** – Projects are submitted for approval.  Directors approve and lock project budgets by month of May.

## 2. Purchase Request (PR)

1. **Submit PR** – Project owners select a project and specify items (quantity, unit, unit price) along with purpose and desired procurement method.
2. **Check budget** – The system checks whether the project has enough uncommitted funds in its `project_budget`.  If not, it rejects the PR.
3. **Approve PR** – Planning officers or directors review and approve the PR.  Upon approval, the requested amount is added to the project’s `committed` column.

## 3. Procurement & Contracts

1. **Create contract/PO** – The procurement officer selects an approved PR and creates a PO/contract specifying the vendor, total amount, contract number and delivery dates.
2. **Select procurement method** – The officer follows the appropriate method (e.g. e‑bidding) as per the 2017 regulations.
3. **Sign contract** – Once the contract is signed, the project’s `obligated` amount is incremented and `committed` is decremented accordingly.
4. **Receive goods/services** – Goods or services are delivered, and the officer records a goods receipt (GR) with quantities and accepted amounts.  Inventory levels are updated, and the GR status is set to `completed`.

## 4. Accounts Payable & Payment

1. **Record invoice** – The finance officer creates an invoice record (`ap_invoice`) referencing the PO/contract.  It includes the invoice number, date, gross amount, VAT, withholding tax and net amount.  Upon verification, the project’s `accrued` balance is incremented.
2. **Request payment** – A payment request is submitted for approval by directors.  Payment methods can be cheque or bank transfer.
3. **Approve and pay** – When the director approves, the finance officer issues a cheque or executes a transfer.  The project’s `paid` balance is incremented and the invoice status becomes `paid`.
4. **Update registers** – Each payment is logged in the appropriate `money_register` (e.g. budget fund, non‑budget fund) and the daily cash report is updated.

## 5. Inventory Management

1. **Receive items** – When a GR is recorded, stock is added to the inventory.  A new lot is created with the received quantity and cost.
2. **Issue items** – When a project or user requires materials, an issue transaction is recorded and stock levels are decreased.
3. **Adjust stock** – Adjustments for breakage, loss or inventory corrections are recorded with appropriate reasons.

## 6. Daily Cash Reporting

At the end of each working day, the system aggregates all financial register entries (income, expense, deposits) and produces a summary of cash balances.  This report is stored in `daily_cash_report` and can be sent to management via email or downloaded as PDF.

These workflows ensure that budgets are controlled, purchases are approved, goods are tracked, liabilities are recorded and cash flows are monitored.  When instructing Cursor AI to generate code for a given task, reference these flows to ensure the correct sequence of operations and state transitions.
