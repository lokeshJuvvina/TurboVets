# Setup Guide

## Prerequisites

- Node.js 18+ and npm
- Git

## Installation

### 1. Clone and Install

```bash
git clone <repository-url>
cd task-management
npm install
```

### 2. Environment Configuration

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

### 3. Database Setup

The database is automatically created and seeded on first run:

```bash
npm run start:api
```

This will:
- Create SQLite database
- Run migrations
- Seed with test data

### 4. Start Applications

**Terminal 1 - Backend:**
```bash
npm run start:api
```

**Terminal 2 - Frontend:**
```bash
npm run start:dashboard
```

## Access Points

- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:3000
- **API Documentation**: http://localhost:3000/api (Swagger)

## Email Setup (Optional)

For user invitation emails:

1. **Gmail Setup:**
   - Enable 2-Factor Authentication
   - Generate App Password
   - Use App Password in `SMTP_PASS`

2. **Alternative - Ethereal Email:**
   - Use test credentials for development
   - Emails are captured but not sent

## Troubleshooting

### Common Issues

**Port Already in Use:**
```bash
# Kill processes on ports 3000/4200
lsof -ti:3000 | xargs kill -9
lsof -ti:4200 | xargs kill -9
```

**Database Issues:**
```bash
# Reset database
rm apps/api/database.sqlite
npm run start:api
```

**Dependencies Issues:**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

### Development Commands

```bash
# Run tests
npm run test

# Build for production
npm run build

# Lint code
npm run lint

# Format code
npm run format
```

## Production Deployment

### Environment Variables

Set these in your production environment:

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

### Build Commands

```bash
# Build both apps
npm run build

# Serve production build
npm run start:prod
```

## Security Notes

- Change default JWT secret in production
- Use strong database passwords
- Enable HTTPS in production
- Configure CORS properly
- Set up proper firewall rules
