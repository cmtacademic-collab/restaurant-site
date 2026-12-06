import { isAdmin } from "@/lib/admin-auth";
import { getNotReceivedOrders, getPollInfo, getUnconfirmedCount } from "@/lib/orders";

// هشدار سفارش جدید و هشدار «تحویل نگرفتم» در پنل هر چند ثانیه این آدرس را می‌خواند. فقط برای ادمین واردشده.
export async function GET() {
  if (!(await isAdmin())) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const [poll, expired, notReceived] = await Promise.all([
    getPollInfo(),
    getUnconfirmedCount(),
    getNotReceivedOrders(),
  ]);
  return Response.json(
    { ...poll, expiredConfirmCount: expired, notReceivedOrders: notReceived },
    { headers: { "Cache-Control": "no-store" } },
  );
}
