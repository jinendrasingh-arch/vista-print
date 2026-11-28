import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  calculateProductPrice,
  estimateDeliveryByPin,
  evaluatePromoCode,
  formatINR,
  formatQuantityUnit,
  validateCheckoutForm,
} from './pricing';
import type { CartItem, CheckoutFormState, Product } from '../types/print';

const sampleProduct: Product = {
  id: 'standard-visiting-cards',
  slug: 'standard-visiting-cards',
  name: 'Standard Visiting Cards',
  category: 'visiting-cards',
  categoryLabel: 'Visiting Cards',
  tagline: 'Crisp everyday business cards',
  description: '350 GSM coated art card.',
  dimensionsLabel: '89 × 51 mm',
  materialSummary: '350 GSM Matte / Glossy',
  turnaround: '2–3 business days',
  rating: 4.8,
  reviewCount: 4120,
  canvasFormat: 'card',
  unitLabel: 'cards',
  stockOptions: [
    { id: 'matte-350', label: '350 GSM Matte', detail: 'Smooth non-reflective', priceMultiplier: 1 },
    { id: 'pet-260', label: 'Non-Tearable PET', detail: 'Waterproof 260 GSM', priceMultiplier: 1.5 },
  ],
  finishOptions: [
    { id: 'standard-corners', label: 'Standard Corners', surchargePerOrder: 0 },
    { id: 'rounded-corners', label: 'Rounded Corners', surchargePerOrder: 80 },
  ],
  quantityTiers: [
    { qty: 100, basePrice: 200 },
    { qty: 500, basePrice: 650, recommended: true },
    { qty: 1000, basePrice: 1100 },
  ],
  highlights: ['Full-color front & back'],
};

test('formatINR and formatQuantityUnit format Indian currency and singular/plural units cleanly', () => {
  assert.equal(formatINR(190), '₹190');
  assert.equal(formatINR(1500), '₹1,500');
  assert.equal(formatINR(125000), '₹1,25,000');
  assert.equal(formatQuantityUnit(1, 'shirts'), '1 shirt');
  assert.equal(formatQuantityUnit(1, 'diaries'), '1 diary');
  assert.equal(formatQuantityUnit(1, 'standees'), '1 standee');
  assert.equal(formatQuantityUnit(500, 'cards'), '500 cards');
});

test('calculateProductPrice applies stock multiplier, finish surcharge, and bulk savings', () => {
  const base100 = calculateProductPrice(sampleProduct, 'matte-350', 'standard-corners', 100);
  assert.equal(base100.totalInclusiveGst, 200);
  assert.equal(base100.unitPrice, 2);
  assert.equal(base100.savingsPercent, 0);

  const bulk500 = calculateProductPrice(sampleProduct, 'pet-260', 'rounded-corners', 500);
  // 650 * 1.5 = 975 + 80 = 1055
  assert.equal(bulk500.totalInclusiveGst, 1055);
  assert.equal(bulk500.unitPrice, 2.11);
  assert.ok(bulk500.savingsPercent > 40);
  assert.equal(bulk500.gstAmount + bulk500.baseWithoutGst, bulk500.totalInclusiveGst);
});

test('evaluatePromoCode handles NEW15, BULK10, SAVE200, and invalid codes', () => {
  const new15 = evaluatePromoCode('new15', 1000);
  assert.equal(new15.valid, true);
  assert.equal(new15.discountAmount, 150);

  const new15Cap = evaluatePromoCode('NEW15', 10000);
  assert.equal(new15Cap.discountAmount, 1000);

  const bulkFail = evaluatePromoCode('BULK10', 1500);
  assert.equal(bulkFail.valid, false);

  const bulkPass = evaluatePromoCode('BULK10', 2500);
  assert.equal(bulkPass.valid, true);
  assert.equal(bulkPass.discountAmount, 250);

  const save200Pass = evaluatePromoCode('SAVE200', 1200);
  assert.equal(save200Pass.valid, true);
  assert.equal(save200Pass.discountAmount, 200);

  const bad = evaluatePromoCode('FAKE99', 2000);
  assert.equal(bad.valid, false);
});

test('calculateCartTotals computes free shipping threshold and express shipping', () => {
  const dummyItem: CartItem = {
    id: 'item-1',
    productId: sampleProduct.id,
    productName: sampleProduct.name,
    stockId: 'matte-350',
    stockLabel: '350 GSM Matte',
    finishId: 'standard-corners',
    finishLabel: 'Standard Corners',
    quantity: 500,
    unitLabel: 'cards',
    unitPrice: 1.3,
    lineTotal: 1000,
    projectName: 'My Card',
    design: {
      templateId: 't1',
      productId: sampleProduct.id,
      format: 'card',
      layout: 'minimal-left',
      companyName: 'Mehta & Co.',
      tagline: 'Advisory',
      personName: 'Rohan Mehta',
      jobTitle: 'Partner',
      phone: '+91 98201 11223',
      email: 'rohan@mehta.in',
      website: 'mehta.in',
      address: 'Mumbai',
      backHeadline: 'Mehta & Co.',
      backSubtext: 'Advisory',
      primaryColor: '#0061B0',
      accentColor: '#14181F',
      backgroundColor: '#FFFFFF',
      textColor: '#14181F',
      fontFamily: 'jakarta',
      alignment: 'left',
      emblem: 'chevron',
    },
  };

  const underThreshold = calculateCartTotals([dummyItem], '', 'standard');
  assert.equal(underThreshold.shippingFee, 99);
  assert.equal(underThreshold.freeShippingRemaining, 500);
  assert.equal(underThreshold.grandTotal, 1099);

  const overThreshold = calculateCartTotals(
    [dummyItem, { ...dummyItem, id: 'item-2', lineTotal: 800 }],
    'NEW15',
    'standard',
  );
  // subtotal 1800, NEW15 = 270 -> discounted 1530 >= 1500 -> free shipping!
  assert.equal(overThreshold.shippingFee, 0);
  assert.equal(overThreshold.freeShippingRemaining, 0);
  assert.equal(overThreshold.grandTotal, 1530);

  const express = calculateCartTotals([dummyItem], '', 'express');
  assert.equal(express.shippingFee, 249);
});

test('estimateDeliveryByPin recognizes Indian metros and rejects invalid PINs', () => {
  const mumbai = estimateDeliveryByPin('400001');
  assert.equal(mumbai.valid, true);
  assert.equal(mumbai.sameDayAvailable, true);
  assert.match(mumbai.cityLabel ?? '', /Mumbai/);

  const bengaluru = estimateDeliveryByPin('560001');
  assert.equal(bengaluru.valid, true);
  assert.equal(bengaluru.sameDayAvailable, false);
  assert.match(bengaluru.cityLabel ?? '', /Bengaluru/);

  const panIndia = estimateDeliveryByPin('302001');
  assert.equal(panIndia.valid, true);

  const invalid = estimateDeliveryByPin('00012');
  assert.equal(invalid.valid, false);
  assert.ok(invalid.error);
});

test('validateCheckoutForm enforces Indian phone, PIN, and optional GSTIN', () => {
  const validForm: CheckoutFormState = {
    fullName: 'Ananya Deshmukh',
    phone: '+91 98204 55678',
    email: 'ananya@deshmukhstudio.in',
    addressLine: '402 Raheja Chambers, Nariman Point',
    city: 'Mumbai',
    stateName: 'Maharashtra',
    pinCode: '400021',
    gstin: '27AABCU9603R1ZM',
    shippingSpeed: 'standard',
    paymentMethod: 'upi',
  };

  assert.equal(validateCheckoutForm(validForm).valid, true);

  const badForm: CheckoutFormState = {
    ...validForm,
    phone: '12345',
    pinCode: '999',
    gstin: 'INVALIDGST',
  };
  const res = validateCheckoutForm(badForm);
  assert.equal(res.valid, false);
  assert.ok(res.errors.phone);
  assert.ok(res.errors.pinCode);
  assert.ok(res.errors.gstin);
});
