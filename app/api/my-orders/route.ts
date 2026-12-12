import { NextResponse } from "next/server";
import { getOrderByToken } from "@/lib/orders";

// فقط سفارش‌هایی برگردانده می‌شوند که توکن اختصاصی آن‌ها در مرورگر مشتری ذخیره شده است.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const tokens = Array.from(new Set(url.searchParams.getAll("token")))
    .filter((token) => /^[a-f0-9]{32}$/.test(token))
    .slice(0, 30);

  if (tokens.length === 0) {
    return NextResponse.json({ orders: [] }, { headers: { "Cache-Control": "no-store" } });
  }

  const results = await Promise.all(tokens.map(async (token) => {
    const order = await getOrderByToken(token);
    if (!order) return null;
    return {
      token,
      code: order.code,
      status: order.status,
      createdAt: order.createdAt,
      total: order.total,
      type: order.type,
      items: order.items.map((item) => ({
        itemId: item.itemId,
        name: item.name,
        qty: item.qty,
      })),
      review: order.review,
    };
  }));

  return NextResponse.json(
    { orders: results.filter((order) => order !== null) },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
