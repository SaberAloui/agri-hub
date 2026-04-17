# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Agrisense Pro

Full-stack precision agriculture SaaS dashboard at `/`.

### User App
- Routes: `/login`, `/` (dashboard), `/sensors`, `/analytics`, `/reports`, `/billing`
- Auth token stored in `localStorage` as `agrisense_token`
- Demo login: `estate-manager@sterlingfarms.com` / `password123`

### Super Admin Panel
- Routes: `/admin/login`, `/admin` (dashboard), `/admin/users`, `/admin/users/:id`, `/admin/revenue`, `/admin/activity`
- Auth token stored in `localStorage` as `agrisense_admin_token`
- Admin credentials: `superadmin@agrisensepro.com` / `admin2024`
- Separate `AdminLayout` component, does not share `Layout`
- Features: platform KPIs (MRR, ARR, churn), revenue chart, user CRUD, per-user billing/invoices, activity log

### API Routes (api-server)
- `/api/auth/*` — user auth
- `/api/sensors/*` — sensor data
- `/api/analytics/*` — yield/zone analytics
- `/api/reports/*` — report management
- `/api/billing/*` — billing plans + subscription
- `/api/admin/*` — super admin endpoints (login, stats, revenue, activity, users CRUD, user billing)
