import { Injectable } from "@angular/core";

/**
 * JustVault: this deployment has no premium tier, so premium upsells are never shown.
 */
@Injectable({
  providedIn: "root",
})
export class PremiumUpsellService {
  showUpsell() {
    return false;
  }
}
