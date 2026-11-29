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
