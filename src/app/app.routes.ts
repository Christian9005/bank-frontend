import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/login/login-page.component').then(m => m.LoginPageComponent),
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'customers',
  },
  {
    path: 'customers',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/customers/customers-page.component').then(m => m.CustomersPageComponent),
  },
  {
    path: 'accounts',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/accounts/accounts-page.component').then(m => m.AccountsPageComponent),
  },
  {
    path: 'movements',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/movements/movements-page.component').then(m => m.MovementsPageComponent),
  },
  {
    path: 'reports',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/reports/reports-page.component').then(m => m.ReportsPageComponent),
  },
];
