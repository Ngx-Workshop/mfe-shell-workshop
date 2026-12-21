import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ThemePickerService } from '@tmdjr/ngx-theme-picker';
import { provideWorkshopThemes } from './workshop-themes';

describe('Workshop picker bootstrap', () => {
  const familyKey = ThemePickerService.THEME_STRORAGE_KEY;
  const darkKey = ThemePickerService.DARK_MODE_STRORAGE_KEY;
  const originalThemes = ThemePickerService.THEMES;
  const originalDefault = ThemePickerService.DEFAULT_THEME;
  let family: string | null;
  let mode: string | null;
  let attribute: string | null;

  function configure() {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideWorkshopThemes(),
      ],
    });
    return TestBed.inject(ThemePickerService);
  }

  beforeEach(() => {
    family = localStorage.getItem(familyKey);
    mode = localStorage.getItem(darkKey);
    attribute =
      document.documentElement.getAttribute('data-ngx-theme');
    localStorage.removeItem(familyKey);
    localStorage.removeItem(darkKey);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    ThemePickerService.THEMES = originalThemes;
    ThemePickerService.DEFAULT_THEME = originalDefault;
    if (family === null) localStorage.removeItem(familyKey);
    else localStorage.setItem(familyKey, family);
    if (mode === null) localStorage.removeItem(darkKey);
    else localStorage.setItem(darkKey, mode);
    if (attribute === null)
      document.documentElement.removeAttribute('data-ngx-theme');
    else
      document.documentElement.setAttribute(
        'data-ngx-theme',
        attribute
      );
  });

  it('starts in Academy Light and responds to the shared menu signals', () => {
    const picker = configure();
    expect(
      ThemePickerService.THEMES.map((theme) => theme.name)
    ).toEqual(['academy', 'rewind']);
    expect(document.documentElement.dataset['ngxTheme']).toBe(
      'academy-light'
    );
    for (const name of ['rewind', 'academy']) {
      for (const dark of [true, false]) {
        picker.userSelectedTheme.set(name);
        picker.darkMode.set(dark);
        TestBed.tick();
        const expected = name + (dark ? '-dark' : '-light');
        expect(picker.activeTheme()).toBe(expected);
        expect(document.documentElement.dataset['ngxTheme']).toBe(
          expected
        );
        expect(localStorage.getItem(familyKey)).toBe(name);
        expect(localStorage.getItem(darkKey)).toBe(String(dark));
      }
    }
  });

  it('restores Rewind before remotes render', () => {
    localStorage.setItem(familyKey, 'rewind');
    localStorage.setItem(darkKey, 'true');
    expect(configure().currentTheme()).toBe('rewind');
    expect(document.documentElement.dataset['ngxTheme']).toBe(
      'rewind-dark'
    );
  });

  it('migrates an older palette without losing dark mode', () => {
    localStorage.setItem(familyKey, 'amber');
    localStorage.setItem(darkKey, 'true');
    expect(configure().activeTheme()).toBe('academy-dark');
    expect(localStorage.getItem(familyKey)).toBe('academy');
    expect(localStorage.getItem(darkKey)).toBe('true');
  });
});
