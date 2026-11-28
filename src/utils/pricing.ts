import type {
  CartItem,
  CartTotals,
  CheckoutFormState,
  CheckoutValidationResult,
  DeliveryEstimate,
  PriceBreakdown,
  Product,
  PromoCodeResult,
} from '../types/print';

export const FREE_SHIPPING_THRESHOLD_INR = 1500;
export const STANDARD_SHIPPING_INR = 99;
export const EXPRESS_SHIPPING_INR = 249;
export const GST_RATE = 0.18;

export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  return `₹${rounded.toLocaleString('en-IN')}`;
}

export function formatINRDecimal(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const SINGULAR_UNIT_MAP: Record<string, string> = {
  cards: 'card',
  shirts: 'shirt',
  sheets: 'sheet',
  pieces: 'piece',
  units: 'unit',
  standees: 'standee',
  brochures: 'brochure',
  diaries: 'diary',
};

export function formatQuantityUnit(qty: number, pluralUnit: string): string {
  const unit = qty === 1 ? (SINGULAR_UNIT_MAP[pluralUnit] ?? pluralUnit) : pluralUnit;
  return `${qty.toLocaleString('en-IN')} ${unit}`;
}

export function calculateProductPrice(
  product: Product,
  stockId: string,
  finishId: string,
  quantity: number,
): PriceBreakdown {
  const stock =
    product.stockOptions.find((s) => s.id === stockId) ?? product.stockOptions[0];
  const finish =
    product.finishOptions.find((f) => f.id === finishId) ?? product.finishOptions[0];
  const tier =
    product.quantityTiers.find((t) => t.qty === quantity) ?? product.quantityTiers[0];
  const lowestTier = product.quantityTiers[0];

  const stockAdjustedTotal = Math.round(tier.basePrice * stock.priceMultiplier);
  const finishSurcharge = finish.surchargePerOrder;
  const totalInclusiveGst = stockAdjustedTotal + finishSurcharge;
  const unitPrice = Number((totalInclusiveGst / tier.qty).toFixed(2));

  const lowestUnitBase =
    (Math.round(lowestTier.basePrice * stock.priceMultiplier) + finishSurcharge) /
    lowestTier.qty;
  const savingsPercent =
    lowestUnitBase > 0 && unitPrice < lowestUnitBase
      ? Math.round(((lowestUnitBase - unitPrice) / lowestUnitBase) * 100)
      : 0;

  const baseWithoutGst = Math.round(totalInclusiveGst / (1 + GST_RATE));
  const gstAmount = totalInclusiveGst - baseWithoutGst;

  return {
    quantity: tier.qty,
    baseTierTotal: tier.basePrice,
    stockAdjustedTotal,
    finishSurcharge,
    totalInclusiveGst,
    unitPrice,
    gstAmount,
    baseWithoutGst,
    savingsPercent,
  };
}

export function evaluatePromoCode(
  rawCode: string,
  subtotal: number,
): PromoCodeResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return {
      valid: false,
      code: '',
      discountAmount: 0,
      message: 'Enter a promo code to apply a discount.',
    };
  }

  if (code === 'NEW15') {
    const discountAmount = Math.min(Math.round(subtotal * 0.15), 1000);
    return {
      valid: true,
      code,
      discountAmount,
      message: `NEW15 applied — 15% off (${formatINR(discountAmount)} saved).`,
    };
  }

  if (code === 'BULK10') {
    if (subtotal < 2000) {
      return {
        valid: false,
        code,
        discountAmount: 0,
        message: 'BULK10 requires a minimum subtotal of ₹2,000.',
      };
    }
    const discountAmount = Math.round(subtotal * 0.1);
    return {
      valid: true,
      code,
      discountAmount,
      message: `BULK10 applied — 10% bulk savings (${formatINR(discountAmount)} saved).`,
    };
  }

  if (code === 'SAVE200') {
    if (subtotal < 1200) {
      return {
        valid: false,
        code,
        discountAmount: 0,
        message: 'SAVE200 applies on orders of ₹1,200 or more.',
      };
    }
    return {
      valid: true,
      code,
      discountAmount: 200,
      message: 'SAVE200 applied — ₹200 instant discount.',
    };
  }

  return {
    valid: false,
    code,
    discountAmount: 0,
    message: `Promo code "${code}" is not recognized. Try NEW15, BULK10, or SAVE200.`,
  };
}

export function calculateCartTotals(
  items: CartItem[],
  promoCode?: string,
  shippingSpeed: 'standard' | 'express' = 'standard',
): CartTotals {
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const itemCount = items.length;

  const promo =
    promoCode && promoCode.trim().length > 0 && subtotal > 0
      ? evaluatePromoCode(promoCode, subtotal)
      : null;

  const discount = promo?.valid ? promo.discountAmount : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);

  const freeShippingRemaining =
    subtotal === 0
      ? FREE_SHIPPING_THRESHOLD_INR
      : Math.max(0, FREE_SHIPPING_THRESHOLD_INR - discountedSubtotal);

  let shippingFee = 0;
  if (subtotal > 0) {
    if (shippingSpeed === 'express') {
      shippingFee = EXPRESS_SHIPPING_INR;
    } else {
      shippingFee =
        discountedSubtotal >= FREE_SHIPPING_THRESHOLD_INR
          ? 0
          : STANDARD_SHIPPING_INR;
    }
  }

  const grandTotal = discountedSubtotal + shippingFee;
  const baseWithoutGst = Math.round(discountedSubtotal / (1 + GST_RATE));
  const gstIncluded = Math.max(0, discountedSubtotal - baseWithoutGst);

  return {
    itemCount,
    subtotal,
    promo,
    shippingFee,
    freeShippingRemaining,
    gstIncluded,
    grandTotal,
  };
}

const METRO_PREFIX_MAP: Record<
  string,
  { city: string; standard: string; express: string; sameDay: boolean }
> = {
  '400': {
    city: 'Mumbai, Maharashtra',
    standard: '2–3 business days (Free above ₹1,500)',
    express: 'Same-Day / Next-Day Metro Delivery',
    sameDay: true,
  },
  '700': {
    city: 'Kolkata, West Bengal',
    standard: '2–3 business days (Free above ₹1,500)',
    express: 'Same-Day / Next-Day Metro Delivery',
    sameDay: true,
  },
  '110': {
    city: 'New Delhi, Delhi NCR',
    standard: '2–3 business days (Free above ₹1,500)',
    express: 'Next-Day Express Courier',
    sameDay: false,
  },
  '122': {
    city: 'Gurugram, Haryana',
    standard: '2–4 business days (Free above ₹1,500)',
    express: 'Next-Day Express Courier',
    sameDay: false,
  },
  '560': {
    city: 'Bengaluru, Karnataka',
    standard: '2–3 business days (Free above ₹1,500)',
    express: 'Next-Day Express Courier',
    sameDay: false,
  },
  '500': {
    city: 'Hyderabad, Telangana',
    standard: '3–4 business days (Free above ₹1,500)',
    express: '1–2 business days Express',
    sameDay: false,
  },
  '600': {
    city: 'Chennai, Tamil Nadu',
    standard: '3–4 business days (Free above ₹1,500)',
    express: '1–2 business days Express',
    sameDay: false,
  },
  '411': {
    city: 'Pune, Maharashtra',
    standard: '2–3 business days (Free above ₹1,500)',
    express: 'Next-Day Express Courier',
    sameDay: false,
  },
  '380': {
    city: 'Ahmedabad, Gujarat',
    standard: '3–4 business days (Free above ₹1,500)',
    express: '1–2 business days Express',
    sameDay: false,
  },
};

export function estimateDeliveryByPin(rawPin: string): DeliveryEstimate {
  const pin = rawPin.trim();
  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    return {
      valid: false,
      pinCode: pin,
      error: 'Enter a valid 6-digit Indian PIN code (e.g. 400001 or 560001).',
    };
  }

  const prefix = pin.slice(0, 3);
  const metro = METRO_PREFIX_MAP[prefix];
  if (metro) {
    return {
      valid: true,
      pinCode: pin,
      cityLabel: metro.city,
      standardText: metro.standard,
      expressText: metro.express,
      sameDayAvailable: metro.sameDay,
    };
  }

  return {
    valid: true,
    pinCode: pin,
    cityLabel: `Pan-India Serviceable (${pin})`,
    standardText: '4–6 business days via Blue Dart / Delhivery',
    expressText: '2–3 business days Air Express',
    sameDayAvailable: false,
  };
}

export function validateCheckoutForm(
  form: CheckoutFormState,
): CheckoutValidationResult {
  const errors: Partial<Record<keyof CheckoutFormState, string>> = {};

  if (form.fullName.trim().length < 2) {
    errors.fullName = 'Please enter the recipient full name.';
  }

  const cleanedPhone = form.phone.replace(/[\s\-+]/g, '').replace(/^91(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Enter a valid email address for order proof & invoice.';
  }

  if (form.addressLine.trim().length < 8) {
    errors.addressLine = 'Enter street address, building, or office number.';
  }

  if (form.city.trim().length < 2) {
    errors.city = 'Enter city name.';
  }

  if (form.stateName.trim().length < 2) {
    errors.stateName = 'Select or enter state.';
  }

  if (!/^[1-9][0-9]{5}$/.test(form.pinCode.trim())) {
    errors.pinCode = 'Enter a valid 6-digit PIN code.';
  }

  const trimmedGstin = form.gstin.trim().toUpperCase();
  if (
    trimmedGstin.length > 0 &&
    !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(trimmedGstin)
  ) {
    errors.gstin = 'GSTIN must be 15 characters (e.g. 27AABCU9603R1ZM) or left blank.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateOrderId(): string {
  const randomNum = Math.floor(100000 + Math.random() * 900000);
  return `VP-IN-${randomNum}`;
}
