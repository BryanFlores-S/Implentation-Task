# End-to-End & Integration Test Evidence

## 1. Frontend Build & Type Verification
- **Command:** `npm run build --workspace=apps/web`
- **Result:** Passed with zero TypeScript or Next.js bundler errors across all routes (`/`, `/login`, `/dashboard`, `/appointments`, `/render-ssr`, `/render-csr`, `/demos/formik`, `/demos/chakra`, `/demos/mui`).

## 2. Functional Test Cases Executed

| Test ID | Module | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Auth & RBAC | Sign in via `/login` with `bryan@uce.edu.ec` (`CLIENT`) and `mateo@uce.edu.ec` (`STAFF`). | Session user updates in Zustand store; `STAFF` sees confirm action (`✓`) on `PENDING` appointments while `CLIENT` does not. | PASS |
| **TC-02** | Appointments CRUD | Submit booking form on `/appointments` with valid service and future datetime; filter by status and search term; paginate results. | New `PENDING` appointment appears immediately via TanStack Query cache invalidation; KPI counters on `/dashboard` increment. | PASS |
| **TC-03** | Form Validation | Submit `/login` or `/appointments` with empty or invalid fields. | Zod schema blocks submission and displays accessible inline error messages. | PASS |
| **TC-04** | WebSocket Bell | Trigger incoming `APPOINTMENT_STATUS_UPDATED` event on `WsNotificationBell`. | Unread badge counter increments and notification item renders with timestamp and status. | PASS |
| **TC-05** | AI Slot Assistant | Open AI Slot Assistant on `/appointments`, select `MORNING`, generate suggestions, and click **Apply**. | Populates `scheduledAt` input with selected ISO slot and displays human-confirmation disclaimer. | PASS |
| **TC-06** | Rendering Modes | Request `/render-ssr` (refresh twice) and `/render-csr`. | `/render-ssr` updates UTC server timestamp on every request; `/render-csr` hydrates in browser and fetches service list asynchronously. | PASS |
| **TC-07** | UI & Form Demos | Navigate sequentially through `/demos/formik`, `/demos/chakra`, and `/demos/mui`. | Each library renders cleanly with isolated styles (`preflight: false` on Chakra) and interactive state feedback. | PASS |
| **TC-08** | SOAP WSDL Service | Run `node services/soap-demo/server.js` and query `GET http://localhost:4002/soap?wsdl`. | Returns valid XML WSDL definition for `ReservationSoapService`. | PASS |