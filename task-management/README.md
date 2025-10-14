# Task Management System

A comprehensive enterprise-grade task management application with role-based access control, organizational hierarchy, and modern UI/UX.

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

## Test Accounts

| Role | Email | Password | Access |
|------|-------|----------|---------|
| Owner | alice@amazon.com | password123 | Full access to Amazon org |
| Admin | nikhil@amazon.com | password123 | Admin access to Development & Support |
| Viewer | sreya@amazon.com | password123 | Read-only access to Support |

## Key Features

- **Role-Based Access Control**: Owner, Admin, Viewer with hierarchical permissions
- **Organizational Hierarchy**: Two-level parent-child organization structure
- **Task Management**: Create, edit, delete, and drag-and-drop task status updates
- **Email Invitations**: Automated user invitation system with credentials
- **Audit Logging**: Complete action tracking for security and compliance
- **Modern UI**: Responsive design with dark/light mode support

## Documentation

- [Setup Guide](docs/SETUP.md) - Detailed installation and configuration
- [User Guide](docs/USER_GUIDE.md) - How to use the application
- [API Documentation](docs/API.md) - Backend endpoints and examples
- [Database Schema](docs/DATABASE_SCHEMA.md) - Data model and relationships
- [Architecture](docs/ARCHITECTURE.md) - Technical implementation details

## Technology Stack

- **Frontend**: Angular 18, TailwindCSS, Angular CDK Drag & Drop
- **Backend**: NestJS, TypeORM, SQLite/PostgreSQL
- **Authentication**: JWT tokens with bcrypt password hashing
- **Email**: Nodemailer with SMTP support
- **Monorepo**: NX workspace with shared libraries

## Project Structure

```
task-management/
├── apps/
│   ├── api/          # NestJS backend
│   └── dashboard/    # Angular frontend
├── libs/
│   ├── auth/         # RBAC logic and decorators
│   └── data/         # Shared interfaces and DTOs
└── docs/             # Documentation
```

