"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE,
  SESSION_DAYS,
  authConfigured,
  createSessionToken,
  passwordMatches,
} from "@/lib/admin-token";

export type LoginState = { message?: string } | null;

// محدودیت تلاش: بعد از ۸ رمز اشتباه از یک آدرس، ۱۵ دقیقه صبر لازم است
const attempts = new Map<string, { count: number; first: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 8;

function clientKey(h: Headers): string {
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "local";
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!authConfigured()) {
    return {
      message:
        "رمز ادمین هنوز تنظیم نشده است. در پوشهٔ پروژه دستور «node scripts/setup-admin.mjs» را اجرا کنید و سایت را دوباره راه‌اندازی کنید.",
    };
  }

  const key = clientKey(await headers());
  const now = Date.now();
  const rec = attempts.get(key);
  if (rec && now - rec.first > WINDOW_MS) attempts.delete(key);
  const cur = attempts.get(key);
  if (cur && cur.count >= MAX_FAILS) {
    return { message: "تلاش‌های ناموفق زیاد بود. ۱۵ دقیقه بعد دوباره امتحان کنید." };
  }

  const password = String(formData.get("password") ?? "");
  if (!passwordMatches(password)) {
    attempts.set(key, { count: (cur?.count ?? 0) + 1, first: cur?.first ?? now });
    await new Promise((r) => setTimeout(r, 700)); // کند کردن حدس‌زدن
    return { message: "رمز اشتباه است." };
  }

  attempts.delete(key);
  (await cookies()).set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  redirect("/admin");
}

export async function logoutAction() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}
