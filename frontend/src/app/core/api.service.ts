import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable, catchError, finalize, throwError } from 'rxjs';
import {
  Activity,
  ApiErrorResponse,
  Company,
  Contact,
  Lead,
  Opportunity
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = 'http://localhost:8080/api';
  private pendingRequests = 0;

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  constructor(private readonly http: HttpClient) {}

  getCompanies(): Observable<Company[]> {
    return this.request(this.http.get<Company[]>(`${this.baseUrl}/companies`));
  }

  getCompany(id: number): Observable<Company> {
    return this.request(this.http.get<Company>(`${this.baseUrl}/companies/${id}`));
  }

  createCompany(data: Company): Observable<Company> {
    return this.request(this.http.post<Company>(`${this.baseUrl}/companies`, data));
  }

  updateCompany(id: number, data: Company): Observable<Company> {
    return this.request(this.http.put<Company>(`${this.baseUrl}/companies/${id}`, data));
  }

  deleteCompany(id: number): Observable<void> {
    return this.request(this.http.delete<void>(`${this.baseUrl}/companies/${id}`));
  }

  getContacts(): Observable<Contact[]> {
    return this.request(this.http.get<Contact[]>(`${this.baseUrl}/contacts`));
  }

  createContact(data: Contact): Observable<Contact> {
    return this.request(this.http.post<Contact>(`${this.baseUrl}/contacts`, data));
  }

  updateContact(id: number, data: Contact): Observable<Contact> {
    return this.request(this.http.put<Contact>(`${this.baseUrl}/contacts/${id}`, data));
  }

  deleteContact(id: number): Observable<void> {
    return this.request(this.http.delete<void>(`${this.baseUrl}/contacts/${id}`));
  }

  getLeads(): Observable<Lead[]> {
    return this.request(this.http.get<Lead[]>(`${this.baseUrl}/leads`));
  }

  createLead(data: Lead): Observable<Lead> {
    return this.request(this.http.post<Lead>(`${this.baseUrl}/leads`, data));
  }

  updateLead(id: number, data: Lead): Observable<Lead> {
    return this.request(this.http.put<Lead>(`${this.baseUrl}/leads/${id}`, data));
  }

  deleteLead(id: number): Observable<void> {
    return this.request(this.http.delete<void>(`${this.baseUrl}/leads/${id}`));
  }

  getActivities(): Observable<Activity[]> {
    return this.request(this.http.get<Activity[]>(`${this.baseUrl}/activities`));
  }

  createActivity(data: Activity): Observable<Activity> {
    return this.request(this.http.post<Activity>(`${this.baseUrl}/activities`, data));
  }

  updateActivity(id: number, data: Activity): Observable<Activity> {
    return this.request(this.http.put<Activity>(`${this.baseUrl}/activities/${id}`, data));
  }

  deleteActivity(id: number): Observable<void> {
    return this.request(this.http.delete<void>(`${this.baseUrl}/activities/${id}`));
  }

  getOpportunities(): Observable<Opportunity[]> {
    return this.request(this.http.get<Opportunity[]>(`${this.baseUrl}/opportunities`));
  }

  createOpportunity(data: Opportunity): Observable<Opportunity> {
    return this.request(this.http.post<Opportunity>(`${this.baseUrl}/opportunities`, data));
  }

  updateOpportunity(id: number, data: Opportunity): Observable<Opportunity> {
    return this.request(this.http.put<Opportunity>(`${this.baseUrl}/opportunities/${id}`, data));
  }

  deleteOpportunity(id: number): Observable<void> {
    return this.request(this.http.delete<void>(`${this.baseUrl}/opportunities/${id}`));
  }

  clearError(): void {
    this.errorMessage.set(null);
  }

  private request<T>(request: Observable<T>): Observable<T> {
    this.pendingRequests++;
    this.loading.set(true);
    this.errorMessage.set(null);

    return request.pipe(
      catchError((error: unknown) => {
        const message = this.extractError(error);
        this.errorMessage.set(message);
        return throwError(() => new Error(message));
      }),
      finalize(() => {
        this.pendingRequests--;
        this.loading.set(this.pendingRequests > 0);
      })
    );
  }

  private extractError(error: unknown): string {
    if (error instanceof HttpErrorResponse && error.status <= 0) {
      return 'The CRM API is unavailable. Confirm the backend is running at localhost:8080.';
    }
    if (error instanceof Error && /failed to fetch|network error/i.test(error.message)) {
      return 'The CRM API is unavailable. Confirm the backend is running at localhost:8080.';
    }
    if (!(error instanceof HttpErrorResponse)) {
      return error instanceof Error ? error.message : 'An unexpected error occurred. Please try again.';
    }

    const body = error.error as ApiErrorResponse | null;
    if (body && typeof body === 'object' && !(body instanceof Error)) {
      const fieldMessages = Object.entries(body.fieldErrors ?? {})
        .map(([field, message]) => `${field}: ${message}`);
      const message = body.message?.trim();
      if (message && fieldMessages.length) {
        return `${message} — ${fieldMessages.join('; ')}`;
      }
      if (message) {
        return message;
      }
      if (fieldMessages.length) {
        return fieldMessages.join('; ');
      }
    }

    return error.message || `Request failed with status ${error.status}.`;
  }
}
