// خواندن و ویرایش منو در دیتابیس. فقط در سمت سرور استفاده شود.

import { randomBytes } from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import type { MenuCategory, MenuItem } from "./menu-types";

export const MENU_TAG = "menu";

function toItem(r: Record<string, unknown>): MenuItem {
  return {
    id: String(r.id),
    name: String(r.name),
    description: String(r.description ?? ""),
    price: Number(r.price),
    emoji: String(r.emoji ?? "🍽️"),
    image: r.image ? String(r.image) : undefined,
    popular: Number(r.popular) === 1,
    available: Number(r.available) === 1,
  };
}

// خواندن مستقیم از دیتابیس (بدون کش). برای ادمین و ثبت سفارش.
export async function listMenuFresh(): Promise<MenuCategory[]> {
  const c = await db();
  const cats = await c.execute("SELECT id, title FROM categories ORDER BY sort, rowid");
  const items = await c.execute("SELECT * FROM menu_items ORDER BY sort, rowid");
  const byCat = new Map<string, MenuItem[]>();
  for (const r of items.rows) {
    const list = byCat.get(String(r.category_id)) ?? [];
    list.push(toItem(r));
    byCat.set(String(r.category_id), list);
  }
  return cats.rows.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    items: byCat.get(String(r.id)) ?? [],
  }));
}

// منوی نمایش به مشتری. کش می‌شود و با هر تغییر در پنل ادمین فوراً تازه می‌شود.
export async function getMenu(): Promise<MenuCategory[]> {
  "use cache";
  cacheTag(MENU_TAG);
  cacheLife("hours");
  return listMenuFresh();
}

// قیمت و موجودی واقعی غذاها هنگام ثبت سفارش (همیشه از دیتابیس، نه از کش)
export async function findItemsFresh(ids: string[]): Promise<Map<string, MenuItem>> {
  const map = new Map<string, MenuItem>();
  const unique = [...new Set(ids)].slice(0, 100);
  if (unique.length === 0) return map;
  const c = await db();
  const res = await c.execute({
    sql: `SELECT * FROM menu_items WHERE id IN (${unique.map(() => "?").join(",")})`,
    args: unique,
  });
  for (const r of res.rows) {
    const it = toItem(r);
    map.set(it.id, it);
  }
  return map;
}

export async function getItemForEdit(
  id: string,
): Promise<(MenuItem & { categoryId: string }) | null> {
  const c = await db();
  const res = await c.execute({ sql: "SELECT * FROM menu_items WHERE id = ?", args: [id] });
  if (res.rows.length === 0) return null;
  return { ...toItem(res.rows[0]), categoryId: String(res.rows[0].category_id) };
}

export type ItemInput = {
  categoryId: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
  image: string | null;
  popular: boolean;
  available: boolean;
};

async function nextSort(table: "categories" | "menu_items", where = "", args: string[] = []) {
  const c = await db();
  const r = await c.execute({
    sql: `SELECT COALESCE(MAX(sort), 0) AS m FROM ${table} ${where}`,
    args,
  });
  return Number(r.rows[0].m) + 10;
}

export async function createItem(input: ItemInput): Promise<string> {
  const c = await db();
  const id = `i${randomBytes(4).toString("hex")}`;
  const sort = await nextSort("menu_items", "WHERE category_id = ?", [input.categoryId]);
  await c.execute({
    sql: `INSERT INTO menu_items
      (id, category_id, name, description, price, emoji, image, popular, available, sort)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      input.categoryId,
      input.name,
      input.description,
      input.price,
      input.emoji,
      input.image,
      input.popular ? 1 : 0,
      input.available ? 1 : 0,
      sort,
    ],
  });
  return id;
}

export async function updateItem(id: string, input: ItemInput): Promise<void> {
  const c = await db();
  const current = await getItemForEdit(id);
  // اگر دسته عوض شد، غذا به انتهای دستهٔ جدید می‌رود
  const sort =
    current && current.categoryId !== input.categoryId
      ? await nextSort("menu_items", "WHERE category_id = ?", [input.categoryId])
      : null;
  await c.execute({
    sql: `UPDATE menu_items SET category_id = ?, name = ?, description = ?, price = ?,
            emoji = ?, image = ?, popular = ?, available = ?, sort = COALESCE(?, sort)
          WHERE id = ?`,
    args: [
      input.categoryId,
      input.name,
      input.description,
      input.price,
      input.emoji,
      input.image,
      input.popular ? 1 : 0,
      input.available ? 1 : 0,
      sort,
      id,
    ],
  });
}

export async function setItemAvailable(id: string, available: boolean): Promise<void> {
  const c = await db();
  await c.execute({
    sql: "UPDATE menu_items SET available = ? WHERE id = ?",
    args: [available ? 1 : 0, id],
  });
}

export async function deleteItem(id: string): Promise<void> {
  const c = await db();
  // سفارش‌های قبلی نام و قیمت خودشان را نگه می‌دارند، پس حذف غذا مشکلی ایجاد نمی‌کند
  await c.execute({ sql: "DELETE FROM menu_items WHERE id = ?", args: [id] });
}

async function swapSort(
  table: "categories" | "menu_items",
  id: string,
  dir: "up" | "down",
  groupWhere = "",
  groupArgs: string[] = [],
) {
  const c = await db();
  const rows = (
    await c.execute({
      sql: `SELECT id, sort FROM ${table} ${groupWhere} ORDER BY sort, rowid`,
      args: groupArgs,
    })
  ).rows;
  const i = rows.findIndex((r) => String(r.id) === id);
  const j = dir === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= rows.length) return;
  // ترتیب را از نو شماره‌گذاری می‌کنیم تا حتی با sort برابر هم درست جابه‌جا شود
  const order = rows.map((r) => String(r.id));
  [order[i], order[j]] = [order[j], order[i]];
  await c.batch(
    order.map((oid, idx) => ({
      sql: `UPDATE ${table} SET sort = ? WHERE id = ?`,
      args: [(idx + 1) * 10, oid],
    })),
    "write",
  );
}

export async function moveItem(id: string, dir: "up" | "down") {
  const item = await getItemForEdit(id);
  if (!item) return;
  await swapSort("menu_items", id, dir, "WHERE category_id = ?", [item.categoryId]);
}

export async function moveCategory(id: string, dir: "up" | "down") {
  await swapSort("categories", id, dir);
}

export async function createCategory(title: string): Promise<void> {
  const c = await db();
  const sort = await nextSort("categories");
  await c.execute({
    sql: "INSERT INTO categories (id, title, sort) VALUES (?, ?, ?)",
    args: [`c${randomBytes(4).toString("hex")}`, title, sort],
  });
}

export async function renameCategory(id: string, title: string): Promise<void> {
  const c = await db();
  await c.execute({ sql: "UPDATE categories SET title = ? WHERE id = ?", args: [title, id] });
}

// فقط دستهٔ خالی حذف می‌شود. نتیجه: true یعنی حذف شد.
export async function deleteCategoryIfEmpty(id: string): Promise<boolean> {
  const c = await db();
  const n = await c.execute({
    sql: "SELECT COUNT(*) AS n FROM menu_items WHERE category_id = ?",
    args: [id],
  });
  if (Number(n.rows[0].n) > 0) return false;
  await c.execute({ sql: "DELETE FROM categories WHERE id = ?", args: [id] });
  return true;
}
