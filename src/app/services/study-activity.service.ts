import { HttpClient } from '@angular/common/http';
import { DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { NgxUserMetadataService } from '@tmdjr/ngx-user-metadata';
import {
  EMPTY,
  catchError,
  distinctUntilChanged,
  filter,
  fromEvent,
  interval,
  map,
  merge,
  switchMap,
  concatMap,
  startWith,
} from 'rxjs';

// The shell owns exactly one clock, even when a journey remounts or the user has a focus timer.
export function studying(path: string) {
  return (
    (/^\/workshops\/overview(?:\?|$)/.test(path) &&
      !!new URLSearchParams(path.split('?')[1]).get('page')) ||
    /^\/(coding-labs|take-assessment-test)\/attempts\/[^/?#]+(?:\/review)?(?:[?#]|$)/.test(path)
  );
}
export class ActiveWindow {
  private since = 0;
  reset() {
    this.since = 0;
    this.activeUntil = 0;
  }
  private activeUntil = 0;
  touch(now: number) {
    if (now >= this.activeUntil) this.since = now;
    this.activeUntil = now + 60000;
  }
  sample(now: number) {
    const end = Math.min(now, this.activeUntil);
    const seconds = Math.floor((end - this.since) / 1000);
    if (seconds < 1) return null;
    this.since = end;
    return { seconds: Math.min(60, seconds), endedAt: end };
  }
}
@Injectable({ providedIn: 'root' })
export class StudyActivityService {
  private readonly metadata = inject(NgxUserMetadataService);
  private readonly router = inject(Router);
  private readonly destroy = inject(DestroyRef);
  private readonly http = inject(HttpClient);
  start() {
    this.metadata.userMetadata$
      .pipe(
        map((user) => user?.uuid),
        distinctUntilChanged(),
        switchMap((owner) => {
          if (!owner) return EMPTY;
          const clock = new ActiveWindow();
          let enabled = false;
          const touch = () => {
            if (enabled) clock.touch(Date.now());
          };
          const signals = merge(
            this.router.events.pipe(filter((e) => e instanceof NavigationEnd)),
            fromEvent(document, 'visibilitychange'),
            fromEvent(window, 'blur'),
            fromEvent(window, 'focus')
          ).pipe(startWith(null));
          return merge(
            signals.pipe(
              map(() => {
                const now = Date.now();
                const change = enabled ? clock.sample(now) : null;
                enabled =
                  studying(this.router.url) &&
                  document.visibilityState === 'visible' &&
                  document.hasFocus();
                clock.reset();
                touch();
                return change;
              })
            ),
            merge(
              ...['keydown', 'pointerdown', 'scroll'].map((name) =>
                fromEvent(document, name, { capture: true })
              )
            ).pipe(
              map(() => {
                touch();
                return null;
              })
            ),
            interval(15000).pipe(map(() => (enabled ? clock.sample(Date.now()) : null)))
          ).pipe(
            filter((event) => event !== null),
            concatMap((event) =>
              this.http
                .post(
                  '/api/dashboard/activity',
                  { ...event, id: crypto.randomUUID() },
                  { withCredentials: true }
                )
                .pipe(catchError(() => EMPTY))
            )
          );
        }),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe();
  }
}
