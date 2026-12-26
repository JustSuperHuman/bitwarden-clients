import { ChangeDetectionStrategy, Component, inject, input, output } from "@angular/core";

import { PremiumUpgradePromptService } from "@bitwarden/common/vault/abstractions/premium-upgrade-prompt.service";

/**
 * JustVault: this deployment has no premium tier, so the badge never renders. The component keeps
 * upstream's public API so the templates that place it do not have to change.
 */
@Component({
  selector: "app-premium-badge",
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PremiumBadgeComponent {
  private readonly premiumUpgradePromptService = inject(PremiumUpgradePromptService);

  readonly organizationId = input<string>();
  readonly iconOnly = input<boolean>(false);
  readonly clicked = output<Event>();

  async promptForPremium(event: Event) {
    event.stopPropagation();
    event.preventDefault();
    await this.premiumUpgradePromptService.promptForPremium(this.organizationId());
  }
}
