"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function QuantityInput({
  value,
  onChange,
  max = 20,
  min = 1,
  size = "md",
  disabled,
}: {
  value: number;
  onChange(v: number): void;
  max?: number;
  min?: number;
  size?: "sm" | "md";
  disabled?: boolean;
}) {
  const h = size === "sm" ? "h-8" : "h-11";
  return (
    <div className={cn("inline-flex items-center rounded-md border bg-white", h)}>
      <button
        type="button"
        className={cn("flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30", size === "sm" ? "w-8" : "w-10")}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="size-3.5" />
      </button>
      <span className={cn("text-center text-sm tabular-nums", size === "sm" ? "w-6" : "w-8")} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={cn("flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30", size === "sm" ? "w-8" : "w-10")}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
