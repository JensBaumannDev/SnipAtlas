import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AI_PATH } from '../../core/content/area-links';

interface FooterLink {
  path: string;
  label: string;
}

interface FooterColumn {
  id: string;
  title: string;
  links: readonly FooterLink[];
}

const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    id: 'lookup',
    title: 'footer.lookup',
    links: [
      { path: '/begriffe', label: 'nav.glossary' },
      { path: '/befehle', label: 'nav.commands' },
      { path: '/grundlagen', label: 'nav.concepts' },
      { path: '/fehler', label: 'nav.debugging' },
    ],
  },
  {
    id: 'learn',
    title: 'footer.learn',
    links: [
      { path: '/anleitungen', label: 'nav.blueprints' },
      { path: AI_PATH, label: 'nav.ai' },
      { path: '/mein-projekt', label: 'myProject.title' },
    ],
  },
  {
    id: 'account',
    title: 'footer.account',
    links: [
      { path: '/profil', label: 'pages.profile' },
      { path: '/einstellungen', label: 'nav.settings' },
    ],
  },
  {
    id: 'about',
    title: 'footer.about',
    links: [
      { path: '/faq', label: 'pages.faq' },
      { path: '/anfrage', label: 'pages.request' },
      { path: '/vscode-theme', label: 'footer.vscodeTheme' },
    ],
  },
];

@Component({
  imports: [RouterLink, TranslatePipe],
  selector: 'app-footer',
  styleUrl: './footer.scss',
  templateUrl: './footer.html',
})
export class Footer {
  protected readonly year = new Date().getFullYear();
  protected readonly columns = FOOTER_COLUMNS;
}
