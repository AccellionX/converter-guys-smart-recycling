export type MetalPrices = {
  platinum: number;
  palladium: number;
  rhodium: number;
  updatedAt: string;
};

export type MetalHistoryPoint = {
  date: string;
  platinum: number;
  palladium: number;
  rhodium: number;
};

export type ConverterGrade =
  | "Aftermarket"
  | "Small Foreign"
  | "Medium Foreign"
  | "Large Foreign"
  | "Small GM"
  | "Large GM"
  | "High Grade Domestic"
  | "Ford Torpedo"
  | "Diesel DOC"
  | "DPF"
  | "Exotic";

export type ConverterCatalogItem = {
  id: string;
  serial: string;
  aliases: string[];
  make: string;
  vehicle: string;
  years: string;
  grade: ConverterGrade;
  category: "OEM" | "Aftermarket" | "Diesel";
  shape: string;
  ptGrams: number;
  pdGrams: number;
  rhGrams: number;
  notes: string;
  sampleImage: string;
};

export type IdentificationMethod = "photo" | "serial";

export type IdentificationResult = {
  id: string;
  method: IdentificationMethod;
  converterId: string;
  serialMatched: string;
  confidence: number;
  simulated: true;
  photoDataUrl?: string;
  createdAt: string;
};

export type QuoteStatus =
  | "draft"
  | "offered"
  | "accepted"
  | "expired"
  | "cancelled";

export type Quote = {
  id: string;
  identificationId: string;
  converterId: string;
  quantity: number;
  unitEstimate: number;
  totalEstimate: number;
  metalBreakdown: {
    platinum: number;
    palladium: number;
    rhodium: number;
  };
  marketSnapshot: MetalPrices;
  status: QuoteStatus;
  expiresAt: string;
  createdAt: string;
  notes: string;
  simulatedPricing: true;
};

export type OrderType = "pickup" | "mail-in";

export type PaymentStatus =
  | "pending"
  | "processing"
  | "paid"
  | "held"
  | "cancelled";

export type OrderStatus =
  | "quote_accepted"
  | "awaiting_shipment"
  | "label_created"
  | "in_transit"
  | "pickup_scheduled"
  | "picked_up"
  | "received"
  | "assaying"
  | "valued"
  | "paid"
  | "cancelled";

export type PickupDetails = {
  address: string;
  city: string;
  state: string;
  zip: string;
  date: string;
  window: "morning" | "afternoon" | "evening";
  contactName: string;
  phone: string;
  notes?: string;
};

export type MailInDetails = {
  shipFromName: string;
  shipFromAddress: string;
  shipFromCity: string;
  shipFromState: string;
  shipFromZip: string;
  phone: string;
  carrier: "UPS" | "FedEx" | "USPS";
  trackingNumber?: string;
  labelCreatedAt?: string;
  estimatedDelivery?: string;
};

export type Order = {
  id: string;
  quoteId: string;
  type: OrderType;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: "check" | "wire";
  amount: number;
  finalAmount?: number;
  converterId: string;
  quantity: number;
  customerName: string;
  businessName?: string;
  createdAt: string;
  updatedAt: string;
  pickup?: PickupDetails;
  mailIn?: MailInDetails;
  timeline: { at: string; label: string; detail?: string }[];
};

export type CustomerProfile = {
  name: string;
  businessName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
};

export type AdminPricingRule = {
  grade: ConverterGrade;
  multiplier: number;
  floor: number;
  ceiling: number;
};
