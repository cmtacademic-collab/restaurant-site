import type { Metadata } from "next";
import CartPageContent from "@/components/CartPageContent";

export const metadata: Metadata = {
  title: "سبد خرید",
};

export default function CartPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-extrabold">سبد خرید</h1>
      <CartPageContent />
    </div>
  );
}
