import Image from "next/image";
import type { MenuItem } from "@/data/menu";
import { formatPrice } from "@/lib/format";
import AddToCart from "./AddToCart";

export default function ProductCard({ item }: { item: MenuItem }) {
  const unavailable = item.available === false;

  return (
    <article
      className={`flex gap-4 rounded-2xl border border-border bg-white p-3 shadow-sm transition hover:shadow-md ${
        unavailable ? "opacity-60" : ""
      }`}
    >
      <div className="relative grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-soft text-5xl sm:h-32 sm:w-32">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="128px"
            className="object-cover"
          />
        ) : (
          <span aria-hidden>{item.emoji}</span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start gap-2">
          <h3 className="text-base font-bold leading-6">{item.name}</h3>
          {item.popular && (
            <span className="mt-0.5 shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
              پرطرفدار
            </span>
          )}
        </div>
        <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted">
          {item.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-sm font-bold">{formatPrice(item.price)}</span>
          <AddToCart item={item} />
        </div>
      </div>
    </article>
  );
}
