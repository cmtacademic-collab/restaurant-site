import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export default function Hero() {
  return (
    <section className="bg-[#f4f1e9] px-1.5 pt-1.5">
      <div className="relative isolate overflow-hidden rounded-b-[2rem] rounded-t-[1.65rem] border border-[#ded8ca] bg-[#eee9df] px-5 pb-4 pt-4 text-[#173f3b] shadow-[0_10px_28px_rgba(35,63,57,0.08)] sm:px-7">
        {/* نقش هندسی بسیار ظریف با الهام از گره‌چینی ایرانی */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-40 [background-image:linear-gradient(45deg,transparent_46%,rgba(31,91,83,0.10)_47%,rgba(31,91,83,0.10)_49%,transparent_50%),linear-gradient(-45deg,transparent_46%,rgba(31,91,83,0.08)_47%,rgba(31,91,83,0.08)_49%,transparent_50%)] [background-size:34px_34px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -end-16 -top-24 -z-10 h-64 w-64 rounded-full border border-[#2b7469]/15 shadow-[0_0_0_18px_rgba(43,116,105,0.035),0_0_0_38px_rgba(43,116,105,0.025)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -start-20 -bottom-28 -z-10 h-60 w-60 rounded-full bg-[#d5c9b5]/55 blur-2xl"
        />

        <div className="relative flex flex-col items-center">
          <div className="mb-1 flex w-full items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#2b7469]/20 bg-white/65 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-[#245b54] shadow-sm backdrop-blur-sm">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#bd7658]" />
              طعم خوب، حال خوب
            </span>
            <Link href="/info" aria-label="اطلاعات رستوران" title="اطلاعات رستوران" className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#2b7469]/25 bg-white/80 text-[#245b54] shadow-sm transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245b54]">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
            </Link>
          </div>

          <div className="my-3 flex h-36 w-36 items-center justify-center rounded-[1.8rem] border border-[#2b7469]/30 bg-[#fffdf8] p-3 shadow-[0_12px_30px_rgba(35,63,57,0.16)] ring-4 ring-white/60 sm:h-40 sm:w-40">
            <Image
              src="/hormozan-logo.png"
              alt="نشان رستوران هرمزان"
              width={320}
              height={320}
              className="h-full w-full object-contain [filter:saturate(1.3)_contrast(1.12)]"
              priority
            />
          </div>
          <h1
            dir="rtl"
            className="font-iran-nastaliq block w-full text-center text-[2.8rem] font-normal leading-[2.45] tracking-normal text-[#245b54] sm:text-[3.1rem]"
          >
            رستوران {siteConfig.name}
          </h1>
          <p className="mt-1 max-w-[23rem] text-center text-[13px] font-medium leading-7 text-[#53645d] sm:text-sm">
            {siteConfig.tagline}
          </p>
          <div aria-hidden className="mt-2 flex items-center gap-1.5">
            <span className="h-1 w-8 rounded-full bg-[#b86c50]" />
            <span className="h-1 w-3 rounded-full bg-[#2b7469]/35" />
            <span className="h-1 w-1 rounded-full bg-[#2b7469]/25" />
          </div>
        </div>
      </div>
    </section>
  );
}
