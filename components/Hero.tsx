import { siteConfig } from "@/config/site";
import OpenStatus from "./OpenStatus";

export default function Hero() {
  return (
    <section className="bg-white px-1.5 pt-1.5">
      <div className="relative isolate overflow-hidden rounded-[1.75rem] border border-[#e9dfd0] bg-[#f7f2e9] px-5 pb-8 pt-6 text-[#292820] shadow-[0_8px_24px_rgba(54,43,29,0.07)] sm:px-7">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_100%_0%,rgba(191,104,75,0.10),transparent_42%),linear-gradient(145deg,#fbf7f0_0%,#f3ecdf_100%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -end-16 -top-20 -z-10 h-48 w-48 rounded-full border border-[#c98b70]/15"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -end-8 -top-12 -z-10 h-32 w-32 rounded-full border border-[#c98b70]/15"
        />

        <div className="relative flex min-h-[150px] flex-col items-start">
          <div className="mb-6 flex w-full items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#b45b43]/15 bg-[#b45b43]/[0.07] px-3 py-1.5 text-[10px] font-bold tracking-wide text-[#9b4936]">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#b45b43]" />
              طعم خوب، حال خوب
            </span>
            <div className="rounded-full border border-[#ded5c7] bg-white/75 px-1 py-0.5 shadow-sm">
              <OpenStatus />
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span aria-hidden className="mt-2 h-10 w-[3px] shrink-0 rounded-full bg-[#b45b43]" />
            <div>
              <h1 className="text-[1.8rem] font-black leading-[1.45] tracking-tight text-[#292820] sm:text-3xl">
                رستوران {siteConfig.name}
              </h1>
              <p className="mt-2 max-w-[23rem] text-[13px] font-medium leading-7 text-[#71695d] sm:text-sm">
                {siteConfig.tagline}
              </p>
            </div>
          </div>
          <div aria-hidden className="mt-5 h-px w-full bg-gradient-to-l from-[#b45b43]/35 via-[#b9a78d]/25 to-transparent" />
        </div>
      </div>
    </section>
  );
}
