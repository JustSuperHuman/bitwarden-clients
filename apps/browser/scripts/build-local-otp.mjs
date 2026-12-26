// SPDX-License-Identifier: GPL-3.0-only
import { spawnSync } from "node:child_process";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const { extensionVersion, justVaultOrigin } = createRequire(import.meta.url)(
  "../../../deploy/justvault/deployment.js",
);
const vaultOrigin = justVaultOrigin();
if (!vaultOrigin) {
  console.error(
    "No JustVault server configured. Copy deploy/justvault/deployment.example.json to deployment.local.json and set its origin.",
  );
  process.exit(1);
}
const result = spawnSync(
  process.execPath,
  [
    fileURLToPath(new URL("../../../node_modules/webpack-cli/bin/cli.js", import.meta.url)),
    "--config",
    "webpack.config.js",
  ],
  {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env: {
      ...process.env,
      NODE_ENV: "production",
      BROWSER: "chrome",
      MANIFEST_VERSION: "3",
      LOCAL_OTP_VAULT: vaultOrigin,
      NODE_OPTIONS: "--max-old-space-size=8192",
    },
    stdio: "inherit",
    windowsHide: true,
  },
);
if (result.status !== 0) {
  process.exit(result.status ?? 1);
}
const manifestPath = new URL("../build/manifest.json", import.meta.url);
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
manifest.name = "JustVault";
manifest.short_name = "JustVault";
manifest.version = extensionVersion;
manifest.description =
  "Passwords, passkeys and verification codes from your own JustVault server, filled in wherever you sign in. Based on Bitwarden.";
manifest.author = "Just Superhuman (based on Bitwarden, GPL-3.0)";
manifest.homepage_url = "https://github.com/JustSuperHuman/bitwarden-clients";
manifest.action.default_title = "JustVault";
manifest.options_ui = { page: "popup/index.html?uilocation=tab", open_in_tab: true };
delete manifest.update_url;
delete manifest.key;
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
copyFileSync(
  new URL("../src/popup/startup-status.js", import.meta.url),
  new URL("../build/popup/startup-status.js", import.meta.url),
);
console.log(`Built JustVault in ${root}/apps/browser/build`);
