"use client";

import { useState } from "react";

// نمایش کد پیگیری با دکمه کپی
export default function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // مرورگر اجازه کپی نداد؛ کد روی صفحه دیده می‌شود
    }
  }

  return (
    <div className="mt-1 flex items-center justify-center gap-3">
      <p className="text-3xl font-extrabold tracking-wider text-brand" dir="ltr">
        {code}
      </p>
      <button
        type="button"
        onClick={copy}
        className="min-h-10 rounded-full bg-surface px-3 text-xs font-bold text-muted"
      >
        {copied ? "کپی شد ✓" : "کپی"}
      </button>
    </div>
  );
}
