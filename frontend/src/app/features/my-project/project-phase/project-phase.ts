import { Component, computed, inject, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { findStep, stepKey } from '../../../core/content/roadmap-steps';
import { RoadmapPhase, StepRef } from '../../../core/models/roadmap';
import { ExpandedSet } from '../../../core/ui/expanded-set';
import { checkIcon, chevronDownIcon } from '../../../core/ui/icons';
import { MyProject } from '../../../core/user-data/my-project';
import { ProjectStepBody } from '../project-step-body/project-step-body';

@Component({
  imports: [LucideDynamicIcon, ProjectStepBody, TranslatePipe],
  selector: 'app-project-phase',
  styleUrl: './project-phase.scss',
  templateUrl: './project-phase.html',
})
export class ProjectPhase {
  readonly phase = input.required<RoadmapPhase>();
  readonly number = input.required<number>();
  readonly open = input(false);
  readonly refs = input.required<readonly StepRef[]>();
  readonly expanded = input.required<ExpandedSet>();

  protected readonly project = inject(MyProject);
  protected readonly checkIcon = checkIcon;
  protected readonly chevronDownIcon = chevronDownIcon;
  protected readonly stepKey = stepKey;

  protected readonly doneCount = computed(() => {
    const phase = this.phase();
    return phase.steps.filter((step) => this.project.isDone(phase.slug, step.slug)).length;
  });

  protected refOf(step: string): StepRef | undefined {
    return findStep(this.refs(), this.phase().slug, step);
  }
}
