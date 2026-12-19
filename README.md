# NgxWorkshopShell

## Build toolchain compatibility

Keep `@angular-devkit/build-angular` pinned to `21.2.26` and the npm webpack
override at `5.105.2`. Builder `21.2.28` uses webpack `5.112.0`, whose federation
identifiers break `license-webpack-plugin@4.0.2` with an undefined `trim` error.
Both pins keep one compatible webpack runtime. Keep license extraction enabled;
validate a normal production build and non-empty `3rdpartylicenses.txt` before
removing these pins after an upstream fix.
Regenerate the lockfile with CI's Node 22/npm 10, then verify with `npm ci`;
npm 11 can omit optional peer entries required by npm 10.

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.0.3.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Structural design-system integration

Structural and adopted learner remotes opt into `.ngx-design-system`; their Material
menus/selects use `.ngx-design-system-overlay` and dialogs additionally use
`.ngx-design-system-backdrop`. The shell supplies the published 21.0.11 semantic
themes and embedded fonts, with the Material adapter scoped to adopted surfaces.
Unmarked controls retain the body-scoped Azure light theme. The legacy backdrop
rollback lives inside the document theme layer so it removes global glass without
suppressing CDK's dark-backdrop rule; marked glass and transparent dismissal
backdrops retain their separate policies.

Published 21.0.11 omits Material's protected label token for decorated raised
buttons. A bridge scoped to `.ngx-button.mat-mdc-raised-button` maps it to
`--button-ink`, leaving plain Material and legacy controls unchanged. Remove it
when the owning design-system raised-button ink fix is adopted. Neutral is a dark
palette, not a separate light mode; Light / Daylight uses `data-ngx-theme="light"`.
Host-style regression tests retain 4.5:1 contrast, menu dismissal/focus restoration,
disabled behavior, and unadopted control assertions in default and detached modes.
TestBed keyboard dispatch is synthetic, not a trusted native-keyboard certification.

Learner scheme rules are independent of the guarded `:has()` overlay-parent
enhancement. The installed builder includes Firefox 112, while installed
Browserslist metadata starts `css-has` at Firefox 121; neither is a runtime
certification or a change to product browser policy. Integration tests cover both
Material's default inline popovers (when supported) and detached overlays.

The structural mode determines desktop rail allocation: full 176px, relaxed 136px, compact 88px. At 720px and below, the grid places the navigation above the header and content, with no reserved side column. Mobile resizing does not change the active mode or menu data. Disabled navigation removes its grid allocation. Dynamic loading passes both the current role and mode before the first remote render.
