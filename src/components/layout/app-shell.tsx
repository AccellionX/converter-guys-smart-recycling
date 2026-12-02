"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Camera,
  LayoutDashboard,
  Package,
  Shield,
  Truck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/components/brand-mark";
import { DemoBanner } from "@/components/demo-banner";

const NAV = [
  { href: "/", label: "Home", icon: Package },
  { href: "/identify", label: "Identify", icon: Camera },
  { href: "/dashboard", label: "Orders", icon: LayoutDashboard },
  { href: "/admin", label: "Admin", icon: Shield },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-lg flex-col md:max-w-3xl lg:max-w-6xl">
      <header className="safe-top sticky top-0 z-40 border-b border-border/70 bg-[#eef2f6]/90 backdrop-blur-xl">
        <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <BrandMark className="size-9 shrink-0" />
            <div className="min-w-0">
              <p className="font-heading text-lg leading-none tracking-tight text-primary md:text-xl">
                Converter Guys
              </p>
              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                Smart Recycling · Vermont
              </p>
            </div>
          </Link>
          <Link
            href="/admin"
            className="hidden items-center gap-1.5 rounded-full border border-border bg-card/80 px-3 py-1.5 text-xs font-medium text-steel md:inline-flex"
          >
            <Truck className="size-3.5" />
            Ops desk
          </Link>
        </div>
        <DemoBanner />
      </header>

      <main className="safe-bottom flex-1 px-4 pt-4 md:px-6 md:pt-6">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-[#f5f7fa]/95 backdrop-blur-xl md:left-1/2 md:max-w-3xl md:-translate-x-1/2 lg:max-w-6xl">
        <div
          className="grid grid-cols-4 gap-1 px-2 pt-2"
          style={{ paddingBottom: "calc(0.55rem + env(safe-area-inset-bottom))" }}
        >
          {NAV.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/"
                ? pathname === "/"
                : href === "/identify"
                  ? ["/identify", "/quote", "/pickup", "/mail-in"].some(
                      (p) => pathname === p || pathname.startsWith(`${p}/`)
                    )
                  : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-[11px] font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                )}
              >
                <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} />
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
