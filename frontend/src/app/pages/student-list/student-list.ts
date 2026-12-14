import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Page, SortDirection, Student } from '../../models/student.model';
import { StudentService, toApiError } from '../../services/student.service';
import { ToastService } from '../../services/toast.service';

interface Column {
  key: string;
  label: string;
}

@Component({
  selector: 'app-student-list',
  imports: [RouterLink],
  template: `
    <div class="page-head">
      <div>
        <h1>Students</h1>
        <p class="muted">Search, filter, sort and manage student records.</p>
      </div>
      <a routerLink="/students/new" class="btn btn-primary">+ Add student</a>
    </div>

    <div class="card filters">
      <label class="field grow">
        <span class="label">Search</span>
        <input
          type="search"
          placeholder="Name, email or roll number"
          [value]="q()"
          (input)="onSearch($any($event.target).value)"
        />
      </label>
      <label class="field">
        <span class="label">Department</span>
        <select [value]="department()" (change)="onDepartment($any($event.target).value)">
          <option value="">All departments</option>
          @for (d of departments(); track d) {
            <option [value]="d" [selected]="d === department()">{{ d }}</option>
          }
        </select>
      </label>
    </div>

    <div class="card table-card">
      @if (error()) {
        <div class="state state-error">
          <p>{{ error() }}</p>
          <button type="button" class="btn" (click)="load()">Try again</button>
        </div>
      } @else {
        <div class="table-wrap" [class.is-loading]="loading()">
          <table class="table">
            <thead>
              <tr>
                @for (col of columns; track col.key) {
                  <th scope="col" [attr.aria-sort]="ariaSort(col.key)">
                    <button type="button" class="sort-btn" (click)="sort(col.key)">
                      {{ col.label }}
                      @if (sortBy() === col.key) {
                        <span aria-hidden="true">{{ direction() === 'asc' ? '▲' : '▼' }}</span>
                      }
                    </button>
                  </th>
                }
                <th scope="col" class="right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (s of students(); track s.id) {
                <tr>
                  <td>{{ s.rollNumber }}</td>
                  <td>
                    <div class="strong">{{ s.firstName }} {{ s.lastName }}</div>
                    <div class="muted small">{{ s.email }}</div>
                  </td>
                  <td>{{ s.department }}</td>
                  <td>Year {{ s.yearOfStudy }}</td>
                  <td><span class="badge" [class]="cgpaClass(s.cgpa)">{{ s.cgpa.toFixed(2) }}</span></td>
                  <td class="right nowrap">
                    <a [routerLink]="['/students', s.id, 'edit']" class="btn btn-sm">Edit</a>
                    <button type="button" class="btn btn-sm btn-danger" (click)="askDelete(s)">Delete</button>
                  </td>
                </tr>
              } @empty {
                @if (!loading()) {
                  <tr>
                    <td colspan="6" class="empty">
                      No students found.
                      @if (q() || department()) {
                        <button type="button" class="link-btn" (click)="clearFilters()">Clear filters</button>
                      }
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>

        <div class="pager">
          <span class="muted small">{{ rangeLabel() }}</span>
          <div class="pager-controls">
            <label class="inline-field">
              <span class="small muted">Rows</span>
              <select [value]="size()" (change)="onSize($any($event.target).value)">
                @for (n of pageSizes; track n) {
                  <option [value]="n" [selected]="n === size()">{{ n }}</option>
                }
              </select>
            </label>
            <button type="button" class="btn btn-sm" (click)="goTo(page() - 1)" [disabled]="page() === 0">Previous</button>
            <span class="small">Page {{ totalPages() === 0 ? 0 : page() + 1 }} of {{ totalPages() }}</span>
            <button type="button" class="btn btn-sm" (click)="goTo(page() + 1)" [disabled]="page() + 1 >= totalPages()">Next</button>
          </div>
        </div>
      }
    </div>

    @if (pendingDelete(); as target) {
      <div class="modal-backdrop" (click)="cancelDelete()">
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="del-title" (click)="$event.stopPropagation()">
          <h2 id="del-title">Delete student?</h2>
          <p>
            This will permanently remove <strong>{{ target.firstName }} {{ target.lastName }}</strong>
            ({{ target.rollNumber }}). This action cannot be undone.
          </p>
          <div class="modal-actions">
            <button type="button" class="btn" (click)="cancelDelete()">Cancel</button>
            <button type="button" class="btn btn-danger-solid" (click)="confirmDelete()" [disabled]="deleting()">
              {{ deleting() ? 'Deleting…' : 'Delete' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class StudentList implements OnInit, OnDestroy {
  private readonly service = inject(StudentService);
  private readonly toast = inject(ToastService);

  protected readonly columns: Column[] = [
    { key: 'rollNumber', label: 'Roll no.' },
    { key: 'firstName', label: 'Student' },
    { key: 'department', label: 'Department' },
    { key: 'yearOfStudy', label: 'Year' },
    { key: 'cgpa', label: 'CGPA' },
  ];
  protected readonly pageSizes = [5, 10, 25, 50];

  protected readonly students = signal<Student[]>([]);
  protected readonly departments = signal<string[]>([]);
  protected readonly totalElements = signal(0);
  protected readonly totalPages = signal(0);
  protected readonly page = signal(0);
  protected readonly size = signal(10);
  protected readonly q = signal('');
  protected readonly department = signal('');
  protected readonly sortBy = signal('id');
  protected readonly direction = signal<SortDirection>('desc');
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly pendingDelete = signal<Student | null>(null);
  protected readonly deleting = signal(false);

  protected readonly rangeLabel = computed(() => {
    const total = this.totalElements();
    if (total === 0) {
      return '0 results';
    }
    const from = this.page() * this.size() + 1;
    const to = Math.min(total, from + this.students().length - 1);
    return `Showing ${from}–${to} of ${total}`;
  });

  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  ngOnInit(): void {
    this.service.stats().subscribe({
      next: (stats) => this.departments.set(Object.keys(stats.byDepartment)),
      error: () => undefined, // the list below reports connectivity problems
    });
    this.load();
  }

  ngOnDestroy(): void {
    clearTimeout(this.searchTimer);
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service
      .list({
        q: this.q(),
        department: this.department(),
        page: this.page(),
        size: this.size(),
        sortBy: this.sortBy(),
        direction: this.direction(),
      })
      .subscribe({
        next: (result: Page<Student>) => {
          // If the last row of the last page was removed, step back one page.
          if (result.content.length === 0 && result.totalPages > 0 && this.page() >= result.totalPages) {
            this.page.set(result.totalPages - 1);
            this.load();
            return;
          }
          this.students.set(result.content);
          this.totalElements.set(result.totalElements);
          this.totalPages.set(result.totalPages);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set(toApiError(err).message);
          this.loading.set(false);
        },
      });
  }

  protected onSearch(value: string): void {
    this.q.set(value.trim());
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.page.set(0);
      this.load();
    }, 300);
  }

  protected onDepartment(value: string): void {
    this.department.set(value);
    this.page.set(0);
    this.load();
  }

  protected onSize(value: string): void {
    this.size.set(Number(value));
    this.page.set(0);
    this.load();
  }

  protected clearFilters(): void {
    this.q.set('');
    this.department.set('');
    this.page.set(0);
    this.load();
  }

  protected sort(key: string): void {
    if (this.sortBy() === key) {
      this.direction.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortBy.set(key);
      this.direction.set('asc');
    }
    this.page.set(0);
    this.load();
  }

  protected ariaSort(key: string): 'ascending' | 'descending' | 'none' {
    if (this.sortBy() !== key) {
      return 'none';
    }
    return this.direction() === 'asc' ? 'ascending' : 'descending';
  }

  protected goTo(target: number): void {
    if (target < 0 || target >= this.totalPages()) {
      return;
    }
    this.page.set(target);
    this.load();
  }

  protected cgpaClass(cgpa: number): string {
    if (cgpa >= 8.5) {
      return 'badge-good';
    }
    if (cgpa >= 7) {
      return 'badge-ok';
    }
    return 'badge-low';
  }

  protected askDelete(student: Student): void {
    this.pendingDelete.set(student);
  }

  protected cancelDelete(): void {
    if (!this.deleting()) {
      this.pendingDelete.set(null);
    }
  }

  protected confirmDelete(): void {
    const target = this.pendingDelete();
    if (!target) {
      return;
    }
    this.deleting.set(true);
    this.service.delete(target.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.pendingDelete.set(null);
        this.toast.success(`${target.firstName} ${target.lastName} was deleted.`);
        this.load();
      },
      error: (err) => {
        this.deleting.set(false);
        this.pendingDelete.set(null);
        this.toast.error(toApiError(err).message);
      },
    });
  }
}
