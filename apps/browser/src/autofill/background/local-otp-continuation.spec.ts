import { UserId } from "@bitwarden/common/types/guid";

import { LocalOtpContinuation } from "./local-otp-continuation";

describe("LocalOtpContinuation", () => {
  const user = "user-1" as UserId;
  let now: number;
  let pending: LocalOtpContinuation;

  beforeEach(() => {
    now = 1000;
    pending = new LocalOtpContinuation(() => now);
    pending.remember(1, "https://example.com/login", user, "chosen-login");
  });

  it("retains only the chosen login on the same HTTPS origin and tab", () => {
    expect(pending.resolve(1, "https://example.com/mfa", user)).toBe("chosen-login");
    expect(pending.resolve(2, "https://example.com/mfa", user)).toBeUndefined();
  });

  it.each([
    "https://other.example.com/mfa",
    "https://example.com:8443/mfa",
    "http://example.com/mfa",
    "https://example.com.evil.test/mfa",
    "invalid",
  ])("cancels after navigation to %s", (url) => {
    expect(pending.resolve(1, url, user)).toBeUndefined();
    expect(pending.resolve(1, "https://example.com/mfa", user)).toBeUndefined();
  });

  it.each([null, "another-user" as UserId])("cancels on account change or logout", (userId) => {
    expect(pending.resolve(1, "https://example.com/mfa", userId)).toBeUndefined();
  });

  it("expires at two minutes", () => {
    now += 120000;
    expect(pending.resolve(1, "https://example.com/mfa", user)).toBeUndefined();
  });

  it("forgets a consumed flow", () => {
    pending.forget(1);
    expect(pending.has(1)).toBe(false);
  });

  it("does not arm HTTP pages", () => {
    pending.remember(1, "http://example.com", user, "chosen-login");
    expect(pending.has(1)).toBe(false);
  });
});
