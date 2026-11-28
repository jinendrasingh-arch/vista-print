import { useState } from 'react';
import {
  ArrowRight,
  Pencil,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type { CartItem, CartTotals } from '../types/print';
import { getProductById } from '../data/catalog';
import { FREE_SHIPPING_THRESHOLD_INR, formatINR, formatQuantityUnit } from '../utils/pricing';
import { DesignCanvas } from './DesignCanvas';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  totals: CartTotals;
  promoCode: string;
  onClose: () => void;
  onApplyPromo: (code: string) => void;
  onUpdateItemTier: (itemId: string, newQuantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onEditItemDesign: (item: CartItem) => void;
  onProceedToCheckout: () => void;
  onStartShopping: () => void;
}

export function CartDrawer({
  open,
  items,
  totals,
  promoCode,
  onClose,
  onApplyPromo,
  onUpdateItemTier,
  onRemoveItem,
  onEditItemDesign,
  onProceedToCheckout,
  onStartShopping,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState(promoCode);

  if (!open) return null;

  const progressPct = Math.min(
    100,
    Math.round(
      ((FREE_SHIPPING_THRESHOLD_INR - totals.freeShippingRemaining) /
        FREE_SHIPPING_THRESHOLD_INR) *
        100,
    ),
  );

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyPromo(promoInput);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#14181F]/45"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      {/* Backdrop click to close */}
      <button
        type="button"
        aria-label="Close shopping cart backdrop"
        onClick={onClose}
        className="flex-1 cursor-default bg-transparent"
      />

      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E6EC] px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#0061B0]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#14181F]">
              Your Cart ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#525B69] hover:bg-[#F5F6F8] hover:text-[#14181F]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Free shipping progress */}
        {items.length > 0 && (
          <div className="border-b border-[#E2E6EC] bg-[#F8F9FB] px-6 py-3">
            <div className="flex items-center gap-2 text-xs text-[#14181F]">
              <Truck className="h-4 w-4 text-[#0061B0] shrink-0" aria-hidden="true" />
              {totals.freeShippingRemaining === 0 ? (
                <span className="font-medium text-emerald-700">
                  Unlocked free Pan-India standard shipping
                </span>
              ) : (
                <span>
                  Add{' '}
                  <strong className="font-mono tabular-nums">
                    {formatINR(totals.freeShippingRemaining)}
                  </strong>{' '}
                  more for free standard shipping
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E6EC]">
              <div
                className="h-full bg-[#0061B0] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Item list */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F6F8] text-[#525B69]">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-[#14181F]">
                Your print cart is empty
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#525B69]">
                Customize visiting cards, corporate polos, letterheads, or office stamps in our Design Studio to add them here.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartShopping();
                }}
                className="mt-5 inline-flex h-10 items-center rounded-lg bg-[#0061B0] px-5 text-xs font-semibold text-white hover:bg-[#004B8A]"
              >
                Explore Print Products
              </button>
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map((item) => {
                const product = getProductById(item.productId);
                return (
                  <li
                    key={item.id}
                    className="rounded-xl border border-[#E2E6EC] bg-white p-4"
                  >
                    <div className="flex gap-3.5">
                      <div className="w-28 shrink-0">
                        <DesignCanvas
                          design={item.design}
                          side="front"
                          compact
                          roundedCorners={item.finishId === 'rounded-corners'}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="truncate font-display text-sm font-semibold text-[#14181F]">
                            {item.productName}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label={`Remove ${item.projectName} from cart`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded text-[#525B69] hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <p className="truncate text-xs text-[#525B69]">
                          {item.projectName}
                        </p>
                        <p className="mt-1 text-[11px] text-[#525B69]">
                          {item.stockLabel} · {item.finishLabel}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between border-t border-[#E2E6EC] pt-3">
                      <div className="flex items-center gap-2">
                        <label htmlFor={`cart-qty-${item.id}`} className="sr-only">
                          Quantity for {item.projectName}
                        </label>
                        <select
                          id={`cart-qty-${item.id}`}
                          value={item.quantity}
                          onChange={(e) =>
                            onUpdateItemTier(item.id, Number(e.target.value))
                          }
                          className="h-8 rounded-md border border-[#D4DAE3] bg-white px-2 font-mono text-xs font-medium text-[#14181F]"
                        >
                          {product.quantityTiers.map((tier) => (
                            <option key={tier.qty} value={tier.qty}>
                              {formatQuantityUnit(tier.qty, item.unitLabel)}
                            </option>
                          ))}
                        </select>

                        {!item.isUploadedArtwork && (
                          <button
                            type="button"
                            onClick={() => onEditItemDesign(item)}
                            className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-[#0061B0] hover:bg-[#EEF5FC]"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            Edit
                          </button>
                        )}
                      </div>

                      <div className="font-mono text-sm font-bold text-[#14181F] tabular-nums">
                        {formatINR(item.lineTotal)}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Totals & Promo */}
        {items.length > 0 && (
          <div className="border-t border-[#E2E6EC] bg-[#F8F9FB] px-6 py-5 space-y-4">
            {/* Promo Code Form */}
            <form onSubmit={handlePromoSubmit} className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag
                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8A94A6]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    aria-label="Promo code"
                    placeholder="Promo code (try NEW15)"
                    className="h-9 w-full rounded-lg border border-[#D4DAE3] bg-white pr-3 pl-8 font-mono text-xs uppercase text-[#14181F] placeholder:font-sans placeholder:normal-case focus:border-[#0061B0] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center rounded-lg border border-[#14181F] bg-white px-3.5 text-xs font-semibold text-[#14181F] hover:bg-[#F1F3F6]"
                >
                  Apply
                </button>
              </div>
              {totals.promo && (
                <p
                  role="status"
                  className={`text-xs ${
                    totals.promo.valid ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {totals.promo.message}
                </p>
              )}
            </form>

            {/* Totals Breakdown */}
            <dl className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#525B69]">
                <dt>Subtotal (incl. 18% GST)</dt>
                <dd className="font-mono font-medium text-[#14181F] tabular-nums">
                  {formatINR(totals.subtotal)}
                </dd>
              </div>

              {totals.promo?.valid && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Promo ({totals.promo.code})</dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    -{formatINR(totals.promo.discountAmount)}
                  </dd>
                </div>
              )}

              <div className="flex justify-between text-[#525B69]">
                <dt>Standard Shipping</dt>
                <dd className="font-mono font-medium text-[#14181F] tabular-nums">
                  {totals.shippingFee === 0 ? 'FREE' : formatINR(totals.shippingFee)}
                </dd>
              </div>

              <div className="flex justify-between border-t border-[#E2E6EC] pt-2.5 text-sm font-bold text-[#14181F]">
                <dt>Total Payable</dt>
                <dd data-testid="cart-grand-total" className="font-mono tabular-nums">
                  {formatINR(totals.grandTotal)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0061B0] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#004B8A]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
