import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Dashboard | Student Management',
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'students',
    title: 'Students | Student Management',
    loadComponent: () => import('./pages/student-list/student-list').then((m) => m.StudentList),
  },
  {
    path: 'students/new',
    title: 'Add student | Student Management',
    loadComponent: () => import('./pages/student-form/student-form').then((m) => m.StudentForm),
  },
  {
    path: 'students/:id/edit',
    title: 'Edit student | Student Management',
    loadComponent: () => import('./pages/student-form/student-form').then((m) => m.StudentForm),
  },
  { path: '**', redirectTo: '' },
];
