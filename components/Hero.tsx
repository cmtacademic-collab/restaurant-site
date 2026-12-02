import { siteConfig } from "@/config/site";
import DeliveryModeToggle from "./DeliveryModeToggle";
import OpenStatus from "./OpenStatus";

export default function Hero() {
  return (
    <section className="bg-white">
      <div className="relative overflow-hidden rounded-b-[2rem] bg-linear-to-bl from-brand to-brand-dark px-5 pb-16 pt-7 text-on-brand">
        {/* دایره‌های تزئینی */}
        <div
          aria-hidden
          className="pointer-events-none absolute -start-16 -top-16 h-52 w-52 rounded-full bg-white/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-20 -end-10 h-56 w-56 rounded-full bg-black/10"
        />
        <div className="relative">
          <OpenStatus />
          <h1 className="mt-3 text-3xl font-extrabold leading-tight">
            رستوران {siteConfig.name}
          </h1>
          <p className="mt-2 max-w-[22rem] text-sm leading-7 text-white/90">
            {siteConfig.tagline}
          </p>
        </div>
      </div>

      {/* انتخاب نحوهٔ دریافت؛ کمی روی بنر می‌افتد */}
      <div className="relative z-10 mx-4 -mt-10 rounded-2xl border border-border bg-white p-3 shadow-md">
        <DeliveryModeToggle />
      </div>
    </section>
  );
}
