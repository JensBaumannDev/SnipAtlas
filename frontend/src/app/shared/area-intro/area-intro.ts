import { Component, input } from '@angular/core';
import { LucideDynamicIcon, LucideIconData } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { SearchBox } from '../search-box/search-box';

@Component({
  imports: [SearchBox, TranslatePipe, LucideDynamicIcon],
  selector: 'app-area-intro',
  styleUrl: './area-intro.scss',
  templateUrl: './area-intro.html',
})
export class AreaIntro {
  readonly area = input.required<string>();
  readonly icon = input.required<LucideIconData>();
  readonly heading = input.required<string>();
  readonly lead = input.required<string>();
  readonly summary = input<string>();
}
