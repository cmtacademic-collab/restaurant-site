// منطق «باز / بسته» و ساعت کاری. تابع‌های خالص: هم در سرور و هم در مرورگر کار می‌کنند.
// ساعت‌ها همیشه به وقت تهران حساب می‌شوند.

import { siteConfig } from "@/config/site";

export type DayHours = { on: boolean; from: string; to: string };

export type StoreSettings = {
  manualClosed: boolean; // کلید «الان سفارش نمی‌گیریم»
  closedMessage: string; // پیام اختیاری برای مشتری
  hours: DayHours[]; // ۷ روز؛ از شنبه (۰) تا جمعه (۶)
  deliveryTime: string;
  pickupTime: string;
};

export const DAY_NAMES = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

const TIME_RE = /^([01]?\d|2[0-4]):([0-5]\d)$/;

export function isValidTime(v: string): boolean {
  if (!TIME_RE.test(v)) return false;
  return v === "24:00" || toMinutes(v) < 24 * 60;
}

export function toMinutes(v: string): number {
  const m = TIME_RE.exec(v);
  if (!m) return 0;
  return Number(m[1]) * 60 + Number(m[2]);
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

// مقدار پیش‌فرض: همان ساعت‌هایی که در config/site.ts نوشته شده
export function defaultSettings(): StoreSettings {
  const from = `${pad(Math.floor(siteConfig.openMinutes / 60) % 24)}:${pad(siteConfig.openMinutes % 60)}`;
  const to = `${pad(Math.floor(siteConfig.closeMinutes / 60) % 24)}:${pad(siteConfig.closeMinutes % 60)}`;
  return {
    manualClosed: false,
    closedMessage: "",
    hours: Array.from({ length: 7 }, () => ({ on: true, from, to })),
    deliveryTime: siteConfig.deliveryTime,
    pickupTime: siteConfig.pickupTime,
  };
}

// هر چیزی که از دیتابیس آمد را به یک تنظیمات سالم تبدیل می‌کند (مقدارهای خراب با پیش‌فرض جایگزین می‌شوند)
export function sanitizeSettings(raw: unknown): StoreSettings {
  const def = defaultSettings();
  if (!raw || typeof raw !== "object") return def;
  const r = raw as Record<string, unknown>;
  const hours = Array.isArray(r.hours) ? r.hours : [];
  return {
    manualClosed: r.manualClosed === true,
    closedMessage: typeof r.closedMessage === "string" ? r.closedMessage.slice(0, 200) : "",
    hours: def.hours.map((d, i) => {
      const h = hours[i] as Record<string, unknown> | undefined;
      return {
        on: h ? h.on !== false : d.on,
        from: typeof h?.from === "string" && TIME_RE.test(h.from) ? h.from : d.from,
        to: typeof h?.to === "string" && TIME_RE.test(h.to) ? h.to : d.to,
      };
    }),
    deliveryTime:
      typeof r.deliveryTime === "string" && r.deliveryTime.trim()
        ? r.deliveryTime.trim().slice(0, 40)
        : def.deliveryTime,
    pickupTime:
      typeof r.pickupTime === "string" && r.pickupTime.trim()
        ? r.pickupTime.trim().slice(0, 40)
        : def.pickupTime,
  };
}

const WEEKDAY_INDEX: Record<string, number> = {
  Sat: 0, Sun: 1, Mon: 2, Tue: 3, Wed: 4, Thu: 5, Fri: 6,
};

// روز هفته (شنبه = ۰) و دقیقهٔ گذشته از نیمه‌شب، به وقت تهران
export function tehranNow(date: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Tehran",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    day: WEEKDAY_INDEX[get("weekday")] ?? 0,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export type StoreState = {
  open: boolean;
  reason: "open" | "manual" | "hours";
  message: string; // متن مناسب برای نمایش به مشتری وقتی بسته است
  next: string; // مثلاً «امروز از ۱۱:۰۰ باز می‌شویم»
};

export function fmtTime(v: string): string {
  const m = TIME_RE.exec(v);
  if (!m) return v;
  return `${pad(Number(m[1]) % 24)}:${m[2]}`.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

// اگر «تا» از «از» کوچک‌تر یا مساوی باشد، یعنی تا همان ساعت روز بعد باز است (مثلاً ۱۸:۰۰ تا ۰۲:۰۰).
export function computeStoreState(s: StoreSettings, date: Date = new Date()): StoreState {
  const { day, minutes } = tehranNow(date);
  const today = s.hours[day];
  const yest = s.hours[(day + 6) % 7];

  const todayFrom = toMinutes(today.from);
  const todayTo = toMinutes(today.to);
  const yFrom = toMinutes(yest.from);
  const yTo = toMinutes(yest.to);

  const inToday =
    today.on && (todayTo > todayFrom ? minutes >= todayFrom && minutes < todayTo : minutes >= todayFrom);
  const inYesterdayTail = yest.on && yTo <= yFrom && minutes < yTo;

  if (s.manualClosed) {
    return { open: false, reason: "manual", message: s.closedMessage.trim(), next: "" };
  }
  if (inToday || inYesterdayTail) {
    return { open: true, reason: "open", message: "", next: "" };
  }

  let next = "";
  if (today.on && minutes < todayFrom) {
    next = `امروز از ساعت ${fmtTime(today.from)} باز می‌شویم.`;
  } else {
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (s.hours[d].on) {
        next =
          i === 1
            ? `فردا از ساعت ${fmtTime(s.hours[d].from)} باز می‌شویم.`
            : `${DAY_NAMES[d]} از ساعت ${fmtTime(s.hours[d].from)} باز می‌شویم.`;
        break;
      }
    }
  }
  return { open: false, reason: "hours", message: s.closedMessage.trim(), next };
}

// خلاصهٔ خوانا برای فوتر: روزهای پشت‌سرهم با ساعت یکسان یک خط می‌شوند.
export function hoursLines(hours: DayHours[]): string[] {
  const label = (h: DayHours) => (h.on ? `${fmtTime(h.from)} تا ${fmtTime(h.to)}` : "تعطیل");
  const allSame = hours.every((h) => label(h) === label(hours[0]));
  if (allSame) return [hours[0].on ? `هر روز از ${label(hours[0])}` : "تعطیل"];
  const lines: string[] = [];
  let i = 0;
  while (i < 7) {
    let j = i;
    while (j + 1 < 7 && label(hours[j + 1]) === label(hours[i])) j++;
    lines.push(`${i === j ? DAY_NAMES[i] : `${DAY_NAMES[i]} تا ${DAY_NAMES[j]}`}: ${label(hours[i])}`);
    i = j + 1;
  }
  return lines;
}
