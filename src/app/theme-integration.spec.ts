import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OVERLAY_DEFAULT_CONFIG } from '@angular/cdk/overlay';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { NgxPanel } from '@tmdjr/ngx-workshop-design-system';

@Component({
  imports: [MatButtonModule, MatSelectModule, NgxPanel],
  template: `
    <div class="ngx-legacy-theme">
      <h2 class="legacy-heading">Unmigrated heading</h2>
      <div class="legacy-box">Legacy geometry</div>
      <button mat-flat-button class="legacy">Unmigrated remote</button>
      <mat-form-field>
        <mat-label>Legacy language</mat-label>
        <mat-select class="legacy-select" value="javascript">
          <mat-option value="javascript">JavaScript</mat-option>
        </mat-select>
      </mat-form-field>
    </div>
    <div class="ngx-learner-theme">
      <div class="ngx-design-system">
        <ngx-panel heading="Federated lab" background="solid">
          <button mat-flat-button class="migrated">Submit solution</button>
          <mat-form-field>
            <mat-label>Language</mat-label>
            <mat-select value="javascript" panelClass="ngx-design-system-overlay ngx-select-panel">
              <mat-option value="javascript">JavaScript</mat-option>
              <mat-option value="typescript">TypeScript</mat-option>
            </mat-select>
          </mat-form-field>
        </ngx-panel>
      </div>
    </div>`,
    styles: '.legacy-box { width: 120px; padding: 10px; }',
})
class FederatedLabTheme {}

@Component({
  imports: [MatDialogModule],
  template: '<h2 mat-dialog-title>Lab dialog</h2><mat-dialog-content>Inherited theme</mat-dialog-content>',
})
class LabDialog {}

describe('Scoped learner theme ownership', () => {
  let previousTheme: string | null;
  let legacyBody: boolean;
  // Expectations are from the installed 21.0.13 public theme Sass, not the adapter.
  const themes = [
    ['academy-light', 'light', '#2249ca'], ['academy-dark', 'dark', '#a3c3ff'],
    ['rewind-light', 'light', '#5627ca'], ['rewind-dark', 'dark', '#ff77b8'],
    ['neon', 'dark', '#27f5ef'], ['light', 'light', '#006b70'],
    ['neutral', 'dark', '#b6c8e0'],
    ['amber-light', 'light', '#8a5200'], ['amber', 'dark', '#ffb547'],
    ['teal-light', 'light', '#006e70'], ['teal-dark', 'dark', '#24d6ce'],
    ['nasa-light', 'light', '#0032a0'], ['nasa-dark', 'dark', '#92b9ff'],
    ['reeses-light', 'light', '#a83e00'], ['reeses-dark', 'dark', '#ff5d00'],
  ];

  beforeEach(() => {
    previousTheme = document.documentElement.getAttribute('data-ngx-theme');
    legacyBody = document.body.classList.contains('ngx-legacy-theme');
    document.body.classList.add('ngx-legacy-theme');
    TestBed.configureTestingModule({
      imports: [FederatedLabTheme, LabDialog],
      providers: [
        provideZonelessChangeDetection(),
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    if (!legacyBody) document.body.classList.remove('ngx-legacy-theme');
    if (previousTheme === null) document.documentElement.removeAttribute('data-ngx-theme');
    else document.documentElement.setAttribute('data-ngx-theme', previousTheme);
  });

  it('resolves inherited colors before applying scoped Material roles without changing legacy controls', () => {
    const fixture = TestBed.createComponent(FederatedLabTheme);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const legacy = host.querySelector('.legacy')!;
    const original = getComputedStyle(legacy).backgroundColor;
    for (const [theme, scheme, expectedPrimary] of themes) {
      document.documentElement.setAttribute('data-ngx-theme', theme);
      const outer = getComputedStyle(host.querySelector('.ngx-learner-theme')!);
      const inner = getComputedStyle(host.querySelector('.ngx-design-system')!);
      const primary = outer.getPropertyValue('--ngx-color-primary').trim();
      expect(primary).not.toBe('');
      expect(primary).toBe(expectedPrimary);
      expect(inner.getPropertyValue('--mat-sys-primary').trim()).toBe(primary);
      expect(inner.getPropertyValue('--mat-sys-on-surface').trim())
        .toBe(outer.getPropertyValue('--ngx-color-text').trim());
      expect(getComputedStyle(host.querySelector('.migrated')!).colorScheme).toBe(scheme);
      expect(getComputedStyle(legacy).backgroundColor).toBe(original);
      expect(getComputedStyle(legacy).getPropertyValue('--mat-sys-primary').trim()).toBe('#005cbb');
      expect(getComputedStyle(legacy).colorScheme).toBe('light');
      expect(getComputedStyle(host.querySelector('.legacy-heading')!).fontFamily).toContain('Roboto');
      expect(getComputedStyle(host.querySelector('.legacy-box')!).boxSizing).toBe('content-box');
      expect(host.querySelector('.legacy-box')!.getBoundingClientRect().width).toBe(140);
    }
  });

  it('uses the learner action fill and text contrast roles inside adopted surfaces', () => {
    const fixture = TestBed.createComponent(FederatedLabTheme);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('.migrated');
    for (const [theme, fill, ink, font] of [
      ['academy-light', 'rgb(34, 73, 202)', 'rgb(255, 255, 255)', 'Inter'],
      ['academy-dark', 'rgb(163, 195, 255)', 'rgb(16, 34, 73)', 'Inter'],
      ['rewind-light', 'rgb(255, 105, 174)', 'rgb(32, 23, 73)', 'Space Grotesk'],
      ['rewind-dark', 'rgb(255, 119, 184)', 'rgb(33, 23, 68)', 'Space Grotesk'],
    ]) {
      document.documentElement.setAttribute('data-ngx-theme', theme);
      const styles = getComputedStyle(button);
      expect(styles.backgroundColor).withContext(theme).toBe(fill);
      expect(styles.color).withContext(theme).toBe(ink);
      expect(styles.fontFamily).withContext(theme).toContain(font);
    }
  });

  it('registers and loads the released embedded font without a network substitute', async () => {
    expect(Array.from(document.fonts).some(face => face.family.replace(/['"]/g, '') === 'DM Mono')).toBeTrue();
    const faces = await document.fonts.load('400 12px "DM Mono"');
    expect(faces.length).toBeGreaterThan(0);
    expect(faces.every(face => face.status === 'loaded')).toBeTrue();
  });

  it('owns learner and marked panel schemes without the optional relational enhancement', async () => {
    const removed: { parent: CSSStyleSheet | CSSGroupingRule; index: number; text: string }[] = [];
    const removeEnhancement = (parent: CSSStyleSheet | CSSGroupingRule) => {
      for (let index = parent.cssRules.length - 1; index >= 0; index--) {
        const rule = parent.cssRules[index];
        if (rule instanceof CSSSupportsRule && rule.conditionText === 'selector(:has(*))') {
          removed.push({ parent, index, text: rule.cssText });
          parent.deleteRule(index);
        } else if (rule instanceof CSSGroupingRule) {
          removeEnhancement(rule);
        }
      }
    };
    try {
      for (const sheet of Array.from(document.styleSheets)) removeEnhancement(sheet);
      expect(removed.length).toBeGreaterThan(0);
      const fixture = TestBed.createComponent(FederatedLabTheme);
      fixture.detectChanges();
      await fixture.whenStable();
      const select = fixture.debugElement.queryAll(By.directive(MatSelect))[1].componentInstance as MatSelect;
      for (const [theme, scheme, primary] of themes) {
        document.documentElement.setAttribute('data-ngx-theme', theme);
        expect(getComputedStyle(fixture.nativeElement.querySelector('.ngx-learner-theme')).colorScheme).toBe(scheme);
        select.open();
        fixture.detectChanges();
        await fixture.whenStable();
        const panel = getComputedStyle(select.panel.nativeElement);
        expect(panel.colorScheme).toBe(scheme);
        expect(panel.getPropertyValue('--mat-sys-primary').trim()).toBe(primary);
        select.close();
        fixture.detectChanges();
        await fixture.whenStable();
      }
    } finally {
      for (const { parent, index, text } of removed.reverse()) parent.insertRule(text, index);
    }
  });

  for (const mode of ['default', 'detached'] as const) {
  it(`keeps marked ${mode} selects/dialogs on the learner scheme and leaves dismissal backdrops transparent`, async () => {
    if (mode === 'detached') {
      TestBed.overrideProvider(OVERLAY_DEFAULT_CONFIG, { useValue: { usePopover: false } });
    }
    const fixture = TestBed.createComponent(FederatedLabTheme);
    fixture.detectChanges();
    await fixture.whenStable();
    const selects = fixture.debugElement.queryAll(By.directive(MatSelect));
    const legacySelect = selects[0].componentInstance as MatSelect;
    const select = selects[1].componentInstance as MatSelect;
    for (const [theme, scheme, expectedPrimary] of themes) {
      document.documentElement.setAttribute('data-ngx-theme', theme);
      const primary = getComputedStyle(fixture.nativeElement.querySelector('.ngx-design-system'))
        .getPropertyValue('--mat-sys-primary').trim();
      select.open();
      fixture.detectChanges();
      await fixture.whenStable();
      const panel: HTMLElement = select.panel.nativeElement;
      const inline = mode === 'default' && 'showPopover' in HTMLElement.prototype;
      expect(fixture.nativeElement.contains(panel)).toBe(inline);
      expect(!!panel.closest('.cdk-overlay-popover')).toBe(inline);
      expect(getComputedStyle(panel).colorScheme).toBe(scheme);
      expect(getComputedStyle(panel).getPropertyValue('--mat-sys-primary').trim()).toBe(primary);
      expect(primary).toBe(expectedPrimary);
      expect(getComputedStyle(panel).animationFillMode).toBe('forwards');
      const backdrop = document.querySelector('.cdk-overlay-transparent-backdrop')!;
      expect(getComputedStyle(backdrop).backdropFilter).toBe('none');
      expect(getComputedStyle(backdrop).backgroundColor).toMatch(/^rgba\(\d+, \d+, \d+, 0\)$/);
      select.close();
      fixture.detectChanges();
      await fixture.whenStable();
      const dialog = TestBed.inject(MatDialog).open(LabDialog, {
        panelClass: 'ngx-design-system-overlay',
        backdropClass: 'ngx-design-system-backdrop',
      });
      fixture.detectChanges();
      await fixture.whenStable();
      const pane = document.querySelector('.cdk-overlay-pane.ngx-design-system-overlay')!;
      expect(getComputedStyle(pane).colorScheme).toBe(scheme);
      expect(getComputedStyle(pane).getPropertyValue('--mat-sys-primary').trim()).toBe(primary);
      expect(getComputedStyle(document.querySelector('.ngx-design-system-backdrop')!).backdropFilter)
        .toContain('blur(12px)');
      dialog.close();
      fixture.detectChanges();
      await new Promise<void>(resolve => dialog.afterClosed().subscribe(() => resolve()));
      legacySelect.open();
      fixture.detectChanges();
      await fixture.whenStable();
      const legacyPanel: HTMLElement = legacySelect.panel.nativeElement;
      expect(getComputedStyle(legacyPanel).colorScheme).toBe('light');
      expect(getComputedStyle(legacyPanel).getPropertyValue('--mat-sys-primary').trim()).toBe('#005cbb');
      expect(getComputedStyle(document.querySelector('.cdk-overlay-transparent-backdrop')!).backdropFilter).toBe('none');
      legacySelect.close();
      fixture.detectChanges();
      await fixture.whenStable();
      const legacyDialog = TestBed.inject(MatDialog).open(LabDialog);
      fixture.detectChanges();
      await fixture.whenStable();
      const legacyPane = document.querySelector('.cdk-overlay-pane.mat-mdc-dialog-panel')!;
      expect(getComputedStyle(legacyPane).colorScheme).toBe('light');
      expect(getComputedStyle(legacyPane).getPropertyValue('--mat-sys-primary').trim()).toBe('#005cbb');
      const legacyBackdrop = document.querySelector('.cdk-overlay-dark-backdrop')!;
      expect(getComputedStyle(legacyBackdrop).backgroundColor).toBe('rgba(0, 0, 0, 0.32)');
      expect(getComputedStyle(legacyBackdrop).backdropFilter).toBe('none');
      legacyDialog.close();
      fixture.detectChanges();
      await new Promise<void>(resolve => legacyDialog.afterClosed().subscribe(() => resolve()));
    }
  });
  }
});
