# Timesheet Management App — TenTwenty Frontend Assessment

A full-stack Timesheet Management SaaS built with **Next.js 15**, **TypeScript**, **TailwindCSS v4**, and **NextAuth.js v5**.

---

## Setup Instructions

### Prerequisites
- Node.js 18+

### Installation

```bash
git clone <your-repo-url>
cd timesheet-app
npm install
cp .env.local.example .env.local   # add your NEXTAUTH_SECRET
npm run dev
```

Open http://localhost:3000 — you will be redirected to `/login`.

### Demo Credentials

| Email | Password |
|-------|----------|
| admin@tentwenty.me | admin123 |
| user@tentwenty.me | user123 |

---

## Frameworks & Libraries

| Library | Purpose |
|---------|---------|
| Next.js 15 (App Router) | Full-stack framework |
| TypeScript 5 | Type safety |
| TailwindCSS 4 | Styling |
| NextAuth.js v5 (beta) | Auth with Credentials provider |
| date-fns | Date formatting |
| lucide-react | Icons |
| Jest + Testing Library | Unit tests |

---

## Project Structure

```
app/
  api/auth/[...nextauth]/   NextAuth handlers
  api/timesheets/           REST API routes (GET, POST, PUT, DELETE)
  dashboard/                Main dashboard page + layout
  login/                    Login page
components/
  Navbar, StatsCard, StatusBadge
  TimesheetTable, TimesheetModal, DeleteModal
lib/db.ts                   In-memory data store + 10 seed entries
types/timesheet.ts          Shared TypeScript interfaces
auth.ts                     NextAuth config (dummy credentials)
middleware.ts               Route protection
__tests__/                  Jest unit tests
```

---

## Architecture Notes

### Authentication
NextAuth v5 with Credentials provider + JWT strategy. `middleware.ts` protects all routes and redirects unauthenticated users to `/login`.

### API Layer
All client fetches go through internal Next.js API routes — never directly to any external service. All routes validate the session before responding.

### Data
In-memory store (resets on restart). Seeded with 10 realistic entries. A real app would use a database (PostgreSQL, etc.).

### State
React hooks only (`useState`, `useCallback`). No Redux/Zustand — scope doesn't warrant it.

---

## Testing

```bash
npm test               # run all tests
npm run test:coverage  # with coverage report
```

Tests cover `StatusBadge`, `StatsCard`, and the `db` utility (CRUD + edge cases).

---

## Assumptions

1. No external timesheet API URL was provided in the brief — used internal routes + in-memory data.
2. Status transitions are managed server-side; new entries default to `draft`.
3. TailwindCSS v4 uses `@import "tailwindcss"` syntax.
4. NextAuth v5 uses `auth()` / `handlers` export pattern.

---

## Time Spent: ~7 hours
