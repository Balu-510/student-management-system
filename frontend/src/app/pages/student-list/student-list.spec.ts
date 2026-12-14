import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { StudentList } from './student-list';

const student = {
  id: 1,
  rollNumber: '22CS001',
  firstName: 'Aarav',
  lastName: 'Sharma',
  email: 'aarav.sharma@example.com',
  phone: null,
  department: 'Computer Science',
  yearOfStudy: 4,
  cgpa: 8.9,
  dateOfBirth: '2003-04-12',
  createdAt: '2026-01-01T10:00:00',
};

describe('StudentList', () => {
  function setup() {
    TestBed.configureTestingModule({
      imports: [StudentList],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(StudentList);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/students/stats').flush({
      totalStudents: 1,
      averageCgpa: 8.9,
      byDepartment: { 'Computer Science': 1 },
    });
    http.expectOne((r) => r.url === '/api/students').flush({
      content: [student],
      page: 0,
      size: 10,
      totalElements: 1,
      totalPages: 1,
    });
    fixture.detectChanges();
    return { fixture, http };
  }

  it('renders the students returned by the API', () => {
    const { fixture } = setup();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Aarav Sharma');
    expect(text).toContain('22CS001');
    expect(text).toContain('Showing 1–1 of 1');
    expect(text).toContain('8.90');
  });

  it('asks for confirmation before deleting and then calls the API', () => {
    const { fixture, http } = setup();
    const host = fixture.nativeElement as HTMLElement;

    (host.querySelector('.btn-danger') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(host.querySelector('[role="dialog"]')).not.toBeNull();
    http.expectNone('/api/students/1');

    (host.querySelector('.btn-danger-solid') as HTMLButtonElement).click();
    const del = http.expectOne('/api/students/1');
    expect(del.request.method).toBe('DELETE');
    del.flush(null);

    // list is reloaded after a successful delete
    http.expectOne((r) => r.url === '/api/students').flush({
      content: [],
      page: 0,
      size: 10,
      totalElements: 0,
      totalPages: 0,
    });
    fixture.detectChanges();
    expect(host.textContent).toContain('No students found');
  });
});
