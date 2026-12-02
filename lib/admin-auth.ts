// بررسی ورود ادمین در سرور. در هر صفحه و هر اکشن ادمین، requireAdmin() صدا زده می‌شود.

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "./admin-token";

export async function isAdmin(): Promise<boolean> {
  // بررسی ورود همیشه باید در زمان درخواست انجام شود، نه هنگام پیش‌ساخت صفحه
  // (انقضای نشست به زمان فعلی وابسته است).
  await connection();
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return verifySessionToken(token);
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}
