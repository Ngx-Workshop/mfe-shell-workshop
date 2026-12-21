import { inject, provideEnvironmentInitializer } from '@angular/core';
import { ThemePickerService } from '@tmdjr/ngx-theme-picker';
import type { DocsSiteTheme } from '@tmdjr/ngx-theme-picker';

const workshopThemes: DocsSiteTheme[] = [
  {
    name: 'academy',
    displayName: 'Academy',
    color: '#2249ca',
    lightTheme: 'academy-light',
    darkTheme: 'academy-dark',
  },
  {
    name: 'rewind',
    displayName: 'Rewind',
    color: '#ff69ae',
    lightTheme: 'rewind-light',
    darkTheme: 'rewind-dark',
  },
];

// The shared picker normalizes storage in its constructor. Install this host's
// families before the first injection, even when no navigation is rendered.
export function provideWorkshopThemes() {
  return provideEnvironmentInitializer(() => {
    ThemePickerService.DEFAULT_THEME = 'academy';
    ThemePickerService.THEMES = workshopThemes;
    inject(ThemePickerService);
  });
}
