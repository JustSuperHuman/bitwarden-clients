import { TestBed } from "@angular/core/testing";
import { mock } from "jest-mock-extended";

import { DeviceType } from "@bitwarden/common/enums";
import { I18nService } from "@bitwarden/common/platform/abstractions/i18n.service";
import { PlatformUtilsService } from "@bitwarden/common/platform/abstractions/platform-utils.service";
import { ToastService } from "@bitwarden/components";

import { justVaultExtension } from "./just-vault-extension";
import { JustVaultExtensionInstallComponent } from "./just-vault-extension-install.component";

describe("JustVaultExtensionInstallComponent", () => {
  const platformUtilsService = mock<PlatformUtilsService>();

  function render(): HTMLElement {
    TestBed.configureTestingModule({
      imports: [JustVaultExtensionInstallComponent],
      providers: [
        { provide: PlatformUtilsService, useValue: platformUtilsService },
        { provide: ToastService, useValue: mock<ToastService>() },
        { provide: I18nService, useValue: { t: (key: string, p1?: string) => p1 ?? key } },
      ],
    });
    const fixture = TestBed.createComponent(JustVaultExtensionInstallComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  beforeEach(() => {
    process.env.LOCAL_OTP_VAULT = "https://vault.example.test";
    process.env.JUST_VAULT_EXTENSION_VERSION = "2026.1.2.3";
    platformUtilsService.getDevice.mockReturnValue(DeviceType.ChromeBrowser);
  });

  afterEach(() => {
    delete process.env.LOCAL_OTP_VAULT;
    delete process.env.JUST_VAULT_EXTENSION_VERSION;
  });

  it("downloads the packaged extension and shows its version", () => {
    const element = render();
    const link = element.querySelector<HTMLAnchorElement>("[data-testid=download-extension]");

    expect(link?.getAttribute("href")).toBe("/downloads/JustVault.zip?v=2026.1.2.3");
    expect(link?.hasAttribute("download")).toBe(true);
    expect(element.textContent).toContain("2026.1.2.3");
  });

  it.each([
    [DeviceType.ChromeBrowser, "chrome://extensions"],
    [DeviceType.EdgeBrowser, "edge://extensions"],
  ])("copies the extensions page address for device %s", (device, address) => {
    platformUtilsService.getDevice.mockReturnValue(device);
    const element = render();

    expect(element.querySelector("code")?.textContent).toBe(address);
    element.querySelector<HTMLButtonElement>("button")?.click();
    expect(platformUtilsService.copyToClipboard).toHaveBeenCalledWith(address);
  });

  it("offers nothing when the build has no JustVault server", () => {
    delete process.env.LOCAL_OTP_VAULT;

    expect(justVaultExtension()).toBeNull();
    expect(render().querySelector("a")).toBeNull();
  });
});
