"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  FlaskConical,
  Minus,
  Package,
  Plus,
  Truck,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConverterVisual } from "@/components/converter-visual";
import { StatusPill } from "@/components/status-pill";
import { CONVERTER_CATALOG, METAL_HISTORY } from "@/lib/mock-data";
import { confidenceLabel, formatDate } from "@/lib/format";
import { formatUsd } from "@/lib/pricing";
import { useAppStore } from "@/store/use-app-store";
import { useHydrated } from "@/hooks/use-hydrated";

export default function QuotePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const hydrated = useHydrated();
  const quote = useAppStore((s) => s.quotes.find((q) => q.id === id));
  const identification = useAppStore((s) =>
    quote ? s.identifications.find((i) => i.id === quote.identificationId) : undefined
  );
  const updateQuoteQuantity = useAppStore((s) => s.updateQuoteQuantity);

  if (!hydrated) {
    return <div className="metal-panel h-64 animate-pulse rounded-2xl" />;
  }

  if (!quote) {
    return (
      <div className="metal-panel space-y-3 rounded-2xl p-6 text-center">
        <p className="font-heading text-2xl">Quote not found</p>
        <p className="text-sm text-muted-foreground">
          Start a new identification to generate an estimate.
        </p>
        <Button asChild className="rounded-xl">
          <Link href="/identify">Identify a converter</Link>
        </Button>
      </div>
    );
  }

  const converter = CONVERTER_CATALOG.find((c) => c.id === quote.converterId)!;

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Badge className="mb-2 gap-1 rounded-full bg-copper/15 text-copper hover:bg-copper/15">
            <FlaskConical className="size-3" />
            Simulated pricing
          </Badge>
          <h1 className="font-heading text-3xl tracking-tight">Quote ready</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Expires {formatDate(quote.expiresAt)} · tied to demo metal spots
          </p>
        </div>
        <StatusPill status={quote.status} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="metal-panel overflow-hidden rounded-2xl"
      >
        <div className="aspect-[16/9] sm:aspect-[2.2/1]">
          <ConverterVisual
            item={converter}
            photoDataUrl={identification?.photoDataUrl}
            className="h-full w-full"
          />
        </div>
        <div className="space-y-3 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-heading text-2xl leading-none">
                {converter.make}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {converter.vehicle} · {converter.years}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-xs text-muted-foreground">Serial</p>
              <p className="font-mono text-sm font-medium">
                {identification?.serialMatched ?? converter.serial}
              </p>
            </div>
          </div>

          {identification && (
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-secondary px-2.5 py-1">
                {identification.method === "photo" ? "Photo match" : "Serial match"}
              </span>
              <span className="rounded-full bg-secondary px-2.5 py-1">
                {confidenceLabel(identification.confidence)} ·{" "}
                {Math.round(identification.confidence * 100)}%
              </span>
              <span className="rounded-full bg-copper/15 px-2.5 py-1 text-copper">
                Simulated AI
              </span>
            </div>
          )}

          <p className="text-sm text-muted-foreground">{converter.notes}</p>
        </div>
      </motion.div>

      <div className="rounded-2xl bg-primary p-5 text-primary-foreground">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm text-white/65">Estimated payout</p>
            <p className="font-heading text-5xl tracking-tight text-copper">
              {formatUsd(quote.totalEstimate)}
            </p>
            <p className="mt-1 text-xs text-white/55">
              {formatUsd(quote.unitEstimate)} / unit · not a binding offer
            </p>
          </div>
          {quote.status === "offered" && (
            <div className="flex items-center gap-2 rounded-xl bg-white/10 p-1">
              <button
                type="button"
                className="rounded-lg p-2 hover:bg-white/10"
                onClick={() => updateQuoteQuantity(quote.id, quote.quantity - 1)}
                aria-label="Decrease quantity"
              >
                <Minus className="size-4" />
              </button>
              <span className="min-w-8 text-center font-heading text-xl">
                {quote.quantity}
              </span>
              <button
                type="button"
                className="rounded-lg p-2 hover:bg-white/10"
                onClick={() => updateQuoteQuantity(quote.id, quote.quantity + 1)}
                aria-label="Increase quantity"
              >
                <Plus className="size-4" />
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {(
            [
              ["Pt", quote.metalBreakdown.platinum],
              ["Pd", quote.metalBreakdown.palladium],
              ["Rh", quote.metalBreakdown.rhodium],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="rounded-xl bg-white/8 px-3 py-2">
              <p className="text-[10px] uppercase tracking-wider text-white/50">
                {label} content
              </p>
              <p className="font-heading text-lg">{formatUsd(value)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="metal-panel rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="font-heading text-xl">Market trend</h2>
            <p className="text-xs text-muted-foreground">
              5-week demo history · $/troy oz
            </p>
          </div>
        </div>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={METAL_HISTORY}>
              <defs>
                <linearGradient id="rhFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c47a3a" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#c47a3a" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis hide domain={["dataMin - 200", "dataMax + 200"]} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #c5d0db",
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="rhodium"
                stroke="#c47a3a"
                fill="url(#rhFill)"
                strokeWidth={2}
                name="Rhodium"
              />
              <Area
                type="monotone"
                dataKey="platinum"
                stroke="#3d5a6c"
                fill="transparent"
                strokeWidth={2}
                name="Platinum"
              />
              <Area
                type="monotone"
                dataKey="palladium"
                stroke="#8a9aab"
                fill="transparent"
                strokeWidth={2}
                name="Palladium"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {quote.status === "offered" ? (
        <div className="grid gap-2 sm:grid-cols-2">
          <Button
            className="h-12 rounded-xl bg-copper text-copper-foreground hover:bg-copper/90"
            onClick={() => router.push(`/pickup?quote=${quote.id}`)}
          >
            <Truck className="size-4" />
            Schedule pickup
            <ArrowRight className="size-4" />
          </Button>
          <Button
            variant="outline"
            className="h-12 rounded-xl"
            onClick={() => router.push(`/mail-in?quote=${quote.id}`)}
          >
            <Package className="size-4" />
            Mail-in instead
          </Button>
        </div>
      ) : (
        <Button asChild className="h-12 w-full rounded-xl">
          <Link href="/dashboard">View in dashboard</Link>
        </Button>
      )}
    </div>
  );
}
