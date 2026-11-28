export type ProductCategory =
  | 'all'
  | 'visiting-cards'
  | 'apparel'
  | 'stationery'
  | 'signs-labels'
  | 'stamps-gifts';

export interface PaperOption {
  id: string;
  label: string;
  detail: string;
  priceMultiplier: number;
}

export interface FinishOption {
  id: string;
  label: string;
  surchargePerOrder: number;
}

export interface QuantityTier {
  qty: number;
  basePrice: number; // MRP inclusive of 18% GST in INR
  recommended?: boolean;
}

export type CanvasFormat = 'card' | 'letterhead' | 'poster' | 'stamp' | 'polo' | 'label';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  tagline: string;
  description: string;
  dimensionsLabel: string;
  materialSummary: string;
  turnaround: string;
  rating: number;
  reviewCount: number;
  imageUrl?: string;
  mockupType?: 'standee' | 'brochure' | 'spot-uv-card';
  canvasFormat: CanvasFormat;
  unitLabel: string;
  stockOptions: PaperOption[];
  finishOptions: FinishOption[];
  quantityTiers: QuantityTier[];
  highlights: string[];
  bestseller?: boolean;
}

export type TemplateIndustry =
  | 'all'
  | 'Chartered Accountant'
  | 'Tech & Startup'
  | 'Medical & Clinic'
  | 'Real Estate'
  | 'Cafe & Bakery'
  | 'Architecture & Design'
  | 'Legal & Advisory';

export type TemplateLayout =
  | 'minimal-left'
  | 'executive-dark'
  | 'editorial-split'
  | 'modern-band'
  | 'centered-crest'
  | 'geometric-corner';

export type FontChoice = 'jakarta' | 'playfair' | 'dm-sans' | 'mono';

export type EmblemId = 'none' | 'chevron' | 'hexagon' | 'pillar' | 'leaf' | 'grid' | 'diamond';

export interface DesignState {
  templateId: string;
  productId: string;
  format: CanvasFormat;
  layout: TemplateLayout;
  companyName: string;
  tagline: string;
  personName: string;
  jobTitle: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  backHeadline: string;
  backSubtext: string;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: FontChoice;
  alignment: 'left' | 'center';
  emblem: EmblemId;
  customLogoDataUrl?: string;
  uploadedArtworkName?: string;
  uploadedArtworkUrl?: string;
}

export interface PrintTemplate {
  id: string;
  name: string;
  industry: Exclude<TemplateIndustry, 'all'>;
  format: CanvasFormat;
  defaultProductId: string;
  previewSummary: string;
  defaults: Omit<DesignState, 'templateId' | 'productId'>;
}

export interface SavedProject {
  id: string;
  projectName: string;
  updatedAt: string;
  productId: string;
  stockId: string;
  finishId: string;
  quantity: number;
  design: DesignState;
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  stockId: string;
  stockLabel: string;
  finishId: string;
  finishLabel: string;
  quantity: number;
  unitLabel: string;
  unitPrice: number;
  lineTotal: number;
  design: DesignState;
  projectName: string;
  isUploadedArtwork?: boolean;
}

export interface PriceBreakdown {
  quantity: number;
  baseTierTotal: number;
  stockAdjustedTotal: number;
  finishSurcharge: number;
  totalInclusiveGst: number;
  unitPrice: number;
  gstAmount: number;
  baseWithoutGst: number;
  savingsPercent: number;
}

export interface PromoCodeResult {
  valid: boolean;
  code: string;
  discountAmount: number;
  message: string;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  promo: PromoCodeResult | null;
  shippingFee: number;
  freeShippingRemaining: number;
  gstIncluded: number;
  grandTotal: number;
}

export interface DeliveryEstimate {
  valid: boolean;
  pinCode: string;
  cityLabel?: string;
  standardText?: string;
  expressText?: string;
  sameDayAvailable?: boolean;
  error?: string;
}

export type PaymentMethod = 'upi' | 'card' | 'cod';

export interface CheckoutFormState {
  fullName: string;
  phone: string;
  email: string;
  addressLine: string;
  city: string;
  stateName: string;
  pinCode: string;
  gstin: string;
  shippingSpeed: 'standard' | 'express';
  paymentMethod: PaymentMethod;
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutFormState, string>>;
}

export interface OrderRecord {
  orderId: string;
  placedAt: string;
  status: 'Confirmed — Preparing Print Proof' | 'In Production';
  items: CartItem[];
  totals: CartTotals;
  shipping: CheckoutFormState;
  deliverySummary: string;
}
