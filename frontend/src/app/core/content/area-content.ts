import { Injector, Service, Signal, Type, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, combineLatest, from, map, switchMap } from 'rxjs';
import { NavArea } from './area-links';
import { CONTENT_AREAS, ContentArea, ContentIndex, mergeIndex } from './content-index';
import { DebugGuide } from '../models/debug-guide';
import { Topic } from '../models/topic';

const loadEntryApi = () => import('../api/entry-api').then((m) => m.EntryApi);
const loadConceptApi = () => import('../api/concept-api').then((m) => m.ConceptApi);
const loadBlueprintApi = () => import('../api/blueprint-api').then((m) => m.BlueprintApi);
const loadErrorApi = () => import('../api/error-api').then((m) => m.ErrorApi);
const loadDebugGuideApi = () => import('../api/debug-guide-api').then((m) => m.DebugGuideApi);

interface IndexSource {
  getIndex(): Observable<ContentIndex>;
}

interface TopicSource {
  getByTopic(topic: string): Observable<unknown>;
}

const INDEX_SOURCES: Record<ContentArea, readonly (() => Promise<Type<IndexSource>>)[]> = {
  commands: [loadEntryApi],
  concepts: [loadConceptApi],
  blueprints: [loadBlueprintApi],
  debugging: [loadErrorApi, loadDebugGuideApi],
};

const TOPIC_SOURCES: readonly (() => Promise<Type<TopicSource>>)[] = [
  loadEntryApi,
  loadConceptApi,
  loadErrorApi,
  loadDebugGuideApi,
];

function toWayTopic(guide: DebugGuide): Topic {
  return {
    slug: guide.slug,
    name: guide.label ?? guide.title,
    color: 'currentColor',
    subtopics: [],
  };
}

@Service()
export class AreaContent {
  private readonly injector = inject(Injector);
  private kindIndexes?: Signal<ContentIndex[]>;

  getIndex(area: NavArea): Observable<ContentIndex> {
    if (area === 'ai') {
      return this.getAiIndex();
    }
    const sources = INDEX_SOURCES[area].map((source) => this.load(source));
    return combineLatest(sources).pipe(map((indexes) => mergeIndex(...indexes)));
  }

  getKindIndexes(): Observable<ContentIndex[]> {
    return combineLatest(CONTENT_AREAS.map((kind) => this.getIndex(kind)));
  }

  kindIndexesSignal(): Signal<ContentIndex[]> {
    this.kindIndexes ??= toSignal(this.getKindIndexes(), {
      initialValue: [],
      injector: this.injector,
    });
    return this.kindIndexes;
  }

  prefetchTopic(topic: string): void {
    for (const source of TOPIC_SOURCES) {
      from(source())
        .pipe(switchMap((type) => this.injector.get(type).getByTopic(topic)))
        .subscribe();
    }
  }

  getDebugWays(): Observable<Topic[]> {
    return from(loadDebugGuideApi()).pipe(
      switchMap((type) => this.injector.get(type).getGeneral()),
      map((guides) => guides.map(toWayTopic)),
    );
  }

  private getAiIndex(): Observable<ContentIndex> {
    return this.getKindIndexes().pipe(map((indexes) => mergeIndex(...indexes)));
  }

  private load(source: () => Promise<Type<IndexSource>>): Observable<ContentIndex> {
    return from(source()).pipe(switchMap((type) => this.injector.get(type).getIndex()));
  }
}
