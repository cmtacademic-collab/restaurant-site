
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
    popular: r.popular === true || r.popular === 1 || r.popular === "1",
    available: r.available === true || r.available === 1 || r.available === "1",
  };
}

// خواندن مستقیم از دیتابیس (بدون کش). برای ادمین و ثبت سفارش.
export async function listMenuFresh(): Promise<MenuCategory[]> {
  const c = await db();

  const cats = await c.query(
    "SELECT id, title FROM categories ORDER BY sort, id",
  );

  const items = await c.query(
    "SELECT * FROM menu_items ORDER BY sort, id",
  );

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
  const placeholders = unique.map((_, i) => `$${i + 1}`).join(", ");

  const res = await c.query(
    `SELECT * FROM menu_items WHERE id IN (${placeholders})`,
    unique,
  );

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

  const res = await c.query(
    "SELECT * FROM menu_items WHERE id = $1",
    [id],
  );

  if (res.rows.length === 0) return null;

  return {
    ...toItem(res.rows[0]),
    categoryId: String(res.rows[0].category_id),
  };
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

async function nextSort(
  table: "categories" | "menu_items",
  where = "",
  args: string[] = [],
) {
  const c = await db();

  const r = await c.query(
    `SELECT COALESCE(MAX(sort), 0) AS m FROM ${table} ${where}`,
    args,
  );

  return Number(r.rows[0].m) + 10;
}

export async function createItem(input: ItemInput): Promise<string> {
  const c = await db();
  const id = `i${randomBytes(4).toString("hex")}`;

  const sort = await nextSort(
    "menu_items",
    "WHERE category_id = $1",
    [input.categoryId],
  );

  await c.query(
    `INSERT INTO menu_items
      (id, category_id, name, description, price, emoji, image, popular, available, sort)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [
      id,
      input.categoryId,
      input.name,
      input.description,
      input.price,
      input.emoji,
      input.image,
      input.popular,
      input.available,
      sort,
    ],
  );

  return id;
}

export async function updateItem(id: string, input: ItemInput): Promise<void> {
  const c = await db();
  const current = await getItemForEdit(id);

  // اگر دسته عوض شد، غذا به انتهای دستهٔ جدید می‌رود
  const sort =
    current && current.categoryId !== input.categoryId
      ? await nextSort("menu_items", "WHERE category_id = $1", [input.categoryId])
      : null;

  await c.query(
    `UPDATE menu_items SET
       category_id = $1,
       name = $2,
       description = $3,
       price = $4,
       emoji = $5,
       image = $6,
       popular = $7,
       available = $8,
       sort = COALESCE($9, sort)
     WHERE id = $10`,
    [
      input.categoryId,
      input.name,
      input.description,
      input.price,
      input.emoji,
      input.image,
      input.popular,
      input.available,
      sort,
      id,
    ],
  );
}

export async function setItemAvailable(
  id: string,
  available: boolean,
): Promise<void> {
  const c = await db();

  await c.query(
    "UPDATE menu_items SET available = $1 WHERE id = $2",
    [available, id],
  );
}

export async function deleteItem(id: string): Promise<void> {
  const c = await db();

  // سفارش‌های قبلی نام و قیمت خودشان را نگه می‌دارند
  await c.query(
    "DELETE FROM menu_items WHERE id = $1",
    [id],
  );
}

async function swapSort(
  table: "categories" | "menu_items",
  id: string,
  dir: "up" | "down",
  groupWhere = "",
  groupArgs: string[] = [],
) {
  const c = await db();

  const result = await c.query(
    `SELECT id, sort FROM ${table} ${groupWhere} ORDER BY sort, id`,
    groupArgs,
  );

  const rows = result.rows;
  const i = rows.findIndex((r) => String(r.id) === id);
  const j = dir === "up" ? i - 1 : i + 1;

  if (i < 0 || j < 0 || j >= rows.length) return;

  // ترتیب را از نو شماره‌گذاری می‌کنیم
  const order = rows.map((r) => String(r.id));
  [order[i], order[j]] = [order[j], order[i]];

  const connection = await c.connect();

  try {
    await connection.query("BEGIN");

    for (const [index, oid] of order.entries()) {
      await connection.query(
        `UPDATE ${table} SET sort = $1 WHERE id = $2`,
        [(index + 1) * 10, oid],
      );
    }

    await connection.query("COMMIT");
  } catch (error) {
    await connection.query("ROLLBACK");
    throw error;
  } finally {
    connection.release();
  }
}

export async function moveItem(id: string, dir: "up" | "down") {
  const item = await getItemForEdit(id);
  if (!item) return;

  await swapSort(
    "menu_items",
    id,
    dir,
    "WHERE category_id = $1",
    [item.categoryId],
  );
}

export async function moveCategory(id: string, dir: "up" | "down") {
  await swapSort("categories", id, dir);
}

export async function createCategory(title: string): Promise<void> {
  const c = await db();
  const sort = await nextSort("categories");

  await c.query(
    "INSERT INTO categories (id, title, sort) VALUES ($1, $2, $3)",
    [`c${randomBytes(4).toString("hex")}`, title, sort],
  );
}

export async function renameCategory(id: string, title: string): Promise<void> {
  const c = await db();

  await c.query(
    "UPDATE categories SET title = $1 WHERE id = $2",
    [title, id],
  );
}

// فقط دستهٔ خالی حذف می‌شود. نتیجه: true یعنی حذف شد.
export async function deleteCategoryIfEmpty(id: string): Promise<boolean> {
  const c = await db();

  const n = await c.query(
    "SELECT COUNT(*) AS n FROM menu_items WHERE category_id = $1",
    [id],
  );

  if (Number(n.rows[0].n) > 0) return false;

  const result = await c.query(
    "DELETE FROM categories WHERE id = $1",
    [id],
  );

  return (result.rowCount ?? 0) > 0;
}
