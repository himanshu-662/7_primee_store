import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

process.env.NODE_ENV = 'test';
const { app } = await import('../src/server.js');

async function withServer(fn: (baseUrl: string) => Promise<void>) {
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  try {
    await fn(`http://127.0.0.1:${port}/api`);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

test('GET /api/products/:id returns DB gallery, full details, reviews, and NLP recommendations', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/products/maglock-aramid-case`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      product: {
        id: string;
        images: { url: string; label: string }[];
        highlights: string[];
        inTheBox: string[];
        swatches: { name: string; hex: string }[];
        warranty: string;
        manufacturer: string;
      };
      reviews: { id: string; productId: string }[];
      recommendations: {
        product: { id: string };
        matchPct: number;
        matchedTerms: string[];
      }[];
    };

    assert.equal(body.product.id, 'maglock-aramid-case');
    assert.ok(Array.isArray(body.product.images) && body.product.images.length >= 4);
    assert.ok(Array.isArray(body.product.highlights) && body.product.highlights.length >= 3);
    assert.ok(Array.isArray(body.product.inTheBox) && body.product.inTheBox.length >= 2);
    assert.ok(body.product.swatches.length >= 2);
    assert.ok(body.product.warranty.includes('Warranty'));
    assert.ok(body.reviews.length >= 1);

    assert.equal(body.recommendations.length, 4);
    assert.ok(body.recommendations.every((r) => r.product.id !== 'maglock-aramid-case'));
    assert.ok(body.recommendations[0].matchPct >= 35);
    assert.ok(Array.isArray(body.recommendations[0].matchedTerms));
  });
});

test('Store Manager and Super Admin can perform full product CRUD and upload images saved by product ID', async () => {
  await withServer(async (baseUrl) => {
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'manager@7primee.store', password: 'Manager@123' }),
    });
    assert.equal(loginRes.status, 200);
    const { token } = (await loginRes.json()) as { token: string };

    // Tiny 1x1 PNG base64
    const tinyPng =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

    const createRes = await fetch(`${baseUrl}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: 'Test Real-Time Dock',
        category: 'Chargers',
        brand: '7 primee',
        price: 2999,
        tagline: 'Uploaded live test product',
        uploadedImages: [{ dataUrl: tinyPng, label: 'Front Shot', viewMode: 'hero' }],
      }),
    });
    assert.equal(createRes.status, 201);
    const created = ((await createRes.json()) as { product: { id: string; images: { url: string }[] } }).product;
    assert.ok(created.images[0].url.includes(created.id));

    const updateRes = await fetch(`${baseUrl}/products/${created.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ price: 2499, name: 'Test Real-Time Dock Pro' }),
    });
    assert.equal(updateRes.status, 200);
    const updated = ((await updateRes.json()) as { product: { name: string; price: number } }).product;
    assert.equal(updated.name, 'Test Real-Time Dock Pro');
    assert.equal(updated.price, 2499);

    const delRes = await fetch(`${baseUrl}/products/${created.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(delRes.status, 200);
  });
});
