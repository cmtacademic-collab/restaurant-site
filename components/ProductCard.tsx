import Image from "next/image";
import type { MenuItem } from "@/lib/menu-types";
import { formatNumber } from "@/lib/format";
import { siteConfig } from "@/config/site";
import AddToCart from "./AddToCart";

export default function ProductCard({ item }: { item: MenuItem }) {
  const unavailable = item.available === false;

  return (
    <article
      className={`flex gap-3 rounded-2xl border border-border bg-white p-3 shadow-sm ${
        unavailable ? "opacity-60" : ""
      }`}
    >
      <div className="relative grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-xl bg-linear-to-br from-brand-soft to-white text-5xl">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            unoptimized={item.image.startsWith("/uploads/")}
            fill
            sizes="112px"
            className="object-cover"
          />
        ) : (
          <span aria-hidden>{item.emoji}</span>
        )}
        {item.popular && !unavailable && (
          <span className="absolute start-1.5 top-1.5 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-on-brand">
            🔥 پرطرفدار
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="text-base font-extrabold leading-6">{item.name}</h3>
        <p className="mt-0.5 line-clamp-2 text-[13px] leading-6 text-muted">
          {item.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <div className="leading-tight">
            <span className="text-[15px] font-extrabold">
              {formatNumber(item.price)}
            </span>{" "}
            <span className="text-[11px] text-muted">{siteConfig.currency}</span>
          </div>
          <AddToCart item={item} />
        </div>
      </div>
    </article>
  );
}
