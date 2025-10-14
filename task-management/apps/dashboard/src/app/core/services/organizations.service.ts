import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Organization {
  id: string;
  name: string;
  parentId?: string;
  userCount: number;
  ownerCount?: number;
  adminCount?: number;
  viewerCount?: number;
  children?: Organization[];
}

export interface CreateOrganizationRequest {
  name: string;
  parentId?: string;
}

export interface InviteUserRequest {
  email: string;
  name: string;
  password: string;
  organizationId: string;
  role?: string;
}

@Injectable({
  providedIn: 'root',
})
export class OrganizationsService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getOrganizations(): Observable<Organization[]> {
    return this.http.get<Organization[]>(`${this.apiUrl}/organizations`);
  }

  getOrganization(id: string): Observable<Organization> {
    return this.http.get<Organization>(`${this.apiUrl}/organizations/${id}`);
  }

  createOrganization(data: CreateOrganizationRequest): Observable<Organization> {
    return this.http.post<Organization>(`${this.apiUrl}/organizations`, data);
  }

  createChildOrganization(parentId: string, data: CreateOrganizationRequest): Observable<Organization> {
    return this.http.post<Organization>(`${this.apiUrl}/organizations/${parentId}/children`, data);
  }

  inviteUser(data: InviteUserRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/organizations/invite-user`, data);
  }

  getOrganizationUsers(organizationId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/organizations/${organizationId}/users`);
  }

  deleteOrganization(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/organizations/${id}`);
  }

  deleteUser(userId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/${userId}`);
  }

  toggleUserAccess(userId: string, organizationId: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/users/${userId}/organizations/${organizationId}/toggle-access`, {});
  }
}
