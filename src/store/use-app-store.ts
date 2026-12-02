"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  CONVERTER_CATALOG,
  CURRENT_METAL_PRICES,
  DEFAULT_CUSTOMER,
  DEFAULT_PRICING_RULES,
  SEED_ORDERS,
} from "@/lib/mock-data";
import {
  createId,
  daysFromNow,
  estimateConverterPrice,
  findConverterBySerial,
  simulatePhotoMatch,
} from "@/lib/pricing";
import type {
  AdminPricingRule,
  CustomerProfile,
  IdentificationResult,
  MailInDetails,
  MetalPrices,
  Order,
  OrderStatus,
  PaymentStatus,
  PickupDetails,
  Quote,
} from "@/lib/types";

type IdentifySerialInput = {
  serial: string;
};

type IdentifyPhotoInput = {
  fileName: string;
  fileSize: number;
  photoDataUrl?: string;
};

type AcceptQuoteInput = {
  quoteId: string;
  type: "pickup" | "mail-in";
  pickup?: PickupDetails;
  mailIn?: MailInDetails;
};

type AppState = {
  hydrated: boolean;
  metalPrices: MetalPrices;
  pricingRules: AdminPricingRule[];
  customer: CustomerProfile;
  identifications: IdentificationResult[];
  quotes: Quote[];
  orders: Order[];
  activeQuoteId: string | null;
  setHydrated: (value: boolean) => void;
  setCustomer: (patch: Partial<CustomerProfile>) => void;
  updateMetalPrice: (metal: keyof Omit<MetalPrices, "updatedAt">, value: number) => void;
  updatePricingRule: (grade: AdminPricingRule["grade"], patch: Partial<AdminPricingRule>) => void;
  identifyBySerial: (input: IdentifySerialInput) => { identification: IdentificationResult; quote: Quote } | { error: string };
  identifyByPhoto: (input: IdentifyPhotoInput) => { identification: IdentificationResult; quote: Quote };
  setActiveQuote: (id: string | null) => void;
  updateQuoteQuantity: (quoteId: string, quantity: number) => void;
  acceptQuote: (input: AcceptQuoteInput) => Order | { error: string };
  createMailInLabel: (orderId: string) => void;
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    paymentStatus?: PaymentStatus,
    extra?: { finalAmount?: number; note?: string }
  ) => void;
  resetDemo: () => void;
};

function buildQuoteFromConverter(
  converterId: string,
  identificationId: string,
  rules: AdminPricingRule[],
  prices: MetalPrices,
  quantity = 1
): Quote {
  const converter = requireConverter(converterId);
  const { breakdown, unitEstimate } = estimateConverterPrice(converter, rules, prices);
  return {
    id: createId("q"),
    identificationId,
    converterId,
    quantity,
    unitEstimate,
    totalEstimate: unitEstimate * quantity,
    metalBreakdown: {
      platinum: breakdown.platinum,
      palladium: breakdown.palladium,
      rhodium: breakdown.rhodium,
    },
    marketSnapshot: { ...prices },
    status: "offered",
    expiresAt: daysFromNow(7),
    createdAt: new Date().toISOString(),
    notes: "Simulated estimate based on catalog loadings and live demo metal spots.",
    simulatedPricing: true,
  };
}

function requireConverter(id: string) {
  const item = CONVERTER_CATALOG.find((c) => c.id === id);
  if (!item) throw new Error(`Unknown converter ${id}`);
  return item;
}

const initialState = {
  metalPrices: CURRENT_METAL_PRICES,
  pricingRules: DEFAULT_PRICING_RULES,
  customer: DEFAULT_CUSTOMER,
  identifications: [] as IdentificationResult[],
  quotes: [] as Quote[],
  orders: SEED_ORDERS,
  activeQuoteId: null as string | null,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,
      hydrated: false,
      setHydrated: (value) => set({ hydrated: value }),
      setCustomer: (patch) =>
        set((state) => ({ customer: { ...state.customer, ...patch } })),
      updateMetalPrice: (metal, value) =>
        set((state) => ({
          metalPrices: {
            ...state.metalPrices,
            [metal]: value,
            updatedAt: new Date().toISOString(),
          },
        })),
      updatePricingRule: (grade, patch) =>
        set((state) => ({
          pricingRules: state.pricingRules.map((rule) =>
            rule.grade === grade ? { ...rule, ...patch } : rule
          ),
        })),
      identifyBySerial: ({ serial }) => {
        const match = findConverterBySerial(serial);
        if (!match) {
          return {
            error:
              "No catalog match for that serial. Try a demo serial like 25317499 or DM5Z-5E212-B.",
          };
        }
        const identification: IdentificationResult = {
          id: createId("id"),
          method: "serial",
          converterId: match.id,
          serialMatched: match.serial,
          confidence: 0.97,
          simulated: true,
          createdAt: new Date().toISOString(),
        };
        const quote = buildQuoteFromConverter(
          match.id,
          identification.id,
          get().pricingRules,
          get().metalPrices
        );
        set((state) => ({
          identifications: [identification, ...state.identifications],
          quotes: [quote, ...state.quotes],
          activeQuoteId: quote.id,
        }));
        return { identification, quote };
      },
      identifyByPhoto: ({ fileName, fileSize, photoDataUrl }) => {
        const match = simulatePhotoMatch(`${fileName}:${fileSize}`);
        const confidence = 0.82 + ((fileSize + fileName.length) % 14) / 100;
        const identification: IdentificationResult = {
          id: createId("id"),
          method: "photo",
          converterId: match.id,
          serialMatched: match.serial,
          confidence: Math.min(0.96, confidence),
          simulated: true,
          photoDataUrl,
          createdAt: new Date().toISOString(),
        };
        const quote = buildQuoteFromConverter(
          match.id,
          identification.id,
          get().pricingRules,
          get().metalPrices
        );
        set((state) => ({
          identifications: [identification, ...state.identifications],
          quotes: [quote, ...state.quotes],
          activeQuoteId: quote.id,
        }));
        return { identification, quote };
      },
      setActiveQuote: (id) => set({ activeQuoteId: id }),
      updateQuoteQuantity: (quoteId, quantity) => {
        const qty = Math.max(1, Math.min(99, quantity));
        set((state) => ({
          quotes: state.quotes.map((q) =>
            q.id === quoteId
              ? {
                  ...q,
                  quantity: qty,
                  totalEstimate: q.unitEstimate * qty,
                }
              : q
          ),
        }));
      },
      acceptQuote: ({ quoteId, type, pickup, mailIn }) => {
        const state = get();
        const quote = state.quotes.find((q) => q.id === quoteId);
        if (!quote || quote.status !== "offered") {
          return { error: "Quote is no longer available." };
        }
        const now = new Date().toISOString();
        const order: Order = {
          id: createId("ord"),
          quoteId: quote.id,
          type,
          status: type === "pickup" ? "pickup_scheduled" : "awaiting_shipment",
          paymentStatus: "pending",
          amount: quote.totalEstimate,
          converterId: quote.converterId,
          quantity: quote.quantity,
          customerName: state.customer.name,
          businessName: state.customer.businessName,
          createdAt: now,
          updatedAt: now,
          pickup,
          mailIn,
          timeline: [
            { at: now, label: "Quote accepted" },
            {
              at: now,
              label: type === "pickup" ? "Pickup scheduled" : "Mail-in started",
              detail:
                type === "pickup"
                  ? `${pickup?.date} · ${pickup?.window}`
                  : "Create a shipping label to continue",
            },
          ],
        };
        set((s) => ({
          quotes: s.quotes.map((q) =>
            q.id === quoteId ? { ...q, status: "accepted" as const } : q
          ),
          orders: [order, ...s.orders],
          activeQuoteId: null,
        }));
        return order;
      },
      createMailInLabel: (orderId) => {
        const tracking = `1ZCG${Date.now().toString().slice(-10)}`;
        const now = new Date().toISOString();
        const delivery = new Date();
        delivery.setDate(delivery.getDate() + 4);
        set((state) => ({
          orders: state.orders.map((order) => {
            if (order.id !== orderId || !order.mailIn) return order;
            return {
              ...order,
              status: "label_created",
              updatedAt: now,
              mailIn: {
                ...order.mailIn,
                trackingNumber: tracking,
                labelCreatedAt: now,
                estimatedDelivery: delivery.toISOString().slice(0, 10),
              },
              timeline: [
                ...order.timeline,
                {
                  at: now,
                  label: "Shipping label created",
                  detail: `UPS · ${tracking}`,
                },
              ],
            };
          }),
        }));
      },
      updateOrderStatus: (orderId, status, paymentStatus, extra) => {
        const now = new Date().toISOString();
        set((state) => ({
          orders: state.orders.map((order) => {
            if (order.id !== orderId) return order;
            return {
              ...order,
              status,
              paymentStatus: paymentStatus ?? order.paymentStatus,
              finalAmount: extra?.finalAmount ?? order.finalAmount,
              updatedAt: now,
              timeline: [
                ...order.timeline,
                {
                  at: now,
                  label: status.replaceAll("_", " "),
                  detail: extra?.note,
                },
              ],
            };
          }),
        }));
      },
      resetDemo: () =>
        set({
          ...initialState,
          metalPrices: { ...CURRENT_METAL_PRICES },
          pricingRules: DEFAULT_PRICING_RULES.map((r) => ({ ...r })),
          customer: { ...DEFAULT_CUSTOMER },
          orders: SEED_ORDERS.map((o) => ({
            ...o,
            timeline: [...o.timeline],
            pickup: o.pickup ? { ...o.pickup } : undefined,
            mailIn: o.mailIn ? { ...o.mailIn } : undefined,
          })),
        }),
    }),
    {
      name: "converter-guys-demo-v1",
      skipHydration: true,
      partialize: (state) => ({
        metalPrices: state.metalPrices,
        pricingRules: state.pricingRules,
        customer: state.customer,
        identifications: state.identifications,
        quotes: state.quotes,
        orders: state.orders,
        activeQuoteId: state.activeQuoteId,
      }),
    }
  )
);
