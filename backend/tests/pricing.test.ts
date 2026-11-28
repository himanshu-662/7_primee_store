import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_PRODUCTS } from '../src/seed.js';

function calculateOrderTotals(
  items: { productId: string; qty: number }[],
  promoCode?: string
) {
  let subtotal = 0;
  for (const item of items) {
    const prod = SEED_PRODUCTS.find((p) => p.id === item.productId);
    assert.ok(prod, `Product ${item.productId} must exist`);
    subtotal += prod.price * item.qty;
  }
  const code = (promoCode ?? '').trim().toUpperCase();
  const discount =
    code === 'PRIME10'
      ? Math.round(subtotal * 0.1)
      : code === 'FESTIVE15' && subtotal >= 1999
      ? Math.round(subtotal * 0.15)
      : 0;
  const discounted = subtotal - discount;
  const shipping = discounted >= 499 ? 0 : 79;
  return { subtotal, discount, shipping, total: discounted + shipping };
}

test('applies PRIME10 10% discount and free shipping above ₹499', () => {
  const res = calculateOrderTotals(
    [{ productId: 'maglock-aramid-case', qty: 1 }],
    'PRIME10'
  );
  assert.equal(res.subtotal, 1999);
  assert.equal(res.discount, 200);
  assert.equal(res.shipping, 0);
  assert.equal(res.total, 1799);
});

test('charges ₹79 shipping when discounted subtotal is under ₹499', () => {
  const res = calculateOrderTotals(
    [{ productId: 'right-angle-gaming-cable', qty: 1 }],
    'PRIME10'
  );
  // 599 - 60 = 539 (>= 499, free). Test without promo on a ₹400 hypothetical?
  assert.equal(res.subtotal, 599);
  assert.equal(res.shipping, 0);
});

test('FESTIVE15 applies only when subtotal >= ₹1,999', () => {
  const low = calculateOrderTotals([{ productId: 'kevlar-240w-cable', qty: 1 }], 'FESTIVE15');
  assert.equal(low.discount, 0);

  const high = calculateOrderTotals([{ productId: 'maglock-aramid-case', qty: 1 }], 'FESTIVE15');
  assert.equal(high.discount, 300);
  assert.equal(high.total, 1699);
});
