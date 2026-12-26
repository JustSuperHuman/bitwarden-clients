import { mock } from "jest-mock-extended";

import { Environment, Region } from "@bitwarden/common/platform/abstractions/environment.service";

import { isLocalOtpEnvironment } from "./local-otp-environment";

const LOCAL_OTP_VAULT_ORIGIN = "https://vault.example.test:10001";

describe("local OTP deployment scope", () => {
  const environment = mock<Environment>();

  beforeEach(() => {
    process.env.LOCAL_OTP_VAULT = LOCAL_OTP_VAULT_ORIGIN;
    environment.getRegion.mockReturnValue(Region.SelfHosted);
    environment.getWebVaultUrl.mockReturnValue(LOCAL_OTP_VAULT_ORIGIN);
    environment.getApiUrl.mockReturnValue(`${LOCAL_OTP_VAULT_ORIGIN}/api`);
    environment.getIdentityUrl.mockReturnValue(`${LOCAL_OTP_VAULT_ORIGIN}/identity`);
  });

  afterEach(() => {
    delete process.env.LOCAL_OTP_VAULT;
  });

  it("enables the configured self-hosted deployment", () => {
    expect(isLocalOtpEnvironment(environment)).toBe(true);
  });

  it("does not enable a cloud account", () => {
    environment.getRegion.mockReturnValue(Region.US);
    expect(isLocalOtpEnvironment(environment)).toBe(false);
  });

  it.each(["https://other.test", "", "http://vault.example.test:10001"])(
    "rejects mismatched or malformed API endpoints: %s",
    (api) => {
      environment.getApiUrl.mockReturnValue(api);
      expect(isLocalOtpEnvironment(environment)).toBe(false);
    },
  );
});
