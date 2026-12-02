import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";
import OpenStatus from "./OpenStatus";

export default function Hero() {
  const infos = [
    { icon: "🛵", title: "ارسال با پیک", text: siteConfig.deliveryTime },
    {
      icon: "🎁",
      title: "ارسال رایگان",
      text: `از ${formatPrice(siteConfig.freeDeliveryOver)}`,
    },
    { icon: "🧾", title: "حداقل سفارش", text: formatPrice(siteConfig.minOrder) },
  ];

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
          <a
            href="#menu"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-bold text-brand shadow-sm transition active:scale-95"
          >
            مشاهده منو و سفارش
            <span aria-hidden>↓</span>
          </a>
        </div>
      </div>

      {/* کارت اطلاعات؛ کمی روی بنر می‌افتد */}
      <ul className="relative z-10 mx-4 -mt-10 grid grid-cols-3 rounded-2xl border border-border bg-white py-3 shadow-md">
        {infos.map((i) => (
          <li key={i.title} className="px-2 text-center [&:not(:first-child)]:border-s [&:not(:first-child)]:border-border">
            <div className="text-2xl" aria-hidden>
              {i.icon}
            </div>
            <div className="mt-1 text-xs font-bold">{i.title}</div>
            <div className="mt-0.5 text-[11px] leading-5 text-muted">{i.text}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}
