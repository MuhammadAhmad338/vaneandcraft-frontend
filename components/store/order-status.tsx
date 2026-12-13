import type { OrderStatus, OrderStatusEvent, PaymentStatus } from "@/types/api";
import { Check } from "lucide-react";
import { ORDER_STATUS_STYLE, PAYMENT_STATUS_STYLE } from "@/lib/constants";
import { cn, formatDateTime, titleCase } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset", ORDER_STATUS_STYLE[status], className)}>
      {titleCase(status)}
    </span>
  );
}

export function PaymentBadge({ status, className }: { status: PaymentStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset", PAYMENT_STATUS_STYLE[status], className)}>
      {titleCase(status)}
    </span>
  );
}

const STEPS: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered"];
const STEP_LABEL: Record<string, string> = {
  pending: "Order placed",
  confirmed: "Confirmed",
  processing: "Being prepared",
  shipped: "Shipped",
  delivered: "Delivered",
};

/** Visual tracker; cancelled/returned orders show the history instead. */
export function OrderTimeline({ status, history }: { status: OrderStatus; history: Pick<OrderStatusEvent, "status" | "at" | "note">[] }) {
  if (status === "cancelled" || status === "returned") {
    return (
      <ol className="space-y-3 border-l pl-5">
        {history.map((h, i) => (
          <li key={i} className="relative text-sm">
            <span className="absolute -left-[25px] top-1.5 size-2 rounded-full bg-foreground" />
            <span className="font-medium">{titleCase(h.status)}</span>
            <span className="ml-2 text-xs text-muted-foreground">{formatDateTime(h.at)}</span>
            {h.note && <p className="text-xs text-muted-foreground">{h.note}</p>}
          </li>
        ))}
      </ol>
    );
  }
  const idx = STEPS.indexOf(status);
  return (
    <ol className="grid grid-cols-5 gap-1">
      {STEPS.map((s, i) => {
        const at = history.find((h) => h.status === s)?.at;
        const done = i <= idx;
        return (
          <li key={s} className="flex flex-col items-center text-center">
            <div className="flex w-full items-center">
              <div className={cn("h-0.5 flex-1", i === 0 ? "opacity-0" : done ? "bg-foreground" : "bg-border")} />
              <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs", done ? "border-foreground bg-foreground text-background" : "border-border bg-white text-muted-foreground")}>
                {done ? <Check className="size-3.5" /> : i + 1}
              </span>
              <div className={cn("h-0.5 flex-1", i === STEPS.length - 1 ? "opacity-0" : i < idx ? "bg-foreground" : "bg-border")} />
            </div>
            <p className={cn("mt-2 text-[11px] leading-tight sm:text-xs", done ? "font-medium" : "text-muted-foreground")}>{STEP_LABEL[s]}</p>
            {at && <p className="mt-0.5 hidden text-[10px] text-muted-foreground sm:block">{formatDateTime(at)}</p>}
          </li>
        );
      })}
    </ol>
  );
}
