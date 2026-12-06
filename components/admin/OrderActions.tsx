import { approveOrderAction, changeStatusAction } from "@/app/admin/(panel)/orders/actions";
import { ESTIMATED_TIME_CHOICES } from "@/lib/orders";
import { nextStep } from "@/lib/order-meta";
import SubmitButton from "./SubmitButton";

// دکمهٔ «قدم بعدی» و «لغو» برای یک سفارش
export default function OrderActions({
  id,
  status,
  type,
}: {
  id: number;
  status: string;
  type: string;
}) {
  const next = nextStep(status, type);
  if (!next && status !== "new" && status !== "preparing" && status !== "on_the_way") return null;

  return (
    <div className="flex gap-2">
      {status === "new" ? (
        <form action={approveOrderAction} className="flex flex-1 gap-2">
          <input type="hidden" name="id" value={id} />
          <select
            name="minutes"
            defaultValue={45}
            aria-label="زمان تخمینی آماده‌سازی و تحویل"
            className="min-w-0 flex-1 rounded-xl border border-border bg-white px-3 text-sm font-semibold"
          >
            {ESTIMATED_TIME_CHOICES.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} دقیقه
              </option>
            ))}
          </select>
          <SubmitButton className="flex-1 bg-brand text-on-brand hover:bg-brand-dark">
            تأیید سفارش
          </SubmitButton>
        </form>
      ) : next && (
        <form action={changeStatusAction} className="flex-1">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value={next.status} />
          <SubmitButton className="w-full bg-brand text-on-brand hover:bg-brand-dark">
            {next.label}
          </SubmitButton>
        </form>
      )}
      {status !== "done" && status !== "cancelled" && (
        <form action={changeStatusAction}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value="cancelled" />
          <SubmitButton
            confirm="این سفارش لغو شود؟"
            className="border border-border bg-white text-muted hover:text-brand"
          >
            لغو
          </SubmitButton>
        </form>
      )}
    </div>
  );
}
