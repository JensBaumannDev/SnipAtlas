import { DOCUMENT, Service, inject } from '@angular/core';

const KEY = 'snipatlas.requestReference';

@Service()
export class RequestReference {
  private readonly window = inject(DOCUMENT).defaultView;

  read(): string | null {
    try {
      return this.window?.sessionStorage.getItem(KEY) ?? null;
    } catch {
      return null;
    }
  }

  remember(reference: string): void {
    try {
      this.window?.sessionStorage.setItem(KEY, reference);
    } catch {
      return;
    }
  }

  forget(): void {
    try {
      this.window?.sessionStorage.removeItem(KEY);
    } catch {
      return;
    }
  }
}
