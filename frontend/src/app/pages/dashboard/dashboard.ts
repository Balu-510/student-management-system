import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Student, StudentStats } from '../../models/student.model';
import { StudentService, toApiError } from '../../services/student.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe],
  template: `
    <div class="page-head">
      <div>
        <h1>Dashboard</h1>
        <p class="muted">Overview of all registered students.</p>
      </div>
    </div>

    @if (loading()) {
      <div class="card state">
        <div class="spinner" aria-hidden="true"></div>
        <p>Loading dashboard&hellip;</p>
        <p class="muted small">If the app was idle, a free hosting tier can take up to a minute to wake up.</p>
      </div>
    } @else if (error()) {
      <div class="card state state-error">
        <p>{{ error() }}</p>
        <button type="button" class="btn" (click)="load()">Try again</button>
      </div>
    } @else if (stats(); as s) {
      <section class="stat-grid" aria-label="Summary">
        <div class="card stat">
          <span class="stat-label">Total students</span>
          <span class="stat-value">{{ s.totalStudents }}</span>
        </div>
        <div class="card stat">
          <span class="stat-label">Average CGPA</span>
          <span class="stat-value">{{ s.averageCgpa.toFixed(2) }}</span>
        </div>
        <div class="card stat">
          <span class="stat-label">Departments</span>
          <span class="stat-value">{{ departments().length }}</span>
        </div>
      </section>

      <div class="two-col">
        <section class="card" aria-labelledby="dept-heading">
          <h2 id="dept-heading">Students by department</h2>
          @if (departments().length === 0) {
            <p class="muted">No data yet. Add your first student to see statistics.</p>
          }
          @for (d of departments(); track d.name) {
            <div class="bar-row">
              <div class="bar-meta"><span>{{ d.name }}</span><strong>{{ d.count }}</strong></div>
              <div class="bar-track"><div class="bar-fill" [style.width.%]="d.percent"></div></div>
            </div>
          }
        </section>

        <section class="card" aria-labelledby="recent-heading">
          <div class="card-head">
            <h2 id="recent-heading">Recently added</h2>
            <a routerLink="/students" class="link">View all</a>
          </div>
          @if (recent().length === 0) {
            <p class="muted">Nothing here yet.</p>
          }
          <ul class="recent-list">
            @for (st of recent(); track st.id) {
              <li>
                <div>
                  <a [routerLink]="['/students', st.id, 'edit']" class="strong">{{ st.firstName }} {{ st.lastName }}</a>
                  <div class="muted small">{{ st.rollNumber }} &middot; {{ st.department }}</div>
                </div>
                <span class="muted small">{{ st.createdAt | date: 'mediumDate' }}</span>
              </li>
            }
          </ul>
        </section>
      </div>
    }
  `,
})
export class Dashboard implements OnInit {
  private readonly service = inject(StudentService);

  protected readonly stats = signal<StudentStats | null>(null);
  protected readonly recent = signal<Student[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly departments = computed(() => {
    const s = this.stats();
    if (!s) {
      return [];
    }
    const counts = Object.values(s.byDepartment);
    const max = Math.max(1, ...counts);
    return Object.entries(s.byDepartment).map(([name, count]) => ({
      name,
      count,
      percent: Math.round((count / max) * 100),
    }));
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      stats: this.service.stats(),
      recent: this.service.list({
        q: '',
        department: '',
        page: 0,
        size: 5,
        sortBy: 'createdAt',
        direction: 'desc',
      }),
    }).subscribe({
      next: ({ stats, recent }) => {
        this.stats.set(stats);
        this.recent.set(recent.content);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(toApiError(err).message);
        this.loading.set(false);
      },
    });
  }
}
