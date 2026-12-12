import { ViewportScroller } from '@angular/common';
import {
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { filter, map } from 'rxjs';
import { searchIcon } from '../../core/ui/icons';
import { LoginDialog } from '../../core/auth/login-dialog';
import { Session } from '../../core/auth/session';
import { SearchBox } from '../../shared/search-box/search-box';
import { MainNav } from '../main-nav/main-nav';
import { UserMenu } from '../user-menu/user-menu';

const SCROLL_GAP = 16;

@Component({
  imports: [
    MainNav,
    RouterLink,
    RouterLinkActive,
    SearchBox,
    TranslatePipe,
    UserMenu,
    LucideDynamicIcon,
  ],
  selector: 'app-topbar',
  styleUrl: './topbar.scss',
  templateUrl: './topbar.html',
  host: {
    '(document:keydown)': 'onShortcut($event)',
    '(keydown.escape)': 'onEscape($event)',
  },
})
export class Topbar {
  private readonly injector = inject(Injector);
  private readonly loginDialog = inject(LoginDialog);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly loginButton = viewChild<ElementRef<HTMLButtonElement>>('loginButton');
  private readonly searchToggle = viewChild<ElementRef<HTMLButtonElement>>('searchToggle');
  private readonly searchBox = viewChild(SearchBox);
  private readonly userMenu = viewChild(UserMenu);

  protected readonly session = inject(Session);
  protected readonly searchIcon = searchIcon;
  protected readonly searchOpen = signal(false);
  protected readonly isHome = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url.split(/[?#]/)[0] === '/'),
    ),
    { initialValue: inject(DOCUMENT).defaultView?.location.pathname === '/' },
  );

  constructor() {
    inject(ViewportScroller).setOffset(() => [0, this.host.offsetHeight + SCROLL_GAP]);
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.searchOpen.set(false));
    this.trackHeight(inject(DestroyRef));
  }

  protected toggleSearch(): void {
    if (this.searchOpen()) {
      this.searchOpen.set(false);
    } else {
      this.openSearch();
    }
  }

  protected onShortcut(event: KeyboardEvent): void {
    if (!this.isHome() && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.openSearch();
    }
  }

  protected onEscape(event: Event): void {
    if (this.searchOpen() && !event.defaultPrevented) {
      this.searchOpen.set(false);
      this.searchToggle()?.nativeElement.focus();
    }
  }

  protected async openLogin(): Promise<void> {
    const dialogRef = await this.loginDialog.open();
    dialogRef.closed.subscribe(() =>
      afterNextRender(() => this.userMenu()?.focus(), { injector: this.injector }),
    );
  }

  protected onLogout(): void {
    afterNextRender(() => this.loginButton()?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  private openSearch(): void {
    this.searchOpen.set(true);
    afterNextRender(() => this.searchBox()?.focus(), { injector: this.injector });
  }

  private trackHeight(destroyRef: DestroyRef): void {
    afterNextRender(() => {
      const root = this.host.ownerDocument.documentElement;
      const update = () =>
        root.style.setProperty('--topbar-actual-height', `${this.host.offsetHeight}px`);
      update();
      const observer = new ResizeObserver(update);
      observer.observe(this.host);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
