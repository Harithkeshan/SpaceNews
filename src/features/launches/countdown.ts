export type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** True once the planned time has passed (or the time is not valid). */
  done: boolean;
};

// Splits the time between `nowMs` and `targetMs` into days, hours, minutes
// and seconds. Both are timestamps in milliseconds.
export function splitCountdown(targetMs: number, nowMs: number): Countdown {
  const diff = targetMs - nowMs;
  if (!Number.isFinite(diff) || diff <= 0) {
    return {days: 0, hours: 0, minutes: 0, seconds: 0, done: true};
  }
  const total = Math.floor(diff / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    done: false,
  };
}

export const pad2 = (n: number): string => String(n).padStart(2, '0');
