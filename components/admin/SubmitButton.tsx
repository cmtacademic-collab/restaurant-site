"use client";

import { useFormStatus } from "react-dom";

// دکمهٔ ارسال فرم که هنگام انجام کار غیرفعال می‌شود (تا دوبار کلیک نشود)
export default function SubmitButton({
  children,
  className = "",
  confirm,
}: {
  children: React.ReactNode;
  className?: string;
  confirm?: string; // اگر بنویسی، قبل از انجام کار از کاربر تأیید می‌گیرد
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      className={`min-h-11 rounded-full px-4 text-sm font-bold transition active:scale-95 disabled:opacity-50 ${className}`}
    >
      {pending ? "..." : children}
    </button>
  );
}
