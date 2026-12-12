import { Component, RESPONSE_INIT, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { AreaLinks } from '../../shared/area-links/area-links';
import { compassIcon } from '../../core/ui/icons';

@Component({
  imports: [LucideDynamicIcon, AreaLinks, RouterLink, TranslatePipe],
  selector: 'app-not-found',
  styleUrl: './not-found.scss',
  templateUrl: './not-found.html',
})
export class NotFound {
  protected readonly headerIcon = compassIcon;

  constructor() {
    const response = inject(RESPONSE_INIT, { optional: true });
    if (response) {
      response.status = 404;
    }
  }
}
