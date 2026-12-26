import { Router } from "@angular/router";
import { of } from "rxjs";

import { AccountService } from "@bitwarden/common/auth/abstractions/account.service";
import { BillingAccountProfileStateService } from "@bitwarden/common/billing/abstractions";
import { PlatformUtilsService } from "@bitwarden/common/platform/abstractions/platform-utils.service";
import { SyncService } from "@bitwarden/common/platform/sync";
import { OrganizationId } from "@bitwarden/common/types/guid";
import { DialogService } from "@bitwarden/components";

import { WebVaultPremiumUpgradePromptService } from "./web-premium-upgrade-prompt.service";

describe("WebVaultPremiumUpgradePromptService", () => {
  const dialogService = { openSimpleDialog: jest.fn() } as unknown as jest.Mocked<DialogService>;
  const router = { navigate: jest.fn() } as unknown as jest.Mocked<Router>;
  let service: WebVaultPremiumUpgradePromptService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new WebVaultPremiumUpgradePromptService(
      dialogService,
      { activeAccount$: of({ id: "user-123" }) } as unknown as AccountService,
      { fullSync: jest.fn() } as unknown as SyncService,
      {
        hasPremiumFromAnySource$: jest.fn().mockReturnValue(of(false)),
      } as unknown as BillingAccountProfileStateService,
      { isSelfHost: jest.fn().mockReturnValue(false) } as unknown as PlatformUtilsService,
      router,
    );
  });

  // JustVault has no premium tier, so nothing is prompted and nothing navigates to billing.
  it("does nothing for an individual premium prompt", async () => {
    await service.promptForPremium();

    expect(dialogService.openSimpleDialog).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it("does nothing for an organization upgrade prompt", async () => {
    await service.promptForPremium("org-1" as OrganizationId);

    expect(dialogService.openSimpleDialog).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
