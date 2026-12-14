import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Student, StudentRequest } from '../../models/student.model';
import { StudentService, toApiError } from '../../services/student.service';
import { ToastService } from '../../services/toast.service';

type FormField =
  | 'rollNumber'
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'phone'
  | 'department'
  | 'yearOfStudy'
  | 'cgpa'
  | 'dateOfBirth';

@Component({
  selector: 'app-student-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-head">
      <div>
        <h1>{{ isEdit() ? 'Edit student' : 'Add student' }}</h1>
        <p class="muted">{{ isEdit() ? 'Update the details below.' : 'Fill in the details to register a new student.' }}</p>
      </div>
    </div>

    @if (loading()) {
      <div class="card state"><div class="spinner" aria-hidden="true"></div><p>Loading student&hellip;</p></div>
    } @else if (loadError()) {
      <div class="card state state-error">
        <p>{{ loadError() }}</p>
        <a routerLink="/students" class="btn">Back to students</a>
      </div>
    } @else {
      <form class="card form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        @if (formError()) {
          <div class="alert alert-error" role="alert">{{ formError() }}</div>
        }

        <div class="form-grid">
          <div class="field">
            <label for="rollNumber" class="label">Roll number *</label>
            <input id="rollNumber" formControlName="rollNumber" autocomplete="off" placeholder="e.g. 22CS101" />
            @if (errorFor('rollNumber'); as msg) { <span class="error">{{ msg }}</span> }
          </div>

          <div class="field">
            <label for="email" class="label">Email *</label>
            <input id="email" type="email" formControlName="email" autocomplete="off" placeholder="name@example.com" />
            @if (errorFor('email'); as msg) { <span class="error">{{ msg }}</span> }
          </div>

          <div class="field">
            <label for="firstName" class="label">First name *</label>
            <input id="firstName" formControlName="firstName" autocomplete="off" />
            @if (errorFor('firstName'); as msg) { <span class="error">{{ msg }}</span> }
          </div>

          <div class="field">
            <label for="lastName" class="label">Last name *</label>
            <input id="lastName" formControlName="lastName" autocomplete="off" />
            @if (errorFor('lastName'); as msg) { <span class="error">{{ msg }}</span> }
          </div>

          <div class="field">
            <label for="phone" class="label">Phone</label>
            <input id="phone" type="tel" formControlName="phone" autocomplete="off" placeholder="9876543210" />
            @if (errorFor('phone'); as msg) { <span class="error">{{ msg }}</span> }
          </div>

          <div class="field">
            <label for="dateOfBirth" class="label">Date of birth *</label>
            <input id="dateOfBirth" type="date" formControlName="dateOfBirth" [max]="today" />
            @if (errorFor('dateOfBirth'); as msg) { <span class="error">{{ msg }}</span> }
          </div>

          <div class="field">
            <label for="department" class="label">Department *</label>
            <input id="department" formControlName="department" list="departments" autocomplete="off" />
            <datalist id="departments">
              @for (d of departmentOptions; track d) { <option [value]="d"></option> }
            </datalist>
            @if (errorFor('department'); as msg) { <span class="error">{{ msg }}</span> }
          </div>

          <div class="field">
            <label for="yearOfStudy" class="label">Year of study *</label>
            <select id="yearOfStudy" formControlName="yearOfStudy">
              @for (y of years; track y) { <option [ngValue]="y">Year {{ y }}</option> }
            </select>
            @if (errorFor('yearOfStudy'); as msg) { <span class="error">{{ msg }}</span> }
          </div>

          <div class="field">
            <label for="cgpa" class="label">CGPA (0–10) *</label>
            <input id="cgpa" type="number" step="0.01" min="0" max="10" formControlName="cgpa" />
            @if (errorFor('cgpa'); as msg) { <span class="error">{{ msg }}</span> }
          </div>
        </div>

        <div class="form-actions">
          <a routerLink="/students" class="btn">Cancel</a>
          <button type="submit" class="btn btn-primary" [disabled]="saving()">
            {{ saving() ? 'Saving…' : isEdit() ? 'Save changes' : 'Add student' }}
          </button>
        </div>
      </form>
    }
  `,
})
export class StudentForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(StudentService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly years = [1, 2, 3, 4, 5, 6];
  protected readonly departmentOptions = [
    'Computer Science',
    'Information Technology',
    'Electronics',
    'Electrical',
    'Mechanical',
    'Civil',
  ];
  protected readonly today = new Date().toISOString().slice(0, 10);

  protected readonly form = this.fb.nonNullable.group({
    rollNumber: ['', [Validators.required, Validators.maxLength(20), Validators.pattern(/^[A-Za-z0-9-]+$/)]],
    firstName: ['', [Validators.required, Validators.maxLength(50)]],
    lastName: ['', [Validators.required, Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    phone: ['', [Validators.pattern(/^[0-9+\-\s]{7,15}$/)]],
    department: ['', [Validators.required, Validators.maxLength(80)]],
    yearOfStudy: [1, [Validators.required, Validators.min(1), Validators.max(6)]],
    cgpa: [0, [Validators.required, Validators.min(0), Validators.max(10)]],
    dateOfBirth: ['', [Validators.required]],
  });

  private readonly studentId = signal<number | null>(null);
  protected readonly isEdit = computed(() => this.studentId() !== null);
  protected readonly loading = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly formError = signal<string | null>(null);

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam === null) {
      return;
    }
    const id = Number(idParam);
    if (!Number.isInteger(id) || id <= 0) {
      this.loadError.set('That student id is not valid.');
      return;
    }
    this.studentId.set(id);
    this.loading.set(true);
    this.service.get(id).subscribe({
      next: (student: Student) => {
        this.form.patchValue({ ...student, phone: student.phone ?? '' });
        this.loading.set(false);
      },
      error: (err) => {
        this.loadError.set(toApiError(err).message);
        this.loading.set(false);
      },
    });
  }

  protected errorFor(name: FormField): string | null {
    const control = this.form.controls[name];
    if (!control.errors || !(control.touched || control.dirty)) {
      return null;
    }
    const e = control.errors;
    if (typeof e['server'] === 'string') {
      return e['server'];
    }
    if (e['required']) {
      return 'This field is required';
    }
    if (e['email']) {
      return 'Enter a valid email address';
    }
    if (e['maxlength']) {
      return `Must be at most ${e['maxlength'].requiredLength} characters`;
    }
    if (e['min'] || e['max']) {
      return name === 'cgpa' ? 'CGPA must be between 0 and 10' : 'Must be between 1 and 6';
    }
    if (e['pattern']) {
      return name === 'phone'
        ? 'Use 7–15 digits (you may include +, - or spaces)'
        : 'Use letters, digits and hyphens only';
    }
    return 'Invalid value';
  }

  protected submit(): void {
    this.formError.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const request: StudentRequest = {
      ...value,
      phone: value.phone.trim() === '' ? null : value.phone.trim(),
    };

    this.saving.set(true);
    const id = this.studentId();
    const call = id === null ? this.service.create(request) : this.service.update(id, request);
    call.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.toast.success(
          id === null ? `${saved.firstName} ${saved.lastName} was added.` : 'Changes saved.',
        );
        this.router.navigate(['/students']);
      },
      error: (err) => {
        this.saving.set(false);
        const apiError = toApiError(err);
        if (apiError.fieldErrors) {
          for (const [field, message] of Object.entries(apiError.fieldErrors)) {
            const control = this.form.get(field);
            if (control) {
              control.setErrors({ server: message });
              control.markAsTouched();
            }
          }
          this.formError.set(
            apiError.status === 409 ? 'Some values are already in use.' : 'Please fix the highlighted fields.',
          );
        } else {
          this.formError.set(apiError.message);
        }
      },
    });
  }
}
