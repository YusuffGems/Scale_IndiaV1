# SCALE INDIA — Assessment Management Portal

Government-grade assessment management portal for **SCALE INDIA / Leather Sector Skill Council (LSSC)**, covering Super Admin, Admin and Assessor roles end to end.

---

## Running the portal

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build && npm start   # production
```

Requires Node.js 18.18 or newer. No backend or database setup is needed — the portal ships with a seeded demonstration dataset.

---

## Demo accounts

| Role | Sign in with | Password |
| --- | --- | --- |
| Super Admin | `lssc@leatherssc.org` | `Scale@2026` |
| Admin | `admin@leatherssc.org` | `Admin@2026` |
| Admin (limited access) | `dataentry` | `Entry@2026` |
| Assessor | `SI-ASR-0001` | `Assessor@2026` |
| Assessor | `SI-ASR-0002` | `Assessor@2026` |

Admins sign in at `/login` with email or username.
Assessors sign in at `/assessor/login` with their Assessor ID.

---

## Modules

**Dashboard** — ten statistic cards, five charts (assessment status, candidates by state, candidates by district, QP-wise assessments, monthly trend) and an interactive calendar covering today, upcoming, completed, postponed, rescheduled batches and holidays. Calendar events open the batch directly.

**Catalogue** — Qualification Packs (with practical assessment plan upload saved as `assessment_plan.pdf`), NOS grouped under each pack, Question Papers (`QP Code + Version`, e.g. `LSS/Q2301CF-V1`), versioned QP Question Banks and Assessment Blueprints.

**Question Banks** — one bank per qualification pack with multiple versions, only one Active at a time and older versions retained for audit. Questions can be added manually through a rich text editor, imported by drag and drop from TXT, DOC, DOCX, PDF, XLSX, CSV, JSON or XML, or bulk uploaded with validation. Twelve question types are supported, with preview, publishing stages, version history and five question paper generation modes.

**People** — assessor management where the Assessor ID is entered manually and checked for uniqueness, with client assignment and per-pack or all-pack permissions; and a Users & Access screen where the super admin creates users with a granular module-by-module permission matrix.

**Operations** — candidate bulk upload (template download, validation, inline-editable preview, submit valid rows only), batch scheduling where the Batch ID auto-fills the assessment ID, pack, centre, partner, district, state, scheme and candidate count and the scheduler sets assessor, assessment type, date, times, job role, awarding body and eligible candidates against validation for assessor approval, past dates, time order and assessor clashes, attendance registers with candidate photographs pulled from registration, six mandatory batch photographs with GPS and watermark, seven-type document verification, and automatically calculated results with candidate result cards.

**Assessor portal** (`/assessor/login`) — a separate mobile-first app, not the admin dashboard. The assessor signs in with Assessor ID and password and sees only assigned batches, with today, pending, completed and this-month counts. Each batch follows one fixed sequence: batch details, start batch, location capture (latitude, longitude, GPS accuracy, date, time, map preview), live centre photograph, assessor selfie, candidate list unlock, attendance sheet download, then per candidate attendance, geo-tagged photo, ID proof, theory and practical, followed by final photos and videos, signed attendance sheet upload, an eleven-point final check and the batch lock.

Camera steps use the live device camera with gallery selection disabled, front and back switching and retake. Batch ID, assessment ID, candidate, GPS and timestamp are burned into each image. The rules sit in the service layer, not the buttons: candidates stay locked until location and both photographs are captured, a batch opens only for the assessor it is assigned to, absent candidates skip the remaining steps, Theory Only hides practical and Practical Only hides theory, and the batch cannot be locked until every applicable item is complete. After locking the workflow is read-only and only a super admin can reopen it.

**Assessor Evidence (super admin)** — every file assessors captured, batch by batch, with photo, video and candidate-file counts, signed-sheet status and lock time. Opening a batch groups the files into verification, candidate photos and proofs, assessment photos, assessment videos and signed attendance, each showing GPS, timestamp, device and assessor, with view and download. Row actions download the blank attendance sheet, the signed sheet or every file at once, and let a super admin unlock a locked batch.

**Insights & System** — eleven reports with Excel, CSV, PDF and print export; audit logs recording user, module, action, IP and device; and settings for theme, language, session policy, backup and data reset.

---

## Architecture

```
src/
  app/            routes only — no business logic
  components/     ui/ table/ layout/ forms/ dashboard/ questions/ batches/
                  candidates/ assessor/
  lib/
    db/           data driver, repository, seed data
    services/     business logic (batch, question bank, assessment, audit)
    auth/         permission catalogue, RBAC, session
    validation/   candidate and question validators
    parsers/      TXT, DOC, DOCX, PDF, XLSX, CSV, JSON, XML import
    export/       Excel, CSV, PDF, print, attendance register, result card
    scoring/      marks and attendance calculation
    reports/      the eleven report definitions
  store/          auth, ui and toast state
  types/          shared domain types
```

UI, business logic, validation, export and storage are separated. Every file stays under 300 lines and each data table reuses the single `DataTable` component, which provides SL No, search, advanced filter, sort, pagination, row count, column visibility, export and bulk actions.

---

## Data persistence

Data is persisted in the browser through a swappable `DataDriver` interface. To move to a real backend, implement `DataDriver` against your REST or Supabase endpoint in `src/lib/db/driver.ts` — no page or component needs to change.

Reset the seeded dataset at any time from **Settings → Data management**.

---

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Zustand · Recharts · SheetJS · jsPDF · PapaParse · Zod · lucide-react
