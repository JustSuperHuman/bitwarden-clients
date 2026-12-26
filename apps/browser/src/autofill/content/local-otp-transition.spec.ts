import { LocalOtpTransition } from "./local-otp-transition";

describe("same-page OTP transitions", () => {
  let now: number;
  let transition: LocalOtpTransition;

  beforeEach(() => {
    now = 1000;
    document.body.innerHTML = "";
    transition = new LocalOtpTransition(document, () => now);
  });

  function addField(attributes: string) {
    const holder = document.createElement("div");
    holder.innerHTML = `<input ${attributes}>`;
    const input = holder.firstElementChild as HTMLInputElement;
    input.getClientRects = () => [{ width: 100, height: 30 }] as unknown as DOMRectList;
    document.body.append(input);
    return input;
  }

  it("reports an OTP field added after filling while the URL is unchanged, once", () => {
    transition.arm();
    expect(transition.detect()).toBe(false);
    addField('autocomplete="one-time-code"');
    expect(transition.detect()).toBe(true);
    expect(transition.detect()).toBe(false);
  });

  it("recognizes a TOTP label without an autocomplete attribute", () => {
    transition.arm();
    addField('id="totpPin" inputmode="numeric"');
    expect(transition.detect()).toBe(true);
  });

  it("does not report fields before a fill or after two minutes", () => {
    addField('autocomplete="one-time-code"');
    expect(transition.detect()).toBe(false);
    transition.arm();
    now += 120000;
    expect(transition.detect()).toBe(false);
  });

  it.each(["disabled", "readonly", 'name="recovery-code"'])(
    "ignores non-fillable or unrelated fields: %s",
    (attributes) => {
      transition.arm();
      addField(`autocomplete="one-time-code" ${attributes}`);
      expect(transition.detect()).toBe(false);
    },
  );

  it("ignores hidden and already filled OTP inputs", () => {
    transition.arm();
    const hidden = addField('autocomplete="one-time-code"');
    hidden.getClientRects = () => [] as unknown as DOMRectList;
    const filled = addField('autocomplete="one-time-code"');
    filled.value = "123456";
    expect(transition.detect()).toBe(false);
  });

  it("ignores unrelated postal-code fields", () => {
    transition.arm();
    addField('name="postal-code"');
    expect(transition.detect()).toBe(false);
  });
});
