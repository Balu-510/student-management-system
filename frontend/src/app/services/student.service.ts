import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ApiError,
  Page,
  Student,
  StudentQuery,
  StudentRequest,
  StudentStats,
} from '../models/student.model';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/students';

  list(query: StudentQuery): Observable<Page<Student>> {
    let params = new HttpParams()
      .set('page', query.page)
      .set('size', query.size)
      .set('sortBy', query.sortBy)
      .set('direction', query.direction);
    if (query.q) {
      params = params.set('q', query.q);
    }
    if (query.department) {
      params = params.set('department', query.department);
    }
    return this.http.get<Page<Student>>(this.baseUrl, { params });
  }

  get(id: number): Observable<Student> {
    return this.http.get<Student>(`${this.baseUrl}/${id}`);
  }

  create(request: StudentRequest): Observable<Student> {
    return this.http.post<Student>(this.baseUrl, request);
  }

  update(id: number, request: StudentRequest): Observable<Student> {
    return this.http.put<Student>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  stats(): Observable<StudentStats> {
    return this.http.get<StudentStats>(`${this.baseUrl}/stats`);
  }
}

/** Turns any HTTP failure into the API's error shape (or a friendly fallback). */
export function toApiError(err: unknown): ApiError {
  if (err instanceof HttpErrorResponse) {
    const body = err.error as Partial<ApiError> | null;
    if (body && typeof body === 'object' && typeof body.message === 'string') {
      return {
        status: err.status,
        error: body.error ?? err.statusText,
        message: body.message,
        fieldErrors: body.fieldErrors,
      };
    }
    if (err.status === 0) {
      return {
        status: 0,
        error: 'Network error',
        message: 'Cannot reach the server. Please check your connection and try again.',
      };
    }
    return { status: err.status, error: err.statusText, message: `Request failed (${err.status})` };
  }
  return { status: -1, error: 'Error', message: 'Something unexpected happened.' };
}
