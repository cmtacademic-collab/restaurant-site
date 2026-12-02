// Admin password setup:  node scripts/setup-admin.mjs
// تنظیم رمز پنل ادمین
// فایل .env را می‌سازد (یا به‌روز می‌کند) و یک کلید امضای تصادفی هم در آن می‌گذارد.
// فایل .env در گیت ذخیره نمی‌شود. روی سرور هم همین کار را جدا انجام بده.

import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";

const rl = createInterface({ input: process.stdin, output: process.stdout });
const password = (await rl.question("New admin password (min 8 chars, no quotes, #, $): ")).trim();
rl.close();

if (password.length < 8) {
  console.log("Password must be at least 8 characters. Run again.");
  process.exit(1);
}
if (/[\r\n"'#$]/.test(password)) {
  console.log("Password must not contain quotes, # or $. Choose another.");
  process.exit(1);
}

const file = ".env";
let lines = existsSync(file) ? readFileSync(file, "utf8").split(/\r?\n/) : [];
const has = (k) => lines.some((l) => l.startsWith(`${k}=`));
const set = (k, v) => {
  lines = lines.filter((l) => !l.startsWith(`${k}=`));
  lines.push(`${k}=${v}`);
};

set("ADMIN_PASSWORD", password);
// کلید امضا فقط یک بار ساخته می‌شود تا ورودهای فعلی با هر بار اجرا نپرند
if (!has("SESSION_SECRET")) set("SESSION_SECRET", randomBytes(32).toString("hex"));

writeFileSync(file, lines.filter((l, i) => l !== "" || i < lines.length - 1).join("\n") + "\n");
console.log("Done. .env saved. Stop the site (Ctrl+C) and start it again with: npm run dev");
