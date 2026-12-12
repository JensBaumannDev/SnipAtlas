import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ContentPaths } from '../../../core/content/content-paths';
import { resolveOsCode } from '../../../core/content/os-code';
import { ConceptLink, ErrorLink, StepRef } from '../../../core/models/roadmap';
import { MyProject } from '../../../core/user-data/my-project';
import { Preferences } from '../../../core/user-data/preferences';
import { CodeBlock } from '../../../shared/code-block/code-block';
import { Note } from '../../../shared/note/note';
import { ProjectTextPipe } from '../../../shared/project-text/project-text';
import { TermText } from '../../../shared/term-text/term-text';
import { ProjectTree } from '../project-tree/project-tree';

const NOTE_MAX_LENGTH = 2000;

@Component({
  imports: [
    CodeBlock,
    Note,
    ProjectTextPipe,
    ProjectTree,
    ReactiveFormsModule,
    RouterLink,
    TermText,
    TranslatePipe,
  ],
  selector: 'app-project-step-body',
  styleUrl: './project-step-body.scss',
  templateUrl: './project-step-body.html',
})
export class ProjectStepBody {
  private readonly os = inject(Preferences).os;
  private readonly paths = inject(ContentPaths);
  private readonly project = inject(MyProject);

  readonly ref = input.required<StepRef>();
  readonly key = input.required<string>();

  protected readonly noteMaxLength = NOTE_MAX_LENGTH;
  protected readonly note = new FormControl('', {
    nonNullable: true,
    validators: [Validators.maxLength(NOTE_MAX_LENGTH)],
  });
  protected readonly noteSaved = signal(false);

  protected readonly codes = computed(() =>
    this.ref().step.code.map((code) => ({ ...code, ...resolveOsCode(code.code, this.os()) })),
  );

  constructor() {
    effect(() => {
      const { phase, step } = this.ref();
      const text = this.project.note(phase.slug, step.slug);
      untracked(() => this.resetNote(text));
    });
  }

  protected saveNote(): void {
    if (this.note.invalid) {
      return;
    }
    const { phase, step } = this.ref();
    this.project.saveNote(phase.slug, step.slug, this.note.value).subscribe({
      next: () => this.noteSaved.set(true),
      error: () => undefined,
    });
  }

  protected errorLink(error: ErrorLink): string[] {
    return this.paths.link('debugging', error.topic, error.slug);
  }

  protected conceptLink(concept: ConceptLink): string[] {
    return this.paths.link('concepts', concept.topic, concept.subtopic, concept.slug);
  }

  private resetNote(text: string): void {
    this.note.setValue(text);
    this.noteSaved.set(false);
  }
}
