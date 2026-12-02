import Link from "next/link";
import {
  addCategoryAction,
  deleteCategoryAction,
  moveCategoryAction,
  moveItemAction,
  renameCategoryAction,
  toggleAvailableAction,
} from "./actions";
import SubmitButton from "@/components/admin/SubmitButton";
import { requireAdmin } from "@/lib/admin-auth";
import { formatNumber, formatPrice } from "@/lib/format";
import { listMenuFresh } from "@/lib/menu-db";

const small =
  "grid h-10 w-10 place-items-center rounded-full border border-border bg-white text-base !min-h-10 !px-0 disabled:opacity-30";

export default async function AdminMenuPage() {
  await requireAdmin();
  const menu = await listMenuFresh();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold">مدیریت منو</h1>
        <p className="mt-1 text-xs leading-6 text-muted">
          هر تغییر همان لحظه روی سایت مشتری اعمال می‌شود. برای ناموجود کردن یک غذا فقط کلید
          «موجود» را بزن.
        </p>
      </div>

      {menu.map((cat, ci) => (
        <section key={cat.id} className="rounded-2xl border border-border bg-white">
          <div className="space-y-3 border-b border-border p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold">{cat.title}</h2>
              <div className="flex gap-1.5">
                <form action={moveCategoryAction}>
                  <input type="hidden" name="id" value={cat.id} />
                  <input type="hidden" name="dir" value="up" />
                  <SubmitButton className={small}>↑</SubmitButton>
                </form>
                <form action={moveCategoryAction}>
                  <input type="hidden" name="id" value={cat.id} />
                  <input type="hidden" name="dir" value="down" />
                  <SubmitButton className={small}>↓</SubmitButton>
                </form>
              </div>
            </div>

            <form action={renameCategoryAction} className="flex gap-2">
              <input type="hidden" name="id" value={cat.id} />
              <input
                name="title"
                defaultValue={cat.title}
                aria-label="نام دسته"
                className="min-w-0 flex-1 rounded-xl border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
              <SubmitButton className="border border-border bg-white">تغییر نام</SubmitButton>
            </form>
          </div>

          {cat.items.length === 0 ? (
            <p className="p-4 text-center text-sm text-muted">این دسته غذایی ندارد.</p>
          ) : (
            <ul className="divide-y divide-border">
              {cat.items.map((item, ii) => (
                <li key={item.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      aria-hidden
                      className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-2xl ${
                        item.available ? "" : "opacity-50"
                      }`}
                    >
                      {item.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link href={`/admin/menu/item/${item.id}`} className="block font-bold leading-6">
                        {item.name}
                      </Link>
                      <div className="text-sm text-muted">{formatPrice(item.price)}</div>
                    </div>
                    <Link
                      href={`/admin/menu/item/${item.id}`}
                      className="shrink-0 rounded-full border border-border px-3 py-1.5 text-xs font-semibold"
                    >
                      ویرایش
                    </Link>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <form action={toggleAvailableAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="available" value={item.available ? "0" : "1"} />
                      <SubmitButton
                        className={
                          item.available
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-surface text-muted"
                        }
                      >
                        {item.available ? "✓ موجود" : "ناموجود"}
                      </SubmitButton>
                    </form>
                    <div className="flex gap-1.5">
                      <form action={moveItemAction}>
                        <input type="hidden" name="id" value={item.id} />
                        <input type="hidden" name="dir" value="up" />
                        <SubmitButton className={small}>↑</SubmitButton>
                      </form>
                      <form action={moveItemAction}>
                        <input type="hidden" name="id" value={item.id} />
                        <input type="hidden" name="dir" value="down" />
                        <SubmitButton className={small}>↓</SubmitButton>
                      </form>
                    </div>
                  </div>
                  <span className="sr-only">
                    {formatNumber(ii + 1)} از {formatNumber(cat.items.length)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-border p-4">
            <Link
              href={`/admin/menu/item/new?cat=${cat.id}`}
              className="grid min-h-11 flex-1 place-items-center rounded-full bg-brand text-sm font-bold text-on-brand hover:bg-brand-dark"
            >
              + افزودن غذا به «{cat.title}»
            </Link>
            {cat.items.length === 0 && (
              <form action={deleteCategoryAction}>
                <input type="hidden" name="id" value={cat.id} />
                <SubmitButton
                  confirm={`دستهٔ «${cat.title}» حذف شود؟`}
                  className="border border-border bg-white text-muted"
                >
                  حذف دسته
                </SubmitButton>
              </form>
            )}
          </div>
          <span className="sr-only">دستهٔ {formatNumber(ci + 1)}</span>
        </section>
      ))}

      <form action={addCategoryAction} className="space-y-3 rounded-2xl border border-dashed border-border bg-white p-4">
        <h2 className="font-extrabold">افزودن دستهٔ جدید</h2>
        <input
          name="title"
          placeholder="مثلاً: پیش‌غذا"
          aria-label="نام دستهٔ جدید"
          className="w-full rounded-xl border border-border px-4 py-3 text-base outline-none focus:border-brand"
        />
        <SubmitButton className="w-full bg-brand text-on-brand hover:bg-brand-dark">
          افزودن دسته
        </SubmitButton>
      </form>
    </div>
  );
}
