import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  FileUp,
  MapPin,
  Palette,
  ShieldCheck,
  Star,
  Truck,
  X,
} from 'lucide-react';
import type { DeliveryEstimate, Product } from '../types/print';
import {
  calculateProductPrice,
  estimateDeliveryByPin,
  formatINR,
  formatINRDecimal,
  formatQuantityUnit,
} from '../utils/pricing';
import { ProductVisual } from './ProductVisual';

interface ProductDetailViewProps {
  product: Product;
  onBackToCatalog: () => void;
  onStartCustomizing: (config: {
    product: Product;
    stockId: string;
    finishId: string;
    quantity: number;
  }) => void;
  onAddUploadedDesignToCart: (config: {
    product: Product;
    stockId: string;
    finishId: string;
    quantity: number;
    artworkName: string;
    artworkUrl: string;
  }) => void;
}

export function ProductDetailView({
  product,
  onBackToCatalog,
  onStartCustomizing,
  onAddUploadedDesignToCart,
}: ProductDetailViewProps) {
  const defaultTier =
    product.quantityTiers.find((t) => t.recommended) ?? product.quantityTiers[0];

  const [stockId, setStockId] = useState(product.stockOptions[0].id);
  const [finishId, setFinishId] = useState(product.finishOptions[0].id);
  const [quantity, setQuantity] = useState(defaultTier.qty);

  // Indian PIN code delivery checker
  const [pinInput, setPinInput] = useState('');
  const [delivery, setDelivery] = useState<DeliveryEstimate | null>(null);

  // Upload complete design artwork panel
  const [uploadPanelOpen, setUploadPanelOpen] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedDataUrl, setUploadedDataUrl] = useState('');
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const pricing = useMemo(
    () => calculateProductPrice(product, stockId, finishId, quantity),
    [product, stockId, finishId, quantity],
  );

  const selectedStock =
    product.stockOptions.find((s) => s.id === stockId) ?? product.stockOptions[0];

  const handlePinCheck = (e: React.FormEvent) => {
    e.preventDefault();
    setDelivery(estimateDeliveryByPin(pinInput));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a PNG, JPG, or SVG artwork file for live preview.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedFileName(file.name);
        setUploadedDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb return */}
      <button
        type="button"
        onClick={onBackToCatalog}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#525B69] transition-colors hover:text-[#14181F]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to {product.categoryLabel}
      </button>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left Sticky Gallery & Specs */}
        <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-6">
          <ProductVisual
            product={product}
            className="aspect-[4/3] w-full rounded-xl border border-[#E2E6EC]"
          />

          {/* Print Specification Table */}
          <div className="rounded-xl border border-[#E2E6EC] bg-[#F8F9FB] p-5">
            <h2 className="font-display text-sm font-semibold text-[#14181F]">
              Print & Production Specifications
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#525B69]">Finished Size</dt>
                <dd className="mt-0.5 font-mono text-xs font-medium text-[#14181F]">
                  {product.dimensionsLabel}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#525B69]">Print Resolution</dt>
                <dd className="mt-0.5 font-mono text-xs font-medium text-[#14181F]">
                  300 DPI CMYK Offset
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#525B69]">Selected Stock</dt>
                <dd className="mt-0.5 text-xs font-medium text-[#14181F]">
                  {selectedStock.label}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#525B69]">Dispatch Estimate</dt>
                <dd className="mt-0.5 text-xs font-medium text-[#14181F]">
                  {product.turnaround}
                </dd>
              </div>
            </dl>
            <ul className="mt-4 space-y-2 border-t border-[#E2E6EC] pt-4 text-xs text-[#525B69]">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0061B0]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#525B69]">
              <span>{product.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#14181F]">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                <span className="tabular-nums">{product.rating.toFixed(1)}</span>
              </span>
              <span className="tabular-nums">
                ({product.reviewCount.toLocaleString('en-IN')} Indian business reviews)
              </span>
            </div>

            <h1 className="headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#14181F] sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#525B69]">
              {product.description}
            </p>
          </div>

          {/* 1. Paper / Material Stock Selector */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#14181F]">
              1. Paper & Material Stock
            </legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {product.stockOptions.map((option) => {
                const selected = option.id === stockId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setStockId(option.id)}
                    aria-pressed={selected}
                    className={`flex flex-col rounded-lg border p-3.5 text-left transition-colors ${
                      selected
                        ? 'border-[#0061B0] bg-[#EEF5FC]'
                        : 'border-[#E2E6EC] bg-white hover:border-[#B9C2CF]'
                    }`}
                  >
                    <span className="text-sm font-semibold text-[#14181F]">
                      {option.label}
                    </span>
                    <span className="mt-1 text-xs leading-snug text-[#525B69]">
                      {option.detail}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 2. Finish / Corners / Style Selector */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#14181F]">
              2. Finish & Style Option
            </legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {product.finishOptions.map((option) => {
                const selected = option.id === finishId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setFinishId(option.id)}
                    aria-pressed={selected}
                    className={`flex flex-col items-start justify-center rounded-lg border px-3 py-2.5 text-left transition-colors ${
                      selected
                        ? 'border-[#0061B0] bg-[#EEF5FC] text-[#004B8A]'
                        : 'border-[#E2E6EC] bg-white text-[#14181F] hover:border-[#B9C2CF]'
                    }`}
                  >
                    <span className="text-xs font-semibold leading-snug">
                      {option.label}
                    </span>
                    <span className="mt-0.5 font-mono text-[11px] text-[#525B69] tabular-nums">
                      {option.surchargePerOrder === 0
                        ? 'Included'
                        : option.surchargePerOrder > 0
                          ? `+${formatINR(option.surchargePerOrder)}`
                          : `-${formatINR(Math.abs(option.surchargePerOrder))}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 3. Quantity Pricing Tier Selector */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#14181F]">
              3. Quantity & Bulk Savings
            </legend>
            <div className="overflow-hidden rounded-xl border border-[#E2E6EC] divide-y divide-[#E2E6EC]">
              {product.quantityTiers.map((tier) => {
                const tierPrice = calculateProductPrice(
                  product,
                  stockId,
                  finishId,
                  tier.qty,
                );
                const selected = tier.qty === quantity;
                return (
                  <button
                    key={tier.qty}
                    type="button"
                    onClick={() => setQuantity(tier.qty)}
                    aria-pressed={selected}
                    className={`flex w-full items-center justify-between px-4 py-3 text-left transition-colors ${
                      selected
                        ? 'bg-[#EEF5FC]'
                        : 'bg-white hover:bg-[#F8F9FB]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-[#0061B0] bg-[#0061B0]'
                            : 'border-[#B9C2CF]'
                        }`}
                      >
                        {selected && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <span className="font-mono text-sm font-semibold text-[#14181F] tabular-nums">
                        {formatQuantityUnit(tier.qty, product.unitLabel)}
                      </span>
                      {tier.recommended && (
                        <span className="text-xs font-semibold text-[#0061B0]">
                          · Most Popular
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-right tabular-nums">
                      {tierPrice.savingsPercent > 0 && (
                        <span className="hidden sm:inline text-xs font-medium text-emerald-700">
                          Save {tierPrice.savingsPercent}%
                        </span>
                      )}
                      <div>
                        <div className="font-mono text-sm font-bold text-[#14181F]">
                          {formatINR(tierPrice.totalInclusiveGst)}
                        </div>
                        <div className="font-mono text-[11px] text-[#525B69]">
                          {formatINRDecimal(tierPrice.unitPrice)} / unit
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Price Summary & Primary CTAs */}
          <div className="rounded-xl border border-[#E2E6EC] bg-[#F8F9FB] p-5 space-y-4">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-xs text-[#525B69]">
                  Total for {formatQuantityUnit(pricing.quantity, product.unitLabel)} (incl. 18% GST)
                </div>
                <div className="mt-0.5 font-mono text-xs text-[#525B69] tabular-nums">
                  Base {formatINR(pricing.baseWithoutGst)} + GST {formatINR(pricing.gstAmount)}
                </div>
              </div>
              <div className="text-right">
                <div
                  data-testid="pdp-total-price"
                  className="font-mono text-2xl font-bold text-[#14181F] tabular-nums"
                >
                  {formatINR(pricing.totalInclusiveGst)}
                </div>
                <div className="font-mono text-xs text-[#525B69] tabular-nums">
                  {formatINRDecimal(pricing.unitPrice)} per unit
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() =>
                  onStartCustomizing({ product, stockId, finishId, quantity })
                }
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#0061B0] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#004B8A] whitespace-nowrap"
              >
                <Palette className="h-4 w-4" aria-hidden="true" />
                Browse Templates & Customize
              </button>

              <button
                type="button"
                onClick={() => setUploadPanelOpen((prev) => !prev)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#14181F] bg-white px-5 text-sm font-semibold text-[#14181F] transition-colors hover:bg-[#F5F6F8] whitespace-nowrap"
              >
                <FileUp className="h-4 w-4" aria-hidden="true" />
                Upload Your Design
              </button>
            </div>

            {/* Expandable Upload Artwork Panel */}
            {uploadPanelOpen && (
              <div className="rounded-lg border border-[#D4DAE3] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#14181F]">
                    Upload Print-Ready Artwork (PNG, JPG, SVG)
                  </span>
                  <button
                    type="button"
                    onClick={() => setUploadPanelOpen(false)}
                    aria-label="Close artwork upload panel"
                    className="inline-flex h-7 w-7 items-center justify-center rounded text-[#525B69] hover:bg-[#F5F6F8]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  onChange={handleFileChange}
                  aria-label="Choose print artwork image"
                  className="block w-full text-xs text-[#525B69] file:mr-3 file:rounded-md file:border-0 file:bg-[#EEF5FC] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#0061B0] hover:file:bg-[#DCEBFA]"
                />

                {uploadError && (
                  <p role="alert" className="text-xs font-medium text-rose-700">
                    {uploadError}
                  </p>
                )}

                {uploadedDataUrl && (
                  <div className="flex items-center justify-between gap-4 rounded-lg border border-[#E2E6EC] bg-[#F8F9FB] p-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={uploadedDataUrl}
                        alt={uploadedFileName}
                        className="h-12 w-20 rounded border border-[#E2E6EC] bg-white object-contain"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[#14181F]">
                          {uploadedFileName}
                        </div>
                        <div className="text-[11px] text-emerald-700">
                          Ready for pre-press check
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onAddUploadedDesignToCart({
                          product,
                          stockId,
                          finishId,
                          quantity,
                          artworkName: uploadedFileName,
                          artworkUrl: uploadedDataUrl,
                        })
                      }
                      className="inline-flex h-9 items-center rounded-lg bg-[#14181F] px-3.5 text-xs font-semibold text-white hover:bg-[#2A313D] whitespace-nowrap shrink-0"
                    >
                      Add to Cart
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* PIN Code Delivery Estimator */}
          <div className="rounded-xl border border-[#E2E6EC] bg-white p-4">
            <form onSubmit={handlePinCheck} className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="pdp-pin-input"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#14181F]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#0061B0]" aria-hidden="true" />
                  Check Delivery Speed by Indian PIN Code
                </label>
                <input
                  id="pdp-pin-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit PIN (e.g. 400001, 560001)"
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#D4DAE3] px-3 font-mono text-sm text-[#14181F] placeholder:font-sans placeholder:text-[#8A94A6] focus:border-[#0061B0] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#0061B0] px-4 text-sm font-semibold text-[#0061B0] transition-colors hover:bg-[#EEF5FC] whitespace-nowrap shrink-0"
              >
                Check PIN
              </button>
            </form>

            {delivery && (
              <div
                className={`mt-3 rounded-lg p-3 text-xs ${
                  delivery.valid
                    ? 'bg-[#F8F9FB] text-[#14181F]'
                    : 'bg-rose-50 text-rose-800'
                }`}
              >
                {delivery.valid ? (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-semibold">
                      <Truck className="h-3.5 w-3.5 text-[#0061B0]" aria-hidden="true" />
                      <span>Delivering to {delivery.cityLabel}</span>
                    </div>
                    <p className="text-[#525B69]">
                      Standard: {delivery.standardText}
                    </p>
                    <p className="font-medium text-[#004B8A]">
                      Express: {delivery.expressText}
                    </p>
                  </div>
                ) : (
                  <p role="alert">{delivery.error}</p>
                )}
              </div>
            )}

            <div className="mt-3 flex items-center gap-2 border-t border-[#E2E6EC] pt-3 text-xs text-[#525B69]">
              <ShieldCheck className="h-4 w-4 text-[#0061B0] shrink-0" aria-hidden="true" />
              <span>
                100% VistaPrint Satisfaction Guarantee — free reprint if print quality falls short.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
