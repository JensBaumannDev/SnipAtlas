import { Component, inject, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { LoginDialog } from '../../core/auth/login-dialog';
import { settingsIcon } from '../../core/ui/icons';
import {
  AccentTheme,
  LanguageMode,
  OperatingSystem,
  Preferences,
} from '../../core/user-data/preferences';
import { Session } from '../../core/auth/session';

interface Option<T> {
  value: T;
  label: string;
}

@Component({
  imports: [TranslatePipe, LucideDynamicIcon],
  selector: 'app-settings',
  styleUrl: './settings.scss',
  templateUrl: './settings.html',
})
export class Settings {
  readonly embedded = input(false);

  protected readonly preferences = inject(Preferences);
  protected readonly session = inject(Session);
  protected readonly settingsIcon = settingsIcon;
  private readonly loginDialog = inject(LoginDialog);

  protected readonly accentOptions: Option<AccentTheme>[] = [
    { value: 'blue', label: 'settings.accentBlue' },
    { value: 'teal', label: 'settings.accentTeal' },
    { value: 'raspberry', label: 'settings.accentRaspberry' },
    { value: 'fuchsia', label: 'settings.accentFuchsia' },
  ];

  protected readonly osOptions: Option<OperatingSystem>[] = [
    { value: 'win', label: 'settings.osWin' },
    { value: 'unix', label: 'settings.osUnix' },
  ];

  protected readonly languageOptions: Option<LanguageMode>[] = [
    { value: 'auto', label: 'settings.languageAuto' },
    { value: 'de', label: 'settings.languageDe' },
    { value: 'en', label: 'settings.languageEn' },
  ];

  protected openLogin(): void {
    void this.loginDialog.open();
  }
}
