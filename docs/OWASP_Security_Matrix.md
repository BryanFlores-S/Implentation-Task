# OWASP Top 10 Security Matrix & Verification Evidence

**Standard Reference:** OWASP Top 10 (2025 Release Candidate / 2021 Baseline)  
**Target System:** Centralis Reservation & Appointment System (`apps/api`, `apps/web`)  
**Audit Date:** December 1, 2026  

---

## 1. Security Controls Matrix (`SEG-01` to `SEG-08`)

| Control ID | OWASP Top 10 Category | Implemented Control | Code Location | Verification Evidence |
|---|---|---|---|---|
| **SEG-01** | **A03: Injection / A04: Insecure Design** | Strict server-side request validation (`body`, `query`, `params`) using **Zod** schemas before any database operation. | `apps/api/src/middleware/validate.ts`, `apps/api/src/routes/*.ts` | Invalid payloads return HTTP `400` with `VALIDATION_ERROR` and field-level `details`. |
| **SEG-02** | **A07: Identification & Authentication Failures** | Passwords hashed with **bcryptjs** (10 salt rounds). Session JWT signed with `JWT_SECRET` (2h TTL) and stored in `HttpOnly`, `SameSite=Lax` (`Secure` in prod) cookies. | `apps/api/src/routes/auth.ts`, `apps/api/src/middleware/auth.ts` | Verified `POST /auth/login` sets `HttpOnly` cookie and `GET /auth/me` rejects missing/invalid tokens with `401`. |
| **SEG-03** | **A01: Broken Access Control** | Server-side RBAC (`requireRole(['STAFF'])`) and object-level ownership checks (`clientId === req.user.userId`) on appointments and user profiles. | `apps/api/src/middleware/auth.ts`, `apps/api/src/routes/services.ts`, `apps/api/src/routes/appointments.ts` | Verified `CLIENT` calling `POST /api/v1/services` receives `403 FORBIDDEN`. |
| **SEG-04** | **A03: Injection (SQLi)** | All database reads/writes execute through **Prisma 8 ORM** (`@prisma/orm-postgres`) parameterized queries; no raw string-concatenated SQL. | `apps/api/src/prisma/db.ts`, `apps/api/src/prisma/contract.prisma` | All CRUD routes use `db.orm.public.<Model>.where(...)` typed predicates. |
| **SEG-05** | **A02: Cryptographic Failures** | Secrets (`DATABASE_URL`, `JWT_SECRET`, `WEBHOOK_SECRET`) externalized to `.env` (gitignored); `passwordHash` stripped from all API responses. | `.gitignore`, `.env.example`, `apps/api/src/routes/auth.ts`, `apps/api/src/routes/users.ts` | `passwordHash` is never serialized in `toPublicUser()` or `/users` responses. |
| **SEG-06** | **A05: Security Misconfiguration / A09: Logging** | Global Express error handler returns standardized `{ success: false, data: null, error: { code, message } }` without stack traces or DB internals. | `apps/api/src/middleware/errorHandler.ts` | Verified unhandled/validation errors return clean JSON envelopes without stack traces. |
| **SEG-07** | **A05: Security Misconfiguration / A08: Integrity** | `helmet()` HTTP security headers, strict `cors({ origin, credentials: true })`, and **HMAC-SHA256** webhook verification using `crypto.timingSafeEqual` over raw request body. | `apps/api/src/index.ts`, `apps/api/src/routes/webhooks.ts` | Verified `POST /webhooks/payment` returns `401` on invalid signature and `200 CONFIRMED` on valid HMAC. |
| **SEG-08** | **A06: Vulnerable & Outdated Components** | Dependency vulnerability scanning via `npm audit` across the monorepo workspaces. | `package.json`, `package-lock.json` | Executed `npm audit` on Dec 2, 2026: 0 runtime vulnerabilities in app code; 1 transitive high-severity advisory in build-time `tar <= 8.0.1` documented (requires breaking major bump). |

---

## 2. Automated Verification Summary

* **Integrated API, GraphQL, WebSocket & SOAP E2E Check (`2026-12-02`):**
  * `GET /api/v1/health` → `200 OK`
  * `POST /api/v1/auth/login` (`bryan@uce.edu.ec` CLIENT & `mateo@uce.edu.ec` STAFF) → `200 OK` (`HttpOnly: true`)
  * `GET /api/v1/auth/me` → `200 OK` (`CLIENT`)
  * `POST /api/v1/services` (as `CLIENT`) → `403 FORBIDDEN`
  * `GET /api/v1/appointments?status=ALL&page=1&limit=5` → `200 OK` (`count: 2`)
  * `POST /api/v1/appointments` → `201 Created` (`PENDING`) + WebSocket `APPOINTMENT_STATUS_UPDATED:PENDING`
  * `GET /api/v1/dashboard/summary` → `200 OK` (`pendingCount`, `confirmedCount`, `activeServicesCount`, etc.)
  * `POST /api/v1/ai/suggest-slot` → `200 OK` (3 suggestions + disclaimer)
  * `POST /api/v1/webhooks/payment` → `401` (invalid HMAC) / `200` (`CONFIRMED` + WebSocket `APPOINTMENT_STATUS_UPDATED:CONFIRMED`)
  * `POST /api/v1/graphql` → `200 OK` (`services` query + `createQuickReservation` mutation)
  * `GET /soap?wsdl` & `POST /soap` → `200 OK` (XML WSDL & `GetAppointmentStatusResponse`)
* **Frontend & Backend Builds (`2026-12-02`):**
  * `npm run build --workspace=apps/api` (`tsc`) → Passed (0 errors)
  * `npm run build --workspace=apps/web` (`next build`) → Passed (all 15 routes built)
* **Dependency Audit (`npm audit`):** 1 transitive build-time advisory (`tar <= 8.0.1`), 0 runtime application vulnerabilities.
