import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { shieldCheckIcon } from '../../../core/ui/icons';

@Component({
  imports: [LucideDynamicIcon, RouterLink, TranslatePipe],
  selector: 'app-privacy',
  styleUrl: './privacy.scss',
  templateUrl: './privacy.html',
})
export class Privacy {
  protected readonly headerIcon = shieldCheckIcon;

  protected readonly logItems = ['ip', 'time', 'request', 'status', 'referrer', 'browser'];
  protected readonly storageItems = ['os', 'language'];
  protected readonly accountItems = [
    'login',
    'favorites',
    'progress',
    'project',
    'settings',
    'requests',
  ];
  protected readonly rightItems = [
    'access',
    'rectification',
    'erasure',
    'restriction',
    'portability',
    'objection',
    'withdrawal',
    'complaint',
  ];
}
