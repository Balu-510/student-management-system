import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ToastService } from './services/toast.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <div class="container topbar-inner">
        <a routerLink="/" class="brand">
          <span class="brand-mark" aria-hidden="true">S</span>
          <span>Student Management</span>
        </a>
        <nav class="nav" aria-label="Main">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Dashboard</a>
          <a routerLink="/students" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Students</a>
          <a href="/swagger-ui.html" target="_blank" rel="noopener">API docs</a>
        </nav>
        <a routerLink="/students/new" class="btn btn-primary">+ Add student</a>
      </div>
    </header>

    <main class="container main">
      <router-outlet />
    </main>

    <footer class="footer">
      <div class="container">Angular &middot; Spring Boot &middot; Spring Data JPA &middot; REST API</div>
    </footer>

    <div class="toasts" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class.toast-error]="toast.type === 'error'" role="status">
          <span>{{ toast.message }}</span>
          <button type="button" class="toast-close" (click)="toastService.dismiss(toast.id)" aria-label="Dismiss">&times;</button>
        </div>
      }
    </div>
  `,
})
export class App {
  protected readonly toastService = inject(ToastService);
}
