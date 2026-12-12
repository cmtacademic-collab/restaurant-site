"use server";

import { revalidatePath } from "next/cache";
import {
  confirmOrderReceived,
  createOrderReport,
  getOrderByToken,
  markOrderNotReceived,
  saveOrderReview,
} from "@/lib/orders";

// مشتری «تحویل نگرفتم» زد؛ برای رستوران ثبت می‌شود.
export async function notReceivedAction(formData: FormData): Promise<void> {
  const token = String(formData.get("token") ?? "");
  if (!/^[0-9a-f]{32}$/.test(token)) return;

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id < 1) return;

  // شناسه و توکن هر دو در دیتابیس بررسی می‌شوند.
  await markOrderNotReceived(id, token);

  revalidatePath(`/order/${token}`);
}

export async function submitOrderReportAction(
  formData: FormData,
): Promise<void> {
  const token = String(formData.get("token") ?? "");
  const type = String(formData.get("type") ?? "");
  const message = String(formData.get("message") ?? "");

  if (!/^[0-9a-f]{32}$/.test(token)) return;

  const order = await getOrderByToken(token);
  if (!order) return;

  await createOrderReport(token, type, message);

  revalidatePath(`/order/${token}`);
  revalidatePath("/my-orders");
  revalidatePath(`/admin/orders/${order.id}`);
  revalidatePath("/admin", "layout");
}

export async function confirmReceivedAction(
  formData: FormData,
): Promise<void> {
  const token = String(formData.get("token") ?? "");
  if (!/^[0-9a-f]{32}$/.test(token)) return;

  await confirmOrderReceived(token);

  revalidatePath(`/order/${token}`);
}

export async function submitOrderReviewAction(formData: FormData): Promise<void> {
  const token = String(formData.get("token") ?? "");
  const rating = Number(formData.get("rating"));
  const message = String(formData.get("message") ?? "");
  if (!/^[0-9a-f]{32}$/.test(token)) return;
  await saveOrderReview(token, rating, message);
  revalidatePath(`/order/${token}`);
  revalidatePath("/my-orders");
}
