import { Component, computed, inject, input } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { DebugGuideApi } from '../../core/api/debug-guide-api';
import { ErrorApi } from '../../core/api/error-api';
import { triangleAlertIcon } from '../../core/ui/icons';
import { ExpandedSet } from '../../core/ui/expanded-set';
import { injectTopic } from '../../core/content/topic-resource';
import { ContentPaths } from '../../core/content/content-paths';
import { AreaInfo } from '../../shared/area-info/area-info';
import { AreaIntro } from '../../shared/area-intro/area-intro';
import { AreaTopics } from '../../shared/area-topics/area-topics';
import { TopicHeader } from '../../shared/topic-header/topic-header';
import { KindTabs } from '../../shared/kind-tabs/kind-tabs';
import { DebugGuideCard } from './debug-guide-card/debug-guide-card';
import { ErrorCard } from './error-card/error-card';

@Component({
  imports: [
    AreaInfo,
    AreaIntro,
    AreaTopics,
    DebugGuideCard,
    ErrorCard,
    KindTabs,
    TopicHeader,
    TranslatePipe,
  ],
  selector: 'app-errors',
  styleUrl: './errors.scss',
  templateUrl: './errors.html',
})
export class Errors {
  protected readonly paths = inject(ContentPaths);
  private readonly errorApi = inject(ErrorApi);
  private readonly debugGuideApi = inject(DebugGuideApi);

  readonly topic = input<string>();

  protected readonly icon = triangleAlertIcon;
  protected readonly infoSections = ['message', 'start', 'stuck'];
  protected readonly summary = toSignal(this.errorApi.getSummary(), {
    initialValue: { entries: 0, topics: 0 },
  });

  protected readonly errors = rxResource({
    params: () => this.topic(),
    stream: ({ params }) => this.errorApi.getByTopic(params),
    defaultValue: [],
  });

  protected readonly topicGuides = rxResource({
    params: () => this.topic(),
    stream: ({ params }) => this.debugGuideApi.getByTopic(params),
    defaultValue: [],
  });

  protected readonly currentTopic = injectTopic(this.topic);

  protected readonly expanded = new ExpandedSet();
  private readonly errorSlugs = computed(() => this.errors.value().map((error) => error.slug));
  protected readonly allExpanded = computed(() => this.expanded.hasAll(this.errorSlugs()));

  protected toggleAll(): void {
    this.expanded.setAll(this.errorSlugs(), !this.allExpanded());
  }
}
