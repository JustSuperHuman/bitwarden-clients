import { TestBed } from "@angular/core/testing";

import { PremiumUpsellService } from "./premium-upsell.service";

describe("PremiumUpsellService", () => {
  it("never shows the premium upsell", () => {
    TestBed.configureTestingModule({ providers: [PremiumUpsellService] });
    expect(TestBed.inject(PremiumUpsellService).showUpsell()).toBe(false);
  });
});
