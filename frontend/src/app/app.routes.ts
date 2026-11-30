import { Routes } from '@angular/router';
import { aiRoutes, aiTopicStart } from './core/content/ai-routes';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'befehle',
    title: 'pages.commands',
    data: { area: 'commands', description: 'meta.commands' },
    loadChildren: () =>
      import('./features/commands/commands.routes').then((m) => m.COMMANDS_ROUTES),
  },
  {
    path: 'grundlagen',
    title: 'pages.concepts',
    data: { area: 'concepts', description: 'meta.concepts' },
    loadChildren: () =>
      import('./features/concepts/concepts.routes').then((m) => m.CONCEPTS_ROUTES),
  },
  {
    path: 'anleitungen',
    title: 'pages.blueprints',
    data: { area: 'blueprints', description: 'meta.blueprints' },
    loadChildren: () => import('./features/guides/guides.routes').then((m) => m.GUIDES_ROUTES),
  },
  {
    path: 'fehler',
    title: 'pages.debugging',
    data: { area: 'debugging', description: 'meta.debugging' },
    loadChildren: () => import('./features/errors/errors.routes').then((m) => m.ERRORS_ROUTES),
  },
  {
    path: 'ki-coding',
    title: 'pages.ai',
    data: { ai: true, description: 'meta.ai' },
    children: [
      {
        path: '',
        loadComponent: () => import('./features/ai-coding/ai-coding').then((m) => m.AiCoding),
      },
      {
        path: 'befehle',
        data: { area: 'commands' },
        loadChildren: () =>
          import('./features/commands/commands.routes').then((m) => aiRoutes(m.COMMANDS_ROUTES)),
      },
      {
        path: 'grundlagen',
        data: { area: 'concepts' },
        loadChildren: () =>
          import('./features/concepts/concepts.routes').then((m) => aiRoutes(m.CONCEPTS_ROUTES)),
      },
      {
        path: 'anleitungen',
        data: { area: 'blueprints' },
        loadChildren: () =>
          import('./features/guides/guides.routes').then((m) => aiRoutes(m.GUIDES_ROUTES)),
      },
      {
        path: 'fehler',
        data: { area: 'debugging' },
        loadChildren: () =>
          import('./features/errors/errors.routes').then((m) => aiRoutes(m.ERRORS_ROUTES)),
      },
      { path: ':topic', canActivate: [aiTopicStart], children: [] },
    ],
  },
  {
    path: 'begriffe',
    title: 'pages.glossary',
    data: { description: 'meta.glossary' },
    loadComponent: () => import('./features/glossary/glossary').then((m) => m.Glossary),
  },
  {
    path: 'neu',
    title: 'pages.news',
    data: { description: 'meta.news' },
    loadComponent: () => import('./features/news/news').then((m) => m.News),
  },
  {
    path: 'anfrage',
    title: 'pages.request',
    data: { description: 'meta.request', robots: 'noindex', canonical: '/anfrage' },
    loadComponent: () => import('./features/request/request').then((m) => m.Request),
  },
  {
    path: 'profil',
    title: 'pages.profile',
    loadChildren: () => import('./features/profile/profile.routes').then((m) => m.PROFILE_ROUTES),
  },
  {
    path: 'einstellungen',
    title: 'pages.settings',
    loadComponent: () => import('./features/settings/settings').then((m) => m.Settings),
  },
  {
    path: 'mein-projekt',
    title: 'pages.myProject',
    loadComponent: () =>
      import('./features/my-project/project-access/project-access').then((m) => m.ProjectAccess),
    loadChildren: () =>
      import('./features/my-project/my-project.routes').then((m) => m.MY_PROJECT_ROUTES),
  },
  {
    path: 'faq',
    title: 'pages.faq',
    data: { description: 'meta.faq' },
    loadComponent: () => import('./features/faq/faq').then((m) => m.Faq),
  },
  {
    path: 'vscode-theme',
    title: 'pages.vscodeTheme',
    data: { description: 'meta.vscodeTheme' },
    loadComponent: () => import('./features/vscode-theme/vscode-theme').then((m) => m.VscodeTheme),
  },
  {
    path: 'impressum',
    title: 'pages.imprint',
    data: { description: 'meta.imprint' },
    loadComponent: () => import('./features/legal/imprint/imprint').then((m) => m.Imprint),
  },
  {
    path: 'datenschutz',
    title: 'pages.privacy',
    data: { description: 'meta.privacy' },
    loadComponent: () => import('./features/legal/privacy/privacy').then((m) => m.Privacy),
  },
  {
    path: 'passwort-zuruecksetzen',
    title: 'pages.resetPassword',
    loadComponent: () =>
      import('./features/auth/reset-password/reset-password').then((m) => m.ResetPassword),
  },
  {
    path: 'konto-aktivieren',
    title: 'pages.activateAccount',
    data: { link: 'activation' },
    loadComponent: () =>
      import('./features/auth/confirm-link/confirm-link').then((m) => m.ConfirmLink),
  },
  {
    path: 'email-bestaetigen',
    title: 'pages.confirmEmail',
    data: { link: 'email' },
    loadComponent: () =>
      import('./features/auth/confirm-link/confirm-link').then((m) => m.ConfirmLink),
  },
  {
    path: '**',
    title: 'pages.notFound',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
