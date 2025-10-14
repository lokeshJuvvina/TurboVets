import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TasksService } from './tasks.service';
import { TaskStatus, TaskPriority } from '@task-management/data';

describe('TasksService', () => {
  let service: TasksService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TasksService],
    });

    service = TestBed.inject(TasksService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('loadTasks', () => {
    it('should fetch and update tasks', (done) => {
      const mockTasks = [
        {
          id: '1',
          title: 'Test Task',
          description: 'Test Description',
          status: TaskStatus.TODO,
          priority: TaskPriority.HIGH,
          dueDate: null,
          order: 0,
          ownerId: 'user-1',
          organizationId: 'org-1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      service.loadTasks().subscribe((tasks) => {
        expect(tasks).toEqual(mockTasks);
        expect(service.tasks()).toEqual(mockTasks);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/tasks');
      expect(req.request.method).toBe('GET');
      req.flush(mockTasks);
    });
  });

  describe('createTask', () => {
    it('should create a task', (done) => {
      const newTask = {
        title: 'New Task',
        description: 'New Description',
      };

      const mockResponse = {
        id: '2',
        ...newTask,
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        dueDate: null,
        order: 0,
        ownerId: 'user-1',
        organizationId: 'org-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      service.createTask(newTask).subscribe((task) => {
        expect(task).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/tasks');
      expect(req.request.method).toBe('POST');
      req.flush(mockResponse);
    });
  });
});

