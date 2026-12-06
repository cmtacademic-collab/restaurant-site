"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { extendConfirmWindow, startConfirmWindow } from "@/lib/orders";

// ادمین موقع تحویل به پیک، پنجرهٔ زمانی مشتری را انتخاب می‌کند (۱۵ تا ۷۵ دقیقه)
export async function startConfirmAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const minutes = Number(formData.get("minutes"));
  if (!Number.isInteger(id) || id < 1) return;
  if (![15, 30, 45, 60, 75].includes(minutes)) return;
  await startConfirmWindow(id, minutes);
  revalidatePath("/admin", "layout");
}

// ادمین بعد از تماس با مشتری، زمان جدیدی می‌دهد (هر بار که لازم باشد)
export async function extendConfirmAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const minutes = Number(formData.get("minutes"));
  if (!Number.isInteger(id) || id < 1) return;
  if (![15, 30, 45, 60, 75].includes(minutes)) return;
  await extendConfirmWindow(id, minutes);
  revalidatePath("/admin", "layout");
}
