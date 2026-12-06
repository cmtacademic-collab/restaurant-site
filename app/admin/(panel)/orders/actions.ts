"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { isOrderStatus } from "@/lib/order-meta";
import { approveOrder, resolveOrderReport, setOrderStatus, updateOrderEstimate } from "@/lib/orders";

export async function approveOrderAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const minutes = Number(formData.get("minutes"));
  if (!Number.isInteger(id) || id < 1) return;
  await approveOrder(id, minutes);
  revalidatePath("/admin", "layout");
  revalidatePath(`/admin/orders/${id}`);
}

export async function updateOrderEstimateAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const minutes = Number(formData.get("minutes"));
  if (!Number.isInteger(id) || id < 1) return;
  await updateOrderEstimate(id, minutes);
  revalidatePath("/admin", "layout");
  revalidatePath(`/admin/orders/${id}`);
}

export async function changeStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "");
  if (!Number.isInteger(id) || id < 1 || !isOrderStatus(status)) return;
  await setOrderStatus(id, status);
  revalidatePath("/admin", "layout");
}

export async function resolveOrderReportAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const orderId = Number(formData.get("orderId"));
  const reportId = Number(formData.get("reportId"));
  if (!Number.isInteger(orderId) || orderId < 1 || !Number.isInteger(reportId) || reportId < 1) return;
  await resolveOrderReport(orderId, reportId);
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin", "layout");
}
