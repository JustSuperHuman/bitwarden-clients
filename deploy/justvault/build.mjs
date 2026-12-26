// SPDX-License-Identifier: GPL-3.0-only
// Builds the web vault and the browser extension side by side, then packages the extension as
// the download that the web vault offers under Tools > Browser extension.
//
//   node deploy/justvault/build.mjs            build both and package
//   node deploy/justvault/build.mjs --package  package the existing builds again
import { spawn } from "node:child_process";
import { createWriteStream } from "node:fs";
import { mkdir, readFile, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const JSZip = require("jszip");
const { extensionVersion, justVaultOrigin } = require("./deployment.js");

const root = fileURLToPath(new URL("../../", import.meta.url));
const extensionBuild = path.join(root, "apps/browser/build");
const webBuild = path.join(root, "apps/web/build");

function run(label, command, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, { cwd: root, shell: true, stdio: "inherit", ...options });
    child.on("error", reject);
    child.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(`${label} build failed (exit ${code})`)),
    );
  });
}

async function addFolder(zip, folder, prefix = "") {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const name = `${prefix}${entry.name}`;
    if (entry.isDirectory()) {
      await addFolder(zip, path.join(folder, entry.name), `${name}/`);
    } else if (!entry.name.endsWith(".map")) {
      zip.file(name, await readFile(path.join(folder, entry.name)));
    }
  }
}

if (!justVaultOrigin()) {
  throw new Error(
    "No JustVault server configured. Copy deployment.example.json to deployment.local.json and set its origin.",
  );
}

if (!process.argv.includes("--package")) {
  await Promise.all([
    run("Extension", "node apps/browser/scripts/build-local-otp.mjs"),
    run("Web vault", "npm run dist:oss:selfhost --workspace @bitwarden/web-vault", {
      env: { ...process.env, NODE_OPTIONS: "--max-old-space-size=16384" },
    }),
  ]);
}

const manifest = JSON.parse(await readFile(path.join(extensionBuild, "manifest.json"), "utf8"));
if (manifest.version !== extensionVersion) {
  throw new Error(
    `The extension build is ${manifest.version}, but this release is ${extensionVersion}. Build it again.`,
  );
}

// The files sit at the top of the archive, so unzipping gives one "JustVault" folder to load.
const zip = new JSZip();
await addFolder(zip, extensionBuild);
zip.file("LICENSE.txt", await readFile(path.join(root, "LICENSE_GPL.txt")));

const target = path.join(webBuild, "downloads/JustVault.zip");
await mkdir(path.dirname(target), { recursive: true });
await pipeline(
  zip.generateNodeStream({ compression: "DEFLATE", compressionOptions: { level: 9 } }),
  createWriteStream(target),
);
console.log(`Packaged JustVault ${extensionVersion} in ${target}`);
