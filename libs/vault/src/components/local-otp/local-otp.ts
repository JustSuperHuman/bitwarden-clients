// SPDX-License-Identifier: GPL-3.0-only

/** RFC 6238 generator implemented with the browser's Web Crypto API. */
export interface LocalOtpGenerator {
  readonly period: number;
  codeAt(timestamp: number): Promise<string>;
}

function decodeSecret(value: string): Uint8Array<ArrayBuffer> {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const normalized = value.replace(/[\s-]/g, "").toUpperCase();
  if (!/^[A-Z2-7]+=*$/.test(normalized)) {
    throw new Error("Invalid authenticator key");
  }
  const secret = normalized.replace(/=+$/, "");
  if (![0, 2, 4, 5, 7].includes(secret.length % 8)) {
    throw new Error("Invalid authenticator key");
  }
  const bytes = new Uint8Array(new ArrayBuffer(Math.floor((secret.length * 5) / 8)));
  let bits = 0;
  let buffer = 0;
  let position = 0;
  for (const character of secret) {
    buffer = (buffer << 5) | alphabet.indexOf(character);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes[position++] = (buffer >>> bits) & 255;
      buffer &= (1 << bits) - 1;
    }
  }
  if (bytes.length === 0 || buffer !== 0) {
    bytes.fill(0);
    throw new Error("Invalid authenticator key");
  }
  return bytes;
}

/** Accept a Base32 key or a standard otpauth://totp URI. No network or storage is used. */
export async function createLocalOtpGenerator(
  value: string,
  subtle: SubtleCrypto = globalThis.crypto.subtle,
): Promise<LocalOtpGenerator> {
  let secret = value.trim();
  let digits = 6;
  let period = 30;
  let algorithm = "SHA1";
  if (secret.toLowerCase().startsWith("otpauth:")) {
    const uri = new URL(secret);
    if (uri.protocol !== "otpauth:" || uri.hostname !== "totp") {
      throw new Error("Only time-based authenticator keys are supported");
    }
    for (const parameter of ["secret", "digits", "period", "algorithm"]) {
      if (uri.searchParams.getAll(parameter).length > 1) {
        throw new Error("Ambiguous authenticator parameters");
      }
    }
    secret = uri.searchParams.get("secret") ?? "";
    if (uri.searchParams.has("digits")) {
      const raw = uri.searchParams.get("digits") ?? "";
      if (!/^\d+$/.test(raw)) {
        throw new Error("Invalid authenticator digits");
      }
      digits = Number(raw);
    }
    if (uri.searchParams.has("period")) {
      const raw = uri.searchParams.get("period") ?? "";
      if (!/^\d+$/.test(raw)) {
        throw new Error("Invalid authenticator period");
      }
      period = Number(raw);
    }
    algorithm = (uri.searchParams.get("algorithm") ?? "SHA1").toUpperCase().replace(/-/g, "");
  }
  const hash = { SHA1: "SHA-1", SHA256: "SHA-256", SHA512: "SHA-512" }[
    algorithm as "SHA1" | "SHA256" | "SHA512"
  ];
  if (!hash || !Number.isInteger(digits) || digits < 5 || digits > 10) {
    throw new Error("Unsupported authenticator parameters");
  }
  if (!Number.isSafeInteger(period) || period < 1 || period > 86400) {
    throw new Error("Invalid authenticator period");
  }
  const bytes = decodeSecret(secret);
  let key: CryptoKey;
  try {
    key = await subtle.importKey("raw", bytes, { name: "HMAC", hash }, false, ["sign"]);
  } finally {
    bytes.fill(0);
  }
  return {
    period,
    async codeAt(timestamp: number): Promise<string> {
      if (!Number.isFinite(timestamp) || timestamp < 0) {
        throw new Error("Invalid authenticator time");
      }
      const counter = new ArrayBuffer(8);
      new DataView(counter).setBigUint64(0, BigInt(Math.floor(timestamp / 1000 / period)), false);
      const digest = await subtle.sign("HMAC", key, counter);
      const result = new DataView(digest);
      const offset = result.getUint8(digest.byteLength - 1) & 15;
      const number = result.getUint32(offset, false) & 0x7fffffff;
      return (number % 10 ** digits).toString().padStart(digits, "0");
    },
  };
}
