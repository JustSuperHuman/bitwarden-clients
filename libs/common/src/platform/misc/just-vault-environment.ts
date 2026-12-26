// SPDX-License-Identifier: GPL-3.0-only

import { Environment, Region } from "../abstractions/environment.service";

/**
 * Origin of the JustVault server this build belongs to, inlined by webpack from
 * `deploy/justvault/deployment.js`. Empty when the build is not tied to a deployment.
 */
function justVaultOrigin(): string {
  return process.env.LOCAL_OTP_VAULT ?? "";
}

/** Deployment-specific capabilities apply only when all account endpoints belong to JustVault. */
export function isJustVaultEnvironment(environment: Environment): boolean {
  try {
    const origin = justVaultOrigin();
    return (
      origin !== "" &&
      environment.getRegion() === Region.SelfHosted &&
      [environment.getWebVaultUrl(), environment.getApiUrl(), environment.getIdentityUrl()].every(
        (value) => new URL(value).origin === origin,
      )
    );
  } catch {
    return false;
  }
}
