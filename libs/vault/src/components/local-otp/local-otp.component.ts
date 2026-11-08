// SPDX-License-Identifier: GPL-3.0-only

import { DOCUMENT } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  InjectionToken,
  input,
  signal,
} from "@angular/core";

import { JslibModule } from "@bitwarden/angular/jslib.module";
import { FormFieldModule, IconButtonModule } from "@bitwarden/components";

import { createLocalOtpGenerator } from "./local-otp";

export const LOCAL_OTP_FACTORY = new InjectionToken<typeof createLocalOtpGenerator>(
  "Local OTP generator factory",
  { providedIn: "root", factory: () => createLocalOtpGenerator },
);

export const LOCAL_OTP_CLOCK = new InjectionToken<() => number>("Local OTP clock", {
  providedIn: "root",
  factory: () => () => Date.now(),
});

@Component({
  selector: "bit-local-otp",
  templateUrl: "local-otp.component.html",
  imports: [JslibModule, FormFieldModule, IconButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocalOtpComponent {
  readonly seed = input.required<string>();
  readonly canView = input(true);
  protected readonly code = signal("");
  protected readonly remaining = signal(0);
  protected readonly failed = signal(false);

  private readonly document = inject(DOCUMENT);
  private readonly createGenerator = inject(LOCAL_OTP_FACTORY);
  private readonly now = inject(LOCAL_OTP_CLOCK);

  constructor() {
    effect((onCleanup) => {
      const seed = this.seed();
      const canView = this.canView();
      this.code.set("");
      this.remaining.set(0);
      this.failed.set(false);
      if (!canView || !seed.trim()) {
        return;
      }
      let active = true;
      let timer: ReturnType<typeof setInterval> | undefined;
      let refresh = () => {};
      onCleanup(() => {
        active = false;
        clearInterval(timer);
        this.document.removeEventListener("visibilitychange", refresh);
      });
      void this.createGenerator(seed)
        .then((generator) => {
          if (!active) {
            return;
          }
          let lastCounter = -1;
          let updating = false;
          refresh = () => {
            if (!active || updating) {
              return;
            }
            const now = this.now();
            const counter = Math.floor(now / 1000 / generator.period);
            this.remaining.set(generator.period - (Math.floor(now / 1000) % generator.period));
            if (counter === lastCounter) {
              return;
            }
            this.code.set("");
            updating = true;
            void generator
              .codeAt(now)
              .then((code) => {
                if (active && Math.floor(this.now() / 1000 / generator.period) === counter) {
                  this.code.set(code);
                  this.failed.set(false);
                  lastCounter = counter;
                }
              })
              .catch(() => {
                if (active) {
                  this.failed.set(true);
                }
              })
              .finally(() => {
                updating = false;
              });
          };
          refresh();
          timer = setInterval(refresh, 250);
          this.document.addEventListener("visibilitychange", refresh);
        })
        .catch(() => {
          if (active) {
            this.failed.set(true);
          }
        });
    });
  }

  protected formattedCode(): string {
    const code = this.code();
    const middle = Math.floor(code.length / 2);
    return code ? code.slice(0, middle) + " " + code.slice(middle) : "—";
  }
}
