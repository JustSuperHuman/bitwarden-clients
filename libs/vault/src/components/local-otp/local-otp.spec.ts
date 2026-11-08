// SPDX-License-Identifier: GPL-3.0-only

import { webcrypto } from "node:crypto";

import { createLocalOtpGenerator } from "./local-otp";

const subtle = webcrypto.subtle as unknown as SubtleCrypto;
const sha1Seed = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";

function referenceSeed(length: number): string {
  const ascii = "1234567890".repeat(7).slice(0, length);
  const bits = [...ascii]
    .map((character) => character.charCodeAt(0).toString(2).padStart(8, "0"))
    .join("");
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  return (bits.match(/.{1,5}/g) ?? [])
    .map((group) => alphabet[parseInt(group.padEnd(5, "0"), 2)])
    .join("");
}

describe("local OTP RFC 6238 generator", () => {
  const vectors = [
    [59, "94287082", "46119246", "90693936"],
    [1111111109, "07081804", "68084774", "25091201"],
    [1111111111, "14050471", "67062674", "99943326"],
    [1234567890, "89005924", "91819424", "93441116"],
    [2000000000, "69279037", "90698825", "38618901"],
    [20000000000, "65353130", "77737706", "47863826"],
  ] as const;

  it.each(vectors)(
    "matches all three RFC hashes at %s seconds",
    async (time, sha1, sha256, sha512) => {
      for (const [algorithm, length, expected] of [
        ["SHA1", 20, sha1],
        ["SHA256", 32, sha256],
        ["SHA512", 64, sha512],
      ] as const) {
        const generator = await createLocalOtpGenerator(
          `otpauth://totp/Test?secret=${referenceSeed(length)}&algorithm=${algorithm}&digits=8`,
          subtle,
        );
        expect(await generator.codeAt(time * 1000)).toBe(expected);
      }
    },
  );

  it("accepts a plain Base32 secret and defaults to 6 digits / 30 seconds", async () => {
    const generator = await createLocalOtpGenerator(sha1Seed.toLowerCase(), subtle);
    expect(generator.period).toBe(30);
    expect(await generator.codeAt(59000)).toBe("287082");
  });

  it("uses the configured period and changes at the exact boundary", async () => {
    const generator = await createLocalOtpGenerator(
      `otpauth://totp/Test?secret=${sha1Seed}&period=60`,
      subtle,
    );
    expect(generator.period).toBe(60);
    expect(await generator.codeAt(59999)).toBe("755224");
    expect(await generator.codeAt(60000)).toBe("287082");
  });

  it.each([
    "",
    "A",
    "MZXW6!",
    "MZXW7",
    "====",
    "JBSWY3DPEHPK3PX1",
    `otpauth://hotp/Test?secret=${sha1Seed}`,
    `otpauth://totp/Test?secret=${sha1Seed}&period=0`,
    `otpauth://totp/Test?secret=${sha1Seed}&period=-1`,
    `otpauth://totp/Test?secret=${sha1Seed}&period=1.5`,
    `otpauth://totp/Test?secret=${sha1Seed}&digits=4`,
    `otpauth://totp/Test?secret=${sha1Seed}&algorithm=MD5`,
    `otpauth://totp/Test?secret=${sha1Seed}&secret=${sha1Seed}`,
  ])("rejects invalid or unsupported keys (%#)", async (value) => {
    await expect(createLocalOtpGenerator(value, subtle)).rejects.toThrow();
  });

  it("rejects invalid times", async () => {
    const generator = await createLocalOtpGenerator(sha1Seed, subtle);
    for (const timestamp of [-1, NaN, Infinity]) {
      await expect(generator.codeAt(timestamp)).rejects.toThrow("Invalid authenticator time");
    }
  });
});
