import { siteConfig } from "@/config/site";
import OpenStatus from "./OpenStatus";

export default function Hero() {
  return (
    <section className="bg-white px-1.5 pt-1.5">
      <div className="relative isolate overflow-hidden rounded-b-[2rem] rounded-t-[1.65rem] bg-[#a9271d] px-5 pb-9 pt-7 text-on-brand shadow-[0_14px_32px_rgba(126,35,25,0.16)] sm:px-7">
        {/* پس‌زمینهٔ چندلایه با نورهای محو و بافت ظریف */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_12%_100%,rgba(112,20,16,0.55),transparent_42%),radial-gradient(ellipse_at_88%_0%,rgba(255,190,139,0.25),transparent_38%),linear-gradient(125deg,#b92e20_0%,#d6402b_48%,#a9271d_100%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -end-20 -top-28 -z-10 h-64 w-64 rounded-full border border-white/10 bg-white/[0.045] shadow-[0_0_0_24px_rgba(255,255,255,0.025),0_0_0_48px_rgba(255,255,255,0.018)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -start-16 -bottom-28 -z-10 h-56 w-56 rounded-full bg-[#781d16]/35 blur-[2px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute end-8 top-8 h-20 w-20 rounded-full bg-white/[0.06] blur-2xl"
        />

        <div className="relative flex min-h-[150px] flex-col items-start">
          <div className="mb-5 flex w-full items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.11] px-3 py-1.5 text-[10px] font-semibold tracking-wide text-white/90 shadow-inner shadow-white/[0.06] backdrop-blur-md">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_9px_rgba(253,230,138,0.9)]" />
              طعم خوب، حال خوب
            </span>
            <div className="rounded-full border border-white/30 bg-white/10 p-1 shadow-lg shadow-black/5 backdrop-blur-md">
              <OpenStatus />
            </div>
          </div>

          <h1 className="text-[1.8rem] font-black leading-[1.45] tracking-tight drop-shadow-[0_2px_8px_rgba(75,15,10,0.18)] sm:text-3xl">
            رستوران {siteConfig.name}
          </h1>
          <p className="mt-2 max-w-[23rem] text-[13px] font-medium leading-7 text-white/85 sm:text-sm">
            {siteConfig.tagline}
          </p>
          <div aria-hidden className="mt-4 h-1 w-12 rounded-full bg-white/55 shadow-[0_1px_5px_rgba(255,255,255,0.2)]" />
        </div>
      </div>
    </section>
  );
}
