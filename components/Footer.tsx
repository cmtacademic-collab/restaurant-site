import { siteConfig } from "@/config/site";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface pb-24">
      <div className="px-4 py-4 text-center text-xs text-muted">
        تمامی حقوق برای رستوران {siteConfig.name} محفوظ است.
      </div>
    </footer>
  );
}
