// امضا و بررسی کوکی ورود ادمین (بدون ذخیره چیزی در دیتابیس).
// کوکی فقط «زمان انقضا» دارد و با SESSION_SECRET امضا می‌شود؛ بدون کلید کسی نمی‌تواند آن را جعل کند.

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "admin_session";
export const SESSION_DAYS = 7;

export function authConfigured(): boolean {
  return (
    Boolean(process.env.ADMIN_PASSWORD) &&
    (process.env.SESSION_SECRET ?? "").length >= 16
  );
}

function sign(payload: string): string {
  return createHmac("sha256", process.env.SESSION_SECRET ?? "").update(payload).digest("base64url");
}

export function createSessionToken(): string {
  const exp = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ exp })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !authConfigured()) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}

// مقایسهٔ رمز بدون درز زمانی (هر دو را هش می‌کنیم تا طولشان برابر شود)
export function passwordMatches(input: string): boolean {
  const real = process.env.ADMIN_PASSWORD ?? "";
  if (!real) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(real).digest();
  return timingSafeEqual(a, b);
}
