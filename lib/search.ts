// نرمال‌سازی متن فارسی برای جستجو: ی/ک عربی، ارقام فارسی و عربی، فاصلهٔ مجازی و اعراب
export function normalizeFa(input: string): string {
  return input
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u200c\u200f\u200e]/g, " ")
    .replace(/[\u064b-\u065f\u0670]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// هر کلمهٔ جستجو باید در نام یا توضیح غذا باشد
export function matchesQuery(haystack: string, query: string): boolean {
  const h = normalizeFa(haystack);
  return normalizeFa(query)
    .split(" ")
    .filter(Boolean)
    .every((w) => h.includes(w));
}
