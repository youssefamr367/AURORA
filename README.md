# AURORA

**Live demo:** https://aurora-workshop.vercel.app (Vercel + Neon Postgres, seeded with sample data via `scripts/seed-demo.js`)

An order-tracking system for a furniture workshop. It keeps the product catalogue, the suppliers who build each piece, and every customer order as it moves from **New** through **manufacturing** to **Done** and **finished** — with per-status due dates so slipping orders stand out on the dashboard.

Each product and each order line can specify the materials it is made from: fabric, eshra, painting, marble and glass. The lookup lists for those materials are editable in the app, so the workshop can add a new fabric or finish without a code change.

## Features

- **Order dashboard** — every order grouped by status, colour-coded against its due dates (green, orange, red) so late work is visible at a glance
- **Order management** — create an order, add line items with product, supplier, quantity, description and material choices, and reorder lines
- **Status history** — every status change is recorded with its timestamp, and each order/status pair can carry its own due date and SLA thresholds
- **Products** — catalogue with product number, description, supplier, images and the materials available for each piece
- **Suppliers** — supplier directory with an 11-digit phone number check enforced in the database
- **Material lookups** — manage fabrics, eshra, paintings, marbles and glass from one screen
- **Excel export** — export lists to `.xlsx` from the browser

## Tech stack

| Layer | Choice |
| --- | --- |
| Frontend | React 19, React Router 7, Vite 7, hand-written CSS, SheetJS (`xlsx`) |
| Backend | Node.js, Express 4 (ES modules), `pg` |
| Database | PostgreSQL (uuid primary keys via `pgcrypto`, an `order_status` enum) |
| Deployment | Vercel serverless functions in `api/` |

## Repository layout

```
frontend/              React single-page app
  src/pages/           OrderDashboard, OrderList, ProductList, SupplierList, LookupManager
  src/components/      Modals for adding and viewing orders, products and suppliers
  src/features/        Per-domain API calls and form logic
  src/shared/          HTTP client, hooks and shared UI states
backend/               Express server for local development (server.js)
  routes/              One router per resource, plus the material lookups
  db/                  Postgres pool for this entry point
  tests/               node:test suites (order SLA, shared server)
api/                   The same API as Vercel serverless functions
shared/
  server/              App factory, env loading and the route table both
                       entry points register
  backend/modules/     Controller, service, repository and entity per domain
                       (orders, products, suppliers, lookups)
  db/postgresCore.js   Connection pool, sized down to 1 on Vercel
database/
  postgresql_schema.sql  Full schema: products, orders, order items, material
                         join tables, status history and SLA dates
```

`backend/` and `api/` are two entry points over the same `shared/` code: `backend/server.js` runs it as a long-lived Express server (and serves the built frontend in production), while `api/index.js` wraps it as a Vercel handler that lazily imports the app and verifies the database connection on each cold start.

### API paths

`/api/Product`, `/api/Order`, `/api/suppliers`, `/api/fabrics`, `/api/eshra`, `/api/paintings`, `/api/marbles`, `/api/glass`

## Getting started

Requires Node.js 20+ and a PostgreSQL database.

### 1. Create the database

```bash
psql "$DATABASE_URL" -f database/postgresql_schema.sql
```

The script is idempotent — every object is created with `IF NOT EXISTS`, so it is safe to re-run.

### 2. Backend

```bash
cd backend
npm install
npm run dev       # nodemon server.js
npm test          # node --test tests/**/*.test.js
```

Set `DATABASE_URL` (or `POSTGRES_URL`) to the Postgres connection string in a `.env` file at the repository root. TLS is enabled only when `NODE_ENV=production`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev       # http://localhost:5173
```

## Routes

| Route | Screen |
| --- | --- |
| `/` | Order dashboard |
| `/orders` | Order list |
| `/products` | Product catalogue |
| `/suppliers` | Supplier directory |
| `/Materials` | Material lookup manager |

## Diagnostics

The deployed API exposes a few endpoints that are useful when a serverless deployment misbehaves: `/api/health`, `/api/ping`, `/api/dbstatus` and `/api/postgres-debug` report the app and database connection state.
