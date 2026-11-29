import type { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/http';
import { ForgotPassword } from './pages/forgot-password/forgot-password';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/landing').then((m) => m.LandingPage),
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth').then((m) => m.RegisterPage),
  },
  {
    path:'forgot-password',
    component:ForgotPassword
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard').then((m) => m.DashboardPage),
      },
      {
        path: 'qualification',
        loadComponent: () => import('./pages/qualification').then((m) => m.QualificationPage),
      },
      {
        path: 'jobs',
        loadComponent: () => import('./pages/jobs').then((m) => m.JobsPage),
      },
      {
        path: 'jobs/:id/work',
        loadComponent: () => import('./pages/work').then((m) => m.WorkPage),
      },
      {
        path: 'history',
        loadComponent: () => import('./pages/history').then((m) => m.HistoryPage),
      },
      {
        path: 'wallet',
        loadComponent: () => import('./pages/wallet').then((m) => m.WalletPage),
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/profile').then((m) => m.ProfilePage),
      },
      {
        path: 'review',
        canActivate: [roleGuard('reviewer')],
        loadComponent: () => import('./pages/review').then((m) => m.ReviewPage),
      },
      {
        path: 'admin',
        canActivate: [roleGuard('admin')],
        loadComponent: () => import('./pages/admin').then((m) => m.AdminPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
