import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { NewsApi } from '../../core/api/news-api';
import { bellIcon } from '../../core/ui/icons';
import { NewsLog } from './news-log/news-log';

@Component({
  imports: [NewsLog, TranslatePipe, LucideDynamicIcon],
  selector: 'app-news',
  styleUrl: './news.scss',
  templateUrl: './news.html',
})
export class News {
  protected readonly bellIcon = bellIcon;
  protected readonly items = toSignal(inject(NewsApi).getAll(), { initialValue: [] });
}
