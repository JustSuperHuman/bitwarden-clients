// SPDX-License-Identifier: GPL-3.0-only
import { ChangeDetectionStrategy, Component } from "@angular/core";

import { ContainerComponent } from "@bitwarden/components";

import { HeaderModule } from "../../../layouts/header/header.module";

import { JustVaultExtensionInstallComponent } from "./just-vault-extension-install.component";

/** Tools page that always offers the extension, for first installs and for updates. */
@Component({
  selector: "app-just-vault-extension-page",
  template: `
    <app-header></app-header>
    <bit-container>
      <app-just-vault-extension-install></app-just-vault-extension-install>
    </bit-container>
  `,
  imports: [ContainerComponent, HeaderModule, JustVaultExtensionInstallComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JustVaultExtensionPageComponent {}
