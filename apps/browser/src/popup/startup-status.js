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
    loading.style.cssText =
      "box-sizing:border-box;min-width:340px;max-width:480px;padding:24px;font:14px/1.5 system-ui;color:CanvasText;background:Canvas;white-space:normal";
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
