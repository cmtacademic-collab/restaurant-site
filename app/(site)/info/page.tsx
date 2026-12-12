import { siteConfig } from "@/config/site";
import OpenStatus from "@/components/OpenStatus";
import { hoursLines } from "@/lib/store-hours";
import { getSettings } from "@/lib/store-settings";
import Link from "next/link";

export default async function RestaurantInfoPage() {
  const settings = await getSettings();
  const lines = hoursLines(settings.hours);

  return (
    <main className="min-h-[70vh] bg-[#f7f5f0] px-4 py-6 text-[#263b36]">
      <div className="mx-auto max-w-xl">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#245b54] hover:opacity-75">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
          بازگشت به منو
        </Link>
        <section className="rounded-3xl border border-[#e4ded2] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-iran-nastaliq text-3xl leading-[2] text-[#245b54]">{siteConfig.name}</h1>
            <OpenStatus />
          </div>
          <p className="mt-2 text-sm leading-7 text-[#64716b]">{siteConfig.description}</p>
          <div className="mt-6 grid gap-5 border-t border-[#eee9df] pt-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-xl bg-[#f1f4ef] p-2 text-[#245b54]">
                <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.79a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.89.34 1.83.58 2.79.7A2 2 0 0 1 22 16.92z" /></svg>
              </span>
              <div><h2 className="font-bold">شماره تماس</h2><p className="mt-1 text-sm text-[#64716b]" dir="ltr">{siteConfig.phone}</p></div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-xl bg-[#f1f4ef] p-2 text-[#245b54]">
                <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
              </span>
              <div><h2 className="font-bold">آدرس رستوران</h2><p className="mt-1 text-sm leading-7 text-[#64716b]">{siteConfig.address}</p></div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-xl bg-[#f1f4ef] p-2 text-[#245b54]">
                <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
              </span>
              <div><h2 className="font-bold">ساعت کاری</h2><div className="mt-1 space-y-1 text-sm leading-7 text-[#64716b]">{lines.map((line) => <p key={line}>{line}</p>)}</div></div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
