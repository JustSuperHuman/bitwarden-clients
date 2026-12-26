# JustVault browser extension

`2026.11.2.2` (2026-12-26) carries the Archway icon and no longer opens Bitwarden's welcome page
after installing. The web vault now offers it as a download under **Tools → Browser extension**.

`2026.11.2.1` (2026-12-26) moves to upstream `browser-v2026.11.2` and carries the JustUI design
through the popup, startup screen, in-page menu and save-login bar, in light and dark.

`2026.10.1.4` (2026-11-11) renames the client to JustVault with its own logo
(`deploy/justvault/brand/`), applies the JustUI theme
(`libs/components/src/justvault-theme.css`, Geist type), and removes premium upsells,
nudges, spotlights, the intro carousel, app-download and "More from Bitwarden" promos.
The web vault shipped the same changes as image `justsuperhuman/bitwarden-web:2026.10.1-justvault.1`
(rollback: `docker-compose.override.yml.before-justvault-20261111` on the server).

This Chromium Manifest V3 fork of Bitwarden 2026.11.2 connects to
the server named in `deploy/justvault/deployment.local.json`. Its extension name is
**JustVault** and its version is `2026.11.2.2`.

The extension keeps Bitwarden's encrypted vault, credential capture/save flow,
locking, URL matching, and reprompt checks. It uses the independently implemented
RFC 6238 generator from this fork for authenticator codes on this deployment.
It does not modify server subscription records or the upstream SDK.

## Build

From the repository root with Node 24 and npm 11:

```sh
npm ci
node deploy/justvault/build.mjs
```

The unpacked extension is in `apps/browser/build`, and the download for the web vault is in
`apps/web/build/downloads`. To build only the unpacked extension, run
`node apps/browser/scripts/build-local-otp.mjs`.

## Install and connect

Download it from the web vault under **Tools → Browser extension**, which shows the same steps.

1. Unzip `JustVault.zip` and keep the folder: the browser runs the extension from it.
2. Open `edge://extensions` or `chrome://extensions`, enable Developer mode, choose
   **Load unpacked** and select the folder.
3. Pin **JustVault** and sign in inside its popup. The self-hosted URL is preconfigured.
4. Disable the stock Bitwarden extension while testing to avoid competing menus
   and keyboard shortcuts. Existing server vault items remain available.
5. In **Settings → Notifications**, enable the prompts to add logins and update
   passwords. Grant the extension site access on the sites where you use it.

Logging into the web vault does not log into the browser extension. In the stock
extension, select **Self-hosted** on its login screen and enter the server's base
URL above (without `/#/setup-extension`), then sign in separately.

To update, replace the files in the same folder and click **Reload** on JustVault's card in
the extensions manager. A different folder counts as a new extension and needs a new sign-in.
Confirm version `2026.11.2.2`.
The popup now shows a starting message and a safe error category if startup fails.
You can also use **Details → Extension options** (or right-click the toolbar icon
and choose **Options**) to open the client in a full tab.

## Archiving

Archiving is included for accounts on this deployment. Choose **Archive** from an
item's menu and confirm. Archived items stay encrypted and synchronized through
the server's native archive endpoints, and are excluded from ordinary vault lists,
search, and autofill. Open **Settings → Vault options → Archive** to view archived
items and choose **Unarchive** to return an item to normal use.

The web vault provides the same Archive view and archive/unarchive actions.
This capability checks the account's web, API, and identity origins; it does not
change subscription records or enable features on unrelated servers.

## Verification-code entry

Save a site's authenticator setup key in the login's **Authenticator key** field.
Use a Base32 key or `otpauth://totp/...` URI. This is for authenticator codes;
email/SMS retrieval and push approvals are not implemented.

Select a login using the inline menu or extension, or press **Ctrl+Shift+L**.
The normal autofill path can fill username, password, and supported OTP fields.
If a subsequent OTP step appears, JustVault fills an empty visible OTP field
once, for up to two minutes after that explicit login fill. It uses the selected
login rather than cycling to another account. It does not press Submit.
This includes supported forms that replace the password fields without changing
the page URL.

Automatic continuation needs **Settings → Autofill → Autofill on page load** turned on; the
page watcher that notices the next step is only added to pages when it is. It also requires the same tab and exact HTTPS origin, a still
unlocked matching account, normal URL matching, password-view permission, and no
master-password reprompt. It is limited to the top frame and rejects backup and
recovery fields. Only identifiers are retained in worker memory; logout/account
changes clear them, and a worker restart cancels pending flows. Unsupported or
cross-origin steps can still use an explicit autofill action.

## Troubleshooting credential saving

- Confirm the extension itself is signed in to the correct self-hosted server.
- Unlock it before submitting a site's login form.
- Confirm add/update prompts and site access are enabled, and the site is not
  in Bitwarden's excluded domains.
- Try manually adding a login in the extension. A successful manual save with
  no website prompt points to capture/detection rather than server write access.
- A test login saved successfully through the deployed web vault on 2026-11-10;
  extension capture and save still require live verification after installation.

## Source and rollback

Validation for `2026.10.1.3`: 645 browser tests, 154 shared vault tests, 27 common
tests, and 17 web archive/filter tests passed. The user confirmed the previous
extension's automatic 2FA works. The temporary web-vault save-test record is
named `Bro temporary save test 2026-11-10`; it can be removed after unlocking.
Version `2026.10.1.2` also guards unavailable legacy background-page APIs and
skips background-page lookup during Manifest V3 initialization. These cases were
reproduced in a startup test harness; live confirmation on the user's browser is
still required.

Version `2026.10.1.3` includes deployment-scoped archiving and uses archive access
for the Archive view, clone action, and subscription-ended messaging. The deployed
web client uses image `justsuperhuman/bitwarden-web:2026.10.1-otp.2`.

The source is this repository, based on upstream `browser-v2026.11.2`. Retain the
GPL-3.0 license and corresponding source when distributing this fork. This is
an independently modified client, not an official Bitwarden release.

Disable JustVault and re-enable the stock extension to roll back. Rebuilding
the web vault or changing the database is unnecessary for this extension.
