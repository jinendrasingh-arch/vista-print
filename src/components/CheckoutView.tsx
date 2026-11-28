import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Truck,
  Wallet,
} from 'lucide-react';
import type {
  CartItem,
  CheckoutFormState,
  OrderRecord,
  PaymentMethod,
} from '../types/print';
import {
  calculateCartTotals,
  estimateDeliveryByPin,
  formatINR,
  formatQuantityUnit,
  generateOrderId,
  validateCheckoutForm,
} from '../utils/pricing';
import { DesignCanvas } from './DesignCanvas';

interface CheckoutViewProps {
  items: CartItem[];
  promoCode: string;
  confirmedOrder: OrderRecord | null;
  onBackToStore: () => void;
  onOrderConfirmed: (order: OrderRecord) => void;
}

const INDIAN_STATES = [
  'Maharashtra',
  'Karnataka',
  'Delhi NCR',
  'Tamil Nadu',
  'Telangana',
  'Gujarat',
  'West Bengal',
  'Uttar Pradesh',
  'Rajasthan',
  'Kerala',
  'Haryana',
  'Punjab',
];

export function CheckoutView({
  items,
  promoCode,
  confirmedOrder,
  onBackToStore,
  onOrderConfirmed,
}: CheckoutViewProps) {
  const [form, setForm] = useState<CheckoutFormState>({
    fullName: '',
    phone: '',
    email: '',
    addressLine: '',
    city: '',
    stateName: 'Maharashtra',
    pinCode: '',
    gstin: '',
    shippingSpeed: 'standard',
    paymentMethod: 'upi',
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof CheckoutFormState, string>>
  >({});

  const totals = useMemo(
    () => calculateCartTotals(items, promoCode, form.shippingSpeed),
    [items, promoCode, form.shippingSpeed],
  );

  const pinEstimate = useMemo(
    () => (form.pinCode.length === 6 ? estimateDeliveryByPin(form.pinCode) : null),
    [form.pinCode],
  );

  const update = <K extends keyof CheckoutFormState>(
    key: K,
    value: CheckoutFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const est = estimateDeliveryByPin(form.pinCode);
    const deliverySummary =
      form.shippingSpeed === 'express'
        ? est.expressText || '1–2 business days Express'
        : est.standardText || '3–5 business days Standard';

    const order: OrderRecord = {
      orderId: generateOrderId(),
      placedAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      status: 'Confirmed — Preparing Print Proof',
      items,
      totals,
      shipping: { ...form, gstin: form.gstin.trim().toUpperCase() },
      deliverySummary,
    };

    onOrderConfirmed(order);
  };

  // Post-Order Confirmation Receipt
  if (confirmedOrder) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-[#E2E6EC] bg-white p-6 sm:p-10">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-emerald-700">
                Order #{confirmedOrder.orderId} · {confirmedOrder.status}
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-[#14181F] sm:text-3xl">
                Thank you, {confirmedOrder.shipping.fullName}
              </h1>
              <p className="mt-1.5 text-sm text-[#525B69]">
                Your print files have been queued for automated 300 DPI pre-press verification. A GST tax invoice has been prepared for{' '}
                <span className="font-medium text-[#14181F]">
                  {confirmedOrder.shipping.email}
                </span>
                .
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 rounded-xl border border-[#E2E6EC] bg-[#F8F9FB] p-5 sm:grid-cols-2">
            <div>
              <h2 className="text-xs font-semibold text-[#525B69]">
                Shipping Address
              </h2>
              <p className="mt-1.5 text-sm font-medium text-[#14181F]">
                {confirmedOrder.shipping.fullName}
              </p>
              <p className="text-xs text-[#525B69]">
                {confirmedOrder.shipping.addressLine}, {confirmedOrder.shipping.city},{' '}
                {confirmedOrder.shipping.stateName} – {confirmedOrder.shipping.pinCode}
              </p>
              <p className="mt-1 font-mono text-xs text-[#525B69]">
                Mobile: {confirmedOrder.shipping.phone}
              </p>
              {confirmedOrder.shipping.gstin && (
                <p className="mt-1 font-mono text-xs text-[#004B8A]">
                  GSTIN: {confirmedOrder.shipping.gstin}
                </p>
              )}
            </div>

            <div>
              <h2 className="text-xs font-semibold text-[#525B69]">
                Delivery & Payment
              </h2>
              <p className="mt-1.5 text-sm font-medium text-[#14181F]">
                {confirmedOrder.deliverySummary}
              </p>
              <p className="mt-1 text-xs text-[#525B69]">
                Payment Method:{' '}
                {confirmedOrder.shipping.paymentMethod === 'upi'
                  ? 'UPI Instant Pay'
                  : confirmedOrder.shipping.paymentMethod === 'card'
                    ? 'Credit / Debit Card'
                    : 'Cash on Delivery (COD)'}
              </p>
              <p className="mt-1 font-mono text-xs text-[#525B69]">
                Placed on {confirmedOrder.placedAt}
              </p>
            </div>
          </div>

          {/* Itemized Receipt */}
          <div className="mt-6 space-y-3">
            <h2 className="font-display text-sm font-semibold text-[#14181F]">
              Print Order Items ({confirmedOrder.items.length})
            </h2>
            <ul className="divide-y divide-[#E2E6EC] rounded-xl border border-[#E2E6EC]">
              {confirmedOrder.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 p-4">
                  <div className="w-24 shrink-0">
                    <DesignCanvas design={item.design} compact />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-[#14181F]">
                      {item.productName}
                    </div>
                    <div className="truncate text-xs text-[#525B69]">
                      {item.projectName} · {item.stockLabel}
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-[#525B69]">
                      Qty: {formatQuantityUnit(item.quantity, item.unitLabel)}
                    </div>
                  </div>
                  <div className="font-mono text-sm font-bold text-[#14181F] tabular-nums">
                    {formatINR(item.lineTotal)}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Receipt Totals */}
          <dl className="mt-6 space-y-2 border-t border-[#E2E6EC] pt-4 text-sm">
            <div className="flex justify-between text-[#525B69]">
              <dt>Subtotal (incl. ₹{confirmedOrder.totals.gstIncluded.toLocaleString('en-IN')} GST)</dt>
              <dd className="font-mono tabular-nums">
                {formatINR(confirmedOrder.totals.subtotal)}
              </dd>
            </div>
            {confirmedOrder.totals.promo?.valid && (
              <div className="flex justify-between text-emerald-700">
                <dt>Promo Discount ({confirmedOrder.totals.promo.code})</dt>
                <dd className="font-mono tabular-nums">
                  -{formatINR(confirmedOrder.totals.promo.discountAmount)}
                </dd>
              </div>
            )}
            <div className="flex justify-between text-[#525B69]">
              <dt>Shipping</dt>
              <dd className="font-mono tabular-nums">
                {confirmedOrder.totals.shippingFee === 0
                  ? 'FREE'
                  : formatINR(confirmedOrder.totals.shippingFee)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[#E2E6EC] pt-3 text-base font-bold text-[#14181F]">
              <dt>Total Paid / Payable</dt>
              <dd className="font-mono tabular-nums">
                {formatINR(confirmedOrder.totals.grandTotal)}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex h-11 items-center justify-center rounded-lg bg-[#0061B0] px-6 text-sm font-semibold text-white hover:bg-[#004B8A]"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBackToStore}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#525B69] hover:text-[#14181F]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Storefront
      </button>

      <h1 className="font-display text-3xl font-bold tracking-tight text-[#14181F]">
        Secure Business Checkout
      </h1>
      <p className="mt-1 text-sm text-[#525B69]">
        Pan-India doorstep delivery with GST-compliant invoice and 100% print quality guarantee.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start"
      >
        {/* Left Form Fields */}
        <div className="lg:col-span-7 space-y-8">
          {/* 1. Delivery Details */}
          <div className="rounded-xl border border-[#E2E6EC] bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-[#14181F]">
              1. Delivery & Contact Information
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="chk-name" className="block text-xs font-medium text-[#14181F]">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => update('fullName', e.target.value)}
                  placeholder="e.g. Rohan Mehta"
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 text-sm focus:border-[#0061B0] focus:outline-none"
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1 text-xs text-rose-700">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="chk-phone" className="block text-xs font-medium text-[#14181F]">
                  Indian Mobile Number *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  placeholder="10-digit mobile (e.g. 9820144510)"
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 font-mono text-sm placeholder:font-sans focus:border-[#0061B0] focus:outline-none"
                />
                {errors.phone && (
                  <p role="alert" className="mt-1 text-xs text-rose-700">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="chk-email" className="block text-xs font-medium text-[#14181F]">
                Business Email (for Proof & GST Invoice) *
              </label>
              <input
                id="chk-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                placeholder="name@company.in"
                className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 text-sm focus:border-[#0061B0] focus:outline-none"
              />
              {errors.email && (
                <p role="alert" className="mt-1 text-xs text-rose-700">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="chk-address" className="block text-xs font-medium text-[#14181F]">
                Office / Street Address *
              </label>
              <input
                id="chk-address"
                type="text"
                required
                value={form.addressLine}
                onChange={(e) => update('addressLine', e.target.value)}
                placeholder="Floor, Building, Street / Industrial Estate"
                className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 text-sm focus:border-[#0061B0] focus:outline-none"
              />
              {errors.addressLine && (
                <p role="alert" className="mt-1 text-xs text-rose-700">
                  {errors.addressLine}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="chk-city" className="block text-xs font-medium text-[#14181F]">
                  City *
                </label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => update('city', e.target.value)}
                  placeholder="Mumbai"
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 text-sm focus:border-[#0061B0] focus:outline-none"
                />
                {errors.city && (
                  <p role="alert" className="mt-1 text-xs text-rose-700">
                    {errors.city}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="chk-state" className="block text-xs font-medium text-[#14181F]">
                  State *
                </label>
                <select
                  id="chk-state"
                  value={form.stateName}
                  onChange={(e) => update('stateName', e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] bg-white px-2.5 text-sm focus:border-[#0061B0] focus:outline-none"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="chk-pin" className="block text-xs font-medium text-[#14181F]">
                  PIN Code *
                </label>
                <input
                  id="chk-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={form.pinCode}
                  onChange={(e) => update('pinCode', e.target.value.replace(/\D/g, ''))}
                  placeholder="400001"
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 font-mono text-sm placeholder:font-sans focus:border-[#0061B0] focus:outline-none"
                />
                {errors.pinCode && (
                  <p role="alert" className="mt-1 text-xs text-rose-700">
                    {errors.pinCode}
                  </p>
                )}
              </div>
            </div>

            {pinEstimate?.valid && (
              <p className="rounded-lg bg-[#EEF5FC] px-3 py-2 text-xs text-[#004B8A]">
                Serviceable: {pinEstimate.cityLabel} · {pinEstimate.standardText}
              </p>
            )}

            <div className="border-t border-[#E2E6EC] pt-4">
              <label htmlFor="chk-gstin" className="flex items-center gap-1.5 text-xs font-medium text-[#14181F]">
                <Building2 className="h-3.5 w-3.5 text-[#0061B0]" aria-hidden="true" />
                Company GSTIN (Optional — claim 18% B2B Input Tax Credit)
              </label>
              <input
                id="chk-gstin"
                type="text"
                maxLength={15}
                value={form.gstin}
                onChange={(e) => update('gstin', e.target.value.toUpperCase())}
                placeholder="e.g. 27AABCU9603R1ZM"
                className="mt-1 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 font-mono text-sm uppercase placeholder:font-sans placeholder:normal-case focus:border-[#0061B0] focus:outline-none"
              />
              {errors.gstin && (
                <p role="alert" className="mt-1 text-xs text-rose-700">
                  {errors.gstin}
                </p>
              )}
            </div>
          </div>

          {/* 2. Delivery Speed & Payment Method */}
          <div className="rounded-xl border border-[#E2E6EC] bg-white p-6 space-y-5">
            <div>
              <h2 className="font-display text-base font-semibold text-[#14181F]">
                2. Shipping Speed
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => update('shippingSpeed', 'standard')}
                  aria-pressed={form.shippingSpeed === 'standard'}
                  className={`flex items-start justify-between rounded-lg border p-3.5 text-left ${
                    form.shippingSpeed === 'standard'
                      ? 'border-[#0061B0] bg-[#EEF5FC]'
                      : 'border-[#E2E6EC]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-[#14181F]">
                      Standard Pan-India
                    </div>
                    <div className="mt-0.5 text-xs text-[#525B69]">
                      2–5 business days via Blue Dart
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#14181F]">
                    {totals.freeShippingRemaining === 0 ? 'FREE' : '₹99'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => update('shippingSpeed', 'express')}
                  aria-pressed={form.shippingSpeed === 'express'}
                  className={`flex items-start justify-between rounded-lg border p-3.5 text-left ${
                    form.shippingSpeed === 'express'
                      ? 'border-[#0061B0] bg-[#EEF5FC]'
                      : 'border-[#E2E6EC]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-[#14181F]">
                      Express Air / Metro
                    </div>
                    <div className="mt-0.5 text-xs text-[#525B69]">
                      Same-day Mumbai/Kolkata · 1–2 days metros
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#14181F]">
                    ₹249
                  </span>
                </button>
              </div>
            </div>

            <div className="border-t border-[#E2E6EC] pt-5">
              <h2 className="font-display text-base font-semibold text-[#14181F]">
                3. Payment Method
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(
                  [
                    { id: 'upi', label: 'UPI / QR', sub: 'GPay, PhonePe, BHIM', icon: Smartphone },
                    { id: 'card', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay', icon: CreditCard },
                    { id: 'cod', label: 'Cash on Delivery', sub: 'Pay at office doorstep', icon: Wallet },
                  ] as { id: PaymentMethod; label: string; sub: string; icon: typeof Smartphone }[]
                ).map((pm) => {
                  const Icon = pm.icon;
                  const active = form.paymentMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => update('paymentMethod', pm.id)}
                      aria-pressed={active}
                      className={`flex flex-col rounded-lg border p-3.5 text-left transition-colors ${
                        active
                          ? 'border-[#0061B0] bg-[#EEF5FC]'
                          : 'border-[#E2E6EC] hover:border-[#B9C2CF]'
                      }`}
                    >
                      <Icon className="h-4 w-4 text-[#0061B0]" aria-hidden="true" />
                      <span className="mt-2 text-sm font-semibold text-[#14181F]">
                        {pm.label}
                      </span>
                      <span className="mt-0.5 text-[11px] text-[#525B69]">
                        {pm.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sticky Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-28 rounded-xl border border-[#E2E6EC] bg-[#F8F9FB] p-6 space-y-5">
          <h2 className="font-display text-base font-bold text-[#14181F]">
            Order Summary ({items.length} {items.length === 1 ? 'item' : 'items'})
          </h2>

          <ul className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-lg border border-[#E2E6EC] bg-white p-3"
              >
                <div className="w-20 shrink-0">
                  <DesignCanvas design={item.design} compact />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-[#14181F]">
                    {item.productName}
                  </div>
                  <div className="truncate text-[11px] text-[#525B69]">
                    {item.projectName}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-[#525B69]">
                    {formatQuantityUnit(item.quantity, item.unitLabel)}
                  </div>
                </div>
                <div className="font-mono text-xs font-bold text-[#14181F] tabular-nums">
                  {formatINR(item.lineTotal)}
                </div>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 border-t border-[#E2E6EC] pt-4 text-xs">
            <div className="flex justify-between text-[#525B69]">
              <dt>Items Subtotal (MRP incl. GST)</dt>
              <dd className="font-mono font-medium text-[#14181F] tabular-nums">
                {formatINR(totals.subtotal)}
              </dd>
            </div>
            {totals.promo?.valid && (
              <div className="flex justify-between text-emerald-700">
                <dt>Promo Discount ({totals.promo.code})</dt>
                <dd className="font-mono font-semibold tabular-nums">
                  -{formatINR(totals.promo.discountAmount)}
                </dd>
              </div>
            )}
            <div className="flex justify-between text-[#525B69]">
              <dt>Shipping ({form.shippingSpeed === 'express' ? 'Express' : 'Standard'})</dt>
              <dd className="font-mono font-medium text-[#14181F] tabular-nums">
                {totals.shippingFee === 0 ? 'FREE' : formatINR(totals.shippingFee)}
              </dd>
            </div>
            <div className="flex justify-between text-[#525B69]">
              <dt>Included GST (18%)</dt>
              <dd className="font-mono tabular-nums">
                {formatINR(totals.gstIncluded)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[#E2E6EC] pt-3 text-base font-bold text-[#14181F]">
              <dt>Total Payable</dt>
              <dd className="font-mono tabular-nums">
                {formatINR(totals.grandTotal)}
              </dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={items.length === 0}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0061B0] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#004B8A] disabled:opacity-50"
          >
            <Truck className="h-4 w-4" aria-hidden="true" />
            <span>Place Print Order · {formatINR(totals.grandTotal)}</span>
          </button>

          <div className="flex items-center gap-2 text-xs text-[#525B69]">
            <ShieldCheck className="h-4 w-4 text-[#0061B0] shrink-0" aria-hidden="true" />
            <span>
              Backed by the VistaPrint India 100% Satisfaction Guarantee.
            </span>
          </div>
        </aside>
      </form>
    </section>
  );
}
