import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";

export default function Hero() {
  const infos = [
    { icon: "🛵", title: "ارسال با پیک اختصاصی", text: siteConfig.deliveryTime },
    {
      icon: "🎁",
      title: "ارسال رایگان",
      text: `برای سفارش بالای ${formatPrice(siteConfig.freeDeliveryOver)}`,
    },
    { icon: "🕒", title: "ساعت کاری", text: siteConfig.hours },
  ];

  return (
    <section className="relative overflow-hidden bg-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 start-[-6rem] h-72 w-72 rounded-full bg-brand-soft blur-3xl"
      />
      <div className="relative px-4 pb-8 pt-8 text-center">
        <p className="mb-3 text-sm font-semibold text-brand">
          سفارش مستقیم از رستوران
        </p>
        <h1 className="text-3xl font-extrabold leading-tight">
          رستوران {siteConfig.name}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-8 text-muted">
          {siteConfig.tagline}
        </p>
        <a
          href="#menu"
          className="mt-7 inline-block rounded-full bg-brand px-8 py-3 text-base font-bold text-on-brand shadow-sm transition hover:bg-brand-dark active:scale-95"
        >
          مشاهده منو و سفارش
        </a>

        <ul className="mt-8 grid gap-2">
          {infos.map((i) => (
            <li
              key={i.title}
              className="flex items-center gap-3 rounded-2xl border border-border bg-white/80 p-3 text-start text-sm"
            >
              <div className="text-2xl" aria-hidden>
                {i.icon}
              </div>
              <div>
                <div className="font-bold">{i.title}</div>
                <div className="mt-0.5 text-muted">{i.text}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
