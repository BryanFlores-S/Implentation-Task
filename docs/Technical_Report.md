# Technical Report — UCE Reserve (Reservation and Appointment System)

**Institution:** Universidad Central del Ecuador (UCE) — Faculty of Philosophy, Letters and Education Sciences (Degree in Information Systems Engineering)  
**Course:** Web Programming (7th Semester)  
**Instructor:** Juan Pablo Guevara  
**Group Members:** Alexander Chicango, David Chalán, Bryan Flores, Mateo Males  
**Repository:** `https://github.com/BryanFlores-S/Implentation-Task`  
**Date:** December 2, 2026  

---

## 1. Problem Statement and System Requirements

Academic departments, faculty advisors, and laboratory coordinators at Universidad Central del Ecuador (UCE) frequently coordinate student mentoring, thesis reviews, and laboratory workstation bookings through fragmented emails and spreadsheets. This causes double-booking conflicts, poor visibility of confirmation status, lack of role separation, and weak protection of student data.

To solve this, the team built **UCE Reserve**, a full-stack **Reservation and Appointment System** organized as an npm workspaces monorepo (`apps/web`, `apps/api`, `services/grpc-demo`, `services/soap-demo`) enforcing real PostgreSQL persistence, RBAC, multi-protocol interoperability, OWASP controls, and WCAG-aligned UI/UX.

### Minimum Functional & Non-Functional Requirements
| Code | Requirement | Implementation Summary |
| :--- | :--- | :--- |
| **RF-01** | Authentication | `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/me` using `bcryptjs` (10 salt rounds) and `HttpOnly`, `SameSite=Lax` JWT cookies. |
| **RF-02** | Authorization | Distinct `CLIENT` and `STAFF` roles enforced via `requireAuth`, `requireRole(['STAFF'])`, and ownership checks (`clientId === userId`). |
| **RF-03** | Related CRUD | Full CRUD across `User`, `Service`, and `Appointment` entities (plus `Notification` records) in REST and UI (`/appointments`, `/services`). |
| **RF-04** | Forms & Validation | Client-side React Hook Form + Zod validation mirrored by server-side Zod middleware (`middleware/validate.ts`), plus Formik + Yup benchmark (`/demos/formik`). |
| **RF-05** | Search & Pagination | Server-side `search`, `status` (`ALL`, `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`), `page`, and `limit` query filtering. |
| **RF-06** | Dashboard | Operational KPI summary (`GET /api/v1/dashboard/summary`) and recent activity view (`/dashboard`). |
| **RF-07** | Communication | REST API, WebSocket real-time alerts (`ws://localhost:4000/ws`), HMAC Webhook (`POST /api/v1/webhooks/payment`), GraphQL, gRPC, and SOAP. |
| **RF-08** | Responsiveness | Mobile-first Tailwind CSS v4 layouts with collapsible mobile navigation drawer and 375px–1280px+ breakpoints. |
| **RF-09** | Persistence | PostgreSQL 17.7 managed via Prisma 8 (`apps/api/src/prisma/contract.prisma`). |
| **RF-10** | Error Handling | Standardized `{ success: false, data: null, error: { code, message, details } }` JSON envelopes without stack traces, plus UI alert banners. |

---

## 2. Relational Data Model (Prisma 8 & PostgreSQL 17.7)

Persistence is defined in `apps/api/src/prisma/contract.prisma` using Prisma 8 (`@prisma/orm-postgres` + `pg`) with client-side UUID generation via `@onCreate(uuid())`, emitted via `npm run contract:emit --workspace=apps/api` and applied to PostgreSQL via `npm run db:update --workspace=apps/api`:

1. **`User`**: `id` (UUID PK), `fullName`, `email` (Unique), `passwordHash`, `role` (`CLIENT | STAFF`), `createdAt`, `updatedAt`. Relations: `clientAppointments`, `staffAppointments`, `notifications`.
2. **`Service`**: `id` (UUID PK), `name`, `description`, `durationMinutes`, `price`, `isActive`, `createdAt`, `updatedAt`. Relation: `appointments`. Soft-deactivated when linked to existing bookings.
3. **`Appointment`**: `id` (UUID PK), `clientId` (FK), `serviceId` (FK), `staffId` (FK nullable), `scheduledAt`, `status` (`PENDING | CONFIRMED | CANCELLED | COMPLETED`), `notes`, `createdAt`, `updatedAt`.
4. **`Notification`**: `id` (UUID PK), `userId` (FK), `appointmentId`, `event`, `message`, `isRead`, `createdAt`. Persists audit/alert history emitted through WebSockets.

---

## 3. Unit 1 — React Ecosystem & Practical Comparisons

### 3.1 State Taxonomy: Local, Global Client (Zustand), and Server State (TanStack Query)
- **Local State:** Ephemeral input filters and UI toggles (`useState`).
- **Global Client State (`apps/web/src/store/useAppStore.ts`):** Zustand v5 store with `persist` middleware (`uce-reserve-ui-storage`) syncing `darkMode` to `localStorage`, plus runtime `user` session and real-time WebSocket `notifications`.
- **Server State (`apps/web/src/hooks/useBookingQueries.ts`):** TanStack Query v5 handles `useServices`, `useAppointments`, `useUsers`, `useDashboardSummary`, and mutations (`useCreateAppointment`, `useUpdateAppointment`, `useDeleteAppointment`, `useCreateService`, `useUpdateService`, `useDeleteService`, `useUpdateUser`, `useSuggestSlot`) with automatic cache invalidation.

### 3.2 Practical Comparison: React Hook Form + Zod vs. Formik + Yup
- **React Hook Form + Zod (`/login`, `/appointments`, `/services`):** Uses uncontrolled DOM refs (`{...register(...)}`), avoiding full-form re-renders per keystroke and enabling direct `z.infer` typing aligned with backend Zod validators. Supports programmatic updates from the AI Slot Assistant via `setValue('scheduledAt', slot, { shouldValidate: true })`.
- **Formik + Yup (`/demos/formik`):** Uses controlled React state (`formik.values` / `handleChange`), re-rendering subscribed fields on every keystroke/blur event and requiring separate Yup schema typing. Kept as a functional side-by-side benchmark.

### 3.3 UI Construction & Customization Evaluation: Tailwind CSS v4, Chakra UI v3, and Material UI
- **Tailwind CSS v4:** Primary utility-first styling engine with zero runtime CSS-in-JS cost and explicit `.dark` class variant (`@custom-variant dark (&:where(.dark, .dark *));`).
- **Chakra UI v3 (`/demos/chakra`):** Required scoping via `createSystem(defaultConfig, { preflight: false })` so Chakra's CSS reset did not strip Tailwind utility styles during client navigation.
- **Material UI (`/demos/mui`):** Customized via local `<ThemeProvider theme={muiTheme}>` and `sx={{ ... }}` props to match institutional indigo (`#4f46e5`) while isolating Emotion CSS-in-JS runtime weight from core routes.

---

## 4. Unit 2 — Next.js 16 App Router vs. Pages Router & Hybrid Rendering

| Dimension | Legacy Pages Router (`/pages`) | Next.js 16 App Router (`apps/web/src/app/`) |
| :--- | :--- | :--- |
| **Execution Model** | All page components hydrate on the client. | React Server Components (RSC) by default; interactive components opt in with `'use client'`. |
| **Data & Caching** | `getServerSideProps` / `getStaticProps` exports. | `cacheComponents` with `'use cache'`, `cacheLife({ revalidate: 60 })`, and request-time `await headers()` inside `<Suspense>`. |
| **Layouts** | Manual `getLayout` pattern; state resets per page. | Nested `layout.tsx` preserving `AppProviders`, Zustand dark mode, and WebSocket connection. |

### Five Isolated Rendering Routes (PWA Excluded)
1. **SSR (`/render-ssr`):** Reads request `headers()` inside `<Suspense>` to stream fresh server HTML and UTC timestamps on every request.
2. **CSR (`/render-csr`):** Hydrates `'use client'` bundle in the browser and fetches `/api/v1/services` via TanStack Query.
3. **SSG (`/render-ssg`):** Pre-renders static service catalog once during `next build` via `'use cache'`.
4. **ISR (`/render-isr`):** Caches static HTML with `cacheLife({ revalidate: 60 })` and regenerates in the background after 60 seconds.
5. **Jamstack (`/render-jamstack`):** Combines a statically built shell (`'use cache'`) with a decoupled client island querying `/api/v1/services`.

---

## 5. Unit 3 — Multi-Protocol Communication & SOAP WSDL Contract

- **REST API (`/api/v1/*`):** Resource-oriented JSON endpoints with pagination and Zod validation.
- **WebSocket (`ws://localhost:4000/ws`):** Persistent full-duplex channel emitting `APPOINTMENT_STATUS_UPDATED` events to `WsNotificationBell`.
- **Webhook (`POST /api/v1/webhooks/payment`):** Raw-body HMAC-SHA256 verification (`X-Webhook-Signature` + `crypto.timingSafeEqual`) transitioning appointments to `CONFIRMED`.
- **GraphQL (`POST /api/v1/graphql`):** Mounted via `graphql-http` exposing `services` query and `createQuickReservation` mutation.
- **gRPC (`services/grpc-demo/`):** Standalone HTTP/2 + Protocol Buffers (`availability.proto`) unary RPC `CheckAvailability` on port `50051`.
- **SOAP & WSDL Contract (`services/soap-demo/`):** Standalone XML/HTTP server on port `4002` exposing `reservation.wsdl` under namespace `http://uce.edu.ec/reservation/soap`. It defines `GetAppointmentStatusRequest` (`appointmentId: xsd:string`) and `GetAppointmentStatusResponse` (`status: xsd:string`), abstract port `ReservationPortType`, SOAP HTTP document/literal binding `ReservationBinding` (`soapAction="GetAppointmentStatus"`), and concrete endpoint `ReservationSoapService` (`GET /soap?wsdl` and `POST /soap`).

---

## 6. Unit 5 — UI/UX & AI Slot Assistant Documented Limitations

`AiSlotAssistant.tsx` calls `POST /api/v1/ai/suggest-slot` to recommend conflict-free appointment slots. Documented technical boundaries:
1. **Deterministic Heuristic (No External LLM):** Uses a server-side availability heuristic over PostgreSQL appointments instead of generative LLM APIs, eliminating hallucinations and external API latency.
2. **Fixed UTC Windows:** Evaluates predefined UTC slots (`MORNING`: 09–11, `AFTERNOON`: 14–16, `EVENING`: 17–19) over a 7-day horizon.
3. **Human-in-the-Loop Confirmation:** Never writes directly to `Appointment`; displays an explicit disclaimer and requires clicking **Apply** and submitting the booking form.
4. **Internal Calendar Scope:** Evaluates only internal UCE Reserve bookings (no external Google/Outlook calendar sync).

---

## 7. Reproducible Local Execution & Justification (Deliverable 2)

In line with Deliverable 2, **UCE Reserve** runs locally with reproducible setup instructions rather than cloud deployment because full evaluation requires simultaneous access to multiple distinct protocol listeners—Next.js (`:3000`), Express/WS/GraphQL (`:4000`), gRPC HTTP/2 (`:50051`), SOAP XML (`:4002`), and PostgreSQL 17.7 (`:5432`)—without exposing credentials or relying on free-tier PaaS hosts that sleep or restrict HTTP/2/multi-port traffic.

---

## 8. Conclusions

1. Separating Zustand client state from TanStack Query server state eliminates cache drift and keeps dashboard KPIs consistent.
2. React Hook Form + Zod provides superior rendering efficiency and type parity over Formik + Yup for production workflows.
3. Next.js 16 App Router cleanly isolates SSR, CSR, SSG, ISR, and Jamstack lifecycles without requiring PWA overhead.
4. Protocol specialization across REST, WebSockets, HMAC Webhooks, GraphQL, gRPC, and SOAP avoids forcing incompatible patterns into one endpoint.
5. Embedding OWASP controls (`SEG-01`–`SEG-08`) into middleware, Prisma 8 ORM, and environment configuration ensures verifiable defense-in-depth.
