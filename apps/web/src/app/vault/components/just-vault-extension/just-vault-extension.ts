// SPDX-License-Identifier: GPL-3.0-only

/** Where the vault offers the extension, under Tools. */
export const JUST_VAULT_EXTENSION_ROUTE = "/tools/browser-extension";

export type JustVaultExtension = {
  readonly version: string;
  readonly downloadUrl: string;
};

/**
 * The JustVault browser extension packaged with this web vault by `deploy/justvault/build.mjs`.
 *
 * It is not in any browser store, so store links would install the stock Bitwarden extension.
 * Returns null when the build does not belong to a JustVault server, which keeps those links.
 */
export function justVaultExtension(): JustVaultExtension | null {
  const version = process.env.JUST_VAULT_EXTENSION_VERSION;
  if (!process.env.LOCAL_OTP_VAULT || !version) {
    return null;
  }
  return { version, downloadUrl: `/downloads/JustVault.zip?v=${version}` };
}
