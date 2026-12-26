// SPDX-License-Identifier: GPL-3.0-only

import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks, tick } from "@angular/core/testing";
import { mock } from "jest-mock-extended";

import { I18nService } from "@bitwarden/common/platform/abstractions/i18n.service";
import { PlatformUtilsService } from "@bitwarden/common/platform/abstractions/platform-utils.service";
import { ToastService } from "@bitwarden/components";

import { LocalOtpGenerator } from "./local-otp";
import { LOCAL_OTP_CLOCK, LOCAL_OTP_FACTORY, LocalOtpComponent } from "./local-otp.component";

describe("LocalOtpComponent", () => {
  let fixture: ComponentFixture<LocalOtpComponent>;
  let now: number;
  const codeAt = jest.fn<Promise<string>, [number]>();
  const create = jest.fn<Promise<LocalOtpGenerator>, [string]>();
  const platform = mock<PlatformUtilsService>();

  beforeEach(async () => {
    now = 29000;
    codeAt.mockReset().mockResolvedValue("123456");
    create.mockReset().mockResolvedValue({ period: 30, codeAt });
    platform.copyToClipboard.mockClear();
    await TestBed.configureTestingModule({
      imports: [LocalOtpComponent],
      providers: [
        { provide: LOCAL_OTP_FACTORY, useValue: create },
        { provide: LOCAL_OTP_CLOCK, useValue: () => now },
        { provide: PlatformUtilsService, useValue: platform },
        { provide: ToastService, useValue: mock<ToastService>() },
        { provide: I18nService, useValue: { t: (key: string) => key } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(LocalOtpComponent);
    fixture.componentRef.setInput("seed", "test-seed");
  });

  afterEach(() => {
    fixture.destroy();
    jest.restoreAllMocks();
  });

  function render() {
    fixture.detectChanges();
    flushMicrotasks();
    fixture.detectChanges();
  }

  it("shows a code, its remaining lifetime, and copies only the code", fakeAsync(() => {
    render();
    expect(fixture.nativeElement.querySelector("input").value).toBe("123 456");
    expect(
      fixture.nativeElement.querySelector('[data-testid="local-otp-countdown"]').textContent.trim(),
    ).toBe("1s");
    fixture.nativeElement.querySelector("button").click();
    expect(platform.copyToClipboard).toHaveBeenCalledWith("123456");
    fixture.destroy();
  }));

  it("rolls over at a period boundary and refreshes on visibility changes", fakeAsync(() => {
    render();
    now = 30000;
    codeAt.mockResolvedValue("654321");
    tick(250);
    flushMicrotasks();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector("input").value).toBe("654 321");
    expect(
      fixture.nativeElement.querySelector('[data-testid="local-otp-countdown"]').textContent.trim(),
    ).toBe("30s");
    now = 61000;
    document.dispatchEvent(new Event("visibilitychange"));
    flushMicrotasks();
    expect(codeAt).toHaveBeenLastCalledWith(61000);
    fixture.destroy();
  }));

  it("does not generate when view permission is denied and clears after revocation", fakeAsync(() => {
    fixture.componentRef.setInput("canView", false);
    render();
    expect(create).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector("input")).toBeNull();
    fixture.componentRef.setInput("canView", true);
    render();
    expect(fixture.nativeElement.querySelector("input").value).toBe("123 456");
    fixture.componentRef.setInput("canView", false);
    render();
    now = 60000;
    tick(500);
    expect(fixture.nativeElement.querySelector("input")).toBeNull();
    expect(codeAt).toHaveBeenCalledTimes(1);
    fixture.destroy();
  }));

  it("discards an old item's pending generation when switching items", fakeAsync(() => {
    let finishOld!: (generator: LocalOtpGenerator) => void;
    create.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishOld = resolve;
        }),
    );
    render();
    fixture.componentRef.setInput("seed", "new-seed");
    render();
    finishOld({ period: 30, codeAt: async () => "999999" });
    flushMicrotasks();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector("input").value).toBe("123 456");
    fixture.destroy();
  }));

  it("shows an error without exposing the seed and disables copying", fakeAsync(() => {
    create.mockRejectedValue(new Error("private-seed-details"));
    render();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain(
      "localOtpInvalidKey",
    );
    expect(fixture.nativeElement.textContent).not.toContain("private-seed-details");
    expect(fixture.nativeElement.querySelector("button").getAttribute("aria-disabled")).toBe(
      "true",
    );
    fixture.nativeElement.querySelector("button").click();
    expect(platform.copyToClipboard).not.toHaveBeenCalled();
    fixture.destroy();
  }));

  it("stops all work when the item view is destroyed", fakeAsync(() => {
    render();
    fixture.destroy();
    now = 90000;
    tick(1000);
    document.dispatchEvent(new Event("visibilitychange"));
    flushMicrotasks();
    expect(codeAt).toHaveBeenCalledTimes(1);
  }));
});
