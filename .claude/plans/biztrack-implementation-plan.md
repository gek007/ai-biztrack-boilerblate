# BizTrack Implementation Plan

## Context

We're transforming a Next.js 16 boilerplate (agentic-coding-starter-kit) into **BizTrack** — a business income & expense tracker for small business owners. The boilerplate already has working authentication (Better Auth), PostgreSQL with Drizzle ORM, file storage (local/Vercel Blob), and AI chat (OpenRouter). We need to add all domain-specific functionality: transactions, file attachments, dashboards, and exports.

**Key decisions:**
- Single-user per account (no team/role features in v1.0)
- Bar charts + donut chart for dashboard visuals
- Skip OCR — manual entry only
- Dashboard is the default post-login page

---

## Phase M1 — Foundation + Transaction CRUD + File Upload

### Step 1: Database Schema

**File:** `src/lib/schema.ts` — Add these tables (UUID PKs, text FK to `user.id`):

**`business_profile`** — one per user
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK, gen_random_uuid |
| userId | text | FK→user.id, cascade, unique |
| businessName | text | |
| businessType | text | sole_proprietor/llc/corporation/partnership/other |
| taxId | text | nullable |
| fiscalYearStartMonth | integer | 1–12, default 1 |
| currency | text | default 'USD' (ISO 4217) |
| createdAt/updatedAt | timestamp | |

**`category`** — system defaults (userId=null) + user customs
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| userId | text | nullable FK→user.id, cascade |
| name | text | |
| type | text | 'income' / 'expense' / 'both' |
| icon | text | nullable, lucide icon name |
| color | text | nullable, hex |
| isDefault | boolean | default false |
| sortOrder | integer | default 0 |

Unique constraint: `(userId, name, type)`

**`transaction`** — core table
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| userId | text | FK→user.id, cascade |
| type | text | 'income' / 'expense' |
| amount | numeric(12,2) | notNull |
| currency | text | default 'USD' |
| date | date | notNull |
| description | text | nullable |
| categoryId | uuid | FK→category.id, set null |
| vendor | text | nullable (expenses) |
| source | text | nullable (income) |
| isTaxDeductible | boolean | default false |
| taxRate | numeric(5,2) | nullable |
| taxAmount | numeric(12,2) | nullable |
| notes | text | nullable |

Indexes: `(userId, date)`, `(userId, type)`, `(categoryId)`

**`transaction_tag`** — many-to-many
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| transactionId | uuid | FK→transaction.id, cascade |
| tag | text | notNull |

Unique: `(transactionId, tag)`

**`attachment`** — file records
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| userId | text | FK→user.id, cascade |
| transactionId | uuid | FK→transaction.id, set null, nullable |
| filename | text | stored filename |
| originalFilename | text | user's original name |
| mimeType | text | |
| size | integer | bytes |
| url | text | public URL |
| pathname | text | storage key |
| createdAt | timestamp | |

Add Drizzle `relations` for all tables. Import `uuid`, `numeric`, `date`, `integer` from `drizzle-orm/pg-core`.

After editing schema: `pnpm db:generate && pnpm db:migrate`

### Step 2: Seed Default Categories

**New file:** `scripts/seed-categories.ts`

**Income:** Sales, Freelance/Consulting, Interest, Dividends, Rental Income, Refunds, Other Income
**Expense:** Office Supplies, Software/Subscriptions, Travel, Meals/Entertainment, Utilities, Rent/Lease, Insurance, Professional Services, Marketing/Advertising, Taxes/Licenses, Equipment, Shipping, Other Expense

Run via: `pnpm tsx scripts/seed-categories.ts`

### Step 3: Install Dependencies

**shadcn components:**
```bash
pnpm dlx shadcn@latest add table select tabs popover calendar command form checkbox switch tooltip sheet scroll-area progress alert-dialog chart pagination
```

**npm packages:**
```bash
pnpm add react-hook-form @hookform/resolvers date-fns @tanstack/react-table recharts papaparse jspdf jspdf-autotable
pnpm add -D @types/papaparse
```

### Step 4: Update Storage Config

**File:** `src/lib/storage.ts`
- Change `maxSize` from `5 * 1024 * 1024` to `25 * 1024 * 1024` (25MB per PRD)
- Add `"image/heic"` and `"image/heif"` to `allowedTypes`
- Add `".heic"` and `".heif"` to `ALLOWED_EXTENSIONS`

### Step 5: Create Shared Validation Schemas

**New files:**
- `src/lib/validations/transaction.ts` — Zod schemas for create/update (shared client + server)
- `src/lib/validations/category.ts` — Zod schemas for category CRUD
- `src/lib/validations/settings.ts` — Zod schemas for business profile

### Step 6: Create Data Access Layer

**New files:**
- `src/lib/queries/transactions.ts` — `getTransactions()`, `getTransactionById()`, `createTransaction()`, `updateTransaction()`, `deleteTransaction()`, `getTransactionSummary()`
- `src/lib/queries/categories.ts` — `getCategories()`, `createCategory()`, `updateCategory()`, `deleteCategory()`
- `src/lib/queries/attachments.ts` — `getAttachments()`, `createAttachment()`, `deleteAttachment()`, `linkAttachment()`
- `src/lib/queries/dashboard.ts` — `getDashboardOverview()`, `getTaxSummary()`

All queries filter by `userId` from session — no data leakage.

### Step 7: Create Utility Files

- `src/lib/format.ts` — `formatCurrency(amount, currency)` via `Intl.NumberFormat`, date helpers via `date-fns`

### Step 8: API Routes

**Transactions:**
- `POST /api/transactions` — create
- `GET /api/transactions` — list with filters (type, categoryId, dateFrom, dateTo, search, page, limit, sort)
- `GET /api/transactions/[id]` — get single
- `PUT /api/transactions/[id]` — update
- `DELETE /api/transactions/[id]` — delete

**Categories:**
- `GET /api/categories` — list (defaults + user custom)
- `POST /api/categories` — create custom
- `PUT /api/categories/[id]` — update
- `DELETE /api/categories/[id]` — delete

**Tags:**
- `GET /api/tags` — list unique tags for autocomplete

**Attachments:**
- `POST /api/attachments` — upload (multipart, optional transactionId)
- `GET /api/attachments` — list all (document library)
- `DELETE /api/attachments/[id]` — delete
- `POST /api/attachments/[id]/link` — link orphan to transaction

**Settings:**
- `GET /api/settings/profile` — get business profile
- `PUT /api/settings/profile` — upsert business profile

**Dashboard:**
- `GET /api/dashboard/overview` — totals, monthly breakdown, top categories, recent items

**Export:**
- `GET /api/export/csv` — CSV of filtered transactions
- `GET /api/export/pdf` — PDF report

All routes: auth via `auth.api.getSession()`, validate with Zod, return JSON with proper status codes.

### Step 9: App Layout + Sidebar Navigation

**New file:** `src/app/(app)/layout.tsx`
- Server component calling `requireAuth()`
- Sidebar with links: Dashboard, Transactions, Documents, Reports, Settings
- Mobile: sidebar in a `Sheet` component
- Contains header with BizTrack branding + user profile

**New file:** `src/components/biztrack/app-sidebar.tsx`
- Sidebar nav component with active state highlighting
- Icons: `LayoutDashboard`, `ArrowLeftRight`, `FileText`, `BarChart3`, `Settings` from lucide

### Step 10: Transaction Components

**New files under `src/components/biztrack/`:**
- `transaction-form.tsx` — React Hook Form + Zod, category select, date picker, tag input, file dropzone
- `transaction-list.tsx` — `@tanstack/react-table` with sorting, pagination
- `transaction-filters.tsx` — filter bar (date range, type, category, search input)
- `transaction-detail.tsx` — full view with attachments
- `file-dropzone.tsx` — HTML5 drag-and-drop + file picker, validates before upload
- `file-preview.tsx` — inline image/PDF preview
- `attachment-list.tsx` — grid of attachments per transaction

### Step 11: Transaction Pages

- `src/app/(app)/transactions/page.tsx` — list with filters + "Add" button
- `src/app/(app)/transactions/new/page.tsx` — create form
- `src/app/(app)/transactions/[id]/page.tsx` — view/edit with attachments

### Step 12: Settings Page

- `src/app/(app)/settings/page.tsx` — business profile form + currency select + GDPR delete

### Step 13: Update Protected Routes

**File:** `src/lib/session.ts`
- Add to `protectedRoutes`: `"/transactions"`, `"/documents"`, `"/reports"`, `"/settings"`

**File:** `src/proxy.ts`
- Add to `config.matcher`: `"/transactions"`, `"/documents"`, `"/reports"`, `"/settings"`

---

## Phase M2 — Dashboard + Search + Documents + Export

### Step 14: Dashboard Components

**New files under `src/components/biztrack/`:**
- `stat-card.tsx` — KPI card (net profit, total income, total expenses, transaction count)
- `income-expense-chart.tsx` — monthly bar chart via shadcn `chart` (wraps Recharts, uses `--chart-1` through `--chart-5` CSS vars)
- `category-donut.tsx` — donut chart for top expense categories
- `recent-transactions.tsx` — compact list of 5–10 recent items

### Step 15: Dashboard Page

- `src/app/(app)/dashboard/page.tsx` — replaces boilerplate, Server Component fetching dashboard data via `getDashboardOverview()`
- Period selector (this month, last month, this quarter, this year, custom)
- Delete old `src/app/dashboard/` boilerplate

### Step 16: Document Library

- `src/app/(app)/documents/page.tsx` — grid/list of all uploads, filterable by date/type/transaction
- `src/components/biztrack/document-library.tsx` — search + filter + preview grid

### Step 17: Full-Text Search

- Add PostgreSQL GIN index on transaction description/vendor/source (raw SQL migration)
- Enhance `GET /api/transactions` with `ts_query` search
- Add search input to site header for authenticated users

### Step 18: Export Features

- `GET /api/export/csv` — uses `papaparse` to generate CSV from filtered transactions
- `GET /api/export/pdf` — uses `jspdf` + `jspdf-autotable` to generate formatted PDF
- Export buttons on transaction list and reports page

### Step 19: Reports Page

- `src/app/(app)/reports/page.tsx` — tabbed view: Tax Summary, Cash Flow
- Tax summary: income/expense totals by tax year, deductible breakdown
- Cash flow: monthly table with running balance

---

## Phase M3 — Polish (outlined, not detailed)

- Recurring transactions (auto-generate future entries)
- Bulk CSV import for transactions
- XLSX export via `exceljs`
- ZIP export of attachments via `archiver`
- Accountant export package (one-click bundle)

---

## Existing Files to Modify

| File | Change |
|------|--------|
| `src/lib/schema.ts` | Add 5 new tables + relations |
| `src/lib/storage.ts` | 25MB limit, HEIC support |
| `src/lib/session.ts` | Add new protected routes |
| `src/proxy.ts` | Add new routes to matcher |
| `src/app/layout.tsx` | Update metadata/title to "BizTrack" |
| `src/components/site-header.tsx` | Rebrand to BizTrack, add nav links |
| `src/app/page.tsx` | Replace boilerplate with BizTrack landing |
| `src/app/dashboard/` | Delete boilerplate, replaced by `(app)/dashboard` |

## Existing Utilities to Reuse

| Utility | Path | Used For |
|---------|------|----------|
| `upload()`, `deleteFile()` | `src/lib/storage.ts` | Attachment upload/delete |
| `requireAuth()` | `src/lib/session.ts` | Protecting all (app) pages |
| `auth.api.getSession()` | `src/lib/auth.ts` | API route authentication |
| `cn()` | `src/lib/utils.ts` | Class merging in all components |
| `useSession()` | `src/lib/auth-client.ts` | Client-side auth state |
| `db` | `src/lib/db.ts` | All database queries |

---

## Verification Plan

After each phase, run:
1. `pnpm lint && pnpm typecheck` — no errors
2. Manual test: create account → set business profile → add categories → add income/expense with attachments → verify dashboard shows correct data → export CSV/PDF
3. Check responsive layout on mobile (768px) and desktop (1024px+)
4. Verify dark mode works across all new pages
5. Test file upload with various sizes (small image, 25MB PDF)
6. Test empty states (no transactions, no attachments)
7. Test delete flows (transaction with attachments, category in use)
