// SPDX-License-Identifier: GPL-3.0-only
/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("node:fs");
const path = require("node:path");

const configPath = path.join(__dirname, "deployment.local.json");

/**
 * Origin of the JustVault server that the web and browser builds belong to.
 *
 * The address is private, so it never lives in the repository: it comes from the
 * `LOCAL_OTP_VAULT` environment variable or the git-ignored `deployment.local.json`
 * (copy `deployment.example.json`). Returns an empty string when neither is set, which
 * leaves every deployment-scoped feature off.
 */
function justVaultOrigin() {
  const configured =
    process.env.LOCAL_OTP_VAULT ||
    (fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath, "utf8")).origin : "");
  return configured ? new URL(configured).origin : "";
}

/** Version of the JustVault extension: the upstream browser release plus our own build number. */
const extensionVersion = "2026.11.2.2";

module.exports = { extensionVersion, justVaultOrigin };
