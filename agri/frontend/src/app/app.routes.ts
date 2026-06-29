import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './components/layout/admin-layout.component';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login.component').then(m => m.LoginComponent),
  },
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', loadComponent: () => import('./pages/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'sensors', loadComponent: () => import('./pages/sensors.component').then(m => m.SensorsComponent) },
      { path: 'analytics', loadComponent: () => import('./pages/analytics.component').then(m => m.AnalyticsComponent) },
      { path: 'reports', loadComponent: () => import('./pages/reports.component').then(m => m.ReportsComponent) },
      { path: 'billing', loadComponent: () => import('./pages/billing.component').then(m => m.BillingComponent) },
      {
        path: 'admin',
        canActivate: [adminGuard],
        loadComponent: () => import('./pages/admin-overview.component').then(m => m.AdminOverviewComponent),
      },
      {
        path: 'admin/users',
        canActivate: [adminGuard],
        loadComponent: () => import('./pages/admin-users.component').then(m => m.AdminUsersComponent),
      },
      {
        path: 'admin/revenue',
        canActivate: [adminGuard],
        loadComponent: () => import('./pages/admin-revenue.component').then(m => m.AdminRevenueComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
