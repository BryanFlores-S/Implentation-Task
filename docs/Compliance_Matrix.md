# Functional & Technical Compliance Matrix

| Req ID | Requirement / Rubric Criterion | Implementation Artifact | Owner | Status |
| :--- | :--- | :--- | :--- | :--- |
| **RF-01** | Core CRUD for 3 related entities (Users, Services, Appointments) + pagination & filters | `apps/api/src/routes/*`, `apps/web/src/app/appointments/page.tsx` | Bryan & Mateo | Completed |
| **RF-02** | Authentication & RBAC with at least 2 distinct roles (`CLIENT`, `STAFF`) | `apps/api/src/middleware/auth.ts`, `apps/web/src/app/login/page.tsx` | Bryan & Mateo | Completed |
| **RF-03** | Dashboard with operational KPIs and recent activity | `apps/api/src/routes/dashboard.ts`, `apps/web/src/app/dashboard/page.tsx` | Bryan & Mateo | Completed |
| **RF-04** | Real-time notifications via WebSockets (`ws`) | `apps/api/src/ws/`, `apps/web/src/components/WsNotificationBell.tsx` | Bryan & Mateo | Completed |
| **RF-05** | Signed Webhook receiver with HMAC-SHA256 verification | `apps/api/src/routes/webhooks.ts` (`X-Webhook-Signature`) | Bryan | Completed |
| **RF-06** | AI-assisted slot recommendation with human confirmation | `apps/api/src/routes/ai.ts`, `apps/web/src/components/AiSlotAssistant.tsx` | Bryan & Mateo | Completed |
| **INT-01** | Multi-protocol interoperability (REST, GraphQL, gRPC, SOAP) | `/api/v1/*`, `/api/v1/graphql`, `services/grpc-demo/`, `services/soap-demo/` | Bryan & Mateo | Completed |
| **RND-01** | Rendering strategy demonstrations (SSR, CSR, SSG, ISR, Jamstack) | `/render-ssr`, `/render-csr`, `/render-ssg`, `/render-isr`, `/render-jamstack` | Mateo & Bryan | Completed |
| **UI-01** | Form libraries & UI kits comparison (RHF/Zod, Formik/Yup, Chakra, MUI) | `/appointments`, `/demos/formik`, `/demos/chakra`, `/demos/mui` | Mateo | Completed |
| **A11Y-01** | WCAG accessibility & Dark/Light Mode support | `layout.tsx`, `Navbar.tsx`, `globals.css` | Mateo | Completed |
| **SEC-01** | OWASP hardening (`SEG-01`..`SEG-08`, Zod validation, HttpOnly JWT, no stack traces) | `apps/api/src/middleware/*`, `docs/OWASP_Security_Matrix.md` | Bryan | Completed |