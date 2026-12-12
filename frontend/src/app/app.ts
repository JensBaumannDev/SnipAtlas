import { Component, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ServerStatus } from './core/http/server-status';
import { Footer } from './layout/footer/footer';
import { Topbar } from './layout/topbar/topbar';
import { Note } from './shared/note/note';
import { Notification } from './layout/notification/notification';
import { Session } from './core/auth/session';
import { Notifications } from './core/ui/notifications';

@Component({
  imports: [RouterOutlet, Topbar, Footer, Note, Notification, TranslatePipe],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly serverStatus = inject(ServerStatus);

  constructor() {
    const session = inject(Session);
    const notifications = inject(Notifications);
    effect(() => {
      const event = session.authEvent();
      if (event === 'login') {
        notifications.show('notifications.signedIn');
      } else if (event === 'logout') {
        notifications.show('notifications.signedOut');
      }
    });
  }
}
