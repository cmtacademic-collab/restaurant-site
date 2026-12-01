// تبدیل ارقام فارسی و عربی به انگلیسی
export function normalizeDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

// شماره موبایل ایران: 09123456789 (پیش‌شماره‌های +98 و 0098 هم قبول می‌شود)
export function normalizePhone(input: string): string | null {
  let p = normalizeDigits(input).replace(/[\s\-()]/g, "");
  if (p.startsWith("+98")) p = "0" + p.slice(3);
  else if (p.startsWith("0098")) p = "0" + p.slice(4);
  else if (p.startsWith("98") && p.length === 12) p = "0" + p.slice(2);
  return /^09\d{9}$/.test(p) ? p : null;
}
