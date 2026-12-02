// ورود سریع: اگر کسی بدون ورود به /admin برود، قبل از ساخت صفحه به صفحهٔ ورود هدایت می‌شود.
// این فقط یک بررسی اولیه است؛ بررسی اصلی در requireAdmin() داخل هر صفحه و اکشن انجام می‌شود.

import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-token";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();
  if (verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.next();
  }
  return NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
