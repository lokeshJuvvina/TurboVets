# API Documentation

## Base URL

```
http://localhost:3000/api
```

## Authentication

All endpoints require JWT authentication. Include token in header:

```
Authorization: Bearer <jwt-token>
```

## Endpoints

### Authentication

#### POST /auth/login
Login and get JWT token.

**Request:**
```json
{
  "email": "alice@amazon.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "alice@amazon.com",
    "firstName": "Alice",
    "lastName": "Smith",
    "role": "OWNER"
  }
}
```

### Tasks

#### GET /tasks
Get tasks accessible to the user.

**Query Parameters:**
- `organizationId` (optional): Filter by organization

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "Implement user authentication",
    "description": "Add JWT-based authentication system",
    "status": "IN_PROGRESS",
    "priority": "HIGH",
    "storyPoints": 8,
    "epicFeature": "Authentication",
    "labels": "backend,security",
    "dueDate": "2024-01-15T00:00:00.000Z",
    "organization": {
      "id": "uuid",
      "name": "Development"
    },
    "assignee": {
      "id": "uuid",
      "firstName": "John",
      "lastName": "Doe"
    },
    "createdBy": {
      "id": "uuid",
      "firstName": "Alice",
      "lastName": "Smith"
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

#### POST /tasks
Create a new task.

**Request:**
```json
{
  "title": "New Task",
  "description": "Task description",
  "status": "TODO",
  "priority": "MEDIUM",
  "storyPoints": 5,
  "epicFeature": "Feature Name",
  "labels": "tag1,tag2",
  "dueDate": "2024-01-15T00:00:00.000Z",
  "organizationId": "uuid",
  "assigneeId": "uuid"
}
```

**Response:**
```json
{
  "id": "uuid",
  "title": "New Task",
  "description": "Task description",
  "status": "TODO",
  "priority": "MEDIUM",
  "storyPoints": 5,
  "epicFeature": "Feature Name",
  "labels": "tag1,tag2",
  "dueDate": "2024-01-15T00:00:00.000Z",
  "organizationId": "uuid",
  "assigneeId": "uuid",
  "createdById": "uuid",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

#### PUT /tasks/:id
Update an existing task.

**Request:**
```json
{
  "title": "Updated Task",
  "status": "IN_PROGRESS",
  "priority": "HIGH"
}
```

#### DELETE /tasks/:id
Delete a task.

**Response:**
```json
{
  "message": "Task deleted successfully"
}
```

### Organizations

#### GET /organizations
Get organizations accessible to the user.

**Response:**
```json
[
  {
    "id": "uuid",
    "name": "Amazon",
    "parentId": null,
    "userCount": 4,
    "ownerCount": 1,
    "adminCount": 2,
    "viewerCount": 1,
    "children": [
      {
        "id": "uuid",
        "name": "Development",
        "parentId": "uuid",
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

#### POST /organizations
Create a new organization (Owner only).

**Request:**
```json
{
  "name": "New Organization"
}
```

#### POST /organizations/:id/children
Create a child organization (Owner only).

**Request:**
```json
{
  "name": "Child Organization"
}
```

#### POST /organizations/:id/invite
Invite a user to an organization.

**Request:**
```json
{
  "email": "user@example.com",
  "role": "ADMIN"
}
```

**Response:**
```json
{
  "message": "User invited successfully",
  "emailSent": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "User",
    "lastName": "Name"
  }
}
```

### Users

#### GET /users
Get users in accessible organizations.

**Response:**
```json
[
  {
    "id": "uuid",
    "email": "alice@amazon.com",
    "firstName": "Alice",
    "lastName": "Smith",
    "userOrganizations": [
      {
        "id": "uuid",
        "role": "OWNER",
        "hasAccess": true,
        "organization": {
          "id": "uuid",
          "name": "Amazon"
        }
      }
    ]
  }
]
```

#### PUT /users/:id/toggle-access
Toggle user access (Owner/Admin only).

**Request:**
```json
{
  "hasAccess": false
}
```

### Audit Logs

#### GET /audit-logs
Get audit logs (Owner/Admin only).

**Query Parameters:**
- `page` (optional): Page number
- `limit` (optional): Items per page
- `organizationId` (optional): Filter by organization

**Response:**
```json
[
  {
    "id": "uuid",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "action": "CREATE_TASK",
    "entityType": "Task",
    "entityId": "uuid",
    "userId": "uuid",
    "organizationId": "uuid",
    "metadata": {
      "changes": {
        "title": "New Task"
      }
    },
    "ipAddress": "127.0.0.1",
    "userAgent": "Mozilla/5.0...",
    "user": {
      "firstName": "Alice",
      "lastName": "Smith"
    },
    "organization": {
      "name": "Development"
    }
  }
]
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Resource not found",
  "error": "Not Found"
}
```

## Data Models

### Task Status
```typescript
enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE'
}
```

### Task Priority
```typescript
enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}
```

### User Role
```typescript
enum Role {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  VIEWER = 'VIEWER'
}
```

## Rate Limiting

- **Authentication**: 5 requests per minute per IP
- **General API**: 100 requests per minute per user
- **File Uploads**: 10 requests per minute per user

## WebSocket Events

### Real-time Updates

Connect to: `ws://localhost:3000`

**Events:**
- `task.created`: New task created
- `task.updated`: Task updated
- `task.deleted`: Task deleted
- `user.invited`: User invited to organization

**Example:**
```javascript
const ws = new WebSocket('ws://localhost:3000');
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Received:', data);
};
```
