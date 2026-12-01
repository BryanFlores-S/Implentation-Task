# C4 Architecture Specification — Centralis Reservation & Appointment System

**Course:** Web Programming (7th Semester) — Universidad Central del Ecuador  
**Scope:** Backend Core, Hybrid Rendering Routes, Real-Time Events, gRPC Demo, and Security Boundaries  
**Language:** English  

---

## 1. Level 1 — System Context Diagram

```mermaid
flowchart LR
  Client["Client User (Student / Visitor)<br/>Desktop & Mobile Browser"]
  Staff["Staff User (Advisor / Admin)<br/>Desktop & Mobile Browser"]
  PaymentGW["External Payment Gateway<br/>(Signed HTTP Webhooks)"]
  Centralis["Centralis Reservation &<br/>Appointment Platform"]

  Client -->|"Books & tracks appointments<br/>(HTTPS + WSS)"| Centralis
  Staff -->|"Manages services & confirms<br/>appointments (HTTPS + WSS)"| Centralis
  PaymentGW -->|"POST /api/v1/webhooks/payment<br/>(HMAC-SHA256)"| Centralis
```

---

## 2. Level 2 — Container Diagram

```mermaid
flowchart TB
  subgraph Browser["Client Browser"]
    WebUI["Next.js 16 App Router (apps/web)<br/>SSG, ISR, Jamstack, SSR, CSR"]
  end

  subgraph Backend["Backend Services (Node.js / TypeScript)"]
    API["Express 5 REST & WebSocket API (apps/api)<br/>Port 4000 (/api/v1 & /ws)"]
    GRPC["Standalone gRPC Availability Demo (services/grpc-demo)<br/>HTTP/2 + Protobuf (Port 50051)"]
  end

  subgraph Data["Persistence Layer"]
    PG[("PostgreSQL 17<br/>(implentation_task)<br/>Prisma 8 ORM")]
  end

  WebUI -->|"HTTPS REST + HttpOnly Cookie<br/>+ GraphQL (/api/v1/graphql)"| API
  WebUI <-->|"WSS /ws<br/>(APPOINTMENT_STATUS_UPDATED)"| API
  API -->|"Parameterized SQL<br/>(@prisma/orm-postgres)"| PG
  API -.->|"Optional internal RPC demo"| GRPC
```

---

## 3. Level 3 — Component Diagram (`apps/api`)

```mermaid
flowchart LR
  Entry["src/index.ts<br/>Helmet, CORS, CookieParser, RawBody"]

  subgraph Middleware["src/middleware/"]
    AuthMW["auth.ts<br/>requireAuth / requireRole"]
    ValMW["validate.ts<br/>Zod Schema Validator"]
    ErrMW["errorHandler.ts<br/>Standard JSON Error Envelope"]
  end

  subgraph Routes["src/routes/"]
    AuthR["auth.ts (/auth/*)"]
    SrvR["services.ts (/services/*)"]
    AptR["appointments.ts (/appointments/*)"]
    DashR["dashboard.ts (/dashboard/summary)"]
    UsrR["users.ts (/users/*)"]
    WhR["webhooks.ts (/webhooks/payment)"]
    AiR["ai.ts (/ai/suggest-slot)"]
  end

  WS["src/ws/socketServer.ts<br/>broadcastAppointmentUpdate()"]
  DB["src/prisma/db.ts + contract.prisma<br/>Prisma 8 ORM Client"]

  Entry --> AuthMW --> Routes
  Entry --> ValMW --> Routes
  Routes --> ErrMW
  Routes --> DB
  AptR --> WS
  WhR --> WS
```

---

## 4. Level 4 — Code & Data Model Diagram (`contract.prisma`)

```mermaid
erDiagram
  User ||--o{ Appointment : "clientAppointments (clientId)"
  User ||--o{ Appointment : "staffAppointments (staffId)"
  Service ||--o{ Appointment : "appointments (serviceId)"
  User ||--o{ Notification : "notifications (userId)"

  User {
    string id PK
    string fullName
    string email UK
    string passwordHash
    string role "CLIENT | STAFF"
    datetime createdAt
    datetime updatedAt
  }

  Service {
    string id PK
    string name
    string description
    int durationMinutes
    float price
    boolean isActive
    datetime createdAt
    datetime updatedAt
  }

  Appointment {
    string id PK
    string clientId FK
    string serviceId FK
    string staffId FK
    datetime scheduledAt
    string status "PENDING | CONFIRMED | CANCELLED | COMPLETED"
    string notes
    datetime createdAt
    datetime updatedAt
  }

  Notification {
    string id PK
    string userId FK
    string appointmentId
    string event
    string message
    boolean isRead
    datetime createdAt
  }
```
