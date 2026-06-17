import { Routes } from '@angular/router';

export const WORKSPACE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/workspace-shell/workspace-shell').then(m => m.WorkspaceShellComponent),
    children: [
      {
        path: 'sprints',
        loadComponent: () =>
          import('./components/sprint-list/sprint-list').then(m => m.SprintListComponent),
        title: 'Sprints — QA Platform',
      },
      {
        path: 'modules',
        loadComponent: () =>
          import('./components/module-list/module-list').then(m => m.ModuleListComponent),
        title: 'Modules — QA Platform',
      },
      {
        path: 'features',
        loadComponent: () =>
          import('./components/feature-list/feature-list').then(m => m.FeatureListComponent),
        title: 'Features — QA Platform',
      },
      {
        path: 'test-cases',
        loadComponent: () =>
          import('./components/test-case-list/test-case-list').then(m => m.TestCaseListComponent),
        title: 'Test Cases — QA Platform',
      },
      {
        path: 'executions',
        loadComponent: () =>
          import('./components/execution-panel/execution-panel').then(m => m.ExecutionPanelComponent),
        title: 'Executions — QA Platform',
      },
      {
        path: 'defects',
        loadComponent: () =>
          import('./components/defect-list/defect-list').then(m => m.DefectListComponent),
        title: 'Defects — QA Platform',
      },
      { path: '', redirectTo: 'sprints', pathMatch: 'full' },
    ],
  },
];
