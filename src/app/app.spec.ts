import { provideHttpClient } from '@angular/common/http';
import { Component, input, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NgxUserMetadataService } from '@tmdjr/ngx-user-metadata';
import { of } from 'rxjs';
import { App } from './app';
import { MfeRegistryService } from './services/mfe-registry.service';
import { StructuralMfeComponent } from './components/structural-mfe';

@Component({ selector: 'ngx-structural-mfe', template: '' })
class StructuralMfeFixture {
  readonly mfeRemoteUrl = input('');
  readonly mode = input('disabled');
  readonly role = input('none');
}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        { provide: NgxUserMetadataService, useValue: { userMetadata$: of(null) } },
        {
          provide: MfeRegistryService,
          useValue: {
            userJourneyRemotes$: of([]),
            headerRemoteUrl$: of(null),
            footerRemoteUrl$: of(null),
            navigationRemoteUrl$: of(null),
            structuralModes$: of({ header: 'disabled', nav: 'disabled', footer: 'disabled' }),
            setStructuralMode: jasmine.createSpy('setStructuralMode'),
          },
        },
      ]
    }).overrideComponent(App, {
      remove: { imports: [StructuralMfeComponent] },
      add: { imports: [StructuralMfeFixture] },
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('renders the routed shell layout without disabled navigation', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.layout.no-nav')).toBeTruthy();
    expect(compiled.querySelector('main router-outlet')).toBeTruthy();
    expect(compiled.querySelector('header')).toBeTruthy();
    expect(compiled.querySelector('footer')).toBeTruthy();
  });
});
