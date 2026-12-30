import type { ReviewItem } from './types';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * SM-2 spaced repetition scheduler.
 * Quality scale:
 * - 0..2: failed / lapse (re-queues in 1 day or 4 hours for severe miss)
 * - 3: pass with effort
 * - 4: clean pass
 * - 5: effortless instant pass
 */
export function updateSm2Item(
  item: ReviewItem | undefined,
  key: string,
  kind: ReviewItem['kind'],
  refId: string,
  quality: number
): ReviewItem {
  const now = Date.now();
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  const prev: ReviewItem = item ?? {
    key,
    kind,
    refId,
    ease: 2.5,
    interval: 0,
    reps: 0,
    lapses: 0,
    dueAt: now,
  };

  let ease = prev.ease;
  let interval = prev.interval;
  let reps = prev.reps;
  let lapses = prev.lapses;
  let lastResult: 'pass' | 'fail' = 'pass';

  if (q < 3) {
    reps = 0;
    lapses += 1;
    // Re-queue soon so student fixes fresh blunders before tomorrow
    interval = q === 0 ? 0.25 : 1;
    ease = Math.max(1.3, prev.ease - 0.2);
    lastResult = 'fail';
  } else {
    if (reps === 0) {
      interval = 1;
    } else if (reps === 1) {
      interval = q >= 5 ? 4 : 3;
    } else {
      const nextRaw = Math.round(interval * ease);
      interval = Math.max(interval + 1, nextRaw);
    }
    reps += 1;
    ease = Math.max(
      1.3,
      prev.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
    );
    lastResult = 'pass';
  }

  return {
    key,
    kind,
    refId,
    ease: Number(ease.toFixed(3)),
    interval,
    reps,
    lapses,
    dueAt: now + Math.round(interval * DAY_MS),
    lastResult,
  };
}

export function isDue(item: ReviewItem, now: number = Date.now()): boolean {
  return item.dueAt <= now;
}

export function getNextReviewLabel(item: ReviewItem, now: number = Date.now()): string {
  const diffMs = item.dueAt - now;
  if (diffMs <= 0) return 'Due now';
  const diffHours = diffMs / (60 * 60 * 1000);
  if (diffHours < 1) {
    const mins = Math.max(1, Math.round(diffMs / 60000));
    return `In ${mins}m`;
  }
  if (diffHours < 22) {
    return `In ${Math.round(diffHours)}h`;
  }
  const days = Math.max(1, Math.round(diffMs / DAY_MS));
  return days === 1 ? 'Tomorrow' : `In ${days}d`;
}
