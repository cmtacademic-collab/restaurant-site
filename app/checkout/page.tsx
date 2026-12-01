import type { Metadata } from "next";
import CheckoutForm from "@/components/CheckoutForm";

export const metadata: Metadata = {
  title: "ثبت سفارش",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <div className="w-full px-4 py-6">
      <h1 className="mb-6 text-2xl font-extrabold">ثبت سفارش</h1>
      <CheckoutForm />
    </div>
  );
}
