# End-to-End & Integration Test Evidence (Deliverable 5)

**System:** UCE Reserve — Reservation and Appointment System  
**Environment:** Windows 11, Node.js v24.21.0, PostgreSQL 17.7 (`implentation_task`), Next.js 16.4.6, Express 5.3.0, Prisma 8.0.0-rc.36  

---

## 1. Executed Test Cases (TC-01 to TC-12)

| Test ID | Module / Scope | Scenario & Input | Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Prisma 8 & PostgreSQL | Run `contract:emit`, `db:update`, and `db:seed` in `apps/api`. | Created `User`, `Service`, `Appointment`, `Notification` tables and seeded 4 users (`bryan@uce.edu.ec`, `ana.torres@uce.edu.ec`, `mateo@uce.edu.ec`, `staff@uce.edu.ec`), 5 services, 4 appointments, and 2 notifications. | **PASS** |
| **TC-02** | Auth & RBAC (`RF-01`, `RF-02`) | `POST /api/v1/auth/login` as `CLIENT` and `STAFF`; `GET /auth/me`; `CLIENT` calling `POST /api/v1/services`. | Login returned `200 OK` with `HttpOnly` JWT cookie; `/auth/me` returned active user; `CLIENT` blocked with `403 FORBIDDEN` on staff-only route. | **PASS** |
| **TC-03** | REST CRUD, Search & KPIs (`RF-03`–`RF-06`) | `GET /appointments?status=ALL&page=1&limit=5`, `POST /appointments`, `GET /dashboard/summary`, plus `/services` & `/users` CRUD. | Paginated JSON envelopes returned `200 OK`; `POST /appointments` created `PENDING` record (`201`); `/dashboard/summary` returned aligned `DashboardSummaryDTO` counts. | **PASS** |
| **TC-04** | Validation & Error Handling (`SEG-01`, `SEG-06`, `RF-10`) | Submit malformed JSON / past `scheduledAt` / empty form fields. | Client Zod blocked invalid forms; server Zod middleware returned `400 VALIDATION_ERROR` with field details and zero stack traces; UI displays `role="alert"` banners. | **PASS** |
| **TC-05** | WebSocket Real-Time Push (`RF-07`) | Connect client to `ws://localhost:4000/ws` while creating, confirming, and deleting an appointment. | Received `WS_CONNECTED`, `APPOINTMENT_STATUS_UPDATED:PENDING`, `CONFIRMED`, and `CANCELLED` frames in real time. | **PASS** |
| **TC-06** | AI Slot Assistant (`Unit 5`) | `POST /api/v1/ai/suggest-slot` (`serviceId: srv_01`, `preferredTimeOfDay: MORNING`, `userNotes: Prefer Tuesday`). | Returned `200 OK` with 3 ranked slots, confidence scores, reasoning, and human-confirmation disclaimer; clicking **Apply** populates booking form without auto-saving. | **PASS** |
| **TC-07** | Webhook HMAC-SHA256 (`RF-07`, `SEG-07`) | `POST /api/v1/webhooks/payment` with invalid `X-Webhook-Signature` vs. valid HMAC-SHA256 signature. | Tampered signature rejected with `401 INVALID_WEBHOOK_SIGNATURE`; valid signature returned `200` and updated appointment to `CONFIRMED` + emitted WS event. | **PASS** |
| **TC-08** | GraphQL Endpoint (`Unit 3`) | `POST /api/v1/graphql` running `{ services { id name price } }` query and `createQuickReservation` mutation. | Returned `200 OK` with typed GraphQL JSON responses matching `apps/api/src/graphql/schema.ts`. | **PASS** |
| **TC-09** | gRPC & SOAP Services (`Unit 3`) | Run `services/grpc-demo` (`server.ts` + `client.ts`) and `services/soap-demo/server.js` (`GET /soap?wsdl`, `POST /soap`). | gRPC returned `available: true` and 4 `open_slots` over HTTP/2 Protobuf; SOAP returned valid WSDL XML and `<status>CONFIRMED</status>` XML envelope. | **PASS** |
| **TC-10** | UI Demos, Dark Mode & Mobile (`Unit 1`, `Unit 5`) | Verify `/demos/formik`, `/demos/chakra`, `/demos/mui`, persisted `darkMode` in `localStorage`, and `<768px` mobile navbar drawer. | All demos rendered without CSS reset leakage; `darkMode` persisted across page reloads; mobile drawer toggled cleanly. | **PASS** |
| **TC-11** | Rendering Modes & Production Builds (`Unit 2`) | Execute `npm run build --workspace=apps/api` and `npm run build --workspace=apps/web`. | Backend `tsc` compiled with 0 errors; Next.js `next build` generated all 16 routes (`/render-ssr` partial, `/render-csr`, `/render-ssg`, `/render-isr` 1m, `/render-jamstack`, `/services`, `/demos/*`). | **PASS** |
| **TC-12** | Dependency Audit (`SEG-08`) | Run `npm audit` across monorepo workspaces. | 0 runtime vulnerabilities in application code; 1 transitive high-severity build-tooling advisory (`tar <= 8.0.1`) documented. | **PASS** |

---

## 2. Incidents Found & Corrective Measures Applied

| Incident ID | Component / File | Observed Issue | Corrective Action Applied |
| :--- | :--- | :--- | :--- |
| **INC-01** | `apps/api/src/prisma/contract.prisma` & `seed.ts` | Prisma 8 rejected `@default(uuid())` (requires `@onCreate(uuid())`) and bulk `.delete()` without `.where()`. | Updated `contract.prisma` to `@onCreate(uuid())` and `seed.ts` to `.where(...).deleteAll()`; added `mateo@uce.edu.ec` (`STAFF`). |
| **INC-02** | `apps/web/src/app/render-{ssg,isr,jamstack}/` | Next.js 16 `cacheComponents` rejected `export const dynamic` and `export const revalidate`. | Migrated to `'use cache'` and `cacheLife({ revalidate: 60 })`; verified clean `next build`. |
| **INC-03** | `apps/api/src/routes/{appointments,dashboard}.ts` | Frontend `status=ALL` query failed Zod enum check, and `dashboard/summary` keys differed from `DashboardSummaryDTO`. | Added `ALL` preprocessing in `appointments.ts` and aligned `dashboard.ts` keys (`pendingCount`, `confirmedCount`, `activeServicesCount`). |
| **INC-04** | `apps/api/src/index.ts` & `package.json` | `/api/v1/graphql` router needed mounting once Mateo merged `schema.ts`, and `start` script pointed to `dist/index.js`. | Installed `graphql` + `graphql-http`, mounted `/api/v1/graphql` in `index.ts`, and updated `start` to `tsx src/index.ts`. |
| **INC-05** | `apps/web/src/store/useAppStore.ts`, `Navbar.tsx`, `appointments/page.tsx`, `services/page.tsx` | `darkMode` did not persist across reloads, mutation errors were silent in `/appointments`, and `Services`/`Users` lacked UI CRUD screens. | Added Zustand `persist` middleware for `darkMode`, `role="alert"` error banners, responsive mobile menu in `Navbar`, and `/services` CRUD UI. |
| **INC-06** | `package-lock.json` (`tar <= 8.0.1`) | `npm audit` reported 1 transitive high-severity advisory in build tooling (`tar`). | Verified 0 runtime vulnerabilities in Express/Next.js bundles and documented the transitive advisory in `docs/OWASP_Security_Matrix.md`. |
