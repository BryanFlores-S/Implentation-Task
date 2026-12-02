# Technical Report — Reservation and Appointment System
**Institution:** Universidad Central del Ecuador (UCE) — Faculty of Engineering and Applied Sciences  
**Course:** Web Programming (7th Semester)  
**Team Members:** Bryan Flores (Backend, DB, gRPC, Security) & Mateo Males (Frontend, State, GraphQL, SOAP, QA Docs)  
**Date:** December 2, 2026  

---

## 1. Executive Summary
The Reservation and Appointment System (**UCE Reserve**) is a full-stack web application designed to manage academic advising, technical architecture reviews, and laboratory workstation bookings. The platform implements role-based workflows (`CLIENT` and `STAFF`), real-time status notifications over WebSockets, AI-assisted time slot recommendations with human-in-the-loop confirmation, and multi-paradigm API interoperability (REST, GraphQL, gRPC, and SOAP).

## 2. Frontend Architecture (`apps/web`)
- **Framework:** Next.js 16 (App Router) with TypeScript and Tailwind CSS v4.
- **State Management:**
  - **Zustand (`useAppStore.ts`):** Manages authenticated session state (`user`), UI theme (`darkMode`), and incoming real-time WebSocket notifications.
  - **TanStack Query (`useBookingQueries.ts`):** Handles server-state caching, background synchronization, and automatic query invalidation (`['appointments']`, `['dashboard-summary']`) upon mutations.
- **Mock-to-Live Decoupling (`apiClient.ts` & `mockAdapter.ts`):** Controlled via `NEXT_PUBLIC_USE_MOCK`, allowing seamless switching between typed in-memory mock contracts and live Express/Prisma endpoints without modifying UI components.
- **Forms & Validation:** Primary booking and authentication workflows use **React Hook Form + Zod** for declarative schema validation, complemented by an isolated comparison demo using **Formik + Yup** (`/demos/formik`).
- **UI & Accessibility (WCAG 2.1 AA):** Built with semantic HTML landmarks, skip-to-content navigation, visible focus rings, ARIA labels, high-contrast status badges, and dark/light theme toggling. Isolated component library demonstrations are provided for **Chakra UI v3** (`/demos/chakra`) and **Material UI** (`/demos/mui`).
- **Rendering Strategies:** Dedicated isolated routes demonstrate **SSR** (`/render-ssr` using `force-dynamic`) and **CSR** (`/render-csr` using client hydration and hooks), alongside Bryan's SSG, ISR, and Jamstack routes.

## 3. Interoperability Services (`graphql` & `soap-demo`)
- **GraphQL (`apps/api/src/graphql/schema.ts`):** Mounted at `/api/v1/graphql` via `graphql-http`, exposing the `services` query and `createQuickReservation` mutation.
- **SOAP (`services/soap-demo/`):** Standalone XML/WSDL service (`reservation.wsdl` + `server.js` on port `4002`) supporting `GetAppointmentStatus` SOAP envelopes.

## 4. AI Slot Assistant Governance
The AI Slot Assistant (`AiSlotAssistant.tsx` -> `POST /api/v1/ai/suggest-slot`) ranks candidate reservation windows based on time-of-day preferences and user notes. Every recommendation displays confidence scores, reasoning, and an explicit disclaimer requiring user confirmation before booking.