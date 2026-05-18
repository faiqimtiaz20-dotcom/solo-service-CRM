# Solo Service CRM — UI Scope (Frontend Only)

**Product:** Job management / lightweight CRM for solo home and field service operators  
**Audience:** Mobile cleaners, lawn care, mobile trades, similar one-person businesses  
**Goal of this doc:** Complete inventory of screens, layouts, and UI components to build **UI only** (mock data / no backend required for first pass).  
**Stack assumption:** Next.js App Router + Tailwind (matches current repo); mobile-first responsive.

**Phases referenced below:**
- **P1** = MVP UI (build now)
- **P2** = Next UI slice (stub or hide in nav)
- **P3** = Later (document only; do not build in first UI pass unless noted)

---

## 1. Design principles (UI)

| Principle | UI implication |
|-----------|----------------|
| Solo operator | No team management, no complex permissions UI in P1 |
| Simple | Fixed dashboard first; avoid widget builder in P1 |
| Mobile-friendly | Bottom nav or collapsible sidebar on mobile; large tap targets |
| One workflow | Clear CTAs: New Job, New Quote, New Contact |
| Customizable (light) | Settings for labels, accent color, logo — not full layout editor in P1 |

---

## 2. Information architecture & navigation

### 2.1 Primary navigation (authenticated)

| Nav item | Route | Phase |
|----------|-------|-------|
| Dashboard | `/dashboard` | P1 |
| Jobs | `/jobs` | P1 |
| Tasks | `/tasks` | P1 (or merge into Jobs — see note below) |
| Schedule | `/schedule` | P1 |
| Communications | `/communications` | P1 (lite) |
| Contacts | `/contacts` | P1 |
| Quotes | `/quotes` | P1 |
| Invoices | `/invoices` | P1 |
| AI Receptionist | `/ai-receptionist` | P2 (nav item can show “Coming soon”) |
| Settings | `/settings` | P1 |

**Note — Tasks vs Jobs:** If scope is trimmed, replace Tasks nav with “Tasks” tab inside Job detail only; this doc lists Tasks as separate module per original concept.

### 2.2 Secondary / utility routes

| Route | Purpose | Phase |
|-------|---------|-------|
| `/login` | Sign in | P1 |
| `/signup` | Register | P1 |
| `/forgot-password` | Password reset request | P1 |
| `/onboarding` | First-run setup wizard | P1 |
| `/search` | Global search results | P1 |
| `/notifications` | Notification center | P1 |
| `/help` | How it works / FAQ | P2 |
| `/import` | CSV import wizard | P2 |

### 2.3 Public / customer-facing (no app shell)

| Route | Purpose | Phase |
|-------|---------|-------|
| `/p/quote/[token]` | Customer views quote | P1 |
| `/p/invoice/[token]` | Customer views invoice | P1 |

---

## 3. App shell & shared UI (build once)

### 3.1 Layouts

| ID | Name | Description |
|----|------|-------------|
| L-01 | **Auth layout** | Centered card, logo, no sidebar (login, signup, forgot password) |
| L-02 | **Onboarding layout** | Step indicator, progress bar, minimal chrome |
| L-03 | **App layout** | Sidebar (desktop) + top bar + main content; mobile: hamburger or bottom nav |
| L-04 | **Public document layout** | Clean branded header (business logo), document body, footer terms |

### 3.2 Global components

| ID | Component | Used on |
|----|-----------|---------|
| G-01 | **Sidebar** | Active route highlight, icons + labels, collapse on tablet |
| G-02 | **Top bar** | Page title, global search trigger, notifications bell, user menu |
| G-03 | **Mobile bottom nav** | Optional alternative: Dashboard, Jobs, Schedule, Contacts, More |
| G-04 | **Page header** | Title, breadcrumb, primary/secondary actions |
| G-05 | **Empty state** | Illustration/icon, message, CTA button |
| G-06 | **Loading skeleton** | List rows, cards, detail panels |
| G-07 | **Error state** | Inline + full-page retry |
| G-08 | **Toast / alert** | Success, error, info (save, send, etc.) |
| G-09 | **Confirm dialog** | Delete, cancel job, mark paid |
| G-10 | **Status badge** | Job, quote, invoice, task, comms statuses |
| G-11 | **Avatar / initials** | Contacts, user menu |
| G-12 | **Filter bar** | Search input, status chips, date range |
| G-13 | **Pagination** | Tables and lists |
| G-14 | **Activity timeline** | Contact detail, job detail, comms |
| G-15 | **File upload dropzone** | Photos on jobs, logo in settings |
| G-16 | **Contact picker** | Modal to select contact (quotes, jobs, invoices) |
| G-17 | **Service/line-item picker** | Modal from catalog (quotes, invoices) |
| G-18 | **Date/time picker** | Schedule, job scheduling |
| G-19 | **Currency / money input** | Line items, totals |
| G-20 | **Notes panel** | Reusable rich-text or plain textarea block |

---

## 4. Authentication & onboarding (P1)

### 4.1 Screens

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| A-01 | Login | `/login` | Email, password, remember me, forgot link, sign up link |
| A-02 | Sign up | `/signup` | Name, business name, email, password, terms checkbox |
| A-03 | Forgot password | `/forgot-password` | Email, submit, back to login |
| A-04 | Onboarding — Welcome | `/onboarding` step 1 | Value prop, Get started |
| A-05 | Onboarding — Business profile | step 2 | Business name, phone, timezone, currency |
| A-06 | Onboarding — Branding | step 3 | Logo upload, accent color picker |
| A-07 | Onboarding — Services | step 4 | Add 3 quick services (name + price) or skip |
| A-08 | Onboarding — Done | step 5 | Go to dashboard CTA |

### 4.2 Modals / menus

| ID | UI | Notes |
|----|-----|-------|
| A-M01 | User menu (header) | Profile, settings, logout |
| A-M02 | Session expired modal | Re-login prompt |

---

## 5. Dashboard (P1)

### 5.1 Screens

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| D-01 | Dashboard home | `/dashboard` | Greeting + business name |
| | | | **Metric cards (fixed set):** Jobs this week, Open quotes, Unpaid invoices, Upcoming today |
| | | | **Upcoming list:** Next 5 jobs/tasks with time + contact |
| | | | **Recent activity:** Last 10 events (quote sent, job completed, etc.) |
| | | | **Quick actions:** New Job, New Quote, New Contact |
| | | | P2: call minutes/credits card when AI module live |

### 5.2 Components

| ID | Component |
|----|-----------|
| D-C01 | Metric card |
| D-C02 | Upcoming row (time, title, contact, status badge) |
| D-C03 | Activity feed item (icon, description, relative time) |

---

## 6. Jobs (P1)

### 6.1 Screens

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| J-01 | Jobs board | `/jobs` | Kanban columns: **New → Quoted → Scheduled → In Progress → Completed** |
| | | | Drag-and-drop cards (UI only; mock reorder) |
| | | | Board/List toggle (list = table view) |
| | | | Filter: status, date, contact, search |
| | | | FAB or header: **New Job** |
| J-02 | Jobs list view | `/jobs?view=list` | Table: title, contact, status, scheduled date, total |
| J-03 | New job | `/jobs/new` | Form: title, contact, service address, description, scheduled date/time, linked quote (optional), internal notes |
| J-04 | Job detail | `/jobs/[id]` | Header: title, status badge, actions (Edit, Complete, Create Invoice) |
| | | | Tabs: **Overview \| Checklist \| Photos \| Activity** |
| | | | Overview: contact card, address, schedule, line items summary, notes |
| | | | Checklist: subtasks with checkboxes |
| | | | Photos: gallery + upload |
| | | | Activity: timeline |
| J-05 | Edit job | `/jobs/[id]/edit` | Same fields as new |

### 6.2 Modals / drawers

| ID | UI | Trigger |
|----|-----|---------|
| J-M01 | Quick create job drawer | From schedule, contact detail, dashboard |
| J-M02 | Change status dropdown | Job card / detail |
| J-M03 | Link to quote picker | Job form |
| J-M04 | Complete job confirmation | Marks complete, prompt to create invoice |
| J-M05 | Job card (kanban) | Title, contact, date, amount, status color |

### 6.3 Job card fields (kanban)

- Job title  
- Contact name  
- Scheduled date/time (if any)  
- Service address (truncated)  
- Optional quote/invoice badge  

---

## 7. Tasks (P1)

### 7.1 Screens

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| T-01 | Tasks board | `/tasks` | Columns: **To Do \| In Progress \| Done** |
| T-02 | New task | `/tasks/new` | Title, due date, priority, link to job (optional), notes |
| T-03 | Task detail | `/tasks/[id]` | Inline edit or slide-over: status, due date, notes, linked job link |
| T-04 | Edit task | `/tasks/[id]/edit` | Full form |

### 7.2 Modals

| ID | UI |
|----|-----|
| T-M01 | Quick add task (minimal: title + due date) |
| T-M02 | Task card (kanban): title, due date, priority chip, linked job |

**Scope trim option:** Hide `/tasks` nav; show T-01 as tab on J-04 only.

---

## 8. Schedule (P1)

### 8.1 Screens

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| S-01 | Calendar | `/schedule` | Views: **Month \| Week \| Day** (week default on desktop, day on mobile) |
| | | | Events: jobs (color) + tasks (different color) |
| | | | Click slot → create job/task |
| | | | Click event → open job/task detail drawer |
| S-02 | Availability settings | `/settings/availability` | Working days/hours, slot duration, buffer (see Settings) |

### 8.2 Modals / drawers

| ID | UI |
|----|-----|
| S-M01 | Event detail drawer |
| S-M02 | Create event picker: Job or Task |
| S-M03 | Unscheduled jobs sidebar (optional): drag to calendar |

---

## 9. Contacts (P1)

### 9.1 Screens

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| C-01 | Contacts list | `/contacts` | Search, tags filter, table/cards: name, phone, email, last activity |
| C-02 | New contact | `/contacts/new` | Name, phone, email, service address(es), tags, notes |
| C-03 | Contact detail | `/contacts/[id]` | Header: name, call/text/email quick actions |
| | | | Tabs: **Details \| Jobs \| Quotes \| Invoices \| Notes \| Activity** |
| C-04 | Edit contact | `/contacts/[id]/edit` | Full form |

### 9.2 Modals

| ID | UI |
|----|-----|
| C-M01 | Quick create contact (minimal fields) |
| C-M02 | Add note modal |
| C-M03 | Archive contact confirm |

---

## 10. Quotes (P1)

### 10.1 Screens

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| Q-01 | Quotes list | `/quotes` | Filters: Draft, Sent, Accepted, Declined, Expired |
| | | | Table: #, contact, total, status, valid until, sent date |
| Q-02 | New quote | `/quotes/new` | Contact, line items (from catalog), subtotal, tax, discount, total, notes, valid until |
| Q-03 | Quote detail | `/quotes/[id]` | Preview panel, status, actions: Edit, Send, Download PDF, **Convert to Job** |
| Q-04 | Edit quote | `/quotes/[id]/edit` | Same as new |
| Q-05 | Send quote | `/quotes/[id]/send` or modal | To email, subject, message template, preview |

### 10.2 Public

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| Q-P01 | Public quote view | `/p/quote/[token]` | Branded header, line items, total, Accept / Decline (P1 can mock) |

### 10.3 Modals / components

| ID | UI |
|----|-----|
| Q-M01 | Line item row editor (qty, price, description) |
| Q-M02 | Add from service catalog |
| Q-M03 | Send confirmation + status update |
| Q-M04 | Convert to job wizard (prefill job form) |

---

## 11. Invoices (P1)

### 11.1 Screens

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| I-01 | Invoices list | `/invoices` | Filters: Draft, Sent, Paid, Overdue |
| I-02 | New invoice | `/invoices/new` | From scratch or from job/quote |
| I-03 | Invoice detail | `/invoices/[id]` | Totals, status, Send, PDF, **Mark as Paid**, payment method notes |
| I-04 | Edit invoice | `/invoices/[id]/edit` | Line items, due date, terms |
| I-05 | Send invoice | modal or `/invoices/[id]/send` | Email + preview |

### 11.2 Public

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| I-P01 | Public invoice view | `/p/invoice/[token]` | Branded, line items, Pay button (P2: Stripe) / “Mark paid” N/A |

### 11.3 Modals

| ID | UI |
|----|-----|
| I-M01 | Mark as paid (date, method, reference) |
| I-M02 | Create from job (prefill) |
| I-M03 | Record partial payment (P2) |

---

## 12. Services catalog (P1 — required for quotes/invoices)

Listed under Settings but also used globally.

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| SV-01 | Services list | `/settings/services` | Name, default price, duration, active |
| SV-02 | New service | `/settings/services/new` | Name, description, price, tax rate, default duration |
| SV-03 | Edit service | `/settings/services/[id]/edit` | Same |

**Picker:** G-17 used on quote/invoice forms.

---

## 13. Communications (P1 lite / P2 full)

### 13.1 P1 screens (lite)

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| M-01 | Communications hub | `/communications` | Tabs: **All \| Calls \| SMS \| Email** (SMS/Email can be “coming soon” banners) |
| M-02 | Call log list | tab | Date, contact, direction, duration, link to summary |
| M-03 | Call detail | `/communications/calls/[id]` | Duration, contact, summary text, transcript accordion (mock), link to job |
| M-04 | Log call (manual) | modal | Contact, date, duration, notes |

### 13.2 P2 screens

| ID | Screen | Key UI elements |
|----|--------|-----------------|
| M-05 | SMS thread list | Conversations by contact |
| M-06 | SMS thread detail | Message bubbles, compose, templates |
| M-07 | Email thread list | Subject, contact, date |
| M-08 | Email compose | To, subject, body, attach quote/invoice |

---

## 14. AI Receptionist (P2 — UI shell in P1 optional)

### 14.1 P1 optional placeholder

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| AI-00 | Coming soon | `/ai-receptionist` | Explainer, waitlist CTA, link to settings |

### 14.2 P2 screens

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| AI-01 | AI dashboard | `/ai-receptionist` | Minutes/credits balance, usage chart, recent calls |
| AI-02 | Buy credits | `/ai-receptionist/credits` | Packages, checkout CTA (mock) |
| AI-03 | Call history | `/ai-receptionist/calls` | List with filters |
| AI-04 | Call detail | `/ai-receptionist/calls/[id]` | Transcript, summary, actions: create contact, create job |
| AI-05 | AI settings | `/settings/ai-receptionist` | Greeting script, FAQs, business hours, escalation phone |

---

## 15. Settings (P1)

### 15.1 Settings hub

| ID | Screen | Route |
|----|--------|-------|
| ST-00 | Settings index | `/settings` | Grouped links (cards or list) |

### 15.2 Settings sections

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| ST-01 | Business profile | `/settings/business` | Name, phone, email, address, timezone, currency |
| ST-02 | Branding | `/settings/branding` | Logo, accent color, document footer text |
| ST-03 | Customize labels | `/settings/labels` | Rename nav items (e.g. Jobs → “Projects”) — mock save |
| ST-04 | Services catalog | `/settings/services` | See §12 |
| ST-05 | Quote & invoice defaults | `/settings/documents` | Prefix/numbering, default terms, tax rate, due days |
| ST-06 | Availability | `/settings/availability` | Hours per day, breaks, slot length |
| ST-07 | Notifications | `/settings/notifications` | Toggles: appointment reminder, quote follow-up, overdue invoice |
| ST-08 | Account | `/settings/account` | Name, email, change password |
| ST-09 | Import / export | `/settings/data` | Import contacts CSV, export data (P2 functional) |
| ST-10 | Billing & plan | `/settings/billing` | P2 / placeholder |

### 15.3 P2 settings

| ID | Screen | Route |
|----|--------|-------|
| ST-11 | SMS integration | `/settings/integrations/sms` |
| ST-12 | Email integration | `/settings/integrations/email` |
| ST-13 | Payments (Stripe) | `/settings/integrations/payments` |
| ST-14 | AI receptionist | `/settings/ai-receptionist` |

---

## 16. Notifications (P1)

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| N-01 | Notification center | `/notifications` | List: type icon, message, time, read/unread |
| N-02 | Notification bell dropdown | header | Last 5 + “View all” |

---

## 17. Global search (P1)

| ID | Screen | Route | Key UI elements |
|----|--------|-------|-----------------|
| X-01 | Search results | `/search?q=` | Grouped: Contacts, Jobs, Quotes, Invoices |
| X-02 | Search command palette | shortcut / header | Quick jump (optional P1) |

---

## 18. Cross-module workflows (UI flows to wire with mock actions)

These are **not separate pages** but required user flows:

| Flow | Steps (UI) |
|------|------------|
| Quote → Job | Q-03 → “Convert to Job” → J-03 prefilled |
| Job → Invoice | J-04 → “Create Invoice” → I-02 prefilled |
| Quote → Send → Public | Q-03 → send modal → Q-P01 |
| Complete job → Invoice prompt | J-M04 → I-02 |
| Contact → New quote/job | C-03 quick actions |
| Schedule → Create job | S-01 slot click → J-M01 |
| Call log → Create job | M-03 → link/create job |

---

## 19. Responsive & mobile-specific UI

| Area | Mobile behavior |
|------|-----------------|
| Jobs board | Horizontal scroll columns OR list-only on small screens |
| Job detail | Sticky footer: Call, Navigate (maps link), Complete |
| Contacts | Swipe actions optional: call, text |
| Quotes/invoices | Simplified create form (stepped wizard on mobile) |
| Schedule | Day view default; pinch/zoom not required |
| Dashboard | Stack cards vertically |

---

## 20. UI states checklist (apply per list/detail screen)

For each **list** and **detail** screen, include:

- [ ] Loading skeleton  
- [ ] Empty state with CTA  
- [ ] Error state with retry  
- [ ] No results (filtered)  
- [ ] Success toast on save/send  
- [ ] Validation errors on forms  

---

## 21. Screen count summary

| Area | P1 screens (approx.) | P2+ screens |
|------|----------------------|-------------|
| Auth & onboarding | 8 | — |
| Dashboard | 1 | — |
| Jobs | 5 | — |
| Tasks | 4 | — |
| Schedule | 1 (+availability in settings) | — |
| Contacts | 4 | — |
| Quotes | 5 + 1 public | — |
| Invoices | 5 + 1 public | payment UI |
| Communications | 4 | 4 |
| Services (settings) | 3 | — |
| Settings | 10 | 4 |
| Notifications | 1 | — |
| Search | 1 | — |
| AI Receptionist | 1 placeholder | 5 |
| **Total** | **~54 routes/views** | **~13** |

---

## 22. Recommended UI build order

1. **Shell:** L-03, G-01–G-08, navigation  
2. **Auth + onboarding:** A-01–A-08  
3. **Contacts:** C-01–C-04 (hub for linking)  
4. **Services catalog:** SV-01–SV-03, G-17  
5. **Jobs + Tasks:** J-01–J-05, T-01–T-04  
6. **Schedule:** S-01, S-M01–M02  
7. **Quotes + public quote:** Q-01–Q-P01  
8. **Invoices + public invoice:** I-01–I-P01  
9. **Dashboard:** D-01 (uses mock aggregates)  
10. **Communications lite:** M-01–M-04  
11. **Settings:** ST-00–ST-09  
12. **Notifications + search:** N-01, X-01  
13. **AI placeholder:** AI-00  
14. **Polish:** empty/loading states, mobile pass  

---

## 23. Out of scope for UI v1 (do not build yet)

- Multi-user / team roles UI  
- Full drag-and-drop dashboard widget builder  
- Full SMS/email integration screens (use placeholders)  
- Stripe checkout UI (button placeholder on public invoice only)  
- AI booking into live calendar (P3)  
- Inventory / parts  
- QuickBooks/Xero integration screens  
- Advanced reporting / analytics beyond dashboard cards  
- Custom kanban column editor (fixed columns in P1)  

---

## 24. Mock data requirements (for UI-only build)

Minimum entities to seed in localStorage or JSON mocks:

- `business`, `user`  
- `contacts` (15–20)  
- `services` (8–10)  
- `jobs` (20+, all pipeline stages)  
- `tasks` (10+)  
- `quotes` (10+, mixed statuses)  
- `invoices` (10+, mixed statuses)  
- `callLogs` (5–10)  
- `activities` (timeline events)  
- `notifications` (5–10)  

---

## 25. Relation to existing repo docs

| File | Purpose |
|------|---------|
| `PROJECT_SCOPE.md` | Original quote/order/invoice **fullstack** scope (different product) |
| `FRONTEND_SCOPE.md` | Frontend milestones for quote management CRM |
| **`SOLO_SERVICE_CRM_UI_SCOPE.md`** | **This doc** — solo field-service operator app, UI only |

When implementing UI in this repo, either start a **new route group** (e.g. `app/(solo)/...`) or a new project folder to avoid mixing with invoice-inbox / quote-management screens.

---

## 26. Optional: Lovable / design handoff checklist

When you have mockup images, map each screen ID (e.g. `J-01`) to a Figma/Lovable frame:

| Screen ID | Mockup frame name | Notes |
|-----------|-------------------|-------|
| D-01 | | |
| J-01 | | |
| … | | |

---

*Document version: 1.0 — UI scope for Phase 1 MVP + Phase 2 stubs.*
