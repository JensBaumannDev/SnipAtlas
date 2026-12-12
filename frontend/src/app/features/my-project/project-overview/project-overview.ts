import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  Component,
  Injector,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { stepKey } from '../../../core/content/roadmap-steps';
import { StepRef } from '../../../core/models/roadmap';
import { ExpandedSet } from '../../../core/ui/expanded-set';
import { routeIcon } from '../../../core/ui/icons';
import { ProjectValues } from '../../../core/user-data/project-values';
import { ProgressBar } from '../../../shared/progress-bar/progress-bar';
import { StuckState } from '../../../shared/stuck-state/stuck-state';
import { ProjectNavigation } from '../project-navigation/project-navigation';
import { ProjectPhase } from '../project-phase/project-phase';
import { injectRoadmap } from '../roadmap-state';

@Component({
  imports: [
    LucideDynamicIcon,
    ProgressBar,
    ProjectNavigation,
    ProjectPhase,
    RouterLink,
    StuckState,
    TranslatePipe,
  ],
  selector: 'app-project-overview',
  styleUrl: './project-overview.scss',
  templateUrl: './project-overview.html',
})
export class ProjectOverview {
  private readonly projectValues = inject(ProjectValues).values;
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly fragment = toSignal(inject(ActivatedRoute).fragment);
  protected readonly state = injectRoadmap();
  protected readonly project = this.state.project;
  protected readonly roadmap = this.state.resource.value;
  protected readonly routeIcon = routeIcon;
  protected readonly stepKey = stepKey;
  protected readonly expanded = new ExpandedSet();

  protected readonly doneCount = computed(
    () =>
      this.state.refs().filter((ref) => this.project.isDone(ref.phase.slug, ref.step.slug)).length,
  );
  protected readonly next = computed(() =>
    this.state.refs().find((ref) => !this.project.isDone(ref.phase.slug, ref.step.slug)),
  );
  private readonly linked = computed(() =>
    this.state.refs().find((ref) => stepKey(ref.phase.slug, ref.step.slug) === this.fragment()),
  );
  protected readonly openPhase = computed(
    () => this.linked()?.phase.slug ?? this.next()?.phase.slug,
  );
  protected readonly meta = computed(() => {
    const name = this.projectValues().project?.trim();
    const stack = this.state.chosenNames().join(' · ');
    return name ? `${name} · ${stack}` : stack;
  });

  constructor() {
    redirectWithoutChoice(this.project);
    effect(() => {
      const ref = this.linked();
      if (ref) {
        untracked(() => this.reveal(ref));
      }
    });
  }

  private reveal(ref: StepRef): void {
    const key = stepKey(ref.phase.slug, ref.step.slug);
    this.expanded.set(key, true);
    afterNextRender(() => this.document.getElementById(key)?.scrollIntoView(), {
      injector: this.injector,
    });
  }
}

function redirectWithoutChoice(project: ReturnType<typeof injectRoadmap>['project']): void {
  const router = inject(Router);
  const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  effect(() => {
    if (isBrowser && project.ready() && !project.blocks().length) {
      untracked(() => void router.navigate(['/mein-projekt/neu'], { replaceUrl: true }));
    }
  });
}
