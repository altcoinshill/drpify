type AttemptInfo = {
  count: number;
  lockedUntil?: number; // timestamp in ms
};

const ATTEMPT_WINDOW_MINUTES = 15;
const MAX_ATTEMPTS = 5;

const attempts: Record<string, AttemptInfo> = {};

export function getRemainingAttempts(email: string) {
  const key = email.toLowerCase();
  const info = attempts[key];
  if (!info) return MAX_ATTEMPTS;
  if (info.lockedUntil && Date.now() < info.lockedUntil) return 0;
  return Math.max(0, MAX_ATTEMPTS - info.count);
}

export function isRateLimited(email: string) {
  const key = email.toLowerCase();
  const info = attempts[key];
  if (!info) return { limited: false };
  if (info.lockedUntil && Date.now() < info.lockedUntil) {
    const minutesRemaining = Math.ceil((info.lockedUntil - Date.now()) / 60000);
    return { limited: true, minutesRemaining };
  }
  return { limited: false };
}

export function recordFailedAttempt(email: string) {
  const key = email.toLowerCase();
  const now = Date.now();
  const info = attempts[key] || { count: 0 };
  info.count = (info.count || 0) + 1;
  // Lock account if exceeded
  if (info.count >= MAX_ATTEMPTS) {
    info.lockedUntil = now + ATTEMPT_WINDOW_MINUTES * 60 * 1000;
  }
  attempts[key] = info;
}

export function clearAttempts(email: string) {
  const key = email.toLowerCase();
  delete attempts[key];
}

export default {};
