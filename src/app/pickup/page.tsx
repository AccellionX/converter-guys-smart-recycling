"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { addDays, format } from "date-fns";
import { CheckCircle2, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CONVERTER_CATALOG } from "@/lib/mock-data";
import { formatUsd } from "@/lib/pricing";
import { useAppStore } from "@/store/use-app-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

function PickupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const quoteId = params.get("quote");
  const hydrated = useHydrated();
  const quote = useAppStore((s) => s.quotes.find((q) => q.id === quoteId));
  const customer = useAppStore((s) => s.customer);
  const acceptQuote = useAppStore((s) => s.acceptQuote);
  const setCustomer = useAppStore((s) => s.setCustomer);

  const dateOptions = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const d = addDays(new Date(), i + 1);
        return {
          value: format(d, "yyyy-MM-dd"),
          label: format(d, "EEE, MMM d"),
        };
      }),
    []
  );

  const [date, setDate] = useState(dateOptions[1]?.value ?? "");
  const [windowSlot, setWindowSlot] = useState<"morning" | "afternoon" | "evening">(
    "morning"
  );
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!hydrated) {
    return <div className="metal-panel h-72 animate-pulse rounded-2xl" />;
  }

  if (!quote || quote.status !== "offered") {
    return (
      <div className="metal-panel space-y-3 rounded-2xl p-6 text-center">
        <p className="font-heading text-2xl">No active quote</p>
        <p className="text-sm text-muted-foreground">
          Accepting pickup needs an open estimate.
        </p>
        <Button asChild className="rounded-xl">
          <Link href="/identify">Get a quote</Link>
        </Button>
      </div>
    );
  }

  const converter = CONVERTER_CATALOG.find((c) => c.id === quote.converterId)!;

  function submit() {
    setSubmitting(true);
    const result = acceptQuote({
      quoteId: quote!.id,
      type: "pickup",
      pickup: {
        address: customer.address,
        city: customer.city,
        state: customer.state,
        zip: customer.zip,
        date,
        window: windowSlot,
        contactName: customer.name,
        phone: customer.phone,
        notes: notes || undefined,
      },
    });
    setSubmitting(false);
    if ("error" in result) {
      toast.error(result.error);
      return;
    }
    toast.success("Pickup scheduled");
    router.push(`/dashboard?order=${result.id}`);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-4">
      <div>
        <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-copper">
          <Truck className="size-3.5" />
          Pickup
        </p>
        <h1 className="font-heading text-3xl tracking-tight">Schedule collection</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Lock the {formatUsd(quote.totalEstimate)} estimate and book a window.
          Nationwide coordination — demo flow runs locally.
        </p>
      </div>

      <div className="metal-panel rounded-2xl p-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          Accepting quote
        </p>
        <p className="mt-1 font-heading text-xl">
          {converter.make} · {converter.vehicle}
        </p>
        <p className="text-sm text-muted-foreground">
          Qty {quote.quantity} · {formatUsd(quote.totalEstimate)}
        </p>
      </div>

      <div className="space-y-3">
        <Label>Pickup date</Label>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {dateOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setDate(opt.value)}
              className={cn(
                "min-w-[6.5rem] rounded-xl border px-3 py-3 text-left text-sm transition-colors",
                date === opt.value
                  ? "border-copper bg-copper/15 text-foreground"
                  : "border-border bg-card/70 text-muted-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Window</Label>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ["morning", "8–12"],
              ["afternoon", "12–4"],
              ["evening", "4–7"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setWindowSlot(value)}
              className={cn(
                "rounded-xl border px-3 py-3 text-sm capitalize",
                windowSlot === value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card/70"
              )}
            >
              <span className="block font-medium">{value}</span>
              <span className="text-xs opacity-70">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="metal-panel space-y-3 rounded-2xl p-4">
        <p className="font-heading text-lg">Pickup location</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="contact">Contact</Label>
            <Input
              id="contact"
              value={customer.name}
              onChange={(e) => setCustomer({ name: e.target.value })}
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              value={customer.address}
              onChange={(e) => setCustomer({ address: e.target.value })}
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              value={customer.city}
              onChange={(e) => setCustomer({ city: e.target.value })}
              className="h-11 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                value={customer.state}
                onChange={(e) => setCustomer({ state: e.target.value })}
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="zip">ZIP</Label>
              <Input
                id="zip"
                value={customer.zip}
                onChange={(e) => setCustomer({ zip: e.target.value })}
                className="h-11 rounded-xl"
              />
            </div>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              value={customer.phone}
              onChange={(e) => setCustomer({ phone: e.target.value })}
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="notes">Notes for driver</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Bay number, pallet location, gate code…"
              className="min-h-20 rounded-xl"
            />
          </div>
        </div>
      </div>

      <Button
        className="h-12 w-full rounded-xl bg-copper text-copper-foreground hover:bg-copper/90"
        disabled={submitting || !date}
        onClick={submit}
      >
        <CheckCircle2 className="size-4" />
        Accept quote & schedule pickup
      </Button>
    </div>
  );
}

export default function PickupPage() {
  return (
    <Suspense fallback={<div className="metal-panel h-72 animate-pulse rounded-2xl" />}>
      <PickupForm />
    </Suspense>
  );
}
