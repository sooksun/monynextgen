# Domain Modules

This document describes the major modules of the system and their responsibilities.  Each module corresponds to a distinct area of the school’s operational workflow.  Understanding the modules will help Cursor AI determine which services, entities and API routes to generate when asked to implement new features.

## Policy & Planning

The planning module manages strategic direction and budget planning.  It supports the definition of **fiscal years**, **budget heads**, **student enrolments**, **budget estimates**, **policies**, **goals**, **indicators**, **plans**, **tasks**, **projects** and **project budgets**.

Responsibilities include:

- Defining fiscal years with start/end dates and status (`planning`, `approved`, `locked`, `closed`).
- Defining budget heads with per‑student rates and calculating budget estimates from the previous year’s carry‑over plus per‑student allocations.
- Creating policies and long‑term goals; breaking them into plans and tasks; attaching key performance indicators (KPIs).
- Creating projects linked to plans and budget heads; submitting projects for approval and locking budgets once approved.

## Procurement & Contracts

This module handles the entire procurement cycle from purchase requests to contracts and goods receipts.  Entities include **procurement methods**, **vendors**, **purchase requisitions (PR)** with line items, **contracts or purchase orders (PO)**, **goods receipts (GR)** and **approvals**.

Responsibilities include:

- Accepting purchase requests from project owners; validating budget availability; routing PRs for approval.
- Selecting procurement methods (e.g. **e‑bidding**, **e‑market**, **specific method**) in line with Thai procurement law.
- Maintaining vendor records (name, address, tax ID, bank account, contact info).
- Generating purchase orders or contracts; tracking their status from draft to signed to active to completed.
- Recording goods and services received; supporting partial deliveries and multiple receipts per contract.
- Integrating with the inventory module to update stock levels and with the finance module to record liabilities.

## Inventory

The inventory module maintains a master list of materials and supplies and tracks movements.  Entities include **inventory items**, **lots**, and **transactions**.

Responsibilities include:

- Recording goods received from procurement into lots with quantity and cost.
- Issuing items to users or projects and adjusting on‑hand quantities.
- Tracking average cost per unit and calculating reorder points.
- Providing reports on stock movement and current balances.

## Finance & Registers

This module manages accounts payable, payments and financial registers.  Entities include **accounts payable invoices**, **payments**, **bank accounts**, **money registers** and **daily cash reports**.

Responsibilities include:

- Recording invoices against PO/contracts; validating invoice amounts, VAT and withholding tax.
- Creating payment requests; submitting them for approval by directors; issuing cheques or transfers.
- Updating budget statuses (`committed`, `obligated`, `accrued`, `paid`) in project budgets.
- Maintaining financial registers for budget funds, non‑budget funds, deposit funds, documents representing cash and revenue remittances in accordance with the **ระบบควบคุมการเงินของหน่วยงานย่อย พ.ศ. 2544**.
- Producing daily cash reports that aggregate balances across all registers.

## User & Security

This module manages user accounts, roles and permissions.  It ensures that only authorised users can access specific features and keeps an audit trail of all actions.

Responsibilities include:

- Creating and managing user accounts (username, password hash, roles).
- Defining roles (e.g. **planning officer**, **project owner**, **procurement officer**, **finance officer**, **director**, **auditor**) and mapping them to permissions.
- Enforcing role‑based access control on all API endpoints using NestJS guards.
- Recording audit logs with details of who performed which action and when.
