import { DOCUMENT, Service, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Observable, Subscription, combineLatest, map, of } from 'rxjs';

const APP_NAME = 'SnipAtlas';
const SITE_URL = 'https://snipatlas.jensbaumann.com';
const DEFAULT_DESCRIPTION = 'meta.default';

function deepestText(snapshot: RouterStateSnapshot, key: string): string | undefined {
  let route: ActivatedRouteSnapshot | null = snapshot.root;
  let text: string | undefined;
  while (route) {
    const value: unknown = route.data[key];
    text = typeof value === 'string' ? value : text;
    route = route.firstChild;
  }
  return text;
}

@Service()
export class PageMeta extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly translate = inject(TranslateService);
  private readonly document = inject(DOCUMENT);
  private subscription?: Subscription;

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.updateRobots(deepestText(snapshot, 'robots'));
    this.updateCanonical(deepestText(snapshot, 'canonical'));
    this.subscription?.unsubscribe();
    this.subscription = combineLatest([
      this.pageTitle(this.buildTitle(snapshot)),
      this.translate.stream(deepestText(snapshot, 'description') ?? DEFAULT_DESCRIPTION),
    ]).subscribe(([title, description]: [string, string]) => {
      this.title.setTitle(title);
      this.meta.updateTag({ name: 'description', content: description });
    });
  }

  private pageTitle(key: string | undefined): Observable<string> {
    if (!key) {
      return of(APP_NAME);
    }
    return this.translate.stream(key).pipe(map((text: string) => `${text} · ${APP_NAME}`));
  }

  private updateRobots(robots: string | undefined): void {
    if (robots) {
      this.meta.updateTag({ name: 'robots', content: robots });
    } else {
      this.meta.removeTag('name="robots"');
    }
  }

  private updateCanonical(path: string | undefined): void {
    this.document.head.querySelector('link[rel="canonical"]')?.remove();
    if (!path) {
      return;
    }
    const link = this.document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', `${SITE_URL}${path}`);
    this.document.head.appendChild(link);
  }
}
