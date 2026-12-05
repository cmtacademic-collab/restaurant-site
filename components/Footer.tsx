import { siteConfig } from "@/config/site";
import { hoursLines } from "@/lib/store-hours";
import { getSettings } from "@/lib/store-settings";

export default async function Footer() {
  const settings = await getSettings();
  return (
    <footer className="mt-auto border-t border-border bg-surface pb-24">
      <div className="grid gap-6 px-4 py-8 text-sm">
        <div>
          <div className="text-lg font-extrabold">{siteConfig.name}</div>
          <p className="mt-2 leading-7 text-muted">{siteConfig.description}</p>
        </div>
        <div className="space-y-2">
          <div className="font-bold">تماس با ما</div>
          <p className="text-muted">{siteConfig.phone}</p>
          <p className="text-muted">{siteConfig.address}</p>
        </div>
        <div className="space-y-2">
          <div className="font-bold">ساعت کاری</div>
          {hoursLines(settings.hours).map((l) => (
            <p key={l} className="text-muted">
              {l}
            </p>
          ))}
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted">
        تمامی حقوق برای رستوران {siteConfig.name} محفوظ است.
      </div>
    </footer>
  );
}
