"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatNumber } from "@/lib/format";

// هشدار سفارش جدید در پنل: صدا (بوق)، لرزش (اندروید)، عدد در عنوان تب و نوار پایین.
// تا وقتی سفارش «جدید» تأییدنشده باقی است، هر ~۲۵ ثانیه دوباره صدا می‌دهد.
// مرورگرها اجازهٔ صدا را فقط بعد از یک لمس می‌دهند؛ پس بعد از هر باز شدن صفحه یک بار لمس لازم است.

const SOUND_KEY = "admin-sound-v1";
const POLL_MS = 10_000;
const REPEAT_MS = 25_000;

type Poll = {
  newCount: number;
  lastId: number;
  expiredConfirmCount: number;
  notReceivedOrders: { id: number; code: string }[];
};

const TITLE_PREFIX = /^\(.*?\) سفارش جدید · /;

// عدد سفارش‌های جدید را اول عنوان تب می‌گذارد (یا برمی‌دارد)
function applyTitle(n: number) {
  const base = document.title.replace(TITLE_PREFIX, "");
  const next = n > 0 ? `(${formatNumber(n)}) سفارش جدید · ${base}` : base;
  if (document.title !== next) document.title = next;
}

export default function NewOrderAlert() {
  const router = useRouter();
  const [newCount, setNewCount] = useState(0);
  const [expiredCount, setExpiredCount] = useState(0);
  const [notReceived, setNotReceived] = useState<{ id: number; code: string }[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [audioReady, setAudioReady] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const soundOnRef = useRef(true);
  const lastIdRef = useRef<number | null>(null);
  const lastBeepRef = useRef(0);
  const newCountRef = useRef(0);
  const alertCountRef = useRef(0);

  const ensureAudio = useCallback(() => {
    try {
      if (!ctxRef.current) {
        const Ctx =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        const ctx = new Ctx();
        ctx.onstatechange = () => setAudioReady(ctx.state === "running");
        ctxRef.current = ctx;
      }
      const ctx = ctxRef.current;
      if (ctx.state !== "running") void ctx.resume().then(() => setAudioReady(ctx.state === "running"));
      else setAudioReady(true);
    } catch {
      // صدا در این مرورگر در دسترس نیست
    }
  }, []);

  const beep = useCallback(() => {
    lastBeepRef.current = Date.now();
    try {
      // مرورگر فقط بعد از یک لمس اجازهٔ لرزش می‌دهد
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([200, 100, 200]);
    } catch {}
    const ctx = ctxRef.current;
    if (!soundOnRef.current || !ctx || ctx.state !== "running") return;
    const t0 = ctx.currentTime;
    [880, 660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = t0 + i * 0.22;
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.4, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.21);
    });
  }, []);

  // خواندن انتخاب صدا از حافظهٔ مرورگر + فعال‌سازی صدا با اولین لمس
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(SOUND_KEY);
    } catch {}
    if (saved === "0") {
      soundOnRef.current = false;
      // بعد از رندر اول (جلوگیری از ناهماهنگی با HTML سرور)
      setTimeout(() => setSoundOn(false), 0);
    }
    const onTouch = () => ensureAudio();
    window.addEventListener("pointerdown", onTouch);
    window.addEventListener("keydown", onTouch);
    return () => {
      window.removeEventListener("pointerdown", onTouch);
      window.removeEventListener("keydown", onTouch);
    };
  }, [ensureAudio]);

  // پرسش دوره‌ای از سرور
  useEffect(() => {
    let stopped = false;
    async function tick() {
      try {
        const res = await fetch("/admin/api/poll", {
          cache: "no-store",
          redirect: "manual",
          credentials: "same-origin",
        });
        if (!res.ok || res.type === "opaqueredirect") return;
        const data = (await res.json()) as Poll;
        if (stopped || typeof data.lastId !== "number") return;

        if (lastIdRef.current === null) {
          lastIdRef.current = data.lastId; // اولین بار فقط مبنا را ثبت کن
        } else if (data.lastId > lastIdRef.current) {
          lastIdRef.current = data.lastId;
          router.refresh();
          beep();
        }
        if (data.newCount > 0 && Date.now() - lastBeepRef.current > REPEAT_MS) beep();
        // پایان زمان مشتری بدون تأیید: یک بار بوق
        const totalAlerts = data.expiredConfirmCount + data.notReceivedOrders.length;
        if (totalAlerts > alertCountRef.current) beep();
        alertCountRef.current = totalAlerts;
        newCountRef.current = data.newCount;
        setNewCount(data.newCount);
        setExpiredCount(data.expiredConfirmCount ?? 0);
        setNotReceived(data.notReceivedOrders ?? []);
        applyTitle(data.newCount);
      } catch {
        // شبکه قطع بود؛ دفعهٔ بعد دوباره
      }
    }
    void tick();
    const id = setInterval(tick, POLL_MS);
    return () => {
      stopped = true;
      clearInterval(id);
    };
  }, [router, beep]);

  // عدد در عنوان تب؛ اگر Next.js عنوان صفحه را بعد از تازه‌سازی برگرداند، دوباره گذاشته می‌شود
  useEffect(() => {
    applyTitle(newCount);
    // کل head زیر نظر است، چون ممکن است خود عنصر title عوض شود
    const obs = new MutationObserver(() => applyTitle(newCountRef.current));
    obs.observe(document.head, { childList: true, characterData: true, subtree: true });
    return () => {
      obs.disconnect();
      applyTitle(0);
    };
  }, [newCount]);

  function toggleSound() {
    const next = !soundOn;
    setSoundOn(next);
    soundOnRef.current = next;
    try {
      window.localStorage.setItem(SOUND_KEY, next ? "1" : "0");
    } catch {}
    if (next) {
      ensureAudio();
      setTimeout(beep, 120); // یک بوق آزمایشی
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={soundOn}
        className="min-h-9 rounded-full border border-border bg-white px-3 text-xs font-bold text-muted"
      >
        {soundOn ? "🔔 صدا روشن" : "🔕 بی‌صدا"}
      </button>

      {notReceived.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-40">
          <div className="app-fixed pointer-events-auto p-3">
            <Link
              href={`/admin/orders/${notReceived[0].id}`}
              role="alert"
              className="flex items-center justify-between gap-3 rounded-2xl bg-red-600 px-4 py-3.5 text-white shadow-lg"
            >
              <span className="leading-6">
                <span className="block font-extrabold">
                  ⚠️ مشتری «تحویل نگرفتم» زده است — سفارش {notReceived[0].code}
                </span>
                {notReceived.length > 1 && (
                  <span className="block text-xs opacity-90">
                    و {formatNumber(notReceived.length - 1)} مورد دیگر
                  </span>
                )}
              </span>
              <span className="shrink-0 rounded-full bg-white/20 px-3 py-1.5 text-sm font-bold">
                بررسی
              </span>
            </Link>
          </div>
        </div>
      )}

      {expiredCount > 0 && notReceived.length === 0 && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-40">
          <div className="app-fixed pointer-events-auto p-3">
            <Link
              href="/admin?f=active"
              role="alert"
              className="flex items-center justify-between gap-3 rounded-2xl bg-amber-500 px-4 py-3.5 text-white shadow-lg"
            >
              <span className="font-extrabold leading-6">
                ⏰ {formatNumber(expiredCount)} شمارنده تمام شده و مشتری هنوز تأیید نکرده
              </span>
              <span className="shrink-0 rounded-full bg-white/20 px-3 py-1.5 text-sm font-bold">
                مشاهده
              </span>
            </Link>
          </div>
        </div>
      )}

      {newCount > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
          <div className="app-fixed pointer-events-auto p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <Link
              href="/admin"
              role="alert"
              className="flex items-center justify-between gap-3 rounded-2xl bg-brand px-4 py-3.5 text-on-brand shadow-lg"
            >
              <span className="leading-6">
                <span className="block font-extrabold">
                  🔔 {formatNumber(newCount)} سفارش جدید منتظر تأیید است
                </span>
                {soundOn && !audioReady && (
                  <span className="block text-xs opacity-90">
                    برای شنیدن صدا، یک بار صفحه را لمس کنید.
                  </span>
                )}
              </span>
              <span className="shrink-0 rounded-full bg-white/20 px-3 py-1.5 text-sm font-bold">
                مشاهده
              </span>
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
