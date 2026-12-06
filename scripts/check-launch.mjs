// قبل از راه‌اندازی اجرا کنید: npm run check-launch
// بررسی می‌کند اطلاعات نمونه‌ی config/site.ts و دسترسی ادمین هنوز جایگزین نشده‌اند.

import { readFileSync, existsSync } from "node:fs";

const cfg = readFileSync("config/site.ts", "utf8");
const problems = [];

const samples = [
  ["۰۰۰۰۰۰۰۰", "شماره تلفن هنوز نمونه است (phone)"],
  ["خیابان نمونه", "آدرس هنوز نمونه است (address)"],
  ["example", "لینک نقشه یا اینستاگرام هنوز نمونه است (mapUrl / instagram)"],
];
for (const [needle, msg] of samples) if (cfg.includes(needle)) problems.push(msg);

const logo = /logo:\s*"([^"]+)"/.exec(cfg)?.[1];
if (logo === "/logo.svg" && readFileSync("public/logo.svg", "utf8").includes("لوگوی نمونه")) {
  problems.push("لوگو هنوز لوگوی نمونه است (public/logo.svg و app/icon.svg)");
}
if (!existsSync(".env")) problems.push("فایل .env نیست؛ node scripts/setup-admin.mjs را اجرا کنید");

if (problems.length === 0) {
  console.log("✅ همه‌چیز آماده به نظر می‌رسد.");
} else {
  console.log("⚠️  این موارد قبل از راه‌اندازی باید درست شوند:\n");
  for (const p of problems) console.log("  •", p);
  process.exitCode = 1;
}
