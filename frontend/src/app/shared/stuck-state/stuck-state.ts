import { DOCUMENT } from '@angular/common';
import { DestroyRef, Directive, ElementRef, afterNextRender, inject, signal } from '@angular/core';

@Directive({
  selector: '[appStuckState]',
  exportAs: 'stuckState',
})
export class StuckState {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);

  readonly stuck = signal(false);

  constructor() {
    afterNextRender(() => this.observe());
  }

  private observe(): void {
    const top = this.topbarHeight();
    const observer = new IntersectionObserver(
      ([entry]) =>
        this.stuck.set(entry.intersectionRatio < 1 && entry.boundingClientRect.top < top),
      { rootMargin: `-${top}px 0px 0px 0px`, threshold: [1] },
    );
    observer.observe(this.host);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  private topbarHeight(): number {
    const root = this.document.documentElement;
    const value = this.document.defaultView
      ?.getComputedStyle(root)
      .getPropertyValue('--topbar-actual-height');
    return parseFloat(value ?? '') || 0;
  }
}
