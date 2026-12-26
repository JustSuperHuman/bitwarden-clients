// SPDX-License-Identifier: GPL-3.0-only

import { UserId } from "@bitwarden/common/types/guid";

import AutofillField from "../models/autofill-field";
import { AutoFillConstants } from "../services/autofill-constants";
import { fieldContainsKeyword, KeywordMatchMode } from "../utils/qualification";

export function isLocalOtpField(field: AutofillField): boolean {
  return (
    field.viewable &&
    !field.disabled &&
    !field.readonly &&
    ["text", "tel", "number"].includes(field.type ?? "") &&
    (field.autoCompleteType === "one-time-code" ||
      fieldContainsKeyword(field, AutoFillConstants.TotpFieldNames) ||
      fieldContainsKeyword(
        field,
        AutoFillConstants.AbbreviatedTotpFieldNames,
        KeywordMatchMode.MatchesToken,
      )) &&
    !fieldContainsKeyword(field, AutoFillConstants.RecoveryCodeFieldNames)
  );
}

type PendingOtp = { userId: UserId; cipherId: string; origin: string; expiresAt: number };

/** Holds identifiers only. A worker restart cancels pending fills; nothing is persisted. */
export class LocalOtpContinuation {
  private readonly pending = new Map<number, PendingOtp>();

  constructor(private readonly now: () => number) {}

  remember(tabId: number, url: string, userId: UserId, cipherId: string) {
    const origin = this.httpsOrigin(url);
    this.forget(tabId);
    if (!origin) {
      return;
    }
    // Bound memory even if a tab closes before another lifecycle event is delivered.
    for (const [id, entry] of this.pending) {
      if (entry.expiresAt <= this.now()) {
        this.forget(id);
      }
    }
    if (this.pending.size >= 64) {
      this.forget(this.pending.keys().next().value!);
    }
    this.pending.set(tabId, { userId, cipherId, origin, expiresAt: this.now() + 120000 });
  }

  has(tabId: number): boolean {
    return this.pending.has(tabId);
  }

  resolve(tabId: number, url: string, userId: UserId | null): string | undefined {
    const entry = this.pending.get(tabId);
    if (
      !entry ||
      entry.expiresAt <= this.now() ||
      entry.userId !== userId ||
      entry.origin !== this.httpsOrigin(url)
    ) {
      this.forget(tabId);
      return undefined;
    }
    return entry.cipherId;
  }

  forget(tabId: number) {
    this.pending.delete(tabId);
  }

  clear() {
    this.pending.clear();
  }

  private httpsOrigin(url: string): string | undefined {
    try {
      const parsed = new URL(url);
      return parsed.protocol === "https:" ? parsed.origin : undefined;
    } catch {
      return undefined;
    }
  }
}
