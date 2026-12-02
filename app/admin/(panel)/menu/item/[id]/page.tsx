import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteItemAction } from "../../actions";
import ItemForm from "@/components/admin/ItemForm";
import SubmitButton from "@/components/admin/SubmitButton";
import { requireAdmin } from "@/lib/admin-auth";
import { getItemForEdit, listMenuFresh } from "@/lib/menu-db";

// آدرس /admin/menu/item/new برای غذای جدید؛ /admin/menu/item/<شناسه> برای ویرایش
export default async function ItemPage({
  params,
  searchParams,
}: PageProps<"/admin/menu/item/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const categories = await listMenuFresh();
  if (categories.length === 0) {
    return (
      <p className="rounded-2xl border border-border bg-white p-6 text-center text-sm">
        اول یک دسته بساز.{" "}
        <Link href="/admin/menu" className="font-semibold text-brand">
          بازگشت به منو
        </Link>
      </p>
    );
  }

  const isNew = id === "new";
  const item = isNew ? null : await getItemForEdit(id);
  if (!isNew && !item) notFound();

  const catParam = Array.isArray(sp.cat) ? sp.cat[0] : sp.cat;
  const defaultCat =
    item?.categoryId ?? (categories.some((c) => c.id === catParam) ? catParam! : categories[0].id);

  return (
    <div className="space-y-4">
      <Link href="/admin/menu" className="inline-block text-sm font-semibold text-brand">
        ← بازگشت به منو
      </Link>
      <h1 className="text-xl font-extrabold">{isNew ? "افزودن غذا" : "ویرایش غذا"}</h1>

      <ItemForm
        values={{
          id: item?.id ?? "",
          name: item?.name ?? "",
          description: item?.description ?? "",
          price: item ? String(item.price) : "",
          emoji: item?.emoji ?? "🍽️",
          image: item?.image ?? "",
          categoryId: defaultCat,
          popular: item?.popular ?? false,
          available: item?.available ?? true,
        }}
        categories={categories.map((c) => ({ id: c.id, title: c.title }))}
      />

      {item && (
        <form action={deleteItemAction} className="rounded-2xl border border-border bg-white p-4">
          <input type="hidden" name="id" value={item.id} />
          <p className="mb-3 text-xs leading-6 text-muted">
            حذف غذا از سفارش‌های قبلی چیزی کم نمی‌کند. اگر فقط امروز تمام شده، به‌جای حذف آن را
            «ناموجود» کن.
          </p>
          <SubmitButton
            confirm={`«${item.name}» برای همیشه حذف شود؟`}
            className="w-full border border-border bg-white text-brand"
          >
            حذف این غذا
          </SubmitButton>
        </form>
      )}
    </div>
  );
}
