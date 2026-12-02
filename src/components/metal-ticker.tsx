"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { METAL_HISTORY } from "@/lib/mock-data";
import { formatOz } from "@/lib/pricing";
import { useAppStore } from "@/store/use-app-store";

const METALS = [
  { key: "platinum" as const, label: "Pt", deltaKey: 0 },
  { key: "palladium" as const, label: "Pd", deltaKey: 1 },
  { key: "rhodium" as const, label: "Rh", deltaKey: 2 },
];

export function MetalTicker() {
  const prices = useAppStore((s) => s.metalPrices);
  const prev = METAL_HISTORY[METAL_HISTORY.length - 2];

  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
      {METALS.map(({ key, label }) => {
        const value = prices[key];
        const previous = prev[key];
        const up = value >= previous;
        const change = value - previous;
        return (
          <div
            key={key}
            className="metal-panel flex min-w-[9.5rem] flex-1 items-center gap-2 rounded-2xl px-3 py-2.5"
          >
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-copper">
              {label}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {key}
              </p>
              <p className="font-heading text-sm leading-tight">{formatOz(value)}</p>
              <p
                className={`flex items-center gap-0.5 text-[10px] ${up ? "text-success" : "text-destructive"}`}
              >
                {up ? (
                  <TrendingUp className="size-3" />
                ) : (
                  <TrendingDown className="size-3" />
                )}
                {up ? "+" : ""}
                {change}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
