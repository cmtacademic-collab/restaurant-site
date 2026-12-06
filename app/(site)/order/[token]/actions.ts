"use server";

import { revalidatePath } from "next/cache";
import { confirmOrderReceived, markOrderNotReceived } from "@/lib/orders";

// مشتری «تحویل نگرفتم» زد؛ برای رستوران ثبت می‌شود. توکن صفحه مشخص می‌کند کدام سفارش است.
export async function notReceivedAction(formData: FormData): Promise<void> {
  const token = String(formData.get("token") ?? "");
  if (!/^[0-9a-f]{32}$/.test(token)) return;
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id < 1) return;
  // شرط «فقط بعد از پایان پنجره» خودش در markOrderNotReceived روی دیتابیس چک می‌شود
  await markOrderNotReceived(id);
  revalidatePath(`/order/${token}`);
}

export async function confirmReceivedAction(formData: FormData): Promise<void> {
  const token = String(formData.get("token") ?? "");
  if (!/^[0-9a-f]{32}$/.test(token)) return;
  await confirmOrderReceived(token);
  revalidatePath(`/order/${token}`);
}
