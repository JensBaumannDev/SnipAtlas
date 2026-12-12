import { Roadmap, RoadmapBlock, StepRef } from '../models/roadmap';

export type ProjectKind = 'frontend' | 'backend' | 'both';

export function stepRefs(roadmap: Roadmap): StepRef[] {
  let number = 0;
  return roadmap.phases.flatMap((phase) =>
    phase.steps.map((step) => ({ phase, step, number: ++number })),
  );
}

export function stepKey(phase: string, step: string): string {
  return `${phase}--${step}`;
}

export function findStep(
  refs: readonly StepRef[],
  phase: string,
  step: string,
): StepRef | undefined {
  return refs.find((ref) => ref.phase.slug === phase && ref.step.slug === step);
}

export function kindOf(blocks: readonly RoadmapBlock[], chosen: readonly string[]): ProjectKind {
  const kinds = blocks.filter((block) => chosen.includes(block.slug)).map((block) => block.kind);
  if (kinds.includes('frontend') && kinds.includes('backend')) {
    return 'both';
  }
  return kinds.includes('backend') ? 'backend' : 'frontend';
}

export function allowedFor(block: RoadmapBlock, kind: ProjectKind): boolean {
  if (block.requirement === 'backend') {
    return kind !== 'frontend';
  }
  return block.requirement === 'no-backend' ? kind === 'frontend' : true;
}
