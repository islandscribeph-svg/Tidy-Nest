import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AUTH_LIMIT,
  AUTH_WINDOW_MS,
  LOCKOUT_MESSAGE,
  clientIp,
  combinedLockout,
  emailSubject,
  ipSubject,
  lockoutStatus,
  recentAttempts,
} from "@/lib/auth-rate-limit";

const NOW = Date.parse("2026-12-08T15:00:00.000Z");

function stamps(count: number, ageMs: number) {
  return Array.from({ length: count }, (_, index) => NOW - ageMs - index * 1000);
}

describe("auth rate limit", () => {
  it("allows fewer than 5 attempts in the window", () => {
    const status = lockoutStatus(stamps(AUTH_LIMIT - 1, 60_000), NOW);
    assert.equal(status.locked, false);
    assert.equal(status.retryAfterSeconds, 0);
  });

  it("locks on the 5th recorded attempt and says how long to wait", () => {
    const attempts = stamps(AUTH_LIMIT, 60_000);
    const status = lockoutStatus(attempts, NOW);
    assert.equal(status.locked, true);
    const oldest = [...attempts].sort((a, b) => a - b)[0];
    assert.equal(status.retryAfterSeconds, Math.ceil((oldest + AUTH_WINDOW_MS - NOW) / 1000));
  });

  it("ignores attempts older than 15 minutes", () => {
    const status = lockoutStatus(stamps(AUTH_LIMIT, AUTH_WINDOW_MS + 1), NOW);
    assert.equal(status.locked, false);
    assert.deepEqual(recentAttempts(stamps(2, AUTH_WINDOW_MS + 5_000), NOW), []);
  });

  it("locks an account and an IP separately", () => {
    const accountOnly = combinedLockout(stamps(AUTH_LIMIT, 1_000), stamps(1, 1_000), NOW);
    const ipOnly = combinedLockout(stamps(1, 1_000), stamps(AUTH_LIMIT, 30_000), NOW);
    assert.equal(accountOnly.locked, true);
    assert.equal(ipOnly.locked, true);
    assert.ok(ipOnly.retryAfterSeconds < accountOnly.retryAfterSeconds);
  });

  it("uses the longer wait when both the account and the IP are locked", () => {
    const both = combinedLockout(stamps(AUTH_LIMIT, 10_000), stamps(AUTH_LIMIT, 120_000), NOW);
    const account = lockoutStatus(stamps(AUTH_LIMIT, 10_000), NOW);
    const ip = lockoutStatus(stamps(AUTH_LIMIT, 120_000), NOW);
    assert.equal(both.retryAfterSeconds, Math.max(account.retryAfterSeconds, ip.retryAfterSeconds));
  });

  it("reads the Cloudflare client IP before a forwarded header", () => {
    const headers = new Headers({
      "cf-connecting-ip": "203.0.113.8",
      "x-forwarded-for": "198.51.100.2, 203.0.113.1",
    });
    assert.equal(clientIp(headers), "203.0.113.8");
    assert.equal(clientIp(new Headers({ "x-forwarded-for": " 198.51.100.2 , 203.0.113.1" })), "198.51.100.2");
    assert.equal(clientIp(new Headers()), null);
  });

  it("keys accounts and addresses without mixing them", () => {
    assert.equal(emailSubject(" Peps@TidyNest.com "), "email:peps@tidynest.com");
    assert.equal(ipSubject(" 203.0.113.8 "), "ip:203.0.113.8");
    assert.equal(emailSubject("peps@tidynest.com") === ipSubject("peps@tidynest.com"), false);
  });

  it("uses a friendly lockout message without an em dash", () => {
    assert.match(LOCKOUT_MESSAGE, /15 minutes/);
    assert.equal(LOCKOUT_MESSAGE.includes("—"), false);
    assert.equal(LOCKOUT_MESSAGE.includes("–"), false);
  });
});
