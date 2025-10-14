import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import {
  ITask,
  CreateTaskDto,
  UpdateTaskDto,
  TaskFilterDto,
} from '@task-management/data';

@Injectable({
  providedIn: 'root',
})
export class TasksService {
  private apiUrl = 'http://localhost:3000/tasks';
  tasks = signal<ITask[]>([]);

  constructor(private http: HttpClient) {}

  loadTasks(filter?: TaskFilterDto): Observable<ITask[]> {
    let params = new HttpParams();
    
    if (filter?.status) {
      params = params.set('status', filter.status);
    }
    if (filter?.priority) {
      params = params.set('priority', filter.priority);
    }
    if (filter?.search) {
      params = params.set('search', filter.search);
    }
    if (filter?.organizationId) {
      params = params.set('organizationId', filter.organizationId);
    }

    return this.http.get<ITask[]>(this.apiUrl, { params }).pipe(
      tap((tasks) => this.tasks.set(tasks))
    );
  }

  getTask(id: string): Observable<ITask> {
    return this.http.get<ITask>(`${this.apiUrl}/${id}`);
  }

  createTask(task: CreateTaskDto): Observable<ITask> {
    return this.http.post<ITask>(this.apiUrl, task).pipe(
      tap((newTask) => {
        this.tasks.update((tasks) => [...tasks, newTask]);
      })
    );
  }

  updateTask(id: string, task: UpdateTaskDto): Observable<ITask> {
    return this.http.put<ITask>(`${this.apiUrl}/${id}`, task).pipe(
      tap((updatedTask) => {
        this.tasks.update((tasks) =>
          tasks.map((t) => (t.id === id ? updatedTask : t))
        );
      })
    );
  }

  deleteTask(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this.tasks.update((tasks) => tasks.filter((t) => t.id !== id));
      })
    );
  }

  reorderTasks(tasks: ITask[]): void {
    tasks.forEach((task, index) => {
      if (task.order !== index) {
        this.updateTask(task.id, { order: index }).subscribe();
      }
    });
  }
}

