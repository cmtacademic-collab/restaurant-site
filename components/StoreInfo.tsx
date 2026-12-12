"use client";

import { siteConfig } from "@/config/site";
import { useStoreSettings } from "@/lib/store-context";
import { hoursLines } from "@/lib/store-hours";
import OpenStatus from "./OpenStatus";

export default function StoreInfo() {
  const settings = useStoreSettings();
  const lines = hoursLines(settings.hours);

  return (
    <section aria-label="اطلاعات رستوران" className="mx-4 mb-4 rounded-2xl border border-border/70 bg-surface/70 px-4 py-3 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-extrabold text-foreground">{siteConfig.name}</h2>
        <OpenStatus />
      </div>
      <p className="mt-1 text-xs leading-6 text-muted">{siteConfig.description}</p>
      <details className="mt-2 border-t border-border/70 pt-2 text-xs text-muted">
        <summary className="cursor-pointer select-none font-semibold text-foreground">اطلاعات تماس و ساعت کاری</summary>
        <div className="mt-3 grid gap-2 leading-6">
          <p><span className="font-semibold text-foreground">تماس:</span> {siteConfig.phone}</p>
          <p><span className="font-semibold text-foreground">آدرس:</span> {siteConfig.address}</p>
          <div>
            <p className="mb-1 font-semibold text-foreground">ساعت کاری</p>
            {lines.map((line) => <p key={line}>{line}</p>)}
          </div>
        </div>
      </details>
    </section>
  );
}
