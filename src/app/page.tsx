"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  MapPin,
  Phone,
  ScanBarcode,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MetalTicker } from "@/components/metal-ticker";
import { BrandMark } from "@/components/brand-mark";
import { BUSINESS } from "@/lib/mock-data";
import { useAppStore } from "@/store/use-app-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatUsd } from "@/lib/pricing";

export default function HomePage() {
  const hydrated = useHydrated();
  const orders = useAppStore((s) => s.orders);
  const openValue = hydrated
    ? orders
        .filter((o) => o.paymentStatus !== "paid" && o.status !== "cancelled")
        .reduce((sum, o) => sum + o.amount, 0)
    : 0;
  const activeCount = hydrated
    ? orders.filter((o) => o.paymentStatus !== "paid").length
    : 0;

  return (
    <div className="space-y-8 pb-4">
      <section className="relative overflow-hidden rounded-[1.6rem] bg-primary text-primary-foreground">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              radial-gradient(ellipse 80% 70% at 85% 15%, rgb(196 122 58 / 35%), transparent 50%),
              radial-gradient(ellipse 60% 50% at 10% 90%, rgb(61 90 108 / 45%), transparent 55%),
              linear-gradient(160deg, #152028 0%, #1a2b36 45%, #243844 100%)
            `,
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-32deg, transparent, transparent 14px, #fff 14px, #fff 15px)",
          }}
        />

        <div className="relative flex min-h-[min(72dvh,640px)] flex-col justify-end gap-10 p-5 sm:min-h-[480px] sm:justify-between sm:p-8">
          <motion.div
            initial={{ y: 10 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.45 }}
            className="flex items-center gap-3"
          >
            <BrandMark className="size-12 sm:size-14" />
            <div>
              <p className="font-heading text-3xl leading-none tracking-tight text-white sm:text-4xl">
                Converter Guys
              </p>
              <p className="mt-1 text-sm text-white/65">
                Core buyers · Townshend, VT
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ y: 14 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, delay: 0.06 }}
            className="max-w-xl space-y-4"
          >
            <h1 className="font-heading text-[2.35rem] leading-[0.95] tracking-tight text-balance text-white sm:text-5xl">
              Snap it. Price it.{" "}
              <span className="text-copper">Get paid.</span>
            </h1>
            <p className="max-w-md text-base text-white/75 sm:text-lg">
              Identify converters by photo or serial, lock an estimate tied to
              live metal markets, then schedule pickup or ship mail-in —
              built for shops, yards, and fleets.
            </p>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-xl bg-copper text-copper-foreground hover:bg-copper/90 copper-glow"
              >
                <Link href="/identify">
                  Start identification
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-xl border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/dashboard">View orders</Link>
              </Button>
            </div>
          </motion.div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/55">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 text-copper" />
              Nationwide buyers
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone className="size-3.5 text-copper" />
              {BUSINESS.phone}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-copper" />
              Check or wire payout
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl tracking-tight">Metal markets</h2>
            <p className="text-sm text-muted-foreground">
              Demo spots drive simulated quotes
            </p>
          </div>
          <Link
            href="/admin"
            className="text-xs font-semibold text-steel underline-offset-2 hover:underline"
          >
            Adjust in admin
          </Link>
        </div>
        <MetalTicker />
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/identify?mode=photo"
          className="metal-panel group flex items-start gap-3 rounded-2xl p-4 transition-transform active:scale-[0.99]"
        >
          <div className="flex size-11 items-center justify-center rounded-xl bg-copper/15 text-copper">
            <Camera className="size-5" />
          </div>
          <div>
            <p className="font-heading text-xl">Photo ID</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Simulated AI match from a converter photo
            </p>
          </div>
          <ArrowRight className="ml-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Link
          href="/identify?mode=serial"
          className="metal-panel group flex items-start gap-3 rounded-2xl p-4 transition-transform active:scale-[0.99]"
        >
          <div className="flex size-11 items-center justify-center rounded-xl bg-steel/15 text-steel">
            <ScanBarcode className="size-5" />
          </div>
          <div>
            <p className="font-heading text-xl">Serial lookup</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Stamp codes like {`25317499`} or Ford OEM
            </p>
          </div>
          <ArrowRight className="ml-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Link>
      </section>

      <section className="metal-panel overflow-hidden rounded-2xl">
        <div className="border-b border-border/70 px-4 py-3">
          <h2 className="font-heading text-xl">How the demo works</h2>
          <p className="text-sm text-muted-foreground">
            One path from scrap pile to payout
          </p>
        </div>
        <ol className="divide-y divide-border/60">
          {[
            {
              title: "Identify",
              detail: "Photo or serial → simulated catalog match with confidence.",
            },
            {
              title: "Quote",
              detail: "Estimate from Pt/Pd/Rh loadings × demo market spots.",
            },
            {
              title: "Collect",
              detail: "Accept → schedule pickup or create a mail-in label.",
            },
            {
              title: "Operate",
              detail: "Customer & admin dashboards track valuation and payment.",
            },
          ].map((step, i) => (
            <li key={step.title} className="flex gap-3 px-4 py-3.5">
              <span className="font-heading text-2xl leading-none text-copper">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="font-medium">{step.title}</p>
                <p className="text-sm text-muted-foreground">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-3 sm:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl bg-steel px-4 py-5 text-steel-foreground">
          <div className="flex items-center gap-2 text-sm text-white/70">
            <Truck className="size-4" />
            Open pipeline
          </div>
          <p className="mt-2 font-heading text-4xl tracking-tight">
            {formatUsd(openValue)}
          </p>
          <p className="mt-1 text-sm text-white/65">
            Across {activeCount} active orders in this demo session
          </p>
          <Button
            asChild
            className="mt-4 h-10 rounded-xl bg-white/15 text-white hover:bg-white/25"
          >
            <Link href="/dashboard">Open customer dashboard</Link>
          </Button>
        </div>
        <div className="metal-panel rounded-2xl p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Talk to Tim
          </p>
          <p className="mt-2 font-heading text-2xl">{BUSINESS.phone}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {BUSINESS.address}, {BUSINESS.city}, {BUSINESS.state}
          </p>
          <a
            href={BUSINESS.phoneHref}
            className="mt-3 inline-flex text-sm font-semibold text-copper underline-offset-2 hover:underline"
          >
            Call Converter Guys
          </a>
        </div>
      </section>
    </div>
  );
}
