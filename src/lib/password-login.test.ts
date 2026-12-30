import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { POST } from "@/app/api/auth/login/route";
import { PASSWORD_LOGIN_DISABLED_MESSAGE, passwordLoginEnabled } from "@/lib/password-login";

describe("password login", () => {
  it("stays disabled even when the old env flag is on", async () => {
    process.env.PASSWORD_LOGIN_ENABLED = "1";
    assert.equal(passwordLoginEnabled(), false);
    const res = await POST();
    assert.equal(res.status, 403);
    const body = (await res.json()) as { error?: string };
    assert.equal(body.error, PASSWORD_LOGIN_DISABLED_MESSAGE);
  });
});
