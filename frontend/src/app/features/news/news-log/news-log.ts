import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { NewsItem } from '../../../core/models/news';
import { ContentPaths } from '../../../core/content/content-paths';

const FRESH_DAYS = 14;
const DAY = 24 * 60 * 60 * 1000;

@Component({
  imports: [DatePipe, RouterLink, TranslatePipe],
  selector: 'app-news-log',
  styleUrl: './news-log.scss',
  templateUrl: './news-log.html',
})
export class NewsLog {
  private readonly paths = inject(ContentPaths);

  readonly items = input.required<NewsItem[]>();

  protected readonly rows = computed(() => {
    const freshSince = Date.now() - FRESH_DAYS * DAY;
    return this.items().map((item) => ({
      ...item,
      link: this.paths.areaLink(item.link),
      fresh: new Date(item.date).getTime() >= freshSince,
    }));
  });
}
