import { ComponentFixture, TestBed } from "@angular/core/testing";

import { PremiumUpgradePromptService } from "@bitwarden/common/vault/abstractions/premium-upgrade-prompt.service";

import { PremiumBadgeComponent } from "./premium-badge.component";

describe("PremiumBadgeComponent", () => {
  let fixture: ComponentFixture<PremiumBadgeComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: PremiumUpgradePromptService, useValue: { promptForPremium: jest.fn() } },
      ],
    });
    fixture = TestBed.createComponent(PremiumBadgeComponent);
  });

  it.each([false, true])("renders nothing on JustVault (iconOnly: %p)", (iconOnly) => {
    fixture.componentRef.setInput("organizationId", "org-1");
    fixture.componentRef.setInput("iconOnly", iconOnly);
    fixture.detectChanges();

    expect(fixture.nativeElement.childElementCount).toBe(0);
    expect(fixture.nativeElement.textContent).toBe("");
  });
});
