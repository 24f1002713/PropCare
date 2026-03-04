# PropCare — Property Maintenance Management System

> A mobile-first mini property maintenance platform enabling tenants to report issues, managers to assign/track work, and technicians to resolve tasks efficiently.

**Stack**: Node.js + Express · React (Vite) · Prisma 6.16 · PostgreSQL

---

## 1. Project Folder Structure

```
PropCare/
├── server/                          # ── Backend ──
│   ├── prisma/
│   │   ├── schema.prisma            # Prisma schema (models, enums)
│   │   ├── seed.ts                  # Demo data seed script
│   │   └── migrations/              # Auto-generated migration files
│   ├── src/
│   │   ├── index.ts                 # Express app entry point
│   │   ├── config/
│   │   │   ├── env.ts               # Environment variable loader
│   │   │   └── cors.ts              # CORS configuration
│   │   ├── middleware/
│   │   │   ├── auth.ts              # JWT verification middleware
│   │   │   ├── role.ts              # Role-based access guard
│   │   │   ├── upload.ts            # Multer file-upload config
│   │   │   ├── validate.ts          # Zod request validation
│   │   │   └── errorHandler.ts      # Global error handler
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── auth.routes.ts
│   │   │   │   └── auth.schema.ts   # Zod schemas for login/register
│   │   │   ├── user/
│   │   │   │   ├── user.controller.ts
│   │   │   │   ├── user.service.ts
│   │   │   │   ├── user.routes.ts
│   │   │   │   └── user.schema.ts
│   │   │   ├── ticket/
│   │   │   │   ├── ticket.controller.ts
│   │   │   │   ├── ticket.service.ts
│   │   │   │   ├── ticket.routes.ts
│   │   │   │   └── ticket.schema.ts
│   │   │   ├── activity/
│   │   │   │   ├── activity.controller.ts
│   │   │   │   └── activity.service.ts
│   │   │   └── notification/
│   │   │       ├── notification.controller.ts
│   │   │       ├── notification.service.ts
│   │   │       └── notification.routes.ts
│   │   ├── utils/
│   │   │   ├── jwt.ts               # Sign / verify helpers
│   │   │   ├── password.ts          # bcrypt hash / compare
│   │   │   └── response.ts          # Standardized API responses
│   │   └── types/
│   │       └── express.d.ts         # Request augmentation (req.user)
│   ├── uploads/                     # Local file-upload storage
│   ├── tests/
│   │   ├── auth.test.ts
│   │   ├── ticket.test.ts
│   │   └── setup.ts                 # Test DB setup / teardown
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── nodemon.json
│
├── client/                          # ── Frontend ──
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── main.jsx                 # React entry
│   │   ├── App.jsx                  # Router setup
│   │   ├── api/
│   │   │   ├── axios.js             # Axios instance + interceptors
│   │   │   ├── auth.js              # Login / register calls
│   │   │   ├── tickets.js           # Ticket CRUD calls
│   │   │   ├── users.js             # User list calls
│   │   │   └── notifications.js     # Notification calls
│   │   ├── context/
│   │   │   ├── AuthContext.jsx      # Auth state + provider
│   │   │   └── NotificationContext.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useTickets.js
│   │   │   └── useNotifications.js
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── AppShell.jsx     # Sidebar / navbar / mobile drawer
│   │   │   │   ├── Header.jsx
│   │   │   │   └── MobileNav.jsx
│   │   │   ├── common/
│   │   │   │   ├── Button.jsx
│   │   │   │   ├── Badge.jsx
│   │   │   │   ├── Modal.jsx
│   │   │   │   ├── Avatar.jsx
│   │   │   │   ├── FileUpload.jsx
│   │   │   │   ├── StatusBadge.jsx
│   │   │   │   └── EmptyState.jsx
│   │   │   └── tickets/
│   │   │       ├── TicketCard.jsx
│   │   │       ├── TicketForm.jsx
│   │   │       ├── TicketDetail.jsx
│   │   │       ├── ActivityTimeline.jsx
│   │   │       └── AssignModal.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── DashboardPage.jsx    # Role-adaptive dashboard
│   │   │   ├── TicketsPage.jsx      # Ticket listing
│   │   │   ├── TicketDetailPage.jsx # Single ticket view
│   │   │   ├── NewTicketPage.jsx    # Tenant ticket form
│   │   │   ├── NotificationsPage.jsx
│   │   │   └── ProfilePage.jsx
│   │   ├── guards/
│   │   │   ├── ProtectedRoute.jsx   # Auth gate
│   │   │   └── RoleRoute.jsx        # Role gate
│   │   └── styles/
│   │       ├── index.css            # Design tokens, globals
│   │       ├── variables.css        # CSS custom properties
│   │       └── components.css       # Shared component styles
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── docker-compose.yml               # Postgres + server + client
├── Dockerfile.server
├── Dockerfile.client
├── .gitignore
└── README.md
```

---

## 2. Database Schema (Prisma)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ── Enums ──────────────────────────────────────────

enum Role {
  TENANT
  MANAGER
  TECHNICIAN
}

enum TicketStatus {
  OPEN
  ASSIGNED
  IN_PROGRESS
  DONE
}

enum Priority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

enum ActivityType {
  CREATED
  ASSIGNED
  STATUS_CHANGED
  PRIORITY_CHANGED
  COMMENT
  IMAGE_ADDED
}

// ── Models ─────────────────────────────────────────

model User {
  id            String         @id @default(uuid())
  email         String         @unique
  password      String         // bcrypt hash
  name          String
  phone         String?
  role          Role
  avatar        String?
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt

  // Relations
  createdTickets  Ticket[]       @relation("TicketCreator")
  assignedTickets Ticket[]       @relation("TicketAssignee")
  activities      Activity[]
  notifications   Notification[]

  @@index([role])
  @@map("users")
}

model Ticket {
  id          String       @id @default(uuid())
  title       String
  description String
  status      TicketStatus @default(OPEN)
  priority    Priority     @default(MEDIUM)
  unit        String?      // apartment / unit number
  building    String?      // building name
  category    String?      // plumbing, electrical, HVAC, etc.

  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  // Relations
  creatorId   String
  creator     User         @relation("TicketCreator", fields: [creatorId], references: [id])

  assigneeId  String?
  assignee    User?        @relation("TicketAssignee", fields: [assigneeId], references: [id])

  images      TicketImage[]
  activities  Activity[]

  @@index([status])
  @@index([creatorId])
  @@index([assigneeId])
  @@map("tickets")
}

model TicketImage {
  id        String   @id @default(uuid())
  url       String   // relative path or CDN URL
  filename  String
  mimeType  String
  size      Int      // bytes

  ticketId  String
  ticket    Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)

  createdAt DateTime @default(now())

  @@map("ticket_images")
}

model Activity {
  id          String       @id @default(uuid())
  type        ActivityType
  message     String       // human-readable: "Status changed to In Progress"
  metadata    Json?        // { from: "OPEN", to: "ASSIGNED" }

  ticketId    String
  ticket      Ticket       @relation(fields: [ticketId], references: [id], onDelete: Cascade)

  performedById String
  performedBy   User       @relation(fields: [performedById], references: [id])

  createdAt   DateTime     @default(now())

  @@index([ticketId])
  @@map("activities")
}

model Notification {
  id        String   @id @default(uuid())
  title     String
  message   String
  read      Boolean  @default(false)
  link      String?  // deep-link: "/tickets/<id>"

  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  createdAt DateTime @default(now())

  @@index([userId, read])
  @@map("notifications")
}
```

### Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Ticket : "creates"
    User ||--o{ Ticket : "assigned to"
    User ||--o{ Activity : "performs"
    User ||--o{ Notification : "receives"
    Ticket ||--o{ TicketImage : "has"
    Ticket ||--o{ Activity : "has"

    User {
        uuid id PK
        string email UK
        string password
        string name
        enum role
    }
    Ticket {
        uuid id PK
        string title
        string description
        enum status
        enum priority
        string unit
        string building
        string category
        uuid creatorId FK
        uuid assigneeId FK
    }
    TicketImage {
        uuid id PK
        string url
        string filename
        uuid ticketId FK
    }
    Activity {
        uuid id PK
        enum type
        string message
        json metadata
        uuid ticketId FK
        uuid performedById FK
    }
    Notification {
        uuid id PK
        string title
        string message
        bool read
        uuid userId FK
    }
```

---

## 3. API Routes & Permissions

| Method | Endpoint                      | Roles Allowed       | Description                         |
| ------ | ----------------------------- | ------------------- | ----------------------------------- |
| POST   | `/api/auth/register`          | Public              | Register (role in body)             |
| POST   | `/api/auth/login`             | Public              | Login, returns JWT                  |
| GET    | `/api/auth/me`                | All authenticated   | Current user profile                |
| GET    | `/api/users`                  | Manager             | List users (filter by role)         |
| GET    | `/api/users/technicians`      | Manager             | List technicians for assignment     |
| GET    | `/api/tickets`                | Role-scoped         | Tenants→own; Tech→assigned; Mgr→all |
| POST   | `/api/tickets`                | Tenant              | Create ticket + upload images       |
| GET    | `/api/tickets/:id`            | Role-scoped         | Detail view with activity log       |
| PATCH  | `/api/tickets/:id/assign`     | Manager             | Assign technician                   |
| PATCH  | `/api/tickets/:id/status`     | Manager, Technician | Update status                       |
| PATCH  | `/api/tickets/:id/priority`   | Manager             | Update priority                     |
| GET    | `/api/tickets/:id/activities` | All authenticated   | Activity log for a ticket           |
| GET    | `/api/notifications`          | All authenticated   | Current user's notifications        |
| PATCH  | `/api/notifications/:id/read` | All authenticated   | Mark notification as read           |
| PATCH  | `/api/notifications/read-all` | All authenticated   | Mark all as read                    |
| GET    | `/api/dashboard/stats`        | Manager             | Summary counts & charts             |

---

## 4. Status Workflow & Business Rules

### Ticket State Machine

```mermaid
stateDiagram-v2
    [*] --> OPEN : Tenant creates ticket
    OPEN --> ASSIGNED : Manager assigns technician
    ASSIGNED --> IN_PROGRESS : Technician starts work
    IN_PROGRESS --> DONE : Technician completes work
    IN_PROGRESS --> ASSIGNED : Technician reassigns / escalates
    ASSIGNED --> OPEN : Manager unassigns
    DONE --> [*]
```

### Rules

| Transition             | Who can trigger | Side effects                                  |
| ---------------------- | --------------- | --------------------------------------------- |
| → OPEN                 | System          | Activity log entry; notify Manager            |
| OPEN → ASSIGNED        | Manager         | Activity log; notify Technician               |
| ASSIGNED → IN_PROGRESS | Technician      | Activity log; notify Manager                  |
| IN_PROGRESS → DONE     | Technician      | Activity log; notify Tenant + Manager         |
| Priority change        | Manager         | Activity log; notify Technician (if assigned) |
| ASSIGNED → OPEN        | Manager         | Activity log; clear assignee                  |

---

## 5. Authentication & Role Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    participant DB as PostgreSQL

    C->>S: POST /api/auth/register { email, password, name, role }
    S->>DB: Create User (bcrypt hash)
    S-->>C: 201 { user, token }

    C->>S: POST /api/auth/login { email, password }
    S->>DB: Find user by email
    S->>S: bcrypt.compare
    S-->>C: 200 { user, token }

    Note over C,S: All subsequent requests include<br/>Authorization: Bearer <token>

    C->>S: GET /api/tickets (role-scoped)
    S->>S: auth middleware → extract JWT
    S->>S: role middleware → check permission
    S->>DB: Query tickets (filtered by role)
    S-->>C: 200 { tickets }
```

### JWT Payload

```json
{
  "userId": "uuid",
  "email": "user@example.com",
  "role": "TENANT | MANAGER | TECHNICIAN",
  "iat": 1700000000,
  "exp": 1700086400
}
```

- **Token TTL**: 24 hours
- **Storage**: `localStorage` (simple demo); httpOnly cookie for production

---

## 6. File Upload Flow

```mermaid
sequenceDiagram
    participant T as Tenant (Browser)
    participant S as Express Server
    participant FS as uploads/ directory
    participant DB as PostgreSQL

    T->>S: POST /api/tickets (multipart/form-data)<br/>fields: title, description, category, unit, building<br/>files: images[] (max 5, 5MB each)
    S->>S: Multer middleware validates & saves
    S->>FS: Save files with UUID filenames
    S->>DB: Create Ticket + TicketImage records
    S-->>T: 201 { ticket with image URLs }

    T->>S: GET /uploads/:filename
    S->>FS: Serve static file
    S-->>T: 200 (image binary)
```

### Constraints

- Max **5 images** per ticket
- Max **5 MB** per file
- Allowed types: `image/jpeg`, `image/png`, `image/webp`
- Files stored in `server/uploads/` with UUID-based filenames

---

## 7. Notification System

In-app notifications (no external email API needed):

| Event                | Notified User(s) | Message Template                            |
| -------------------- | ---------------- | ------------------------------------------- |
| Ticket created       | All Managers     | "New ticket: {title} from {tenant}"         |
| Ticket assigned      | Technician       | "You've been assigned: {title}"             |
| Status → In Progress | Manager, Tenant  | "{title} is now in progress"                |
| Status → Done        | Manager, Tenant  | "{title} has been resolved"                 |
| Priority changed     | Technician       | "Priority of {title} changed to {priority}" |

- Notifications are created as DB records
- Frontend polls `/api/notifications` every 30 seconds or on page focus
- Unread count shown as badge on bell icon

---

## 8. Seed Data Plan

Demo users (all password: `Demo@123`):

| Email                 | Role       | Name          |
| --------------------- | ---------- | ------------- |
| tenant1@propcare.demo | TENANT     | Alice Johnson |
| tenant2@propcare.demo | TENANT     | Bob Williams  |
| manager@propcare.demo | MANAGER    | Sarah Manager |
| tech1@propcare.demo   | TECHNICIAN | Mike Rivera   |
| tech2@propcare.demo   | TECHNICIAN | Priya Sharma  |

Demo tickets (8–10) with varied statuses, priorities, categories (Plumbing, Electrical, HVAC, General), and pre-populated activity logs.

---

## 9. UI/UX Design Principles

- **Mobile-first** responsive design (breakpoint: 768px)
- **Dark-themed** with accent colors per role:
  - Tenant: Blue accents
  - Manager: Purple accents
  - Technician: Green accents
- **Status colors**: Open=blue, Assigned=amber, In Progress=orange, Done=green
- **Priority colors**: Low=slate, Medium=blue, High=orange, Urgent=red
- Glassmorphism cards with subtle shadows
- Smooth micro-animations (fade, slide, scale) on interactions
- Bottom navigation bar on mobile, sidebar on desktop
- Toast notifications for real-time feedback

---

## 10. Key Pages Per Role

### Tenant

| Page          | Features                                               |
| ------------- | ------------------------------------------------------ |
| Dashboard     | My open tickets count, recent tickets, quick-create    |
| New Ticket    | Form: title, description, category, unit, image upload |
| My Tickets    | List with status filter, search                        |
| Ticket Detail | Full info, activity timeline, status badge             |

### Manager

| Page          | Features                                               |
| ------------- | ------------------------------------------------------ |
| Dashboard     | Stats cards (open, assigned, in-progress, done), chart |
| All Tickets   | Full list, filter by status/priority/building, search  |
| Ticket Detail | Assign tech, change priority/status, activity timeline |

### Technician

| Page        | Features                                              |
| ----------- | ----------------------------------------------------- |
| Dashboard   | Assigned tasks count, urgent tasks, today's tasks     |
| My Tasks    | Assigned ticket list, filter by status                |
| Task Detail | Update status (In Progress / Done), activity timeline |

---

## 11. Proposed Changes Summary

### [NEW] Backend — `server/`

All files are new. Key implementation:

- **Express app** with modular router architecture
- **Prisma 6.16** ORM with PostgreSQL
- **JWT authentication** with `bcryptjs` for password hashing
- **Zod** for request validation
- **Multer** for multipart file uploads
- **Modular service layer**: auth, user, ticket, activity, notification
- **Role-based middleware** guarding routes per the permission table
- **Global error handler** with standardized responses
- **Seed script** with demo users, tickets, activities

### [NEW] Frontend — `client/`

All files are new. Key implementation:

- **React 18** with Vite for fast dev experience
- **React Router v6** for SPA navigation
- **Axios** with JWT interceptor for API calls
- **AuthContext** managing login state, role-based rendering
- **Mobile-first CSS** with CSS custom properties (no Tailwind)
- **Role-adaptive pages** — same routes, different content per role
- **File upload component** with preview, drag & drop
- **Activity timeline** component for ticket history
- **Notification bell** with unread count badge

### [NEW] Docker — root level

- `docker-compose.yml` with PostgreSQL, server, and client services
- `Dockerfile.server` and `Dockerfile.client` for containerized deployment

---

## 12. Verification Plan

### Automated Tests

1. **Backend unit tests** (Jest + Supertest):

   ```bash
   cd server && npm test
   ```

   - Auth: register, login, invalid credentials, duplicate email
   - Tickets: CRUD, role-based filtering, status transitions
   - Validation: missing fields, invalid status transitions

2. **Prisma schema validation**:

   ```bash
   cd server && npx prisma validate
   ```

3. **TypeScript compilation check**:

   ```bash
   cd server && npx tsc --noEmit
   ```

4. **Frontend build check**:
   ```bash
   cd client && npm run build
   ```

### Browser Testing

After `docker-compose up` or manual start:

1. **Login flow**: Navigate to `http://localhost:5173`, test login with each demo user
2. **Tenant flow**: Create ticket with images → verify it appears in list → verify manager sees it
3. **Manager flow**: Assign technician → change priority → verify activity log
4. **Technician flow**: Update status to In Progress → Done → verify notifications
5. **Responsive**: Resize browser to mobile width, verify bottom nav and layout

### Manual Verification (User)

> [!IMPORTANT]
> After implementation, I'll ask you to verify:
>
> 1. Start the services (`docker-compose up` or manual start)
> 2. Open `http://localhost:5173` on your browser
> 3. Login as each role and test the respective flows
> 4. Check mobile responsiveness by resizing the browser

---

## 13. Environment Variables

```env
# server/.env
DATABASE_URL="postgresql://propcare:propcare123@localhost:5432/propcare_db"
JWT_SECRET="propcare-super-secret-jwt-key-2024"
PORT=3001
NODE_ENV=development
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
CORS_ORIGIN=http://localhost:5173
```

---

## 14. Tech Dependencies

### Backend (`server/package.json`)

| Package        | Purpose                |
| -------------- | ---------------------- |
| express        | HTTP server            |
| @prisma/client | Database ORM           |
| prisma         | Schema tooling (dev)   |
| bcryptjs       | Password hashing       |
| jsonwebtoken   | JWT auth               |
| multer         | File uploads           |
| zod            | Validation             |
| cors           | CORS middleware        |
| dotenv         | Environment config     |
| tsx            | TypeScript execution   |
| jest + ts-jest | Testing (dev)          |
| supertest      | HTTP testing (dev)     |
| @types/\*      | Type definitions (dev) |

### Frontend (`client/package.json`)

| Package           | Purpose             |
| ----------------- | ------------------- |
| react + react-dom | UI framework        |
| react-router-dom  | Client routing      |
| axios             | HTTP client         |
| lucide-react      | Icon library        |
| react-hot-toast   | Toast notifications |
| date-fns          | Date formatting     |
