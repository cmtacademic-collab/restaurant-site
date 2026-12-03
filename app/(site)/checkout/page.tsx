import type { Metadata } from "next";
import CheckoutForm from "@/components/CheckoutForm";
import CheckoutSteps from "@/components/CheckoutSteps";

export const metadata: Metadata = {
  title: "ثبت سفارش",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <div className="w-full px-4 pb-32 pt-5">
      <CheckoutSteps current={2} />
      <h1 className="mb-4 mt-5 text-xl font-extrabold">ثبت سفارش</h1>
      <CheckoutForm />
    </div>
  );
}
