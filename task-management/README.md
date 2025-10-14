# Task Management System

A comprehensive enterprise-grade task management application with role-based access control, organizational hierarchy, and modern UI/UX. Built with NestJS, Angular, and TypeORM.

## Table of Contents

- [Quick Start](#quick-start)
- [Setup Instructions](#setup-instructions)
- [Architecture Overview](#architecture-overview)
- [Access Control Design](#access-control-design)
- [Data Models](#data-models)
- [API Documentation](#api-documentation)
- [Future Enhancements](#future-enhancements)

---

## Quick Start

```bash
# Install dependencies
npm install

# Start backend (API)
npm run start:api

# Start frontend (Dashboard) - in new terminal
npm run start:dashboard
```

**Access the application:**
- Frontend: http://localhost:4200
- Backend API: http://localhost:3000

**Test Accounts:**

| Role | Email | Password | Access |
|------|-------|----------|---------|
| Owner | alice@amazon.com | password123 | Full access to Amazon org |
| Admin | nikhil@amazon.com | password123 | Admin access to Development & Support |
| Viewer | sreya@amazon.com | password123 | Read-only access to Support |

---

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Git

### Backend Setup

1. **Clone and Install Dependencies**

```bash
git clone <repository-url>
cd task-management
npm install
```

2. **Configure Environment Variables**

Create `.env` file in `apps/api/`:

```bash
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=24h

# Database
DB_TYPE=sqlite
DB_DATABASE=database.sqlite

# Email Configuration (Optional - for user invitations)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=your-email@gmail.com
```

3. **Start Backend**

```bash
npm run start:api
```

The database is automatically created and seeded with test data on first run.

### Frontend Setup

1. **Start Frontend** (in a new terminal)

```bash
npm run start:dashboard
```

2. **Access Application**

Navigate to http://localhost:4200 and login with test credentials.

### Email Setup (Optional)

For user invitation emails:

**Gmail Setup:**
- Enable 2-Factor Authentication
- Generate App Password at https://myaccount.google.com/apppasswords
- Use App Password in `SMTP_PASS` environment variable

**Alternative - Ethereal Email (Testing):**
- Use test credentials for development
- Emails are captured but not sent to real addresses

### Production Deployment

For production, update environment variables:

```bash
NODE_ENV=production
JWT_SECRET=your-production-secret
DB_TYPE=postgres
DB_HOST=your-db-host
DB_PORT=5432
DB_USERNAME=your-db-user
DB_PASSWORD=your-db-password
DB_DATABASE=task_management
```

Build and serve:

```bash
npm run build
npm run start:prod
```

---

## Architecture Overview

### Monorepo Layout

This project uses an NX monorepo structure with clear separation of concerns:

```
task-management/
├── apps/
│   ├── api/                    # NestJS Backend (Port 3000)
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── auth/       # JWT authentication
│   │   │   │   ├── tasks/      # Task CRUD operations
│   │   │   │   ├── organizations/  # Organization management
│   │   │   │   ├── users/      # User management
│   │   │   │   ├── audit/      # Audit logging
│   │   │   │   └── email/      # Email service
│   │   │   └── main.ts         # Application entry point
│   │   └── database.sqlite     # SQLite database (dev)
│   │
│   └── dashboard/              # Angular Frontend (Port 4200)
│       ├── src/
│       │   ├── app/
│       │   │   ├── features/
│       │   │   │   ├── auth/   # Login/logout
│       │   │   │   ├── dashboard/  # Main dashboard
│       │   │   │   └── organizations/  # Organization management
│       │   │   ├── core/       # Services, guards, interceptors
│       │   │   └── shared/     # Reusable components
│       │   └── main.ts         # Application entry point
│       └── tailwind.config.js  # TailwindCSS configuration
│
├── libs/
│   ├── auth/                   # RBAC Logic (Shared)
│   │   ├── decorators/         # @Roles, @Permissions, @CurrentUser
│   │   ├── guards/            # JwtAuthGuard, RolesGuard
│   │   ├── services/          # RbacService
│   │   └── strategies/        # JWT strategy
│   │
│   └── data/                   # Shared Types (Shared)
│       ├── dtos.ts            # Data Transfer Objects
│       ├── enums.ts           # Enums (Role, TaskStatus, etc.)
│       └── interfaces.ts      # TypeScript interfaces
│
└── docs/                       # Documentation
    ├── SETUP.md               # Detailed setup guide
    ├── USER_GUIDE.md          # User manual
    ├── API.md                 # API documentation
    ├── DATABASE_SCHEMA.md     # Database design
    └── ARCHITECTURE.md        # Technical details
```

### System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
├─────────────────────────────────────────────────────────────────┤
│  Angular Frontend (Port 4200)                                  │
│  ├── Dashboard Component (Task Kanban Board)                   │
│  ├── Task Management (Create, Edit, Delete, Drag & Drop)       │
│  ├── Organization Management (Hierarchy, Users, Invitations)   │
│  └── Authentication UI (Login, JWT Token Storage)              │
└─────────────────────────────────────────────────────────────────┘
                                │
                                │ HTTP/REST API + JWT Auth
                                │
┌─────────────────────────────────────────────────────────────────┐
│                        API LAYER                                │
├─────────────────────────────────────────────────────────────────┤
│  NestJS Backend (Port 3000)                                    │
│  ├── Authentication Module (JWT, bcrypt)                       │
│  ├── Tasks Module (CRUD, Filtering, Status Updates)           │
│  ├── Organizations Module (Hierarchy, Invitations)            │
│  ├── Users Module (Management, Role Assignment)               │
│  ├── Audit Module (Action Logging, Compliance)                │
│  └── Email Module (SMTP, Invitation Emails)                   │
└─────────────────────────────────────────────────────────────────┘
                                │
                                │ TypeORM (ORM Layer)
                                │
┌─────────────────────────────────────────────────────────────────┐
│                      DATA LAYER                                 │
├─────────────────────────────────────────────────────────────────┤
│  SQLite (Development) / PostgreSQL (Production)                │
│  ├── Users Table                                               │
│  ├── Organizations Table (Self-referencing for hierarchy)     │
│  ├── UserOrganizations Table (Many-to-many with roles)        │
│  ├── Tasks Table (With organization scoping)                  │
│  └── AuditLogs Table (Complete action tracking)               │
└─────────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Frontend:**
- Angular 18 (TypeScript framework)
- TailwindCSS (Utility-first CSS)
- Angular CDK Drag & Drop (Task status updates)
- RxJS (Reactive programming)
- Angular Signals (State management)

**Backend:**
- NestJS (Node.js framework)
- TypeORM (Database ORM)
- SQLite (Development database)
- PostgreSQL (Production database)
- Passport JWT (Authentication)
- bcrypt (Password hashing)
- Nodemailer (Email service)

**Development:**
- NX Monorepo (Workspace management)
- TypeScript (Type safety)
- ESLint (Code linting)
- Prettier (Code formatting)

---

## Access Control Design

### Role-Based Access Control (RBAC)

The system implements a hierarchical RBAC model with three distinct roles:

#### Role Hierarchy

```
OWNER (Highest Privileges)
├── Full access to organization and all child organizations
├── Can create/delete organizations
├── Can invite users with any role (Owner, Admin, Viewer)
├── Can manage all tasks across organization hierarchy
└── Can view audit logs

ADMIN (Medium Privileges)
├── Access to assigned organizations only
├── Can invite users to assigned organizations (Admin, Viewer)
├── Can manage tasks in assigned organizations
├── Can manage users in assigned organizations
└── Cannot access audit logs or create organizations

VIEWER (Lowest Privileges)
├── Read-only access to assigned organizations
├── Can view tasks only
├── Cannot create, edit, or delete tasks
└── Cannot invite users or manage organizations
```

#### Permission Matrix

| Action | Owner | Admin | Viewer |
|--------|-------|-------|--------|
| Create Organization | ✅ | ❌ | ❌ |
| Delete Organization | ✅ | ❌ | ❌ |
| Create Child Organization | ✅ | ❌ | ❌ |
| Invite Users | ✅ | ✅* | ❌ |
| Remove Users | ✅ | ✅* | ❌ |
| Toggle User Access | ✅ | ✅* | ❌ |
| Create Tasks | ✅ | ✅* | ❌ |
| Edit Tasks | ✅ | ✅* | ❌ |
| Delete Tasks | ✅ | ✅* | ❌ |
| Drag & Drop Tasks | ✅ | ✅* | ❌ |
| View Audit Logs | ✅ | ❌ | ❌ |
| View Tasks | ✅ | ✅ | ✅ |
| View Organizations | ✅ | ✅ | ✅ |

*Within assigned organizations only

### Security Implementation

#### Authentication Flow

1. User submits login credentials (email + password)
2. Backend validates credentials against hashed password (bcrypt)
3. JWT token generated with user context (id, role, organization)
4. Token stored in localStorage on frontend
5. HTTP interceptor attaches token to all subsequent requests
6. Backend validates token on each request using JwtAuthGuard
7. User context extracted and made available to controllers

#### Authorization Flow

1. Request arrives with JWT token in Authorization header
2. JwtAuthGuard validates token and extracts user context
3. RolesGuard checks if user has required role (@Roles decorator)
4. Service layer validates organization-level access
5. Data filtered by user's accessible organizations
6. Audit log created for sensitive actions
7. Response returned with organization-scoped data

#### Guards and Decorators

**Backend Security Layers:**

```typescript
// Example: Task creation endpoint
@Post()
@UseGuards(JwtAuthGuard, RolesGuard)  // Authentication + Authorization
@Roles(Role.OWNER, Role.ADMIN)         // Only Owner and Admin can create
async createTask(
  @CurrentUser() user: User,            // Extract user from JWT
  @Body() createTaskDto: CreateTaskDto
) {
  // Service validates organization access
  return this.tasksService.create(user, createTaskDto);
}
```

**Frontend Security:**

```typescript
// Auth Guard protects routes
{
  path: 'dashboard',
  component: DashboardComponent,
  canActivate: [AuthGuard]  // Redirect to login if not authenticated
}

// HTTP Interceptor attaches JWT token
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    req = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
  }
  return next(req);
};
```

### Organizational Hierarchy

The system supports a two-level hierarchy:

```
Parent Organization (e.g., "Amazon")
├── Child Organization 1 (e.g., "Development")
│   ├── Admin: Nikhil
│   └── Viewer: Sreya
├── Child Organization 2 (e.g., "Support")
│   ├── Admin: Nikhil
│   └── Viewer: John
└── Owner: Alice (has access to all child organizations)
```

**Access Inheritance:**
- Owners have automatic access to all child organizations
- Admins must be explicitly assigned to child organizations
- Viewers must be explicitly assigned to child organizations
- Users can have different roles in different organizations

---

## Data Models

### Entity Relationship Diagram

```
┌─────────────────┐    ┌─────────────────────────────────────┐
│   ORGANIZATION  │    │        USER_ORGANIZATION            │
│                 │    │                                     │
│ • id (PK)       │◄───┤ • id (PK)                          │
│ • name          │    │ • userId (FK) ────────────┐        │
│ • parentId (FK) │    │ • organizationId (FK)     │        │
│ • createdAt     │    │ • role                    │        │
│ • updatedAt     │    │ • hasAccess              │        │
└─────────────────┘    │ • createdAt              │        │
         │              │ • updatedAt              │        │
         │              └───────────────────────────┘        │
         │                            │                      │
         │              ┌─────────────▼─────────────┐        │
         │              │          USER             │        │
         │              │                          │        │
         │              │ • id (PK)                │        │
         │              │ • email (unique)         │        │
         │              │ • password (hashed)      │        │
         │              │ • firstName              │        │
         │              │ • lastName               │        │
         │              │ • createdAt              │        │
         │              │ • updatedAt              │        │
         │              └───────────────────────────┘        │
         │                            │                      │
         │              ┌─────────────▼─────────────┐        │
         │              │          TASK             │        │
         └──────────────┤                          │        │
                        │ • id (PK)                │        │
                        │ • title                  │        │
                        │ • description            │        │
                        │ • status                 │        │
                        │ • priority               │        │
                        │ • storyPoints            │        │
                        │ • epicFeature            │        │
                        │ • labels                 │        │
                        │ • dueDate                │        │
                        │ • organizationId (FK)    │◄───────┘
                        │ • assigneeId (FK)        │
                        │ • createdById (FK)       │
                        │ • createdAt              │
                        │ • updatedAt              │
                        └───────────────────────────┘
                                     │
                        ┌─────────────▼─────────────┐
                        │       AUDIT_LOG           │
                        │                          │
                        │ • id (PK)                │
                        │ • timestamp              │
                        │ • action                 │
                        │ • entityType             │
                        │ • entityId               │
                        │ • userId (FK)            │
                        │ • organizationId (FK)    │
                        │ • metadata (JSON)        │
                        │ • ipAddress              │
                        │ • userAgent              │
                        │ • createdAt              │
                        └───────────────────────────┘
```

### Key Entities

#### User
- Stores authentication credentials (email, hashed password)
- Contains profile information (firstName, lastName)
- Can belong to multiple organizations with different roles

#### Organization
- Supports hierarchical structure (parentId self-reference)
- Unique name constraint
- Can have multiple child organizations

#### UserOrganization (Junction Table)
- Many-to-many relationship between Users and Organizations
- Stores role assignment (OWNER, ADMIN, VIEWER)
- Includes hasAccess flag for soft deletion
- Unique constraint on (userId, organizationId)

#### Task
- Belongs to one organization (organizationId)
- Assigned to one user (assigneeId)
- Created by one user (createdById)
- Includes comprehensive metadata (status, priority, storyPoints, etc.)

#### AuditLog
- Tracks all sensitive actions
- Stores complete context (user, organization, IP, user agent)
- Metadata field stores action-specific details (JSON)
- Enables compliance and security monitoring

### Enums

```typescript
enum Role {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  VIEWER = 'VIEWER'
}

enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE'
}

enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}
```

---

## API Documentation

### Base URL

```
http://localhost:3000/api
```

### Authentication

All endpoints (except login) require JWT authentication:

```
Authorization: Bearer <jwt-token>
```

### Sample API Requests/Responses

#### 1. Login

**Request:**
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "alice@amazon.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "5876d142-58cd-4e29-8537-2f8c05074560",
    "email": "alice@amazon.com",
    "firstName": "Alice",
    "lastName": "Smith",
    "role": "OWNER"
  }
}
```

#### 2. Get Tasks

**Request:**
```bash
GET /api/tasks?organizationId=85d935f9-a603-4823-a6c4-71cbba5c5ebe
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "e8da2d5d-5999-4ac5-ae56-fe0e7aca9ce3",
    "title": "Implement user authentication",
    "description": "Add JWT-based authentication system with role-based access control",
    "status": "IN_PROGRESS",
    "priority": "HIGH",
    "storyPoints": 8,
    "epicFeature": "Authentication",
    "labels": "backend,security",
    "dueDate": "2024-01-15T00:00:00.000Z",
    "organization": {
      "id": "85d935f9-a603-4823-a6c4-71cbba5c5ebe",
      "name": "Amazon"
    },
    "assignee": {
      "id": "526a29ce-fc01-4215-b5f7-ae66b36d073b",
      "firstName": "Nikhil",
      "lastName": "Jaddu"
    },
    "createdBy": {
      "id": "5876d142-58cd-4e29-8537-2f8c05074560",
      "firstName": "Alice",
      "lastName": "Smith"
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-10T00:00:00.000Z"
  }
]
```

#### 3. Create Task

**Request:**
```bash
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Design database schema",
  "description": "Create ERD and implement database migrations",
  "status": "TODO",
  "priority": "HIGH",
  "storyPoints": 5,
  "epicFeature": "Database",
  "labels": "backend,database",
  "dueDate": "2024-02-01T00:00:00.000Z",
  "organizationId": "7d0b1b8e-3473-46c2-804b-fc9a87ea5fc4",
  "assigneeId": "526a29ce-fc01-4215-b5f7-ae66b36d073b"
}
```

**Response:**
```json
{
  "id": "3c4c601b-6e32-45e1-97bd-b817126a4337",
  "title": "Design database schema",
  "description": "Create ERD and implement database migrations",
  "status": "TODO",
  "priority": "HIGH",
  "storyPoints": 5,
  "epicFeature": "Database",
  "labels": "backend,database",
  "dueDate": "2024-02-01T00:00:00.000Z",
  "organizationId": "7d0b1b8e-3473-46c2-804b-fc9a87ea5fc4",
  "assigneeId": "526a29ce-fc01-4215-b5f7-ae66b36d073b",
  "createdById": "5876d142-58cd-4e29-8537-2f8c05074560",
  "createdAt": "2024-01-15T00:00:00.000Z",
  "updatedAt": "2024-01-15T00:00:00.000Z"
}
```

#### 4. Update Task Status

**Request:**
```bash
PUT /api/tasks/3c4c601b-6e32-45e1-97bd-b817126a4337
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "IN_PROGRESS"
}
```

**Response:**
```json
{
  "id": "3c4c601b-6e32-45e1-97bd-b817126a4337",
  "title": "Design database schema",
  "status": "IN_PROGRESS",
  "updatedAt": "2024-01-16T00:00:00.000Z"
}
```

#### 5. Get Organizations

**Request:**
```bash
GET /api/organizations
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "85d935f9-a603-4823-a6c4-71cbba5c5ebe",
    "name": "Amazon",
    "parentId": null,
    "userCount": 4,
    "ownerCount": 1,
    "adminCount": 2,
    "viewerCount": 1,
    "children": [
      {
        "id": "7d0b1b8e-3473-46c2-804b-fc9a87ea5fc4",
        "name": "Development",
        "parentId": "85d935f9-a603-4823-a6c4-71cbba5c5ebe",
        "userCount": 2,
        "ownerCount": 0,
        "adminCount": 1,
        "viewerCount": 1,
        "children": []
      },
      {
        "id": "ddcab544-94e7-4a2e-839b-a89ced2a1557",
        "name": "Support",
        "parentId": "85d935f9-a603-4823-a6c4-71cbba5c5ebe",
        "userCount": 2,
        "ownerCount": 0,
        "adminCount": 1,
        "viewerCount": 1,
        "children": []
      }
    ]
  }
]
```

#### 6. Invite User

**Request:**
```bash
POST /api/organizations/7d0b1b8e-3473-46c2-804b-fc9a87ea5fc4/invite
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "newuser@example.com",
  "firstName": "New",
  "lastName": "User",
  "role": "VIEWER"
}
```

**Response:**
```json
{
  "message": "User invited successfully",
  "emailSent": true,
  "user": {
    "id": "db960838-7e36-48d4-b5e5-b09e20ad262a",
    "email": "newuser@example.com",
    "firstName": "New",
    "lastName": "User"
  }
}
```

#### 7. Get Audit Logs (Owner Only)

**Request:**
```bash
GET /api/audit-logs?organizationId=85d935f9-a603-4823-a6c4-71cbba5c5ebe&page=1&limit=10
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "audit-1",
    "timestamp": "2024-01-15T10:30:00.000Z",
    "action": "CREATE_TASK",
    "entityType": "Task",
    "entityId": "3c4c601b-6e32-45e1-97bd-b817126a4337",
    "userId": "5876d142-58cd-4e29-8537-2f8c05074560",
    "organizationId": "85d935f9-a603-4823-a6c4-71cbba5c5ebe",
    "metadata": {
      "changes": {
        "title": "Design database schema",
        "status": "TODO"
      }
    },
    "ipAddress": "192.168.1.100",
    "userAgent": "Mozilla/5.0...",
    "user": {
      "firstName": "Alice",
      "lastName": "Smith"
    },
    "organization": {
      "name": "Amazon"
    }
  }
]
```

### Error Responses

**401 Unauthorized:**
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Invalid or expired token"
}
```

**403 Forbidden:**
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions",
  "error": "Forbidden"
}
```

**404 Not Found:**
```json
{
  "statusCode": 404,
  "message": "Resource not found",
  "error": "Not Found"
}
```

For complete API documentation, see [docs/API.md](docs/API.md).

---

## Future Enhancements

### Security Improvements

1. **Multi-Factor Authentication (MFA)**
   - Implement TOTP-based 2FA
   - SMS verification for sensitive actions
   - Backup codes for account recovery

2. **Advanced Token Management**
   - Refresh token rotation
   - Token revocation on logout
   - Device-based session management
   - Shorter token expiration times

3. **IP-Based Access Control**
   - Whitelist/blacklist IP addresses
   - Geo-location based restrictions
   - Suspicious activity detection

4. **Enhanced Audit Logging**
   - Real-time security alerts
   - Anomaly detection
   - Compliance reporting (SOC 2, GDPR)
   - Log retention policies

5. **Data Encryption**
   - Encryption at rest for sensitive data
   - Field-level encryption for PII
   - Secure key management (AWS KMS, HashiCorp Vault)

### Scalability Enhancements

1. **Database Optimization**
   - Database sharding by organization
   - Read replicas for query distribution
   - Connection pooling optimization
   - Query caching with Redis

2. **Horizontal Scaling**
   - Stateless API design (already implemented)
   - Load balancing across multiple instances
   - Auto-scaling based on traffic
   - CDN for static assets

3. **Caching Strategy**
   - Redis for frequently accessed data
   - Cache invalidation on updates
   - Cache warming strategies
   - Edge caching for global distribution

4. **Microservices Architecture**
   - Split into domain-specific services
   - Event-driven communication (RabbitMQ, Kafka)
   - Service mesh (Istio, Linkerd)
   - Independent scaling per service

5. **Real-Time Features**
   - WebSocket support for live updates
   - Server-Sent Events (SSE) for notifications
   - Collaborative editing (Operational Transform)
   - Real-time presence indicators

### Feature Enhancements

1. **Advanced RBAC**
   - Custom roles with granular permissions
   - Permission inheritance and delegation
   - Time-based access control
   - Resource-level permissions

2. **Task Management**
   - Subtasks and task dependencies
   - Recurring tasks
   - Task templates
   - Gantt chart visualization
   - Time tracking and estimates

3. **Collaboration**
   - Comments and mentions
   - File attachments
   - Activity feed
   - @mentions and notifications
   - Task watchers

4. **Integrations**
   - Slack/Teams notifications
   - GitHub/GitLab integration
   - Jira import/export
   - Calendar sync (Google, Outlook)
   - Zapier/Make.com webhooks

5. **Analytics & Reporting**
   - Burndown charts
   - Velocity tracking
   - Custom dashboards
   - Export to CSV/PDF
   - Sprint planning tools

### Performance Improvements

1. **Frontend Optimization**
   - Lazy loading for routes and components
   - Virtual scrolling for large lists
   - Service Worker for offline support
   - Progressive Web App (PWA) features
   - Image optimization and lazy loading

2. **Backend Optimization**
   - GraphQL for flexible queries
   - Database query optimization
   - N+1 query prevention
   - Batch API requests
   - Response compression (gzip, brotli)

3. **Monitoring & Observability**
   - Application Performance Monitoring (APM)
   - Distributed tracing (Jaeger, Zipkin)
   - Metrics collection (Prometheus)
   - Log aggregation (ELK stack)
   - Real-time alerting (PagerDuty)

### User Experience

1. **UI/UX Enhancements**
   - Mobile-responsive design improvements
   - Keyboard shortcuts
   - Drag & drop file uploads
   - Customizable themes
   - Accessibility improvements (WCAG 2.1)

2. **Notifications**
   - Email notifications for task updates
   - In-app notification center
   - Push notifications (PWA)
   - Notification preferences
   - Digest emails (daily/weekly)

3. **Search & Filtering**
   - Full-text search (Elasticsearch)
   - Advanced filters and saved searches
   - Quick filters and smart filters
   - Search suggestions and autocomplete

---

## Documentation

- [Setup Guide](docs/SETUP.md) - Detailed installation and configuration
- [User Guide](docs/USER_GUIDE.md) - How to use the application
- [API Documentation](docs/API.md) - Complete API reference
- [Database Schema](docs/DATABASE_SCHEMA.md) - Data model and relationships
- [Architecture](docs/ARCHITECTURE.md) - Technical implementation details
- [Development Guide](docs/DEVELOPMENT.md) - Contributing and development workflow




