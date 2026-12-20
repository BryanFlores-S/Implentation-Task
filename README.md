# UCE Reserve — Reservation and Appointment System

## Group Members
- Alexander Chicango
- David Chalán
- Bryan Flores
- Mateo Males

Full-stack modern web application built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Express 5**, **Prisma 8 (PostgreSQL)**, **WebSockets**, **GraphQL**, **gRPC**, and **SOAP** for the **Web Programming** course (7th Semester, Universidad Central del Ecuador).

- **Team Members:** Bryan Flores (Backend, PostgreSQL/Prisma 8, Auth/RBAC, WebSockets, Webhooks, gRPC, OWASP Hardening, SSG/ISR/Jamstack, C4 Docs) & Mateo Males (Frontend MVP UI, Zustand, TanStack Query, Forms, SSR/CSR, UI Library Demos, GraphQL, SOAP, Compliance & QA Docs).
- **Repository:** `https://github.com/BryanFlores-S/Implentation-Task`

---

## 1. Monorepo Architecture

```text
Implentation-Task/
├── apps/
│   ├── api/                 # Express 5 + TypeScript + Prisma 8 (PostgreSQL) REST, WS & GraphQL API
│   │   ├── prisma.config.ts
│   │   └── src/
│   │       ├── index.ts     # Server entrypoint (Helmet, CORS, Cookies, REST, GraphQL, WS)
│   │       ├── graphql/     # GraphQL schema & handler (/api/v1/graphql)
│   │       ├── middleware/  # JWT Auth, RBAC, Zod validator, global error handler
│   │       ├── prisma/      # contract.prisma, db.ts, seed.ts
│   │       ├── routes/      # auth, services, appointments, dashboard, users, webhooks, ai
│   │       └── ws/          # WebSocket real-time notification server (ws://localhost:4000/ws)
│   └── web/                 # Next.js 16 App Router + TypeScript + Tailwind CSS v4 frontend
│       └── src/app/
│           ├── login/       # Authentication (React Hook Form + Zod)
│           ├── dashboard/   # Real-time KPI summary & recent appointments
│           ├── appointments/# CRUD, search, status filters, pagination, AI Slot Assistant
│           ├── render-ssr/  # Server-Side Rendering demo (dynamic request-time HTML)
│           ├── render-csr/  # Client-Side Rendering demo (browser hydration + hooks)
│           ├── render-ssg/  # Static Site Generation demo (build-time cached HTML)
│           ├── render-isr/  # Incremental Static Regeneration demo (60s cacheLife)
│           ├── render-jamstack/ # Jamstack demo (static shell + decoupled API fetch)
│           └── demos/       # Isolated Formik+Yup, Chakra UI v3, and Material UI demos
├── services/
│   ├── grpc-demo/           # Standalone gRPC server & client (availability.proto)
│   └── soap-demo/           # Standalone SOAP XML & WSDL service (reservation.wsdl)
├── docs/
│   ├── C4_Architecture.md
│   ├── OWASP_Security_Matrix.md
│   ├── Technical_Report.md
│   ├── Compliance_Matrix.md
│   └── Test_Evidence.md
├── .env.example             # Environment variable template (no real secrets)
└── package.json             # npm workspaces root
```

---

## 2. Implemented Features & Course Requirements Coverage

### Unit 1 — React Ecosystem Libraries
- **TanStack Query v5 (`apps/web/src/hooks/useBookingQueries.ts`):** Queries (`useServices`, `useAppointments`, `useDashboardSummary`), mutations (`useCreateAppointment`, `useUpdateAppointment`, `useDeleteAppointment`, `useSuggestSlot`), loading/error states, and automatic cache invalidation.
- **Zustand v5 (`apps/web/src/store/useAppStore.ts`):** Global client store managing authenticated user state, persistent dark/light mode, and real-time WebSocket notifications.
- **Tailwind CSS v4:** Responsive mobile-first layouts, dark mode theming, and accessible utility styling.
- **React Hook Form + Zod vs. Formik + Yup:** Production login and booking forms use React Hook Form + Zod; `/demos/formik` provides a side-by-side Formik + Yup implementation.
- **Chakra UI v3 & Material UI:** Isolated component demonstrations at `/demos/chakra` and `/demos/mui`.

### Unit 2 — Web Architectures & Rendering Strategies (No PWA)
- **SSR (`/render-ssr`):** Request-time server execution reading HTTP headers inside a React Suspense boundary.
- **CSR (`/render-csr`):** Browser-hydrated client fetch lifecycle.
- **SSG (`/render-ssg`):** Build-time pre-rendered catalog (`'use cache'`).
- **ISR (`/render-isr`):** Incremental regeneration with 60-second `cacheLife({ revalidate: 60 })`.
- **Jamstack (`/render-jamstack`):** Pre-built static shell hydrated by a decoupled client island fetching `/api/v1/services`.

### Unit 3 — Communication & Integration Protocols
- **REST API (`/api/v1/*`):** Stateless CRUD with Zod validation, pagination (`page`, `limit`), filtering (`status`, `search`), and standardized JSON envelopes.
- **GraphQL (`/api/v1/graphql`):** `services` query and `createQuickReservation` mutation via `graphql-http`.
- **WebSockets (`ws://localhost:4000/ws`):** Persistent full-duplex channel broadcasting `APPOINTMENT_STATUS_UPDATED` events on appointment creation, updates, deletion, and payment confirmation.
- **Webhooks (`POST /api/v1/webhooks/payment`):** HMAC-SHA256 verified receiver (`X-Webhook-Signature` checked via `crypto.timingSafeEqual`) that confirms pending appointments.
- **gRPC (`services/grpc-demo/`):** Unary RPC (`CheckAvailability`) using `@grpc/grpc-js`, `@grpc/proto-loader`, and `availability.proto`.
- **SOAP (`services/soap-demo/`):** Standalone XML/WSDL service (`GET /soap?wsdl` & `POST /soap`) serving `GetAppointmentStatus`.

### Unit 4 — OWASP Top 10 Security Controls (`SEG-01` to `SEG-08`)
- Server-side **Zod** validation (`SEG-01`), **bcryptjs** (10 salt rounds) + **HttpOnly/SameSite=Lax JWT** cookies (`SEG-02`), **RBAC** (`CLIENT` / `STAFF`) and object-level ownership (`SEG-03`), **Prisma 8** parameterized queries (`SEG-04`), externalized `.env` secrets (`SEG-05`), stack-trace-free JSON error envelopes (`SEG-06`), **Helmet**, strict **CORS** with `credentials: true`, **HMAC-SHA256** webhook validation (`SEG-07`), and `npm audit` verification (`SEG-08`). See [docs/OWASP_Security_Matrix.md](docs/OWASP_Security_Matrix.md).

### Unit 5 — UI/UX & AI-Assisted Interfaces
- Responsive mobile-first design, persistent dark/light mode, WCAG 2.1/2.2 semantic landmarks, focus rings, ARIA live/alert regions, and an **AI Slot Assistant** (`POST /api/v1/ai/suggest-slot`) returning ranked slot recommendations with confidence scores, reasoning, and a human-confirmation disclaimer.

---

## 3. Prerequisites & Local Setup

### Prerequisites
- **Node.js** `20+` (verified on `v24.x`) and **npm**
- **PostgreSQL** `15+` (verified on `PostgreSQL 17.7`)

### Step 1 — Configure Environment Variables
Create `.env` in the repository root and `apps/api/.env` from `.env.example`:

```env
DATABASE_URL="postgresql://postgres:12345@localhost:5432/implentation_task?schema=public"
JWT_SECRET="replace-with-local-dev-secret-key"
WEBHOOK_SECRET="replace-with-local-webhook-secret"
CORS_ORIGIN="http://localhost:3000"
PORT=4000

NEXT_PUBLIC_API_URL="http://localhost:4000/api/v1"
NEXT_PUBLIC_WS_URL="ws://localhost:4000/ws"
NEXT_PUBLIC_USE_MOCK="false"
```

> Make sure the PostgreSQL database `implentation_task` exists before running Prisma commands.

### Step 2 — Install Dependencies & Initialize PostgreSQL (Prisma 8)

```bash
# Install all workspace dependencies from the repository root
npm install

# Emit Prisma 8 contract, apply schema to PostgreSQL, and seed sample data
npm run contract:emit --workspace=apps/api
npm run db:update --workspace=apps/api
npm run db:seed --workspace=apps/api
```

### Seeded Test Accounts (Password for all: `Password123!`)
| Email | Role | Purpose |
|---|---|---|
| `bryan@uce.edu.ec` | `CLIENT` | Book, view, and cancel own appointments |
| `ana.torres@uce.edu.ec` | `CLIENT` | Secondary client account for ownership/RBAC isolation tests |
| `mateo@uce.edu.ec` | `STAFF` | Confirm/manage all appointments and services |
| `staff@uce.edu.ec` | `STAFF` | Secondary staff coordinator account |

---

## 4. Running the System

### Start Backend API (`http://localhost:4000/api/v1` & `ws://localhost:4000/ws`)
```bash
npm run dev:api
```

### Start Frontend Web App (`http://localhost:3000`)
```bash
npm run dev:web
```
> **Mock vs. Live Mode:** Set `NEXT_PUBLIC_USE_MOCK="false"` (default when omitted) to use the live Express + PostgreSQL backend, or `"true"` in `apps/web/.env.local` to run UI demos with the in-memory mock adapter.

### Run Standalone Microservice Demos
- **gRPC Demo (`127.0.0.1:50051`):**
  ```bash
  # Terminal 1
  npm run server --workspace=services/grpc-demo
  # Terminal 2
  npm run client --workspace=services/grpc-demo
  ```
- **SOAP Demo (`http://localhost:4002/soap?wsdl`):**
  ```bash
  node services/soap-demo/server.js
  ```

---

## 5. Endpoint Registry & Frontend Routes

### Backend API (`http://localhost:4000/api/v1`)
| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/health` | Public | API health status |
| `POST` | `/auth/register` | Public | Register `CLIENT` user & set `HttpOnly` JWT cookie |
| `POST` | `/auth/login` | Public | Authenticate user & set `HttpOnly` JWT cookie |
| `POST` | `/auth/logout` | Auth | Clear JWT session cookie |
| `GET` | `/auth/me` | Auth | Return current authenticated user |
| `GET` | `/services` | Public | List services (`?search=&isActive=&page=&limit=`) |
| `POST / PATCH / DELETE` | `/services(/:id)` | `STAFF` | Manage service catalog |
| `GET` | `/appointments` | Auth | List appointments (`CLIENT`: own, `STAFF`: all; `?status=&search=&page=&limit=`) |
| `POST / PATCH / DELETE` | `/appointments(/:id)` | Auth | Create, update/confirm, or cancel appointment + broadcast WS |
| `GET` | `/dashboard/summary` | Auth | Live PostgreSQL KPI counts |
| `GET / PATCH` | `/users(/:id)` | `STAFF` / Self | User listing and profile updates |
| `POST` | `/webhooks/payment` | HMAC-SHA256 | Verifies `X-Webhook-Signature` and sets status `CONFIRMED` |
| `POST` | `/ai/suggest-slot` | Auth | Suggests open time slots with confidence & disclaimer |
| `POST` | `/graphql` | Public | GraphQL `services` query & `createQuickReservation` mutation |

### Frontend Routes (`http://localhost:3000`)
- Core App: `/`, `/login`, `/dashboard`, `/appointments`, `/services`
- Rendering Strategies: `/render-ssr`, `/render-csr`, `/render-ssg`, `/render-isr`, `/render-jamstack`
- Library Demos: `/demos/formik`, `/demos/chakra`, `/demos/mui`

---

## 6. Verification, Builds & Documentation

```bash
# Type-check & build backend API
npm run build --workspace=apps/api

# Type-check & build Next.js frontend
npm run build --workspace=apps/web

# Security vulnerability audit (SEG-08)
npm audit
```

Additional documentation in `docs/`:
- [C4 Architecture Diagrams](docs/C4_Architecture.md)
- [OWASP Top 10 Security Matrix](docs/OWASP_Security_Matrix.md)
- [Technical Report (Markdown)](docs/Technical_Report.md) | [Technical Report & QA PDF](docs/Technical_Report_and_QA_Documentation.pdf)
- [Compliance Matrix (Markdown)](docs/Compliance_Matrix.md) | [Compliance Matrix PDF](docs/Compliance_Matrix.pdf)
- [Test Evidence](docs/Test_Evidence.md)
