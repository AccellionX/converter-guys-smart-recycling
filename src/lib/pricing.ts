import { CONVERTER_CATALOG, CURRENT_METAL_PRICES } from "./mock-data";
import type {
  AdminPricingRule,
  ConverterCatalogItem,
  MetalPrices,
} from "./types";

/** Troy oz → grams */
const OZ_TO_G = 31.1034768;

export function gramsToUsd(grams: number, pricePerOz: number) {
  return (grams / OZ_TO_G) * pricePerOz;
}

export function metalValueUsd(
  item: Pick<ConverterCatalogItem, "ptGrams" | "pdGrams" | "rhGrams">,
  prices: MetalPrices = CURRENT_METAL_PRICES
) {
  const platinum = gramsToUsd(item.ptGrams, prices.platinum);
  const palladium = gramsToUsd(item.pdGrams, prices.palladium);
  const rhodium = gramsToUsd(item.rhGrams, prices.rhodium);
  return {
    platinum,
    palladium,
    rhodium,
    total: platinum + palladium + rhodium,
  };
}

export function applyPricingRules(
  rawMetalValue: number,
  grade: ConverterCatalogItem["grade"],
  rules: AdminPricingRule[]
) {
  const rule = rules.find((r) => r.grade === grade);
  if (!rule) {
    return Math.round(rawMetalValue * 0.9);
  }
  const offered = rawMetalValue * rule.multiplier;
  return Math.round(Math.min(rule.ceiling, Math.max(rule.floor, offered)));
}

export function estimateConverterPrice(
  item: ConverterCatalogItem,
  rules: AdminPricingRule[],
  prices: MetalPrices = CURRENT_METAL_PRICES
) {
  const breakdown = metalValueUsd(item, prices);
  const unitEstimate = applyPricingRules(breakdown.total, item.grade, rules);
  return { breakdown, unitEstimate };
}

export function findConverterBySerial(query: string) {
  const normalized = query.trim().toLowerCase().replace(/[\s_]/g, "");
  if (!normalized) return null;

  return (
    CONVERTER_CATALOG.find((item) => {
      const serial = item.serial.toLowerCase().replace(/[\s_]/g, "");
      if (serial === normalized || serial.includes(normalized)) return true;
      return item.aliases.some((alias) => {
        const a = alias.toLowerCase().replace(/[\s_]/g, "");
        return a === normalized || a.includes(normalized) || normalized.includes(a);
      });
    }) ?? null
  );
}

/** Simulated photo match — deterministic from a short hash of the file name/size */
export function simulatePhotoMatch(seed: string): ConverterCatalogItem {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  // Prefer OEM over aftermarket for demo impressiveness
  const oemPool = CONVERTER_CATALOG.filter((c) => c.category !== "Aftermarket");
  return oemPool[hash % oemPool.length];
}

export function formatUsd(value: number, digits = 0) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}

export function formatOz(value: number) {
  return `$${value.toLocaleString("en-US")}/oz`;
}

export function createId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function daysFromNow(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}
