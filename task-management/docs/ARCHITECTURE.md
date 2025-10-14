# Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
├─────────────────────────────────────────────────────────────────┤
│  Angular Frontend (Port 4200)                                  │
│  ├── Dashboard Component                                        │
│  ├── Task Management                                            │
│  ├── Organization Management                                    │
│  └── Authentication UI                                          │
└─────────────────────────────────────────────────────────────────┘
                                │
                                │ HTTP/WebSocket
                                │
┌─────────────────────────────────────────────────────────────────┐
│                        API LAYER                                │
├─────────────────────────────────────────────────────────────────┤
│  NestJS Backend (Port 3000)                                    │
│  ├── Authentication Module                                      │
│  ├── Tasks Module                                              │
│  ├── Organizations Module                                       │
│  ├── Users Module                                              │
│  ├── Audit Module                                              │
│  └── Email Module                                              │
└─────────────────────────────────────────────────────────────────┘
                                │
                                │ TypeORM
                                │
┌─────────────────────────────────────────────────────────────────┐
│                      DATA LAYER                                 │
├─────────────────────────────────────────────────────────────────┤
│  SQLite Database (Development)                                 │
│  PostgreSQL (Production)                                       │
│  ├── Users Table                                               │
│  ├── Organizations Table                                       │
│  ├── UserOrganizations Table                                   │
│  ├── Tasks Table                                               │
│  └── AuditLogs Table                                          │
└─────────────────────────────────────────────────────────────────┘
```

## Monorepo Structure

### Apps

#### `/apps/api` - NestJS Backend
```
src/
├── app/
│   ├── auth/           # JWT authentication
│   ├── tasks/          # Task CRUD operations
│   ├── organizations/  # Organization management
│   ├── users/          # User management
│   ├── audit/          # Audit logging
│   └── email/          # Email service
├── main.ts             # Application entry point
└── database.sqlite     # SQLite database
```

#### `/apps/dashboard` - Angular Frontend
```
src/
├── app/
│   ├── features/
│   │   ├── auth/       # Login/logout
│   │   ├── dashboard/  # Main dashboard
│   │   └── organizations/ # Organization management
│   ├── core/           # Services, guards, interceptors
│   └── shared/         # Reusable components
└── main.ts             # Application entry point
```

### Libraries

#### `/libs/auth` - RBAC Logic
```
src/lib/
├── decorators/         # @Roles, @Permissions, @CurrentUser
├── guards/            # JwtAuthGuard, RolesGuard
├── services/          # RbacService
└── strategies/        # JWT strategy
```

#### `/libs/data` - Shared Types
```
src/lib/
├── dtos.ts            # Data Transfer Objects
├── enums.ts           # Enums (Role, TaskStatus, etc.)
└── interfaces.ts      # TypeScript interfaces
```

## Security Architecture

### Authentication Flow

```
1. User Login Request
   ↓
2. Credentials Validation
   ↓
3. JWT Token Generation
   ↓
4. Token Storage (localStorage)
   ↓
5. Token Attached to Requests
   ↓
6. Token Validation on Each Request
   ↓
7. User Context Extraction
```

### Authorization Flow

```
1. Request with JWT Token
   ↓
2. Token Validation (JwtAuthGuard)
   ↓
3. User Context Extraction
   ↓
4. Role Check (@Roles decorator)
   ↓
5. Permission Check (@Permissions decorator)
   ↓
6. Resource Access Validation
   ↓
7. Organization Scoping
   ↓
8. Request Processing
```

### RBAC Implementation

#### Role Hierarchy
```
OWNER (Highest)
├── Full access to organization and children
├── Can create/delete organizations
├── Can invite users with any role
└── Can view audit logs

ADMIN (Medium)
├── Access to assigned organizations only
├── Can invite users to assigned organizations
├── Can manage tasks in assigned organizations
└── Cannot access audit logs

VIEWER (Lowest)
├── Read-only access to assigned organizations
├── Can view tasks only
└── Cannot invite users or manage organizations
```

#### Permission Matrix

| Action | Owner | Admin | Viewer |
|--------|-------|-------|--------|
| Create Organization | ✅ | ❌ | ❌ |
| Delete Organization | ✅ | ❌ | ❌ |
| Invite Users | ✅ | ✅* | ❌ |
| Remove Users | ✅ | ✅* | ❌ |
| Create Tasks | ✅ | ✅* | ❌ |
| Edit Tasks | ✅ | ✅* | ❌ |
| Delete Tasks | ✅ | ✅* | ❌ |
| View Audit Logs | ✅ | ❌ | ❌ |

*Within assigned organizations only

## Data Flow

### Task Creation Flow

```
1. Frontend: User fills task form
   ↓
2. Frontend: Validates form data
   ↓
3. Frontend: Sends POST /tasks
   ↓
4. Backend: Validates JWT token
   ↓
5. Backend: Checks user permissions
   ↓
6. Backend: Validates organization access
   ↓
7. Backend: Creates task in database
   ↓
8. Backend: Logs audit event
   ↓
9. Backend: Returns created task
   ↓
10. Frontend: Updates UI with new task
```

### Organization Scoping

```
1. User requests tasks
   ↓
2. System identifies user's accessible organizations
   ↓
3. Filters tasks by organization membership
   ↓
4. Returns only accessible tasks
```

## Database Design

### Entity Relationships

```
Organization (1) ←→ (N) UserOrganization (N) ←→ (1) User
     │                                                    │
     │                                                    │
     │ (1) ←→ (N) Task ←→ (N) ←→ (1) User (Assignee)     │
     │                                                    │
     │                                                    │
     │ (1) ←→ (N) AuditLog ←→ (N) ←→ (1) User            │
```

### Key Design Decisions

1. **Junction Table**: `UserOrganization` manages many-to-many relationship
2. **Self-Referencing**: Organizations can have parent-child relationships
3. **Soft Delete**: Users can be disabled without data loss
4. **Audit Trail**: All actions logged with full context

## Performance Considerations

### Frontend Optimization

- **Lazy Loading**: Routes loaded on demand
- **OnPush Strategy**: Angular change detection optimization
- **Virtual Scrolling**: For large task lists
- **Caching**: HTTP response caching

### Backend Optimization

- **Database Indexing**: Optimized queries
- **Connection Pooling**: Database connection management
- **Query Optimization**: Efficient TypeORM queries
- **Caching**: Redis for frequently accessed data

### Database Optimization

```sql
-- Key indexes for performance
CREATE INDEX idx_tasks_organization_id ON tasks(organizationId);
CREATE INDEX idx_tasks_assignee_id ON tasks(assigneeId);
CREATE INDEX idx_user_organizations_user_id ON user_organizations(userId);
CREATE INDEX idx_user_organizations_org_id ON user_organizations(organizationId);
```

## Scalability Considerations

### Horizontal Scaling

- **Stateless Backend**: JWT tokens enable stateless scaling
- **Database Sharding**: By organization ID
- **Load Balancing**: Multiple API instances
- **CDN**: Static asset delivery

### Vertical Scaling

- **Database Optimization**: Query optimization and indexing
- **Memory Management**: Efficient data structures
- **CPU Optimization**: Async operations and caching

## Monitoring & Observability

### Logging Strategy

- **Structured Logging**: JSON format for easy parsing
- **Log Levels**: Error, Warn, Info, Debug
- **Audit Logging**: All user actions tracked
- **Performance Logging**: Request/response times

### Health Checks

- **Database Connectivity**: Regular health checks
- **External Services**: Email service monitoring
- **API Endpoints**: Response time monitoring

## Deployment Architecture

### Development Environment

```
Developer Machine
├── Angular Dev Server (4200)
├── NestJS Dev Server (3000)
└── SQLite Database
```

### Production Environment

```
Load Balancer
├── API Instance 1 (3000)
├── API Instance 2 (3000)
└── API Instance N (3000)
    │
    └── PostgreSQL Cluster
        ├── Primary Database
        └── Read Replicas
```

## Security Best Practices

### Data Protection

- **Password Hashing**: bcrypt with salt rounds
- **JWT Security**: Short expiration times
- **Input Validation**: DTO validation on all endpoints
- **SQL Injection**: TypeORM query builder protection

### Network Security

- **HTTPS**: SSL/TLS encryption
- **CORS**: Proper cross-origin configuration
- **Rate Limiting**: API abuse prevention
- **Firewall**: Network access control

### Access Control

- **Principle of Least Privilege**: Minimal required permissions
- **Role-Based Access**: Hierarchical permission model
- **Resource Scoping**: Organization-level data isolation
- **Audit Trail**: Complete action logging