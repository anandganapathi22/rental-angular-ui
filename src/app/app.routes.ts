import { Routes } from '@angular/router';

import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: '',
    loadComponent: () => import('./layout/shell/shell.component').then((m) => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent)
      },
      {
        path: 'locations',
        loadComponent: () => import('./features/locations/locations.component').then((m) => m.LocationsComponent)
      },
      {
        path: 'stall-details',
        loadComponent: () =>
          import('./features/stall-details/stall-details.component').then((m) => m.StallDetailsComponent)
      },
      {
        path: 'ai-query',
        loadComponent: () => import('./features/ai-query/ai-query.component').then((m) => m.AiQueryComponent)
      },
      {
        path: 'data-retention',
        loadComponent: () =>
          import('./features/data-retention/data-retention.component').then((m) => m.DataRetentionComponent)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
