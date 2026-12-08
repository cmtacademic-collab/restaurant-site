import { siteConfig } from "@/config/site";
import OpenStatus from "./OpenStatus";

export default function Hero() {
  return (
    <section className="bg-white px-1.5 pt-1.5">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#2c246d] p-[5px] shadow-[0_16px_38px_rgba(35,31,86,0.2)]">
        {/* قاب الهام‌گرفته از کاشی‌کاری سنتی ایرانی */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[url('/persian-tile-pattern.svg')] bg-[length:150px_150px] opacity-90"
        />
        <div className="relative isolate overflow-hidden rounded-[1.7rem] border border-[#e6c982]/80 bg-[#a9271d] px-5 pb-9 pt-7 text-white sm:px-7">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_12%_100%,rgba(89,22,24,0.65),transparent_48%),radial-gradient(ellipse_at_90%_0%,rgba(255,215,155,0.22),transparent_42%),linear-gradient(125deg,#a82b22_0%,#c33b2c_52%,#92251f_100%)]"
          />
          {/* نقش کاشی به‌صورت واترمارک کم‌رنگ روی زمینه */}
          <div
            aria-hidden
            className="pointer-events-none absolute -end-10 -top-12 -z-10 h-64 w-64 rounded-full bg-[url('/persian-tile-pattern.svg')] bg-cover opacity-[0.13] mix-blend-screen"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -start-16 -bottom-28 -z-10 h-56 w-56 rounded-full bg-[#641d24]/35 blur-[2px]"
          />
          <div className="pointer-events-none absolute inset-[7px] rounded-[1.35rem] border border-white/15" />

          <div className="relative flex min-h-[150px] flex-col items-start">
            <div className="mb-5 flex w-full items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#f2d89e]/45 bg-[#30266e]/35 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-[#fff1d2] shadow-inner backdrop-blur-md">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#f0ca78] shadow-[0_0_9px_rgba(240,202,120,0.9)]" />
                طعم خوب، حال خوب
              </span>
              <div className="rounded-full border border-[#f2d89e]/45 bg-[#30266e]/30 p-1 shadow-lg backdrop-blur-md">
                <OpenStatus />
              </div>
            </div>

            <h1 className="text-[1.8rem] font-black leading-[1.45] tracking-tight drop-shadow-[0_2px_8px_rgba(55,12,20,0.3)] sm:text-3xl">
              رستوران {siteConfig.name}
            </h1>
            <p className="mt-2 max-w-[23rem] text-[13px] font-medium leading-7 text-white/90 sm:text-sm">
              {siteConfig.tagline}
            </p>
            <div className="mt-4 flex items-center gap-2" aria-hidden>
              <span className="h-px w-8 bg-[#e8c77d]/80" />
              <span className="h-2 w-2 rotate-45 border border-[#f1d28c] bg-[#49aaa5]" />
              <span className="h-px w-8 bg-[#e8c77d]/80" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
