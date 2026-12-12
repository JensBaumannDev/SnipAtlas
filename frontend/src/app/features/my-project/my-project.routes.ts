import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { stepKey } from '../../core/content/roadmap-steps';

export const MY_PROJECT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./project-overview/project-overview').then((m) => m.ProjectOverview),
  },
  {
    path: 'neu',
    title: 'pages.myProjectSetup',
    loadComponent: () => import('./project-setup/project-setup').then((m) => m.ProjectSetup),
  },
  {
    path: 'ordnerstruktur',
    title: 'pages.myProjectStructure',
    loadComponent: () =>
      import('./project-structure/project-structure').then((m) => m.ProjectStructure),
  },
  {
    path: ':phase/:step',
    redirectTo: ({ params }) =>
      inject(Router).createUrlTree(['/mein-projekt'], {
        fragment: stepKey(params['phase'], params['step']),
      }),
  },
];
