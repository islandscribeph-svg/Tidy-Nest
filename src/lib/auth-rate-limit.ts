export const AUTH_LIMIT = 5;
export const AUTH_WINDOW_MS = 15 * 60 * 1000;

export const LOCKOUT_MESSAGE = "Too many attempts. Please wait 15 minutes and try again.";

export type AuthScope = "login" | "forgot";

export function emailSubject(email: string) {
  return `email:${email.trim().toLowerCase()}`;
}

export function ipSubject(ip: string) {
  return `ip:${ip.trim()}`;
}

export function clientIp(headers: Headers): string | null {
  const cloudflare = headers.get("cf-connecting-ip")?.trim();
  if (cloudflare) return cloudflare;
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  return null;
}

export function recentAttempts(timestamps: number[], now: number, windowMs = AUTH_WINDOW_MS) {
  return timestamps.filter((stamp) => now - stamp < windowMs && now - stamp >= 0).sort((a, b) => a - b);
}

export function lockoutStatus(timestamps: number[], now: number, max = AUTH_LIMIT, windowMs = AUTH_WINDOW_MS) {
  const recent = recentAttempts(timestamps, now, windowMs);
  if (recent.length < max) return { locked: false as const, retryAfterSeconds: 0 };
  const oldestThatStillCounts = recent[recent.length - max];
  const retryAfterSeconds = Math.max(1, Math.ceil((oldestThatStillCounts + windowMs - now) / 1000));
  return { locked: true as const, retryAfterSeconds };
}

export function combinedLockout(accountTimes: number[], ipTimes: number[], now: number) {
  const account = lockoutStatus(accountTimes, now);
  const ip = lockoutStatus(ipTimes, now);
  if (!account.locked && !ip.locked) return { locked: false as const, retryAfterSeconds: 0 };
  return {
    locked: true as const,
    retryAfterSeconds: Math.max(account.retryAfterSeconds, ip.retryAfterSeconds),
  };
}
