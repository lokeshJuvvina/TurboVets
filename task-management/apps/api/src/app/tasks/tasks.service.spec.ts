import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TasksService } from './tasks.service';
import { Task } from './entities/task.entity';
import { RbacService } from '@task-management/auth';
import { OrganizationsService } from '../organizations/organizations.service';
import { Role, TaskStatus, TaskPriority, TaskCategory } from '@task-management/data';

describe('TasksService', () => {
  let service: TasksService;
  let repository: Repository<Task>;
  let rbacService: RbacService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            createQueryBuilder: jest.fn(() => ({
              leftJoinAndSelect: jest.fn().mockReturnThis(),
              where: jest.fn().mockReturnThis(),
              andWhere: jest.fn().mockReturnThis(),
              orderBy: jest.fn().mockReturnThis(),
              addOrderBy: jest.fn().mockReturnThis(),
              getMany: jest.fn(),
            })),
          },
        },
        {
          provide: RbacService,
          useValue: {
            canAccessResource: jest.fn(),
          },
        },
        {
          provide: OrganizationsService,
          useValue: {
            getChildOrganizations: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    repository = module.get<Repository<Task>>(getRepositoryToken(Task));
    rbacService = module.get<RbacService>(RbacService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a task', async () => {
      const mockUser = {
        id: 'user-1',
        email: 'test@example.com',
        name: 'Test User',
        role: Role.OWNER,
        organizationId: 'org-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const createDto = {
        title: 'Test Task',
        description: 'Test Description',
      };

      const mockTask = {
        id: 'task-1',
        ...createDto,
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        category: TaskCategory.OTHER,
        ownerId: mockUser.id,
        organizationId: mockUser.organizationId,
      };

      jest.spyOn(repository, 'create').mockReturnValue(mockTask as any);
      jest.spyOn(repository, 'save').mockResolvedValue(mockTask as any);

      const result = await service.create(createDto, mockUser as any);

      expect(result).toEqual(mockTask);
      expect(repository.create).toHaveBeenCalled();
      expect(repository.save).toHaveBeenCalled();
    });
  });
});

