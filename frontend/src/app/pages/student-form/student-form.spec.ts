import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { StudentForm } from './student-form';

describe('StudentForm', () => {
  function setup() {
    TestBed.configureTestingModule({
      imports: [StudentForm],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(StudentForm);
    fixture.detectChanges();
    return { fixture, http: TestBed.inject(HttpTestingController), router: TestBed.inject(Router) };
  }

  const validValue = {
    rollNumber: '22CS101',
    firstName: 'Asha',
    lastName: 'Verma',
    email: 'asha@example.com',
    phone: '',
    department: 'Computer Science',
    yearOfStudy: 3,
    cgpa: 8.5,
    dateOfBirth: '2004-05-20',
  };

  it('does not submit an invalid form and shows validation messages', () => {
    const { fixture, http } = setup();
    const host = fixture.nativeElement as HTMLElement;
    (host.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    http.expectNone('/api/students');
    expect(host.textContent).toContain('This field is required');
  });

  it('submits a valid form and converts an empty phone to null', () => {
    const { fixture, http, router } = setup();
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    (fixture.componentInstance as unknown as { form: { setValue(v: unknown): void } }).form.setValue(validValue);

    (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));

    const req = http.expectOne('/api/students');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.phone).toBeNull();
    expect(req.request.body.rollNumber).toBe('22CS101');
    req.flush({ ...validValue, id: 1, phone: null, createdAt: '2026-01-01T00:00:00' }, { status: 201, statusText: 'Created' });
    expect(navigate).toHaveBeenCalledWith(['/students']);
  });

  it('shows server-side field errors from a 409 response', () => {
    const { fixture, http } = setup();
    (fixture.componentInstance as unknown as { form: { setValue(v: unknown): void } }).form.setValue(validValue);
    (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));

    http.expectOne('/api/students').flush(
      {
        status: 409,
        error: 'Conflict',
        message: 'Student already exists',
        fieldErrors: { email: 'A student with this email already exists' },
      },
      { status: 409, statusText: 'Conflict' },
    );
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('A student with this email already exists');
  });
});
