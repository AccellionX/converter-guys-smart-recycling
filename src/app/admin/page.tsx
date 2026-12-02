"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BadgeDollarSign,
  ClipboardList,
  Gauge,
  RotateCcw,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusPill } from "@/components/status-pill";
import { CONVERTER_CATALOG } from "@/lib/mock-data";
import { formatDate, formatDateTime } from "@/lib/format";
import { formatUsd } from "@/lib/pricing";
import { useAppStore } from "@/store/use-app-store";
import { useHydrated } from "@/hooks/use-hydrated";
import type { OrderStatus, PaymentStatus } from "@/lib/types";

export default function AdminPage() {
  const hydrated = useHydrated();
  const orders = useAppStore((s) => s.orders);
  const quotes = useAppStore((s) => s.quotes);
  const metalPrices = useAppStore((s) => s.metalPrices);
  const pricingRules = useAppStore((s) => s.pricingRules);
  const updateMetalPrice = useAppStore((s) => s.updateMetalPrice);
  const updatePricingRule = useAppStore((s) => s.updatePricingRule);
  const updateOrderStatus = useAppStore((s) => s.updateOrderStatus);
  const resetDemo = useAppStore((s) => s.resetDemo);

  const [tab, setTab] = useState("pipeline");

  const pickups = orders.filter(
    (o) => o.type === "pickup" && o.status === "pickup_scheduled"
  );
  const awaitingValue = orders.filter((o) =>
    ["received", "assaying", "label_created", "in_transit", "picked_up"].includes(
      o.status
    )
  );

  const gradeVolume = useMemo(() => {
    const map = new Map<string, number>();
    for (const order of orders) {
      const grade =
        CONVERTER_CATALOG.find((c) => c.id === order.converterId)?.grade ?? "Other";
      map.set(grade, (map.get(grade) ?? 0) + order.quantity);
    }
    return Array.from(map.entries()).map(([grade, qty]) => ({ grade, qty }));
  }, [orders]);

  if (!hydrated) {
    return <div className="metal-panel h-80 animate-pulse rounded-2xl" />;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-steel">
            Ops desk
          </p>
          <h1 className="font-heading text-3xl tracking-tight">Admin dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Valuations, metal pricing, pickups, and order workflow — all local demo
            state.
          </p>
        </div>
        <Button
          variant="outline"
          className="h-10 rounded-xl"
          onClick={() => {
            resetDemo();
            toast.message("Demo reset to seed data");
          }}
        >
          <RotateCcw className="size-4" />
          Reset demo
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: "Open quotes",
            value: String(quotes.filter((q) => q.status === "offered").length),
            icon: ClipboardList,
          },
          {
            label: "Pickups due",
            value: String(pickups.length),
            icon: Truck,
          },
          {
            label: "In valuation",
            value: String(awaitingValue.length),
            icon: Gauge,
          },
          {
            label: "Pipeline $",
            value: formatUsd(
              orders
                .filter((o) => o.paymentStatus !== "paid")
                .reduce((s, o) => s + o.amount, 0)
            ),
            icon: BadgeDollarSign,
          },
        ].map((stat) => (
          <div key={stat.label} className="metal-panel rounded-2xl p-3">
            <stat.icon className="size-4 text-copper" />
            <p className="mt-2 font-heading text-2xl leading-none">{stat.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      <Tabs value={tab} onValueChange={setTab} className="gap-4">
        <TabsList className="no-scrollbar h-auto w-full justify-start gap-1 overflow-x-auto rounded-xl bg-secondary/80 p-1">
          <TabsTrigger value="pipeline" className="rounded-lg">
            Orders
          </TabsTrigger>
          <TabsTrigger value="pickups" className="rounded-lg">
            Pickups
          </TabsTrigger>
          <TabsTrigger value="pricing" className="rounded-lg">
            Pricing
          </TabsTrigger>
          <TabsTrigger value="metals" className="rounded-lg">
            Metals
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline" className="space-y-3">
          {orders.map((order) => {
            const converter = CONVERTER_CATALOG.find((c) => c.id === order.converterId)!;
            return (
              <motion.div
                key={order.id}
                layout
                className="metal-panel space-y-3 rounded-2xl p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-heading text-xl">
                      {order.businessName ?? order.customerName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {converter.grade} · qty {order.quantity} · {order.type}
                    </p>
                  </div>
                  <div className="text-right">
                    <StatusPill status={order.status} />
                    <p className="mt-1 font-heading text-xl">
                      {formatUsd(order.finalAmount ?? order.amount)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["picked_up", "Mark picked up"],
                      ["received", "Mark received"],
                      ["assaying", "Start assay"],
                      ["valued", "Complete valuation"],
                      ["paid", "Mark paid"],
                    ] as [OrderStatus, string][]
                  ).map(([status, label]) => (
                    <Button
                      key={status}
                      size="sm"
                      variant="outline"
                      className="rounded-lg"
                      disabled={order.status === status}
                      onClick={() => {
                        const payment: PaymentStatus | undefined =
                          status === "paid"
                            ? "paid"
                            : status === "valued"
                              ? "processing"
                              : undefined;
                        updateOrderStatus(order.id, status, payment, {
                          finalAmount:
                            status === "valued" || status === "paid"
                              ? Math.round(order.amount * 1.03)
                              : undefined,
                          note:
                            status === "valued"
                              ? "Simulated assay adjustment +3%"
                              : undefined,
                        });
                        toast.success(`Updated to ${label.toLowerCase()}`);
                      }}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Updated {formatDateTime(order.updatedAt)}
                </p>
              </motion.div>
            );
          })}
        </TabsContent>

        <TabsContent value="pickups" className="space-y-3">
          {pickups.length === 0 && (
            <div className="metal-panel rounded-2xl p-6 text-center text-sm text-muted-foreground">
              No scheduled pickups. Accept a quote with pickup to populate this queue.
            </div>
          )}
          {pickups.map((order) => (
            <div key={order.id} className="metal-panel rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-heading text-xl">{order.customerName}</p>
                  <p className="text-sm text-muted-foreground">
                    {order.pickup?.address}, {order.pickup?.city},{" "}
                    {order.pickup?.state}
                  </p>
                </div>
                <StatusPill status="pickup_scheduled" />
              </div>
              <p className="mt-3 text-sm">
                <span className="font-medium">
                  {order.pickup ? formatDate(order.pickup.date) : "—"}
                </span>{" "}
                · {order.pickup?.window} · {order.pickup?.phone}
              </p>
              {order.pickup?.notes && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {order.pickup.notes}
                </p>
              )}
              <Button
                className="mt-3 rounded-xl"
                onClick={() => {
                  updateOrderStatus(order.id, "picked_up", "pending", {
                    note: "Driver confirmed pickup",
                  });
                  toast.success("Pickup marked complete");
                }}
              >
                Confirm pickup complete
              </Button>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="pricing" className="space-y-4">
          <div className="metal-panel rounded-2xl p-4">
            <h2 className="font-heading text-xl">Grade volume</h2>
            <p className="mb-3 text-xs text-muted-foreground">
              Units in current demo orders
            </p>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gradeVolume}>
                  <XAxis dataKey="grade" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={60} />
                  <YAxis allowDecimals={false} width={28} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="qty" fill="#c47a3a" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Adjust multipliers that drive <strong>simulated</strong> customer quotes.
              New identifications use these rules immediately.
            </p>
            {pricingRules.map((rule) => (
              <div
                key={rule.grade}
                className="metal-panel grid gap-3 rounded-2xl p-3 sm:grid-cols-[1.2fr_repeat(3,0.7fr)]"
              >
                <p className="font-medium self-center">{rule.grade}</p>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase">Multiplier</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={rule.multiplier}
                    className="h-9 rounded-lg"
                    onChange={(e) =>
                      updatePricingRule(rule.grade, {
                        multiplier: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase">Floor $</Label>
                  <Input
                    type="number"
                    value={rule.floor}
                    className="h-9 rounded-lg"
                    onChange={(e) =>
                      updatePricingRule(rule.grade, {
                        floor: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase">Ceiling $</Label>
                  <Input
                    type="number"
                    value={rule.ceiling}
                    className="h-9 rounded-lg"
                    onChange={(e) =>
                      updatePricingRule(rule.grade, {
                        ceiling: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="metals" className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Demo metal spots ($/troy oz). Changing these updates future simulated
            estimates — existing quotes keep their snapshot.
          </p>
          {(
            [
              ["platinum", "Platinum"],
              ["palladium", "Palladium"],
              ["rhodium", "Rhodium"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="metal-panel flex items-center gap-3 rounded-2xl p-4">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary font-bold text-copper">
                {label.slice(0, 2)}
              </div>
              <div className="flex-1 space-y-1">
                <Label htmlFor={key}>{label}</Label>
                <Input
                  id={key}
                  type="number"
                  value={metalPrices[key]}
                  className="h-11 rounded-xl"
                  onChange={(e) => updateMetalPrice(key, Number(e.target.value))}
                />
              </div>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
