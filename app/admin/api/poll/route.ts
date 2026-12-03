import { isAdmin } from "@/lib/admin-auth";
import { getPollInfo } from "@/lib/orders";

// هشدار سفارش جدید در پنل هر چند ثانیه این آدرس را می‌خواند. فقط برای ادمین واردشده.
export async function GET() {
  if (!(await isAdmin())) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  return Response.json(await getPollInfo(), {
    headers: { "Cache-Control": "no-store" },
  });
}
