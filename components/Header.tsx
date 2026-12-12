import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-white/95 backdrop-blur">
      <div className="flex h-full items-center justify-between px-4">
        <Link href="/" prefetch={false} className="flex items-center gap-2.5">
          <Image
            src="/hormozan-logo.png"
            alt={siteConfig.name}
            width={40}
            height={40}
            className="h-10 w-10 object-contain"
          />
          <span className="leading-tight">
            <span className="block text-lg font-extrabold">{siteConfig.name}</span>
            <span className="block text-[11px] text-muted">
              {siteConfig.nameEn}
            </span>
          </span>
        </Link>
      </div>
    </header>
  );
}
