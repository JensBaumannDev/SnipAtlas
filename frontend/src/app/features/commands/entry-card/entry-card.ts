import { Component, computed, inject, input, model } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Entry } from '../../../core/models/entry';
import { resolveOsCode } from '../../../core/content/os-code';
import { Preferences } from '../../../core/user-data/preferences';
import { ContentPaths } from '../../../core/content/content-paths';
import { CodeBlock } from '../../../shared/code-block/code-block';
import { Disclosure } from '../../../shared/disclosure/disclosure';
import { ItemLinks } from '../../../shared/item-links/item-links';
import { TermText } from '../../../shared/term-text/term-text';
import { FavoriteStar } from '../favorite-star/favorite-star';

@Component({
  imports: [CodeBlock, Disclosure, FavoriteStar, ItemLinks, TermText, TranslatePipe],
  selector: 'app-entry-card',
  styleUrl: './entry-card.scss',
  templateUrl: './entry-card.html',
})
export class EntryCard {
  private readonly paths = inject(ContentPaths);
  private readonly os = inject(Preferences).os;

  readonly entry = input.required<Entry>();
  readonly level = input<2 | 3>(3);
  readonly expanded = model(false);

  protected readonly resolved = computed(() => resolveOsCode(this.entry().code, this.os()));
  protected readonly link = computed(() => {
    const { topic, subtopic, slug } = this.entry();
    return this.paths.link('commands', topic, subtopic, slug);
  });
}
