# Database Schema

## Overview

The database uses TypeORM with SQLite (development) and PostgreSQL (production). The schema supports hierarchical organizations with role-based access control.

## Entity Relationship Diagram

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
         │              │ • email                  │        │
         │              │ • password               │        │
         │              │ • firstName              │        │
         │              │ • lastName               │        │
         │              │ • createdAt              │        │
         │              │ • updatedAt              │        │
         │              └───────────────────────────┘        │
         │                            │                      │
         │              ┌─────────────▼─────────────┐        │
         │              │          TASK             │        │
         │              │                          │        │
         │              │ • id (PK)                │        │
         │              │ • title                  │        │
         │              │ • description            │        │
         │              │ • status                 │        │
         │              │ • priority               │        │
         │              │ • storyPoints            │        │
         │              │ • epicFeature            │        │
         │              │ • labels                 │        │
         │              │ • dueDate                │        │
         │              │ • organizationId (FK)    │        │
         │              │ • assigneeId (FK)        │        │
         │              │ • createdById (FK)       │        │
         │              │ • createdAt              │        │
         │              │ • updatedAt              │        │
         │              └───────────────────────────┘        │
         │                            │                      │
         │              ┌─────────────▼─────────────┐        │
         │              │       AUDIT_LOG           │        │
         │              │                          │        │
         │              │ • id (PK)                │        │
         │              │ • timestamp              │        │
         │              │ • action                 │        │
         │              │ • entityType             │        │
         │              │ • entityId               │        │
         │              │ • userId (FK)            │        │
         │              │ • organizationId (FK)    │        │
         │              │ • metadata               │        │
         │              │ • ipAddress              │        │
         │              │ • userAgent              │        │
         │              │ • createdAt              │        │
         │              └───────────────────────────┘        │
```

## Tables

### Organizations

```sql
CREATE TABLE organizations (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) UNIQUE NOT NULL,
  parentId VARCHAR(36),
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parentId) REFERENCES organizations(id)
);
```

**Purpose**: Hierarchical organization structure (Parent → Child)

### Users

```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  firstName VARCHAR(255) NOT NULL,
  lastName VARCHAR(255) NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Purpose**: User accounts with authentication data

### UserOrganizations

```sql
CREATE TABLE user_organizations (
  id VARCHAR(36) PRIMARY KEY,
  userId VARCHAR(36) NOT NULL,
  organizationId VARCHAR(36) NOT NULL,
  role ENUM('OWNER', 'ADMIN', 'VIEWER') DEFAULT 'VIEWER',
  hasAccess BOOLEAN DEFAULT TRUE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (organizationId) REFERENCES organizations(id),
  UNIQUE(userId, organizationId)
);
```

**Purpose**: Many-to-many relationship with role assignments

### Tasks

```sql
CREATE TABLE tasks (
  id VARCHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status ENUM('TODO', 'IN_PROGRESS', 'DONE') DEFAULT 'TODO',
  priority ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT') DEFAULT 'MEDIUM',
  storyPoints INTEGER,
  epicFeature VARCHAR(255),
  labels TEXT,
  dueDate DATETIME,
  organizationId VARCHAR(36) NOT NULL,
  assigneeId VARCHAR(36),
  createdById VARCHAR(36) NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (organizationId) REFERENCES organizations(id),
  FOREIGN KEY (assigneeId) REFERENCES users(id),
  FOREIGN KEY (createdById) REFERENCES users(id)
);
```

**Purpose**: Task management with comprehensive metadata

### AuditLogs

```sql
CREATE TABLE audit_logs (
  id VARCHAR(36) PRIMARY KEY,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  action VARCHAR(255) NOT NULL,
  entityType VARCHAR(255) NOT NULL,
  entityId VARCHAR(36) NOT NULL,
  userId VARCHAR(36) NOT NULL,
  organizationId VARCHAR(36) NOT NULL,
  metadata TEXT,
  ipAddress VARCHAR(45),
  userAgent TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (organizationId) REFERENCES organizations(id)
);
```

**Purpose**: Security and compliance tracking

## Indexes

```sql
-- Performance optimization
CREATE INDEX idx_organizations_parent_id ON organizations(parentId);
CREATE INDEX idx_user_organizations_user_id ON user_organizations(userId);
CREATE INDEX idx_user_organizations_org_id ON user_organizations(organizationId);
CREATE INDEX idx_tasks_organization_id ON tasks(organizationId);
CREATE INDEX idx_tasks_assignee_id ON tasks(assigneeId);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(userId);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);
```

## Sample Data

### Organizations
```sql
-- Parent organizations
INSERT INTO organizations VALUES 
('parent-1', 'Acme Corporation', NULL, NOW(), NOW()),
('parent-2', 'Amazon', NULL, NOW(), NOW());

-- Child organizations
INSERT INTO organizations VALUES 
('child-1', 'Acme Engineering', 'parent-1', NOW(), NOW()),
('child-2', 'Amazon Development', 'parent-2', NOW(), NOW());
```

### Users
```sql
INSERT INTO users VALUES 
('user-1', 'alice@amazon.com', '$2b$10$...', 'Alice', 'Smith', NOW(), NOW()),
('user-2', 'nikhil@amazon.com', '$2b$10$...', 'Nikhil', 'Jaddu', NOW(), NOW());
```

### User-Organization Relationships
```sql
INSERT INTO user_organizations VALUES 
('rel-1', 'user-1', 'parent-2', 'OWNER', TRUE, NOW(), NOW()),
('rel-2', 'user-2', 'child-2', 'ADMIN', TRUE, NOW(), NOW());
```

## Access Control Logic

### Role Hierarchy
- **OWNER**: Full access to organization and children
- **ADMIN**: Access to assigned organizations only
- **VIEWER**: Read-only access to assigned organizations

### Data Scoping
- Tasks are filtered by user's organization access
- Users can only see tasks from accessible organizations
- Organization hierarchy determines access scope

## Constraints

### Foreign Keys
- `tasks.organizationId` → `organizations.id`
- `tasks.assigneeId` → `users.id`
- `user_organizations.userId` → `users.id`
- `user_organizations.organizationId` → `organizations.id`

### Unique Constraints
- `users.email` (unique)
- `organizations.name` (unique)
- `user_organizations(userId, organizationId)` (unique)

### Check Constraints
- `tasks.storyPoints` >= 0
- `tasks.dueDate` >= `tasks.createdAt`
- `user_organizations.hasAccess` IN (TRUE, FALSE)