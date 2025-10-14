import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './app/users/entities/user.entity';
import { UserOrganization } from './app/users/entities/user-organization.entity';
import { Organization } from './app/organizations/entities/organization.entity';
import { Task } from './app/tasks/entities/task.entity';
import { Role, TaskStatus, TaskPriority } from '@task-management/data';

async function seed() {
  const dataSource = new DataSource({
    type: 'sqlite',
    database: 'apps/api/src/database.sqlite',
    entities: [User, UserOrganization, Organization, Task],
    synchronize: true,
  });

  await dataSource.initialize();

  console.log('🌱 Seeding database...');

  // Create organizations
  const parentOrg = dataSource.getRepository(Organization).create({
    name: 'Acme Corporation',
  });
  await dataSource.getRepository(Organization).save(parentOrg);

  const childOrg = dataSource.getRepository(Organization).create({
    name: 'Acme Engineering',
    parentId: parentOrg.id,
  });
  await dataSource.getRepository(Organization).save(childOrg);

  // Create users
  const ownerPassword = await bcrypt.hash('password123', 10);
  const owner = dataSource.getRepository(User).create({
    email: 'owner@acme.com',
    password: ownerPassword,
    name: 'Alice Owner',
  });
  await dataSource.getRepository(User).save(owner);

  const adminPassword = await bcrypt.hash('password123', 10);
  const admin = dataSource.getRepository(User).create({
    email: 'admin@acme.com',
    password: adminPassword,
    name: 'Bob Admin',
  });
  await dataSource.getRepository(User).save(admin);

  const viewerPassword = await bcrypt.hash('password123', 10);
  const viewer = dataSource.getRepository(User).create({
    email: 'viewer@acme.com',
    password: viewerPassword,
    name: 'Charlie Viewer',
  });
  await dataSource.getRepository(User).save(viewer);

  // Create user-organization relationships
  const ownerOrgRelation = dataSource.getRepository(UserOrganization).create({
    userId: owner.id,
    organizationId: parentOrg.id,
    role: Role.OWNER,
  });
  await dataSource.getRepository(UserOrganization).save(ownerOrgRelation);

  const adminOrgRelation = dataSource.getRepository(UserOrganization).create({
    userId: admin.id,
    organizationId: childOrg.id,
    role: Role.ADMIN,
  });
  await dataSource.getRepository(UserOrganization).save(adminOrgRelation);

  const viewerOrgRelation = dataSource.getRepository(UserOrganization).create({
    userId: viewer.id,
    organizationId: childOrg.id,
    role: Role.VIEWER,
  });
  await dataSource.getRepository(UserOrganization).save(viewerOrgRelation);

  // Create tasks
  const tasks = [
    {
      title: 'Design new landing page',
      description: 'Create mockups and wireframes for the new landing page',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      assigneeId: admin.id,
      storyPoints: 8,
      epic: 'Website Redesign',
      labels: 'frontend,design,ui',
      ownerId: owner.id,
      organizationId: parentOrg.id,
      order: 0,
    },
    {
      title: 'Review pull requests',
      description: 'Review and merge pending pull requests',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      assigneeId: admin.id,
      storyPoints: 3,
      epic: 'Code Quality',
      labels: 'backend,review',
      ownerId: admin.id,
      organizationId: childOrg.id,
      order: 1,
    },
    {
      title: 'Update documentation',
      description: 'Update API documentation with new endpoints',
      status: TaskStatus.TODO,
      priority: TaskPriority.LOW,
      assigneeId: viewer.id,
      storyPoints: 5,
      epic: 'Documentation',
      labels: 'documentation,api',
      ownerId: viewer.id,
      organizationId: childOrg.id,
      order: 2,
    },
    {
      title: 'Fix authentication bug',
      description: 'Resolve the issue with token expiration',
      status: TaskStatus.DONE,
      priority: TaskPriority.CRITICAL,
      assigneeId: admin.id,
      storyPoints: 13,
      epic: 'Security',
      labels: 'bug,security,urgent',
      ownerId: admin.id,
      organizationId: childOrg.id,
      order: 3,
    },
    {
      title: 'Plan team building event',
      description: 'Organize a team outing for next month',
      status: TaskStatus.TODO,
      priority: TaskPriority.LOW,
      assigneeId: null,
      storyPoints: 2,
      epic: 'Team Events',
      labels: 'planning,team',
      ownerId: owner.id,
      organizationId: parentOrg.id,
      order: 4,
    },
  ];

  for (const taskData of tasks) {
    const task = dataSource.getRepository(Task).create(taskData);
    await dataSource.getRepository(Task).save(task);
  }

  console.log('✅ Database seeded successfully!');
  console.log('\n📝 Test Accounts:');
  console.log('  Owner: owner@acme.com / password123');
  console.log('  Admin: admin@acme.com / password123');
  console.log('  Viewer: viewer@acme.com / password123');

  await dataSource.destroy();
}

seed().catch((error) => {
  console.error('❌ Seeding failed:', error);
  process.exit(1);
});

