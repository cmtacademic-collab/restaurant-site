import { saveSettingsAction, toggleClosedAction, saveSmsGatewayAction } from "./actions";
import SubmitButton from "@/components/admin/SubmitButton";
import { requireAdmin } from "@/lib/admin-auth";
import { DAY_NAMES, computeStoreState } from "@/lib/store-hours";
import { getSettingsFresh } from "@/lib/store-settings";
import { db } from "@/lib/db";

const field =
  "w-full min-h-11 rounded-xl border border-border bg-white px-3 py-2 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand-soft";

const SAVED_TEXT: Record<string, string> = {
  saved: "✅ تنظیمات ذخیره شد.",
  closed: "🔒 سفارش‌گیری بسته شد. مشتری‌ها دیگر نمی‌توانند سفارش ثبت کنند.",
  opened: "✅ سفارش‌گیری دوباره باز شد (طبق ساعت کاری).",
  sms: "✅ تنظیمات پنل پیامکی ذخیره شد.",
};

const SMS_PROVIDERS = [
  ["kavenegar", "کاوه‌نگار"],
  ["melipayamak", "ملی‌پیامک"],
  ["farazsms", "فراز اس‌ام‌اس"],
  ["ippanel", "IPPanel"],
  ["other", "سرویس دیگر"],
] as const;

export default async function AdminSettingsPage({ searchParams }: PageProps<"/admin/settings">) {
  await requireAdmin();
  const sp = await searchParams;
  const savedRaw = Array.isArray(sp.saved) ? sp.saved[0] : sp.saved;
  const s = await getSettingsFresh();
  const state = computeStoreState(s);
  const c = await db();
  const smsResult = await c.query("SELECT value FROM settings WHERE key = $1", ["sms_gateway"]);
  let sms = { mode: "test", provider: "kavenegar", sender: "" };
  try {
    if (smsResult.rows[0]?.value) sms = { ...sms, ...JSON.parse(String(smsResult.rows[0].value)) };
  } catch { /* use safe defaults */ }
  const t = (v: string) => (v === "24:00" ? "00:00" : v.padStart(5, "0"));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold">تنظیمات فروشگاه</h1>
        <p className="mt-1 text-xs leading-6 text-muted">
          هر تغییر همان لحظه روی سایت مشتری اعمال می‌شود.
        </p>
      </div>

      {savedRaw && SAVED_TEXT[savedRaw] && (
        <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          {SAVED_TEXT[savedRaw]}
        </p>
      )}

      <section className="space-y-3 rounded-2xl border border-border bg-white p-4">
        <div>
          <h2 className="text-base font-extrabold">اتصال پنل پیامکی</h2>
          <p className="mt-1 text-xs leading-6 text-muted">
            فعلاً حالت آزمایشی را انتخاب کن تا مسیر تنظیمات را بدون ارسال پیامک واقعی بررسی کنیم.
          </p>
        </div>
        <form action={saveSmsGatewayAction} className="space-y-3">
          <label className="block space-y-1 text-sm font-semibold">
            وضعیت ارسال پیامک
            <select name="mode" defaultValue={sms.mode} className={field}>
              <option value="test">آزمایشی (بدون ارسال پیامک)</option>
              <option value="live">واقعی (اتصال هنوز فعال نشده)</option>
            </select>
          </label>
          <label className="block space-y-1 text-sm font-semibold">
            انتخاب پنل پیامکی
            <select name="provider" defaultValue={sms.provider} className={field}>
              {SMS_PROVIDERS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="block space-y-1 text-sm font-semibold">
            شماره خط ارسال / شناسه فرستنده (اختیاری)
            <input name="sender" defaultValue={sms.sender} maxLength={80} placeholder="مثلاً شماره یا خط خدماتی" className={field} />
          </label>
          <div className="rounded-xl bg-amber-50 px-3 py-3 text-xs leading-6 text-amber-800">
            برای امنیت، کلید API و رمز پنل در دیتابیس ذخیره نمی‌شوند. بعد از انتخاب سرویس، اطلاعات محرمانه از طریق متغیر امن سرور تنظیم خواهد شد. انتخاب حالت «واقعی» به‌تنهایی پیامک ارسال نمی‌کند؛ اتصال فنی سرویس در مرحله بعد انجام می‌شود.
          </div>
          <SubmitButton className="w-full bg-brand py-3 text-base text-on-brand">ذخیره تنظیمات پیامک</SubmitButton>
        </form>
      </section>

      <section
        className={`space-y-3 rounded-2xl border p-4 ${
          state.open ? "border-emerald-200 bg-emerald-50" : "border-brand/30 bg-brand-soft"
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted">وضعیت فعلی سایت</p>
            <p className="text-lg font-extrabold">
              {state.open
                ? "🟢 سفارش می‌گیریم"
                : state.reason === "manual"
                  ? "🔴 بسته (با کلید دستی)"
                  : "🔴 بسته (خارج از ساعت کاری)"}
            </p>
            {!state.open && state.next && <p className="text-xs text-muted">{state.next}</p>}
          </div>
        </div>

        {s.manualClosed ? (
          <form action={toggleClosedAction}>
            <input type="hidden" name="close" value="0" />
            <SubmitButton className="w-full bg-emerald-600 py-3 text-base text-white">
              ✅ دوباره سفارش بگیر
            </SubmitButton>
          </form>
        ) : (
          <form action={toggleClosedAction} className="space-y-2">
            <input type="hidden" name="close" value="1" />
            <input
              name="message"
              defaultValue={s.closedMessage}
              maxLength={200}
              placeholder="پیام اختیاری برای مشتری (مثلاً: به‌خاطر شلوغی تا ساعت ۸ سفارش نمی‌گیریم)"
              className={field}
            />
            <SubmitButton
              confirm="سفارش‌گیری بسته شود؟ مشتری‌ها نمی‌توانند سفارش ثبت کنند."
              className="w-full bg-brand py-3 text-base text-on-brand"
            >
              🔒 الان سفارش نمی‌گیریم
            </SubmitButton>
          </form>
        )}
      </section>

      <form action={saveSettingsAction} className="space-y-5">
        <section className="space-y-3 rounded-2xl border border-border bg-white p-4">
          <h2 className="text-base font-extrabold">ساعت کاری</h2>
          <p className="text-xs leading-6 text-muted">
            خارج از این ساعت‌ها سایت خودکار سفارش نمی‌گیرد. اگر ساعت پایان از ساعت شروع کمتر باشد،
            یعنی تا همان ساعتِ روز بعد باز هستید (مثلاً ۱۸:۰۰ تا ۰۲:۰۰). نیمه‌شب را ۰۰:۰۰ بنویسید.
          </p>
          <div className="divide-y divide-border">
            {s.hours.map((h, i) => (
              <div key={i} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
                <label className="flex min-h-11 w-28 items-center gap-2 text-sm font-bold">
                  <input type="checkbox" name={`on_${i}`} value="1" defaultChecked={h.on} className="h-5 w-5 accent-[var(--color-brand)]" />
                  {DAY_NAMES[i]}
                </label>
                <div className="flex flex-1 items-center gap-2" dir="ltr">
                  <input type="time" name={`from_${i}`} defaultValue={t(h.from)} className={field} aria-label={`شروع ${DAY_NAMES[i]}`} />
                  <span className="text-muted">تا</span>
                  <input type="time" name={`to_${i}`} defaultValue={t(h.to)} className={field} aria-label={`پایان ${DAY_NAMES[i]}`} />
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted">برای تعطیلی یک روز، تیک آن روز را بردارید.</p>
        </section>

        <section className="space-y-3 rounded-2xl border border-border bg-white p-4">
          <h2 className="text-base font-extrabold">زمان تحویل و پیام</h2>
          <label className="block space-y-1 text-sm font-semibold">
            زمان تحویل با پیک
            <input name="deliveryTime" defaultValue={s.deliveryTime} maxLength={40} className={field} />
          </label>
          <label className="block space-y-1 text-sm font-semibold">
            زمان آماده‌سازی (تحویل حضوری)
            <input name="pickupTime" defaultValue={s.pickupTime} maxLength={40} className={field} />
          </label>
          <label className="block space-y-1 text-sm font-semibold">
            پیام هنگام بسته بودن (اختیاری)
            <input name="closedMessage" defaultValue={s.closedMessage} maxLength={200} placeholder="مثلاً: ما را در سایر ساعات با تلفن پیدا کنید" className={field} />
          </label>
        </section>

        <SubmitButton className="w-full bg-brand py-3 text-base text-on-brand">ذخیره تنظیمات</SubmitButton>
      </form>
    </div>
  );
}
