import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon, LucideIconData } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import {
  bookAIcon,
  bookTextIcon,
  botIcon,
  routeIcon,
  terminalIcon,
  triangleAlertIcon,
} from '../../core/ui/icons';

interface Area {
  path: string;
  label: string;
  description: string;
  icon: LucideIconData;
  color: string;
}

const AREAS: Area[] = [
  {
    path: '/befehle',
    label: 'nav.commands',
    description: 'home.areas.commands',
    icon: terminalIcon,
    color: 'commands',
  },
  {
    path: '/grundlagen',
    label: 'nav.concepts',
    description: 'home.areas.concepts',
    icon: bookTextIcon,
    color: 'concepts',
  },
  {
    path: '/anleitungen',
    label: 'nav.blueprints',
    description: 'home.areas.blueprints',
    icon: routeIcon,
    color: 'blueprints',
  },
  {
    path: '/fehler',
    label: 'nav.debugging',
    description: 'home.areas.debugging',
    icon: triangleAlertIcon,
    color: 'debugging',
  },
  {
    path: '/begriffe',
    label: 'nav.glossary',
    description: 'home.areas.glossary',
    icon: bookAIcon,
    color: 'glossary',
  },
  {
    path: '/ki-coding',
    label: 'nav.ai',
    description: 'home.areas.ai',
    icon: botIcon,
    color: 'ai',
  },
];

@Component({
  imports: [RouterLink, TranslatePipe, LucideDynamicIcon],
  selector: 'app-area-links',
  styleUrl: './area-links.scss',
  templateUrl: './area-links.html',
})
export class AreaLinks {
  protected readonly areas = AREAS;
}
