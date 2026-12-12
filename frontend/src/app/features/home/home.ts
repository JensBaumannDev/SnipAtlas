import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon, LucideIconData } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { map } from 'rxjs';
import { NewsApi } from '../../core/api/news-api';
import { AreaColumns } from '../../core/content/area-columns';
import { AREA_LINKS } from '../../core/content/area-links';
import { Topic } from '../../core/models/topic';
import {
  appWindowIcon,
  bellIcon,
  circleQuestionIcon,
  layersIcon,
  messageSquareIcon,
  serverIcon,
  sparklesIcon,
  starIcon,
  triangleAlertIcon,
} from '../../core/ui/icons';
import { MyProject } from '../../core/user-data/my-project';
import { ProjectDelete } from '../my-project/project-delete/project-delete';
import { SearchBox } from '../../shared/search-box/search-box';
import { AreaLinks } from '../../shared/area-links/area-links';
import { TopicLogo } from '../../shared/topic-logo/topic-logo';
import { GuideLink } from './guide-link/guide-link';

interface TeaserCard {
  key: string;
  path: string;
  icon: LucideIconData;
  area: string;
}

interface CloudWord {
  text: string;
  x: number;
  y: number;
  size: number;
  opacity: number;
}

const COMMANDS_LINK = AREA_LINKS[0];

const LOGO_TOPICS = ['git', 'npm', 'angular', 'react', 'python', 'django', 'docker', 'postgresql'];

const PROJECT_KINDS: readonly TeaserCard[] = [
  { key: 'frontend', path: '/mein-projekt', icon: appWindowIcon, area: 'commands' },
  { key: 'backend', path: '/mein-projekt', icon: serverIcon, area: 'guides' },
  { key: 'both', path: '/mein-projekt', icon: layersIcon, area: 'concepts' },
];

const HELP_CARDS: readonly TeaserCard[] = [
  { key: 'errors', path: '/fehler', icon: triangleAlertIcon, area: 'errors' },
  { key: 'ai', path: '/ki-coding', icon: sparklesIcon, area: 'ai' },
  { key: 'faq', path: '/faq', icon: circleQuestionIcon, area: 'commands' },
  { key: 'request', path: '/anfrage', icon: messageSquareIcon, area: 'guides' },
  { key: 'favorites', path: '/profil', icon: starIcon, area: 'concepts' },
  { key: 'news', path: '/neu', icon: bellIcon, area: 'glossary' },
];

const CLOUD_WORDS: readonly CloudWord[] = [
  { text: 'API', x: 6, y: 9, size: 28, opacity: 0.22 },
  { text: 'Middleware', x: 4, y: 30, size: 18, opacity: 0.12 },
  { text: 'Signal', x: 74, y: 10, size: 20, opacity: 0.16 },
  { text: 'Commit', x: 76, y: 30, size: 26, opacity: 0.2 },
  { text: 'Serializer', x: 12, y: 52, size: 22, opacity: 0.18 },
  { text: 'CORS', x: 38, y: 50, size: 36, opacity: 0.3 },
  { text: 'Dependency', x: 66, y: 53, size: 20, opacity: 0.14 },
  { text: 'Branch', x: 6, y: 68, size: 30, opacity: 0.24 },
  { text: 'Container', x: 30, y: 66, size: 18, opacity: 0.12 },
  { text: 'Migration', x: 52, y: 64, size: 26, opacity: 0.2 },
  { text: 'Endpoint', x: 74, y: 76, size: 22, opacity: 0.16 },
  { text: 'Router', x: 18, y: 82, size: 24, opacity: 0.18 },
  { text: 'DOM', x: 44, y: 80, size: 32, opacity: 0.26 },
  { text: 'Promise', x: 8, y: 92, size: 18, opacity: 0.1 },
  { text: 'Template', x: 50, y: 92, size: 18, opacity: 0.12 },
];

@Component({
  imports: [
    AreaLinks,
    GuideLink,
    LucideDynamicIcon,
    ProjectDelete,
    RouterLink,
    SearchBox,
    TopicLogo,
    TranslatePipe,
  ],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {
  private readonly searchBox = viewChild.required(SearchBox);

  protected readonly myProject = inject(MyProject);
  protected readonly chips = ['git stash', 'CORS', 'migrate', 'venv', 'Signal'];
  protected readonly helpCards = HELP_CARDS;
  protected readonly words = CLOUD_WORDS;
  protected readonly latestNews = toSignal(
    inject(NewsApi)
      .getAll()
      .pipe(map((items) => items[0])),
  );
  private readonly commands = new AreaColumns(signal(COMMANDS_LINK));
  protected readonly commandsPath = COMMANDS_LINK.path;
  protected readonly logoTopics = computed(() =>
    pickLogoTopics(this.commands.columns().flatMap((column) => column.topics)),
  );
  protected readonly projectKinds = PROJECT_KINDS;

  protected search(text: string): void {
    this.searchBox().search(text);
  }
}

function pickLogoTopics(topics: Topic[]): Topic[] {
  const preferred = LOGO_TOPICS.flatMap((slug) => topics.filter((topic) => topic.slug === slug));
  const others = topics.filter((topic) => !LOGO_TOPICS.includes(topic.slug));
  return [...preferred, ...others].slice(0, LOGO_TOPICS.length);
}
