# JustVault web vault (self-hosted Bitwarden fork)

Based on upstream `web-v2026.11.5` (`d1b0353cbc60759b0638baaf8b37241b436d3a7f`).

The self-hosted web client's login item view includes a separately implemented RFC 6238
generator. It reads the authenticator key already stored in the encrypted login item,
uses Web Crypto HMAC in the unlocked browser, and shows the code, remaining seconds,
and a copy button. No key or code is sent to a service or written to browser storage.
The generator supports Base32 keys and `otpauth://totp` URIs, SHA-1/SHA-256/SHA-512,
5–10 digits, and configured time periods. It respects the item's password-view permission
and stops when the view is destroyed or permission is revoked.

Archiving is included for accounts whose web vault, API, and identity URLs all belong
to the server named in `deploy/justvault/deployment.local.json`. The clients use the
server's existing archive/unarchive endpoints and archive dates, retaining encrypted
records, synchronization, normal filtering, and password reprompts. The web Archive
view uses archive access rather than subscription status when opening an empty archive.

The JustUI theme lives in `libs/components/src/justvault-theme.css` (tokens and rules) and
`justvault-fonts.css` (Geist). It overrides the component library's variables, so upstream
components are not forked. Upstream's new page layout is on by default through
`FeatureFlag.VFO1Foundation`, because a self-hosted server does not send that flag.

These additions do not change server account entitlements, the upstream generator,
or login two-step authentication. The JustVault browser build shares the same
deployment scope and archiving capability.

## Build and check

Use Node 24.17.0 or newer, npm 11, and the committed dependency lockfile:

```sh
npm ci
npx jest --config libs/vault/jest.config.js --runInBand --coverage=false \
  --runTestsByPath \
  libs/vault/src/components/local-otp/local-otp.spec.ts \
  libs/vault/src/components/local-otp/local-otp.component.spec.ts \
  libs/vault/src/cipher-view/login-credentials/login-credentials-view.component.spec.ts
node deploy/justvault/build.mjs
```

The last command builds the web vault and the browser extension together, then packages the
extension as `apps/web/build/downloads/JustVault.zip`. The web vault offers that file under
**Tools → Browser extension**, on the setup page for new accounts, and wherever upstream links
to a browser store. The extension's version comes from `deploy/justvault/deployment.js`; raise
it for every extension release. The archive contains the server's address, so it belongs only
in the deployed image and never in this repository.

Build a runtime image with this directory's Dockerfile and a context containing the
compiled `apps/web/build` directory as `build/`:

```sh
docker build -f deploy/local-otp/Dockerfile --build-arg SOURCE_REVISION="$(git rev-parse HEAD)" \
  -t justsuperhuman/bitwarden-web:2026.11.5-justvault.1 CONTEXT
```

Update the server to a 2026.11 release first; the web vault and server versions should match.
Then set the `web` service's image in
`bwdata/docker/docker-compose.override.yml` and `pull_policy: never` when the image is
built locally. Retain all existing volumes, environment files, nginx overrides, and
published ports. Recreate only `web`, then reload nginx with the running container user:

```sh
docker compose -f docker-compose.yml -f docker-compose.override.yml up -d --no-deps --pull never web
docker exec --user bitwarden bitwarden-nginx nginx -t
docker exec --user bitwarden bitwarden-nginx nginx -s reload
```

Keep the prior override file for rollback. The database and encrypted vault records do
not change when replacing the web image. GPL-3.0 source for the addition is under
`libs/vault/src/components/local-otp`.
