"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import {
  MENU_TAG,
  createCategory,
  createItem,
  deleteCategoryIfEmpty,
  deleteItem,
  listMenuFresh,
  moveCategory,
  moveItem,
  renameCategory,
  setItemAvailable,
  updateItem,
  type ItemInput,
} from "@/lib/menu-db";
import { normalizeDigits } from "@/lib/validation";

export type ItemFormState = {
  errors?: Partial<Record<"name" | "description" | "price" | "emoji" | "image" | "category", string>>;
} | null;

function s(fd: FormData, k: string): string {
  return String(fd.get(k) ?? "").trim();
}

// ---------- غذا ----------

export async function saveItemAction(
  _prev: ItemFormState,
  fd: FormData,
): Promise<ItemFormState> {
  await requireAdmin();
  const id = s(fd, "id"); // خالی یعنی غذای جدید
  const errors: NonNullable<ItemFormState>["errors"] = {};

  const name = s(fd, "name");
  const description = s(fd, "description");
  const priceNum = Number(normalizeDigits(s(fd, "price")).replace(/[,٬\s]/g, ""));
  const emoji = s(fd, "emoji") || "🍽️";
  const image = s(fd, "image");
  const categoryId = s(fd, "category");

  if (name.length < 2 || name.length > 60) errors.name = "نام غذا را وارد کنید (حداکثر ۶۰ حرف).";
  if (description.length > 200) errors.description = "توضیحات حداکثر ۲۰۰ حرف باشد.";
  if (!Number.isInteger(priceNum) || priceNum < 1000 || priceNum > 100_000_000) {
    errors.price = "قیمت را به تومان و فقط با عدد وارد کنید (مثلاً ۲۸۵۰۰۰).";
  }
  if ([...emoji].length > 4) errors.emoji = "فقط یک ایموجی بنویسید.";
  if (image && (!/^\/[A-Za-z0-9_\-./]+$/.test(image) || image.includes(".."))) {
    errors.image = "مسیر عکس باید مثل /menu/koobideh.jpg باشد.";
  }
  const categories = await listMenuFresh();
  if (!categories.some((c) => c.id === categoryId)) errors.category = "دسته را انتخاب کنید.";
  if (Object.keys(errors).length > 0) return { errors };

  const input: ItemInput = {
    categoryId,
    name,
    description,
    price: priceNum,
    emoji,
    image: image || null,
    popular: fd.get("popular") === "on",
    available: fd.get("available") === "on",
  };

  if (id) await updateItem(id, input);
  else await createItem(input);

  updateTag(MENU_TAG);
  redirect("/admin/menu");
}

export async function toggleAvailableAction(fd: FormData): Promise<void> {
  await requireAdmin();
  const id = s(fd, "id");
  if (!id) return;
  await setItemAvailable(id, fd.get("available") === "1");
  updateTag(MENU_TAG);
}

export async function deleteItemAction(fd: FormData): Promise<void> {
  await requireAdmin();
  const id = s(fd, "id");
  if (!id) return;
  await deleteItem(id);
  updateTag(MENU_TAG);
  redirect("/admin/menu");
}

export async function moveItemAction(fd: FormData): Promise<void> {
  await requireAdmin();
  const dir = s(fd, "dir") === "up" ? "up" : "down";
  await moveItem(s(fd, "id"), dir);
  updateTag(MENU_TAG);
}

// ---------- دسته ----------

export async function addCategoryAction(fd: FormData): Promise<void> {
  await requireAdmin();
  const title = s(fd, "title");
  if (title.length < 2 || title.length > 40) return;
  await createCategory(title);
  updateTag(MENU_TAG);
}

export async function renameCategoryAction(fd: FormData): Promise<void> {
  await requireAdmin();
  const title = s(fd, "title");
  const id = s(fd, "id");
  if (!id || title.length < 2 || title.length > 40) return;
  await renameCategory(id, title);
  updateTag(MENU_TAG);
}

export async function deleteCategoryAction(fd: FormData): Promise<void> {
  await requireAdmin();
  await deleteCategoryIfEmpty(s(fd, "id"));
  updateTag(MENU_TAG);
}

export async function moveCategoryAction(fd: FormData): Promise<void> {
  await requireAdmin();
  const dir = s(fd, "dir") === "up" ? "up" : "down";
  await moveCategory(s(fd, "id"), dir);
  updateTag(MENU_TAG);
}
