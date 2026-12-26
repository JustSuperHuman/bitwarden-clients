import { mock } from "jest-mock-extended";

import { Environment, Region } from "../abstractions/environment.service";

import { isJustVaultEnvironment } from "./just-vault-environment";

const JUST_VAULT_ORIGIN = "https://vault.example.test:10001";

describe("JustVault deployment scope", () => {
  const environment = mock<Environment>();

  beforeEach(() => {
    process.env.LOCAL_OTP_VAULT = JUST_VAULT_ORIGIN;
    environment.getRegion.mockReturnValue(Region.SelfHosted);
    environment.getWebVaultUrl.mockReturnValue(JUST_VAULT_ORIGIN);
    environment.getApiUrl.mockReturnValue(`${JUST_VAULT_ORIGIN}/api`);
    environment.getIdentityUrl.mockReturnValue(`${JUST_VAULT_ORIGIN}/identity`);
  });

  afterEach(() => {
    delete process.env.LOCAL_OTP_VAULT;
  });

  it("accepts the deployed web, API, and identity endpoints", () => {
    expect(isJustVaultEnvironment(environment)).toBe(true);
  });

  it.each([undefined, ""])("is off when the build has no deployment: %p", (origin) => {
    if (origin === undefined) {
      delete process.env.LOCAL_OTP_VAULT;
    } else {
      process.env.LOCAL_OTP_VAULT = origin;
    }
    expect(isJustVaultEnvironment(environment)).toBe(false);
  });

  it("requires a self-hosted account", () => {
    environment.getRegion.mockReturnValue(Region.US);
    expect(isJustVaultEnvironment(environment)).toBe(false);
  });

  it.each(["getWebVaultUrl", "getApiUrl", "getIdentityUrl"] as const)(
    "rejects a different origin returned by %s",
    (method) => {
      environment[method].mockReturnValue("https://other.example");
      expect(isJustVaultEnvironment(environment)).toBe(false);
    },
  );

  it.each([
    "",
    "not a URL",
    "http://vault.example.test:10001",
    "https://vault.example.test:10002",
    "https://vault.example.test.evil.example:10001",
  ])("rejects an invalid or mismatched API origin: %s", (url) => {
    environment.getApiUrl.mockReturnValue(url);
    expect(isJustVaultEnvironment(environment)).toBe(false);
  });
});
