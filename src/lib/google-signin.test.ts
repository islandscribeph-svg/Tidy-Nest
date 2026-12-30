import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { googleSignInDecision, isTidynestEmail } from "@/lib/google-auth";

describe("Google sign-in domain check", () => {
  it("accepts verified tidynest.com addresses, including mixed case", () => {
    for (const email of ["shannon@tidynest.com", "admin@tidynest.com", "ADMIN@TidyNest.com"]) {
      assert.equal(isTidynestEmail(email), true, email);
      const decision = googleSignInDecision(
        { email, email_verified: true, hd: "gmail.com", name: "Staff", nonce: "abc" },
        "abc",
      );
      assert.equal(decision.ok, true, email);
      if (decision.ok) assert.equal(decision.email, email.trim().toLowerCase());
    }
  });

  it("rejects other domains, lookalike suffixes, and unverified email", () => {
    const rejected = [
      { email: "person@gmail.com", email_verified: true },
      { email: "person@eviltidynest.com", email_verified: true },
      { email: "person@tidynest.com.evil.com", email_verified: true },
      { email: "shannon@tidynest.com", email_verified: false },
    ];
    for (const identity of rejected) {
      assert.equal(isTidynestEmail(identity.email) && identity.email_verified === true, false, identity.email);
      const decision = googleSignInDecision({ ...identity, nonce: "abc" }, "abc");
      assert.equal(decision.ok, false, identity.email);
    }
    assert.equal(isTidynestEmail("person@gmail.com"), false);
    assert.equal(isTidynestEmail("person@eviltidynest.com"), false);
    assert.equal(isTidynestEmail("person@tidynest.com.evil.com"), false);
  });
});
