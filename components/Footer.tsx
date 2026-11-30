import { siteConfig } from "@/config/site";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface pb-24 sm:pb-0">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm sm:grid-cols-3">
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
          <p className="text-muted">{siteConfig.hours}</p>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted">
        تمامی حقوق برای رستوران {siteConfig.name} محفوظ است.
      </div>
    </footer>
  );
}
