import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import CartButton from "./CartButton";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-white/95 backdrop-blur">
      <div className="flex h-full items-center justify-between px-4">
        <Link href="/" prefetch={false} className="flex items-center gap-2.5">
          {siteConfig.logo ? (
            <Image
              src={siteConfig.logo}
              alt={siteConfig.name}
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
            />
          ) : (
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand text-xl font-extrabold text-on-brand shadow-sm">
              {siteConfig.name.charAt(0)}
            </span>
          )}
          <span className="leading-tight">
            <span className="block text-lg font-extrabold">{siteConfig.name}</span>
            <span className="block text-[11px] text-muted">
              {siteConfig.nameEn}
            </span>
          </span>
        </Link>
        <CartButton />
      </div>
    </header>
  );
}
