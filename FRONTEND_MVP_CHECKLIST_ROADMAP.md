# Frontend-Only Checklist

## Phase 1 - Reframe Current App (Foundation)
- [ ] Rename product language from "Quote Management" to "Invoice Processing" in core UI (`layout`, sidebar, login, dashboard headings).
- [ ] Add a new top-level module: `Invoice Inbox`.
- [ ] Keep existing mock auth/roles, but add AP-oriented labels (e.g., `Reviewer`, `Finance` views).
- [ ] Add a simple global status legend for invoice lifecycle.

## Phase 2 - Define Mock Data Model (Critical)
- [ ] Create mock entity `IncomingInvoice` (separate from sales invoice).
- [ ] Add fields: supplier, invoice number, invoice date, due date, currency, subtotal, VAT, total, line items, attachment name/url.
- [ ] Add extraction metadata: `aiConfidence`, `aiProvider`, `extractedAt`.
- [ ] Add workflow status: `NEW`, `EXTRACTED`, `NEEDS_REVIEW`, `APPROVED`, `EXPORTED`.
- [ ] Add correction tracking fields: `originalValue`, `correctedValue`, `correctedBy`, `correctedAt`.
- [ ] Add export metadata: `exportStatus`, `exportedAt`, `exactReference` (mock string).

## Phase 3 - Build Core Screens (MVP UI)
- [ ] **Inbox page**: table/cards with filters by status, supplier, date.
- [ ] **Upload page**: drag/drop area + mocked "processing" progress.
- [ ] **Review page**: split view (attachment preview left, extracted fields right).
- [ ] **Validation UI**: highlight missing/low-confidence fields.
- [ ] **Correction UI**: editable fields + "mark as corrected" action.
- [ ] **Approve action**: move to `APPROVED`.
- [ ] **Export action (mock Exact)**: move to `EXPORTED` with fake reference ID.
- [ ] **History/timeline panel**: upload, extraction, corrections, approval, export.

## Phase 4 - Dutch UX & Accounting Fit
- [ ] Translate visible UI to Dutch (buttons, labels, statuses, alerts).
- [ ] Set locale formatting to `nl-NL` for dates/numbers.
- [ ] Default currency to EUR.
- [ ] Add Dutch VAT labels (`BTW`) and common VAT options.
- [ ] Add supplier fields often used in NL context (KvK, BTW-nummer placeholders).

## Phase 5 - Dashboard for AP Workflow
- [ ] Add KPI cards: New, Needs Review, Approved, Exported, Failed Exports.
- [ ] Add confidence metric: "Average extraction confidence".
- [ ] Add correction metric: "Fields corrected this week".
- [ ] Add export metric: "Mock export success rate".

## Phase 6 - Demo-Ready Polish
- [ ] Seed realistic Dutch mock invoices (5-15 examples across statuses).
- [ ] Add empty states and loading/skeleton states.
- [ ] Add clear toasts/notifications for each workflow action.
- [ ] Add an in-app "How it works" help panel (3 steps: Upload -> Review -> Export).
- [ ] Add role-based view restrictions for reviewer vs viewer.

---

# Suggested Roadmap (2 Weeks, Fast MVP)

## Week 1: Core Flow
- **Day 1-2**: Data model + mock seed data + status lifecycle.
- **Day 3-4**: Inbox + Upload screen + processing simulation.
- **Day 5**: Review/edit screen with confidence highlights and correction capture.

## Week 2: Export + Localization + Demo Finish
- **Day 6-7**: Approve + Mock Exact export + export history.
- **Day 8**: Dutch localization (`nl-NL`, EUR, BTW labels).
- **Day 9**: AP dashboard metrics.
- **Day 10**: QA pass, UX polish, demo script, basic docs.

---

# Definition of Done (Frontend-Only MVP)
- User can upload invoice file (mocked).
- System shows extracted fields with confidence (mocked AI output).
- User can correct fields and approve.
- User can export to Exact (mocked action + reference ID).
- Full status flow visible in inbox and detail timeline.
- Dutch UI + EUR + nl date/number formatting.
- All data persists via localStorage mock layer.

---

# Build Order (Most Important First)
1. `IncomingInvoice` model + statuses
2. Inbox list + filters
3. Review/edit screen
4. Approve/export actions
5. Dutch localization
6. Dashboard + polish
