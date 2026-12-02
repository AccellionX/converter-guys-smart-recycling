"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Package, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CONVERTER_CATALOG } from "@/lib/mock-data";
import { formatUsd } from "@/lib/pricing";
import { useAppStore } from "@/store/use-app-store";
import { useHydrated } from "@/hooks/use-hydrated";

function MailInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const quoteId = params.get("quote");
  const hydrated = useHydrated();
  const quote = useAppStore((s) => s.quotes.find((q) => q.id === quoteId));
  const customer = useAppStore((s) => s.customer);
  const acceptQuote = useAppStore((s) => s.acceptQuote);
  const createMailInLabel = useAppStore((s) => s.createMailInLabel);
  const setCustomer = useAppStore((s) => s.setCustomer);
  const [carrier, setCarrier] = useState<"UPS" | "FedEx" | "USPS">("UPS");
  const [submitting, setSubmitting] = useState(false);

  if (!hydrated) {
    return <div className="metal-panel h-72 animate-pulse rounded-2xl" />;
  }

  if (!quote || quote.status !== "offered") {
    return (
      <div className="metal-panel space-y-3 rounded-2xl p-6 text-center">
        <p className="font-heading text-2xl">No active quote</p>
        <p className="text-sm text-muted-foreground">
          Mail-in needs an open estimate to accept.
        </p>
        <Button asChild className="rounded-xl">
          <Link href="/identify">Get a quote</Link>
        </Button>
      </div>
    );
  }

  const converter = CONVERTER_CATALOG.find((c) => c.id === quote.converterId)!;

  function submit(createLabel: boolean) {
    setSubmitting(true);
    const result = acceptQuote({
      quoteId: quote!.id,
      type: "mail-in",
      mailIn: {
        shipFromName: customer.name,
        shipFromAddress: customer.address,
        shipFromCity: customer.city,
        shipFromState: customer.state,
        shipFromZip: customer.zip,
        phone: customer.phone,
        carrier,
      },
    });
    if ("error" in result) {
      setSubmitting(false);
      toast.error(result.error);
      return;
    }
    if (createLabel) {
      createMailInLabel(result.id);
      toast.success("Mail-in started · label created");
    } else {
      toast.success("Mail-in order created");
    }
    setSubmitting(false);
    router.push(`/dashboard?order=${result.id}`);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-4">
      <div>
        <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-steel">
          <Package className="size-3.5" />
          Mail-in
        </p>
        <h1 className="font-heading text-3xl tracking-tight">Ship to Vermont</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Accept the {formatUsd(quote.totalEstimate)} estimate and generate a
          simulated prepaid label. Tracking stays in local demo state.
        </p>
      </div>

      <div className="metal-panel rounded-2xl p-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          Shipping
        </p>
        <p className="mt-1 font-heading text-xl">
          {converter.make} · qty {quote.quantity}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Ship to: Converter Guys · 2037 West Hill Road · Townshend, VT 05353
        </p>
      </div>

      <div className="metal-panel space-y-3 rounded-2xl p-4">
        <p className="font-heading text-lg">Ship-from details</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="name">Name / business</Label>
            <Input
              id="name"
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
          <div className="space-y-1.5">
            <Label>Carrier</Label>
            <Select
              value={carrier}
              onValueChange={(v) => setCarrier(v as typeof carrier)}
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="UPS">UPS</SelectItem>
                <SelectItem value="FedEx">FedEx</SelectItem>
                <SelectItem value="USPS">USPS</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              value={customer.phone}
              onChange={(e) => setCustomer({ phone: e.target.value })}
              className="h-11 rounded-xl"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Button
          className="h-12 rounded-xl bg-primary"
          disabled={submitting}
          onClick={() => submit(true)}
        >
          <Printer className="size-4" />
          Accept & create label
        </Button>
        <Button
          variant="outline"
          className="h-12 rounded-xl"
          disabled={submitting}
          onClick={() => submit(false)}
        >
          <CheckCircle2 className="size-4" />
          Accept without label
        </Button>
      </div>
    </div>
  );
}

export default function MailInPage() {
  return (
    <Suspense fallback={<div className="metal-panel h-72 animate-pulse rounded-2xl" />}>
      <MailInForm />
    </Suspense>
  );
}
