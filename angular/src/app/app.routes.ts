import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'migration-validation' },
  {
    path: 'migration-validation',
    loadComponent: () =>
      import('./features/migration-validation/migration-validation.component').then(
        (m) => m.MigrationValidationComponent,
      ),
  },
  { path: '**', redirectTo: 'migration-validation' },
];
