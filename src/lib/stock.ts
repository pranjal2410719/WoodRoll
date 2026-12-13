import type { StockItem } from "./types";

export type StockTone = "in" | "low" | "out";

export function stockStatus(item: StockItem): {
  label: string;
  tone: StockTone;
  pill: string;
  dot: string;
} {
  if (item.quantity <= 0)
    return {
      label: "Out of stock",
      tone: "out",
      pill: "bg-rose-500/10 text-rose-600 ring-rose-600/20",
      dot: "bg-rose-500",
    };
  if (item.quantity <= item.lowAt)
    return {
      label: "Low stock",
      tone: "low",
      pill: "bg-amber-500/12 text-amber-700 ring-amber-600/20",
      dot: "bg-amber-500",
    };
  return {
    label: "In stock",
    tone: "in",
    pill: "bg-emerald-600/[0.08] text-emerald-700 ring-emerald-600/20",
    dot: "bg-emerald-500",
  };
}

export const stockValue = (item: StockItem) => item.quantity * item.pricePerUnit;

/** "pcs" -> "piece", "sets" -> "set" */
export const unitLabel = (unit: string) => unit.replace(/s$/, "");
