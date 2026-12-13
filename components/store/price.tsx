import { cn, discountPercent, effectivePrice, formatPKR } from "@/lib/utils";

export function Price({
  price,
  salePrice,
  className,
  size = "md",
  showBadge = false,
}: {
  price: number;
  salePrice?: number | null;
  className?: string;
  size?: "sm" | "md" | "lg";
  showBadge?: boolean;
}) {
  const current = effectivePrice({ price, salePrice });
  const pct = discountPercent({ price, salePrice });
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-1", className)}>
      <span
        className={cn(
          "font-medium tabular-nums",
          size === "lg" && "text-2xl",
          size === "md" && "text-sm",
          size === "sm" && "text-xs",
          pct > 0 && "text-destructive",
        )}
      >
        {formatPKR(current)}
      </span>
      {pct > 0 && (
        <>
          <span className={cn("text-muted-foreground line-through tabular-nums", size === "lg" ? "text-base" : "text-xs")}>
            {formatPKR(price)}
          </span>
          {showBadge && <span className="text-xs font-medium text-destructive">Save {pct}%</span>}
        </>
      )}
    </div>
  );
}
