import { Routes } from '@angular/router';

export const REPORTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/reports-shell/reports-shell').then(m => m.ReportsShellComponent),
    children: [
      {
        path: 'sprint',
        loadComponent: () =>
          import('./components/sprint-report/sprint-report').then(m => m.SprintReportComponent),
        title: 'Sprint Report — QA Platform',
      },
      {
        path: 'defect',
        loadComponent: () =>
          import('./components/defect-report/defect-report').then(m => m.DefectReportComponent),
        title: 'Defect Report — QA Platform',
      },
      {
        path: 'execution',
        loadComponent: () =>
          import('./components/execution-report/execution-report').then(m => m.ExecutionReportComponent),
        title: 'Execution Report — QA Platform',
      },
      {
        path: 'module',
        loadComponent: () =>
          import('./components/module-report/module-report').then(m => m.ModuleReportComponent),
        title: 'Module Report — QA Platform',
      },
      { path: '', redirectTo: 'sprint', pathMatch: 'full' },
    ],
  },
];
