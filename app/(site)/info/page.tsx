import { siteConfig } from "@/config/site";
import OpenStatus from "@/components/OpenStatus";
import { hoursLines } from "@/lib/store-hours";
import { getSettings } from "@/lib/store-settings";
import Link from "next/link";
import { ArrowRight, Clock3, MapPin, Phone } from "lucide-react";

export default async function RestaurantInfoPage() {
  const settings = await getSettings();
  const lines = hoursLines(settings.hours);

  return (
    <main className="min-h-[70vh] bg-[#f7f5f0] px-4 py-6 text-[#263b36]">
      <div className="mx-auto max-w-xl">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#245b54] hover:opacity-75">
          <ArrowRight size={18} /> بازگشت به منو
        </Link>
        <section className="rounded-3xl border border-[#e4ded2] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-iran-nastaliq text-3xl leading-[2] text-[#245b54]">{siteConfig.name}</h1>
            <OpenStatus />
          </div>
          <p className="mt-2 text-sm leading-7 text-[#64716b]">{siteConfig.description}</p>
          <div className="mt-6 grid gap-5 border-t border-[#eee9df] pt-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-xl bg-[#f1f4ef] p-2 text-[#245b54]"><Phone size={18} /></span>
              <div><h2 className="font-bold">شماره تماس</h2><p className="mt-1 text-sm text-[#64716b]" dir="ltr">{siteConfig.phone}</p></div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-xl bg-[#f1f4ef] p-2 text-[#245b54]"><MapPin size={18} /></span>
              <div><h2 className="font-bold">آدرس رستوران</h2><p className="mt-1 text-sm leading-7 text-[#64716b]">{siteConfig.address}</p></div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-xl bg-[#f1f4ef] p-2 text-[#245b54]"><Clock3 size={18} /></span>
              <div><h2 className="font-bold">ساعت کاری</h2><div className="mt-1 space-y-1 text-sm leading-7 text-[#64716b]">{lines.map((line) => <p key={line}>{line}</p>)}</div></div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
