import { ActiveWindow, studying } from './study-activity.service';

describe('Study activity', () => {
  it('includes only lessons and active attempts', () => {
    for (const path of [
      '/workshops/overview?workshop=a&page=b',
      '/coding-labs/attempts/a',
      '/take-assessment-test/attempts/b',
    ]) {
      expect(studying(path)).withContext(path).toBeTrue();
    }
    for (const path of [
      '/workshops/overview?workshop=a',
      '/dashboard/overview',
      '/take-assessment-test/results/b',
      '/coding-labs/explore',
    ]) {
      expect(studying(path)).withContext(path).toBeFalse();
    }
  });
  it('deducts idle time and discards background time', () => {
    const clock = new ActiveWindow();
    clock.touch(1000);
    expect(clock.sample(16000)?.seconds).toBe(15);
    expect(clock.sample(90000)).toEqual({ seconds: 45, endedAt: 61000 });
    expect(clock.sample(100000)).toBeNull();
    clock.touch(150000);
    expect(clock.sample(155000)?.seconds).toBe(5);
    clock.reset();
    expect(clock.sample(200000)).toBeNull();
  });
});
