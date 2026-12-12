import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon, LucideIconData } from '@lucide/angular';
import { Topic } from '../../core/models/topic';
import { TopicLogo } from '../topic-logo/topic-logo';

@Component({
  imports: [LucideDynamicIcon, RouterLink, TopicLogo],
  selector: 'app-topic-header',
  styleUrl: './topic-header.scss',
  templateUrl: './topic-header.html',
})
export class TopicHeader {
  readonly topic = input<Topic>();
  readonly icon = input<LucideIconData>();
  readonly iconTone = input<string>();
  readonly heading = input.required<string>();
  readonly parentLabel = input<string>();
  readonly parentLink = input<string | string[]>();
}
