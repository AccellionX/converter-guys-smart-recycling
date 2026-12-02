"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Banknote,
  ChevronRight,
  Package,
  Printer,
  RotateCcw,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/status-pill";
import { ConverterVisual } from "@/components/converter-visual";
import { CONVERTER_CATALOG } from "@/lib/mock-data";
import { formatDate, formatDateTime } from "@/lib/format";
import { formatUsd } from "@/lib/pricing";
import { useAppStore } from "@/store/use-app-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";
import type { Order } from "@/lib/types";

function DashboardContent() {
  const params = useSearchParams();
  const focusId = params.get("order");
  const hydrated = useHydrated();
  const orders = useAppStore((s) => s.orders);
  const customer = useAppStore((s) => s.customer);
  const createMailInLabel = useAppStore((s) => s.createMailInLabel);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const [selectedId, setSelectedId] = useState<string | null>(focusId);

  const selected = useMemo(
    () => orders.find((o) => o.id === (selectedId ?? focusId ?? orders[0]?.id)),
    [orders, selectedId, focusId]
  );

  const paid = orders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((sum, o) => sum + (o.finalAmount ?? o.amount), 0);
  const pending = orders
    .filter((o) => o.paymentStatus !== "paid" && o.status !== "cancelled")
    .reduce((sum, o) => sum + o.amount, 0);

  if (!hydrated) {
    return <div className="metal-panel h-80 animate-pulse rounded-2xl" />;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl tracking-tight">Your orders</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {customer.businessName} · {customer.name}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild className="h-10 rounded-xl bg-copper text-copper-foreground hover:bg-copper/90">
            <Link href="/identify">New quote</Link>
          </Button>
          <Button
            variant="outline"
            className="h-10 rounded-xl"
            onClick={() => {
              resetDemo();
              toast.message("Demo data reset");
            }}
          >
            <RotateCcw className="size-4" />
            Reset
          </Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-primary p-4 text-primary-foreground">
          <p className="flex items-center gap-1.5 text-xs text-white/60">
            <Banknote className="size-3.5 text-copper" />
            Paid to date
          </p>
          <p className="mt-1 font-heading text-3xl text-copper">{formatUsd(paid)}</p>
        </div>
        <div className="metal-panel rounded-2xl p-4">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Package className="size-3.5" />
            Open estimates
          </p>
          <p className="mt-1 font-heading text-3xl">{formatUsd(pending)}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-2">
          {orders.length === 0 && (
            <div className="metal-panel rounded-2xl p-6 text-center text-sm text-muted-foreground">
              No orders yet. Identify a converter to start.
            </div>
          )}
          {orders.map((order) => (
            <OrderRow
              key={order.id}
              order={order}
              active={selected?.id === order.id}
              onSelect={() => setSelectedId(order.id)}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {selected ? (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="metal-panel overflow-hidden rounded-2xl"
            >
              <OrderDetail
                order={selected}
                onCreateLabel={() => {
                  createMailInLabel(selected.id);
                  toast.success("Simulated shipping label created");
                }}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

function OrderRow({
  order,
  active,
  onSelect,
}: {
  order: Order;
  active: boolean;
  onSelect: () => void;
}) {
  const converter = CONVERTER_CATALOG.find((c) => c.id === order.converterId)!;
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors",
        active
          ? "border-copper bg-copper/10"
          : "border-border bg-card/70 hover:bg-card"
      )}
    >
      <div className="size-14 overflow-hidden rounded-xl">
        <ConverterVisual item={converter} className="h-full w-full" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-medium">
            {converter.make} · qty {order.quantity}
          </p>
          <StatusPill status={order.status} />
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {order.type === "pickup" ? "Pickup" : "Mail-in"} ·{" "}
          {formatDate(order.createdAt)}
        </p>
        <p className="font-heading text-lg">{formatUsd(order.finalAmount ?? order.amount)}</p>
      </div>
      <ChevronRight className="size-4 text-muted-foreground" />
    </button>
  );
}

function OrderDetail({
  order,
  onCreateLabel,
}: {
  order: Order;
  onCreateLabel: () => void;
}) {
  const converter = CONVERTER_CATALOG.find((c) => c.id === order.converterId)!;

  return (
    <div>
      <div className="aspect-[2/1]">
        <ConverterVisual item={converter} className="h-full w-full" />
      </div>
      <div className="space-y-4 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-heading text-2xl">{converter.vehicle}</p>
            <p className="text-sm text-muted-foreground">
              Order {order.id.slice(0, 14)}…
            </p>
          </div>
          <div className="text-right">
            <StatusPill status={order.paymentStatus} />
            <p className="mt-1 font-heading text-2xl">
              {formatUsd(order.finalAmount ?? order.amount)}
            </p>
          </div>
        </div>

        {order.pickup && (
          <div className="rounded-xl bg-secondary/70 p-3 text-sm">
            <p className="mb-1 flex items-center gap-1.5 font-medium">
              <Truck className="size-3.5 text-copper" />
              Pickup
            </p>
            <p>
              {formatDate(order.pickup.date)} · {order.pickup.window}
            </p>
            <p className="text-muted-foreground">
              {order.pickup.address}, {order.pickup.city}, {order.pickup.state}{" "}
              {order.pickup.zip}
            </p>
          </div>
        )}

        {order.mailIn && (
          <div className="rounded-xl bg-secondary/70 p-3 text-sm">
            <p className="mb-1 flex items-center gap-1.5 font-medium">
              <Package className="size-3.5 text-steel" />
              Mail-in · {order.mailIn.carrier}
            </p>
            {order.mailIn.trackingNumber ? (
              <>
                <p className="font-mono text-xs">{order.mailIn.trackingNumber}</p>
                <p className="text-muted-foreground">
                  ETA {order.mailIn.estimatedDelivery
                    ? formatDate(order.mailIn.estimatedDelivery)
                    : "—"}
                </p>
              </>
            ) : (
              <Button
                size="sm"
                className="mt-2 rounded-lg"
                onClick={onCreateLabel}
              >
                <Printer className="size-3.5" />
                Create shipping label
              </Button>
            )}
          </div>
        )}

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Timeline
          </p>
          <ol className="space-y-3 border-l border-border pl-4">
            {[...order.timeline].reverse().map((event) => (
              <li key={`${event.at}-${event.label}`} className="relative">
                <span className="absolute -left-[1.28rem] top-1.5 size-2.5 rounded-full bg-copper" />
                <p className="text-sm font-medium capitalize">{event.label}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDateTime(event.at)}
                  {event.detail ? ` · ${event.detail}` : ""}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="metal-panel h-80 animate-pulse rounded-2xl" />}>
      <DashboardContent />
    </Suspense>
  );
}
