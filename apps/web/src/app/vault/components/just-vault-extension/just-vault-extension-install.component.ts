// SPDX-License-Identifier: GPL-3.0-only
import { NgTemplateOutlet } from "@angular/common";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";

import { BitwardenShield } from "@bitwarden/assets/svg";
import { DeviceType } from "@bitwarden/common/enums";
import { PlatformUtilsService } from "@bitwarden/common/platform/abstractions/platform-utils.service";
import {
  ButtonModule,
  CopyClickDirective,
  IconButtonModule,
  SvgModule,
  TypographyModule,
} from "@bitwarden/components";
import { I18nPipe } from "@bitwarden/ui-common";

import { justVaultExtension } from "./just-vault-extension";

/** Downloads the JustVault extension and shows how to add it to the browser. */
@Component({
  selector: "app-just-vault-extension-install",
  templateUrl: "./just-vault-extension-install.component.html",
  imports: [
    ButtonModule,
    CopyClickDirective,
    I18nPipe,
    IconButtonModule,
    NgTemplateOutlet,
    SvgModule,
    TypographyModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JustVaultExtensionInstallComponent {
  protected readonly icon = BitwardenShield;
  protected readonly extension = justVaultExtension();

  /** Browsers refuse links to this page, so people copy the address instead. */
  protected readonly extensionsPage =
    inject(PlatformUtilsService).getDevice() === DeviceType.EdgeBrowser
      ? "edge://extensions"
      : "chrome://extensions";
}
