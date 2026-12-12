"use client";

import { siteConfig } from "@/config/site";

// نوار جستجوی گرد (مثل اسنپ‌فود): «جستجو در» + نام رستوران با نستعلیق طلایی
export default function MenuSearch({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="relative flex h-12 items-center rounded-full bg-surface">
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={`جستجو در ${siteConfig.name}`}
        enterKeyHint="search"
        className="absolute inset-0 w-full appearance-none rounded-full bg-transparent pe-12 ps-5 text-sm outline-none focus:ring-2 focus:ring-brand-soft [&::-webkit-search-cancel-button]:hidden"
      />
      {value === "" && (
        <span
          aria-hidden
          className="pointer-events-none relative flex items-center gap-2 ps-5 text-sm leading-none text-[#a3a3a3]"
        >
          جستجو در
          <span className="font-iran-nastaliq inline-flex items-center text-[1.35rem] leading-[1.5] text-[#a3a3a3]">
            {siteConfig.name}
          </span>
        </span>
      )}
      {value === "" ? (
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="pointer-events-none absolute end-4 h-5 w-5 text-muted"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      ) : (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="پاک کردن جستجو"
          className="absolute end-2 grid h-9 w-9 place-items-center rounded-full text-lg text-muted"
        >
          ×
        </button>
      )}
    </label>
  );
}
