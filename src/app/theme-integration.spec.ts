import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OVERLAY_DEFAULT_CONFIG } from '@angular/cdk/overlay';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { NgxButton, NgxPanel } from '@tmdjr/ngx-workshop-design-system';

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

@Component({
  imports: [MatButtonModule, MatMenuModule, MatIconModule, NgxButton],
  template: `
    <div class="ngx-legacy-theme">
      <button mat-raised-button color="primary" class="legacy-raised">Legacy raised</button>
      <div class="ngx-learner-theme"><div class="ngx-design-system">
        <button mat-raised-button color="primary" class="plain-raised">Plain raised</button>
        <span class="primary-reference" style="color: var(--mat-sys-primary)">Primary</span>
        <button mat-raised-button ngxButton motion="none" color="primary"
          class="adopted-raised" [matMenuTriggerFor]="menu">
          <mat-icon>add</mat-icon>Add Widget
        </button>
        <button mat-raised-button ngxButton motion="none" disabled
          class="disabled-raised" (click)="activations = activations + 1">Disabled</button>
        <mat-menu #menu="matMenu" class="ngx-design-system ngx-design-system-overlay">
          <button mat-menu-item (click)="activations = activations + 1">Available widget</button>
        </mat-menu>
      </div></div>
    </div>`,
})
class RaisedCommandTheme {
  activations = 0;
}

describe('Scoped learner theme ownership', () => {
  let previousTheme: string | null;
  let legacyBody: boolean;
  // Expectations are from the installed 21.0.11 public theme Sass, not the adapter.
  const themes = [
    ['neon', 'dark', '#27f5ef'], ['light', 'light', '#006b70'],
    ['neutral', 'dark', '#b6c8e0'],
    ['amber-light', 'light', '#8a5200'], ['amber', 'dark', '#ffb547'],
    ['teal-light', 'light', '#006e70'], ['teal-dark', 'dark', '#24d6ce'],
    ['nasa-light', 'light', '#0032a0'], ['nasa-dark', 'dark', '#92b9ff'],
    ['reeses-light', 'light', '#a83e00'], ['reeses-dark', 'dark', '#ff5d00'],
  ];

  function luminance(color: string): number {
    const match = color.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
    if (!match) throw new Error(`Expected opaque RGB, received ${color}`);
    return match.slice(1).map(Number).map(value => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    }).reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
  }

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

  for (const mode of ['default', 'detached'] as const) {
    it(`preserves raised command contrast, plain/legacy scope and menu focus in ${mode} mode`, async () => {
      if (mode === 'detached') {
        TestBed.overrideProvider(OVERLAY_DEFAULT_CONFIG, { useValue: { usePopover: false } });
      }
      TestBed.configureTestingModule({
        imports: [RaisedCommandTheme],
        providers: [provideNoopAnimations()],
      });
      const fixture = TestBed.createComponent(RaisedCommandTheme);
      document.body.append(fixture.nativeElement);
      try {
        fixture.detectChanges();
        await fixture.whenStable();
        const host: HTMLElement = fixture.nativeElement;
        const button = host.querySelector<HTMLButtonElement>('.adopted-raised')!;
        const label = button.querySelector<HTMLElement>('.mdc-button__label')!;
        const decoration = button.querySelector<HTMLElement>('.ngx-button-decoration')!;
        const icon = button.querySelector<HTMLElement>('mat-icon')!;
        const legacy = host.querySelector<HTMLElement>('.legacy-raised')!;
        const plain = host.querySelector<HTMLElement>('.plain-raised')!;
        const disabled = host.querySelector<HTMLButtonElement>('.disabled-raised')!;
        for (const [theme, scheme] of themes) {
          document.documentElement.setAttribute('data-ngx-theme', theme);
          const ink = getComputedStyle(label).color;
          const fill = getComputedStyle(decoration, '::before').backgroundColor;
          const high = Math.max(luminance(ink), luminance(fill));
          const low = Math.min(luminance(ink), luminance(fill));
          expect((high + 0.05) / (low + 0.05)).withContext(`${theme}: ${ink} on ${fill}`).toBeGreaterThanOrEqual(4.5);
          expect(getComputedStyle(icon).color).toBe(ink);
          expect(getComputedStyle(button).colorScheme).toBe(scheme);
          expect(decoration.getAttribute('aria-hidden')).toBe('true');
          expect(label.textContent).toContain('Add Widget');
          const range = document.createRange();
          range.selectNodeContents(label);
          expect(range.getBoundingClientRect().width).toBeGreaterThan(0);
          if (theme === 'neutral') {
            expect(ink).toBe('rgb(21, 37, 57)');
            expect(fill).toBe('rgb(182, 200, 224)');
          }
          expect(getComputedStyle(legacy).color).toBe('rgb(0, 92, 187)');
          expect(getComputedStyle(legacy).colorScheme).toBe('light');
          expect(getComputedStyle(plain).color).toBe(getComputedStyle(host.querySelector('.primary-reference')!).color);
          expect(plain.classList.contains('ngx-button')).toBeFalse();
          expect(legacy.classList.contains('ngx-button')).toBeFalse();
          button.focus();
          expect(document.activeElement).toBe(button);
          button.click();
          fixture.detectChanges();
          await fixture.whenStable();
          const menu = document.querySelector<HTMLElement>('[role="menu"].ngx-design-system-overlay')!;
          expect(menu).not.toBeNull();
          const item = menu.querySelector<HTMLElement>('[role="menuitem"]')!;
          expect(document.activeElement).toBe(item);
          expect(!!menu.closest('.cdk-overlay-popover')).toBe(mode === 'default' && 'showPopover' in HTMLElement.prototype);
          const removed = new Promise<void>((resolve, reject) => {
            const observer = new MutationObserver(() => {
              if (!menu.isConnected) {
                observer.disconnect();
                clearTimeout(timeout);
                resolve();
              }
            });
            const timeout = setTimeout(() => {
              observer.disconnect();
              reject(new Error('Menu remained mounted after Escape'));
            }, 1000);
            observer.observe(document.body, { childList: true, subtree: true });
          });
          item.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));
          fixture.detectChanges();
          await fixture.whenStable();
          await removed;
          expect(document.querySelector('[role="menu"].ngx-design-system-overlay')).toBeNull();
          expect(document.activeElement).toBe(button);
          expect(disabled.disabled).toBeTrue();
          disabled.click();
          disabled.focus();
          expect(document.activeElement).toBe(button);
          expect(fixture.componentInstance.activations).toBe(0);
        }
      } finally {
        fixture.destroy();
        fixture.nativeElement.remove();
      }
    });
  }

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
