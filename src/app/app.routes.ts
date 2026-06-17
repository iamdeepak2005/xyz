import { Routes } from '@angular/router';
import { authGuard } from '@core/auth/auth.guard';
import { noAuthGuard } from '@core/auth/no-auth.guard';

// export const routes: Routes = [
//   // Auth routes — no-auth guard prevents authenticated users from seeing login
//   {
//     path: 'auth',
//     canActivate: [noAuthGuard],
//     loadComponent: () =>
//       import('@layout/auth-layout/auth-layout').then(m => m.AuthLayoutComponent),
//     children: [
//       {
//         path: 'login',
//         loadComponent: () =>
//           import('@features/auth/pages/login/login').then(m => m.LoginComponent),
//         title: 'Sign In — QA Automation Platform',
//       },
//       {
//         path: 'register',
//         loadComponent: () =>
//           import('@features/auth/pages/register/register').then(m => m.RegisterComponent),
//         title: 'Create Account — QA Automation Platform',
//       },
//       { path: '', redirectTo: 'login', pathMatch: 'full' },
//     ],
//   },

//   // Authenticated routes — wrapped in main layout
//   {
//     path: '',
//     canActivate: [authGuard],
//     loadComponent: () =>
//       import('@layout/main-layout/main-layout').then(m => m.MainLayoutComponent),
//     children: [
//       {
//         path: 'dashboard',
//         loadComponent: () =>
//           import('@features/dashboard/pages/dashboard/dashboard').then(m => m.DashboardComponent),
//         title: 'Dashboard — QA Automation Platform',
//       },
//       {
//         path: 'workspace',
//         loadChildren: () =>
//           import('@features/sprint-workspace/sprint-workspace.routes').then(m => m.WORKSPACE_ROUTES),
//       },
//       {
//         path: 'reports',
//         loadChildren: () =>
//           import('@features/reports/reports.routes').then(m => m.REPORTS_ROUTES),
//       },
//       { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
//     ],
//   },

//   // Fallback
//   { path: '**', redirectTo: 'dashboard' },
// ];

export const routes: Routes = [
  // Auth pages
  {
    path: 'auth',
    loadComponent: () =>
      import('@layout/auth-layout/auth-layout').then(
        m => m.AuthLayoutComponent
      ),
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('@features/auth/pages/login/login').then(
            m => m.LoginComponent
          ),
        title: 'Sign In — QA Automation Platform',
      },
      {
        path: 'register',
        loadComponent: () =>
          import('@features/auth/pages/register/register').then(
            m => m.RegisterComponent
          ),
        title: 'Create Account — QA Automation Platform',
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full',
      },
    ],
  },

  // Main application pages
  {
    path: '',
    loadComponent: () =>
      import('@layout/main-layout/main-layout').then(
        m => m.MainLayoutComponent
      ),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('@features/dashboard/pages/dashboard/dashboard').then(
            m => m.DashboardComponent
          ),
        title: 'Dashboard — QA Automation Platform',
      },
      {
        path: 'workspace',
        loadChildren: () =>
          import('@features/sprint-workspace/sprint-workspace.routes').then(
            m => m.WORKSPACE_ROUTES
          ),
      },
      {
        path: 'reports',
        loadChildren: () =>
          import('@features/reports/reports.routes').then(
            m => m.REPORTS_ROUTES
          ),
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
    ],
  },

  {
    path: '**',
    redirectTo: 'dashboard',
  },
];