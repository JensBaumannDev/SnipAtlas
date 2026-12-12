import { Component, inject } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { Notifications } from '../../core/ui/notifications';
import { paletteIcon } from '../../core/ui/icons';

@Component({
  imports: [LucideDynamicIcon, TranslatePipe],
  selector: 'app-vscode-theme',
  styleUrl: './vscode-theme.scss',
  templateUrl: './vscode-theme.html',
})
export class VscodeTheme {
  protected readonly headerIcon = paletteIcon;

  private readonly notifications = inject(Notifications);

  protected downloaded(): void {
    this.notifications.show('notifications.downloaded');
  }
}
