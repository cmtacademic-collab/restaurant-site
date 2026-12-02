import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "پنل مدیریت",
  robots: { index: false, follow: false },
};

// پنل ادمین هدر و فوتر سایت مشتری را ندارد. بررسی ورود در app/admin/(panel)/layout.tsx است.
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh flex-1 bg-surface">{children}</div>;
}
