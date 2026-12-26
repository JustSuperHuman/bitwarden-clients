import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("JustVault startup status", () => {
  const source = readFileSync(join(__dirname, "startup-status.js"), "utf8");

  beforeEach(() => {
    jest.useFakeTimers();
    document.body.innerHTML = '<app-root><div id="loading">Starting JustVault…</div></app-root>';
    new Function("window", "document", source)(window, document);
  });

  afterEach(() => {
    window.dispatchEvent(new Event("just-vault:ready"));
    jest.useRealTimers();
  });

  it("keeps a readable starting message while the application loads", () => {
    expect(document.body.textContent).toContain("Starting JustVault");
    jest.advanceTimersByTime(15000);
    expect(document.body.textContent).toContain("still starting");
  });

  it("shows the error category without copying exception messages or account data", () => {
    window.dispatchEvent(
      new ErrorEvent("error", { error: new TypeError("private-account@example.com secret-value") }),
    );
    expect(document.body.textContent).toContain("Startup error: TypeError");
    expect(document.body.textContent).not.toMatch(/private-account|secret-value/);
    expect(document.querySelector("button")?.textContent).toBe("Try again");
  });

  it("restores a readable error if bootstrap already cleared the loading element", () => {
    document.querySelector("app-root")!.replaceChildren();
    window.dispatchEvent(
      new CustomEvent("just-vault:failed", { detail: { name: "ReferenceError" } }),
    );
    expect(document.body.textContent).toContain("Startup error: ReferenceError");
  });

  it("stops observing errors and timers after Angular starts successfully", () => {
    window.dispatchEvent(new Event("just-vault:ready"));
    document.body.textContent = "Signed-in vault";
    jest.advanceTimersByTime(20000);
    window.dispatchEvent(new CustomEvent("just-vault:failed", { detail: { name: "TypeError" } }));
    expect(document.body.textContent).toBe("Signed-in vault");
  });

  it("does not display arbitrary custom exception names", () => {
    window.dispatchEvent(
      new CustomEvent("just-vault:failed", { detail: { name: "secret-value" } }),
    );
    expect(document.body.textContent).toContain("StartupError");
    expect(document.body.textContent).not.toContain("secret-value");
  });
});
