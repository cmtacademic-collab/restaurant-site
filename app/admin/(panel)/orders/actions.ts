"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { isOrderStatus } from "@/lib/order-meta";
import { setOrderStatus } from "@/lib/orders";

export async function changeStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "");
  if (!Number.isInteger(id) || id < 1 || !isOrderStatus(status)) return;
  await setOrderStatus(id, status);
  revalidatePath("/admin", "layout");
}
