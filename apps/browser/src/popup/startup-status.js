// SPDX-License-Identifier: GPL-3.0-only
// Dependency-free status UI: it must run even if Angular or the SDK cannot start.
(() => {
  let finished = false;
  let errorType;
  const allowedErrors = new Set([
    "Error",
    "TypeError",
    "ReferenceError",
    "SyntaxError",
    "RangeError",
    "SecurityError",
  ]);

  // The theme variables come from the popup stylesheet; the fallbacks cover it failing to load.
  const style = document.createElement("style");
  style.textContent = `
    #loading {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      min-width: 340px;
      min-height: 100vh;
      padding: 24px;
      font: 400 13px/1.5 var(--font-sans, system-ui);
      color: var(--jv-muted, GrayText);
      background: var(--jv-bg, Canvas);
      text-align: center;
      text-wrap: balance;
      white-space: normal;
    }
    #loading:not([data-status="failed"])::before {
      content: "";
      width: 16px;
      height: 16px;
      border: 2px solid var(--jv-line-strong, GrayText);
      border-top-color: var(--jv-accent, Highlight);
      border-radius: 999px;
      box-sizing: border-box;
      animation: jv-start-spin 0.7s linear infinite;
    }
    #loading strong {
      font-size: 16px;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: var(--jv-ink, CanvasText);
    }
    #loading p {
      max-width: 300px;
      margin: -8px 0 4px;
    }
    #loading button {
      height: 34px;
      padding: 0 14px;
      border: 1px solid var(--jv-line-strong, GrayText);
      border-radius: 8px;
      font: 500 13px/1 var(--font-sans, system-ui);
      color: var(--jv-ink, ButtonText);
      background: var(--jv-surface, ButtonFace);
      box-shadow: var(--jv-shadow-sm, none);
      cursor: pointer;
    }
    #loading button:hover {
      background: var(--jv-surface-2, ButtonFace);
    }
    #loading button:focus-visible {
      outline: none;
      box-shadow: var(--jv-focus, 0 0 0 3px Highlight);
    }
    @keyframes jv-start-spin {
      to {
        transform: rotate(360deg);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      #loading::before {
        animation: none !important;
      }
    }
  `;
  document.head.append(style);

  function showStatus(slow = false) {
    if (finished) {
      return;
    }
    let loading = document.getElementById("loading");
    if (!loading) {
      if (slow) {
        return;
      }
      const root = document.querySelector("app-root");
      if (!root) {
        return;
      }
      loading = document.createElement("div");
      loading.id = "loading";
      loading.setAttribute("role", "status");
      loading.setAttribute("aria-live", "polite");
      root.replaceChildren(loading);
    }
    loading.dataset.status = slow ? "slow" : "failed";
    const title = document.createElement("strong");
    title.textContent = slow ? "JustVault is still starting" : "JustVault could not start";
    const description = document.createElement("p");
    description.textContent = slow
      ? "Startup is taking longer than expected. Open Extensions → JustVault → Errors to check the background process."
      : `Startup error: ${errorType}. Open Extensions → JustVault → Errors for the detailed error.`;
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = "Try again";
    retry.addEventListener("click", () => window.location.reload());
    loading.replaceChildren(title, description, retry);
  }

  function failed(event) {
    const name = event.error?.name ?? event.reason?.name ?? event.detail?.name;
    // Never copy exception messages, stacks, keys or account data into this UI.
    errorType = allowedErrors.has(name) ? name : "StartupError";
    showStatus();
  }

  function ready() {
    finished = true;
    window.clearTimeout(timeout);
    style.remove();
    window.removeEventListener("error", failed);
    window.removeEventListener("unhandledrejection", failed);
    window.removeEventListener("just-vault:failed", failed);
    window.removeEventListener("just-vault:ready", ready);
    document.removeEventListener("DOMContentLoaded", loaded);
  }

  function loaded() {
    if (errorType) {
      showStatus();
    }
  }

  window.addEventListener("error", failed);
  window.addEventListener("unhandledrejection", failed);
  window.addEventListener("just-vault:failed", failed);
  window.addEventListener("just-vault:ready", ready);
  document.addEventListener("DOMContentLoaded", loaded);
  const timeout = window.setTimeout(() => showStatus(true), 15000);
})();
