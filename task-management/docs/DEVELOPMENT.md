# Development Guide

## Project Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Git

### Installation
```bash
git clone <repository-url>
cd task-management
npm install
```

### Environment Setup
```bash
# Copy environment template
cp apps/api/.env.example apps/api/.env

# Edit with your values
nano apps/api/.env
```

## Development Workflow

### Start Development Servers

**Terminal 1 - Backend:**
```bash
npm run start:api
```

**Terminal 2 - Frontend:**
```bash
npm run start:dashboard
```

### Code Quality

**Linting:**
```bash
npm run lint
```

**Formatting:**
```bash
npm run format
```

**Testing:**
```bash
npm run test
```

## Project Structure

```
task-management/
├── apps/
│   ├── api/                 # NestJS backend
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── auth/    # Authentication module
│   │   │   │   ├── tasks/   # Task management
│   │   │   │   ├── organizations/ # Organization management
│   │   │   │   ├── users/   # User management
│   │   │   │   ├── audit/   # Audit logging
│   │   │   │   └── email/   # Email service
│   │   │   └── main.ts
│   │   └── database.sqlite
│   └── dashboard/           # Angular frontend
│       ├── src/
│       │   ├── app/
│       │   │   ├── features/
│       │   │   │   ├── auth/
│       │   │   │   ├── dashboard/
│       │   │   │   └── organizations/
│       │   │   ├── core/
│       │   │   └── shared/
│       │   └── main.ts
├── libs/
│   ├── auth/                # RBAC logic
│   └── data/                # Shared types
└── docs/                    # Documentation
```

## Adding New Features

### Backend (NestJS)

1. **Create Module:**
```bash
# Generate new module
nx generate @nx/nest:module feature-name --project=api

# Generate controller
nx generate @nx/nest:controller feature-name --project=api

# Generate service
nx generate @nx/nest:service feature-name --project=api
```

2. **Add Entity:**
```typescript
// apps/api/src/app/feature-name/entities/feature.entity.ts
@Entity('features')
export class Feature {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

3. **Add DTOs:**
```typescript
// libs/data/src/lib/dtos.ts
export class CreateFeatureDto {
  @IsString()
  @IsNotEmpty()
  name: string;
}
```

### Frontend (Angular)

1. **Generate Component:**
```bash
nx generate @nx/angular:component feature-name --project=dashboard
```

2. **Add Service:**
```bash
nx generate @nx/angular:service feature-name --project=dashboard
```

3. **Add Route:**
```typescript
// apps/dashboard/src/app/app.routes.ts
export const routes: Routes = [
  {
    path: 'feature',
    loadComponent: () => import('./features/feature/feature.component').then(m => m.FeatureComponent)
  }
];
```

## Database Management

### Migrations

**Generate Migration:**
```bash
npm run typeorm:migration:generate -- -n FeatureMigration
```

**Run Migrations:**
```bash
npm run typeorm:migration:run
```

**Revert Migration:**
```bash
npm run typeorm:migration:revert
```

### Seeding

**Add Seed Data:**
```typescript
// apps/api/src/seed.ts
export async function seedFeature() {
  const feature = new Feature();
  feature.name = 'Sample Feature';
  await featureRepository.save(feature);
}
```

## Testing

### Backend Tests

**Unit Tests:**
```bash
npm run test:api
```

**E2E Tests:**
```bash
npm run test:e2e:api
```

**Test Structure:**
```typescript
describe('FeatureService', () => {
  let service: FeatureService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [FeatureService],
    }).compile();

    service = module.get<FeatureService>(FeatureService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
```

### Frontend Tests

**Unit Tests:**
```bash
npm run test:dashboard
```

**E2E Tests:**
```bash
npm run test:e2e:dashboard
```

## Debugging

### Backend Debugging

**VS Code Launch Configuration:**
```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug API",
  "program": "${workspaceFolder}/apps/api/src/main.ts",
  "env": {
    "NODE_ENV": "development"
  }
}
```

**Console Logging:**
```typescript
console.log('Debug info:', { data });
console.error('Error occurred:', error);
```

### Frontend Debugging

**Angular DevTools:**
- Install Angular DevTools browser extension
- Use `ng.probe()` in browser console

**Component Debugging:**
```typescript
ngOnInit() {
  console.log('Component initialized:', this);
}
```

## Performance Optimization

### Backend Optimization

**Database Queries:**
```typescript
// Use eager loading
const tasks = await this.taskRepository.find({
  relations: ['assignee', 'organization'],
  where: { organizationId: In(accessibleOrgs) }
});

// Use query builder for complex queries
const tasks = await this.taskRepository
  .createQueryBuilder('task')
  .leftJoinAndSelect('task.assignee', 'assignee')
  .where('task.organizationId IN (:...orgIds)', { orgIds: accessibleOrgs })
  .getMany();
```

**Caching:**
```typescript
@Injectable()
export class FeatureService {
  @Cacheable('features', 300) // 5 minutes
  async findAll(): Promise<Feature[]> {
    return this.featureRepository.find();
  }
}
```

### Frontend Optimization

**Change Detection:**
```typescript
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FeatureComponent {
  // Component implementation
}
```

**Lazy Loading:**
```typescript
const routes: Routes = [
  {
    path: 'feature',
    loadComponent: () => import('./feature.component').then(m => m.FeatureComponent)
  }
];
```

## Deployment

### Build for Production

```bash
# Build both apps
npm run build

# Build specific app
npm run build:api
npm run build:dashboard
```

### Environment Configuration

**Production Environment:**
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

### Docker Deployment

**Dockerfile:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start:prod"]
```

## Troubleshooting

### Common Issues

**Port Conflicts:**
```bash
# Kill processes on ports
lsof -ti:3000 | xargs kill -9
lsof -ti:4200 | xargs kill -9
```

**Database Issues:**
```bash
# Reset database
rm apps/api/database.sqlite
npm run start:api
```

**Dependency Issues:**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

**TypeScript Errors:**
```bash
# Clear TypeScript cache
rm -rf .nx/cache
npm run build
```

### Debug Commands

```bash
# Check NX cache
nx show projects

# Clear NX cache
nx reset

# Check dependencies
npm ls

# Update dependencies
npm update
```
