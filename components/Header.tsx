import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import CartButton from "./CartButton";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-white">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          {siteConfig.logo ? (
            <Image
              src={siteConfig.logo}
              alt={siteConfig.name}
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
            />
          ) : (
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-lg font-extrabold text-on-brand">
              {siteConfig.name.charAt(0)}
            </span>
          )}
          <span className="text-lg font-extrabold">{siteConfig.name}</span>
        </Link>
        <CartButton />
      </div>
    </header>
  );
}
