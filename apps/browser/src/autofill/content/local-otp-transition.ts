// SPDX-License-Identifier: GPL-3.0-only

/** Reports newly visible OTP fields briefly after a fill, including same-URL forms. */
export class LocalOtpTransition {
  private expiresAt = 0;
  private seen = new WeakSet<HTMLInputElement>();

  constructor(
    private readonly document: Document,
    private readonly now: () => number = () => Date.now(),
  ) {}

  arm() {
    this.expiresAt = this.now() + 120000;
    this.seen = new WeakSet();
  }

  detect(): boolean {
    if (this.now() >= this.expiresAt) {
      return false;
    }
    let detected = false;
    for (const field of this.document.querySelectorAll<HTMLInputElement>("input")) {
      if (
        this.seen.has(field) ||
        field.value ||
        field.disabled ||
        field.readOnly ||
        !["text", "tel", "number"].includes(field.type) ||
        !field.getClientRects().length
      ) {
        continue;
      }
      const description = [
        field.id,
        field.name,
        field.placeholder,
        ...Array.from(field.labels ?? [], (label) => label.textContent),
      ].join(" ");
      if (
        !/backup|recovery/i.test(description) &&
        (field.autocomplete === "one-time-code" ||
          /otp|two.?factor|2fa|mfa|verification.?code|security.?code/i.test(description))
      ) {
        this.seen.add(field);
        detected = true;
      }
    }
    // This reports a page fact only. Account, origin, permission and expiry checks remain in
    // the background, which alone can resolve the selected encrypted login and release a code.
    return detected;
  }
}
