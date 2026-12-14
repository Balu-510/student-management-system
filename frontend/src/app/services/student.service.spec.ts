import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { StudentService, toApiError } from './student.service';

describe('StudentService', () => {
  let service: StudentService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(StudentService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends paging, sorting and filter parameters when listing', () => {
    service
      .list({ q: 'asha', department: 'Mechanical', page: 2, size: 25, sortBy: 'cgpa', direction: 'asc' })
      .subscribe();

    const req = http.expectOne((r) => r.url === '/api/students');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('q')).toBe('asha');
    expect(req.request.params.get('department')).toBe('Mechanical');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('size')).toBe('25');
    expect(req.request.params.get('sortBy')).toBe('cgpa');
    expect(req.request.params.get('direction')).toBe('asc');
    req.flush({ content: [], page: 2, size: 25, totalElements: 0, totalPages: 0 });
  });

  it('omits empty search and department parameters', () => {
    service.list({ q: '', department: '', page: 0, size: 10, sortBy: 'id', direction: 'desc' }).subscribe();
    const req = http.expectOne((r) => r.url === '/api/students');
    expect(req.request.params.has('q')).toBe(false);
    expect(req.request.params.has('department')).toBe(false);
    req.flush({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 });
  });

  it('deletes a student by id', () => {
    service.delete(7).subscribe();
    const req = http.expectOne('/api/students/7');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('maps API error bodies to ApiError', () => {
    let captured: unknown;
    service.get(99).subscribe({ error: (e) => (captured = e) });
    http
      .expectOne('/api/students/99')
      .flush(
        { status: 404, error: 'Not Found', message: 'Student with id 99 was not found' },
        { status: 404, statusText: 'Not Found' },
      );
    const apiError = toApiError(captured);
    expect(apiError.status).toBe(404);
    expect(apiError.message).toContain('99');
  });
});
