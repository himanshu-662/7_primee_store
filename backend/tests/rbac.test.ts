import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { PRIMARY_ROLES, hasPermission } from '../src/rbac.js';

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

async function login(baseUrl: string, email: string, password: string): Promise<string> {
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  assert.equal(res.status, 200);
  const data = (await res.json()) as { token: string };
  assert.ok(data.token);
  return data.token;
}

test('exactly four primary roles exist with strict RBAC boundaries', () => {
  assert.deepEqual(PRIMARY_ROLES, [
    'CUSTOMER',
    'SUPER_ADMIN',
    'STORE_MANAGER',
    'DELIVERY_PARTNER',
  ]);

  assert.equal(hasPermission('SUPER_ADMIN', 'users:manage'), true);
  assert.equal(hasPermission('SUPER_ADMIN', 'settings:manage'), true);
  assert.equal(hasPermission('SUPER_ADMIN', 'audit:read'), true);

  assert.equal(hasPermission('STORE_MANAGER', 'pos:manage'), true);
  assert.equal(hasPermission('STORE_MANAGER', 'deliveries:assign'), true);
  assert.equal(hasPermission('STORE_MANAGER', 'users:manage'), false);
  assert.equal(hasPermission('STORE_MANAGER', 'settings:manage'), false);
  assert.equal(hasPermission('STORE_MANAGER', 'audit:read'), false);

  assert.equal(hasPermission('DELIVERY_PARTNER', 'deliveries:assigned_only'), true);
  assert.equal(hasPermission('DELIVERY_PARTNER', 'products:write'), false);
  assert.equal(hasPermission('DELIVERY_PARTNER', 'pos:manage'), false);

  assert.equal(hasPermission('CUSTOMER', 'orders:create'), true);
  assert.equal(hasPermission('CUSTOMER', 'orders:manage_all'), false);
});

test('server-side RBAC enforces 401/403 and scoped workflows', async () => {
  await withServer(async (baseUrl) => {
    // Unauthenticated protected routes -> 401
    const unauthUsers = await fetch(`${baseUrl}/users`);
    assert.equal(unauthUsers.status, 401);

    const unauthOrders = await fetch(`${baseUrl}/orders`);
    assert.equal(unauthOrders.status, 401);

    // Login as Store Manager: can create POS bill, cannot read audit logs or manage users
    const managerToken = await login(baseUrl, 'manager@7primee.store', 'Manager@123');
    const mgrAudit = await fetch(`${baseUrl}/audit-logs`, {
      headers: { Authorization: `Bearer ${managerToken}` },
    });
    assert.equal(mgrAudit.status, 403);

    const mgrUsers = await fetch(`${baseUrl}/users`, {
      headers: { Authorization: `Bearer ${managerToken}` },
    });
    assert.equal(mgrUsers.status, 403);

    const posRes = await fetch(`${baseUrl}/pos/bills`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${managerToken}`,
      },
      body: JSON.stringify({
        customerName: 'Walk-in Test',
        paymentMethod: 'Cash',
        items: [{ productId: 'maglock-aramid-case', qty: 1 }],
      }),
    });
    assert.equal(posRes.status, 201);
    const posBody = (await posRes.json()) as { order: { orderChannel: string; fulfillmentType: string } };
    assert.equal(posBody.order.orderChannel, 'pos');
    assert.equal(posBody.order.fulfillmentType, 'pickup');

    // Login as Delivery Partner: cannot create POS bill, can list own deliveries
    const deliveryToken = await login(baseUrl, 'delivery@7primee.store', 'Delivery@123');
    const delivPos = await fetch(`${baseUrl}/pos/bills`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${deliveryToken}`,
      },
      body: JSON.stringify({
        customerName: 'Blocked',
        paymentMethod: 'Cash',
        items: [{ productId: 'maglock-aramid-case', qty: 1 }],
      }),
    });
    assert.equal(delivPos.status, 403);

    const delivList = await fetch(`${baseUrl}/deliveries`, {
      headers: { Authorization: `Bearer ${deliveryToken}` },
    });
    assert.equal(delivList.status, 200);

    // Login as Super Admin: can read audit logs and users
    const adminToken = await login(baseUrl, 'admin@7primee.store', 'Admin@123');
    const adminUsers = await fetch(`${baseUrl}/users`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminUsers.status, 200);

    const adminAudit = await fetch(`${baseUrl}/audit-logs`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminAudit.status, 200);
  });
});
