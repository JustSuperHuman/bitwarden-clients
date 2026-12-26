import { BrowserPremiumUpgradePromptService } from "./browser-premium-upgrade-prompt.service";

describe("BrowserPremiumUpgradePromptService", () => {
  it("resolves without opening anything (JustVault has no premium upgrade flow)", async () => {
    const service = new BrowserPremiumUpgradePromptService();

    await expect(service.promptForPremium()).resolves.toBeUndefined();
  });
});
