import express from 'express';
import cors from 'cors';
import { readDb, writeDb, type OrderRecord, type OrderStatus } from './db.js';
import type { ProductRecord } from './seed.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const FREE_SHIPPING_INR = 499;
const SHIPPING_FEE_INR = 79;

const ORDER_STAGES: OrderStatus[] = [
  'Order Placed',
  'Payment Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

app.use(cors());
app.use(express.json());

function logAudit(actor: string, action: string) {
  const db = readDb();
  db.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    actor,
    action,
    timestamp: new Date().toLocaleTimeString('en-IN'),
  });
  db.auditLogs = db.auditLogs.slice(0, 50);
  writeDb(db);
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: '7-primee-api', timestamp: new Date().toISOString() });
});

app.get('/api/products', (req, res) => {
  const db = readDb();
  const category = String(req.query.category || 'All');
  const device = String(req.query.device || 'All Devices');
  const brand = String(req.query.brand || 'All Brands');
  const q = String(req.query.q || '').trim().toLowerCase();
  const sort = String(req.query.sort || 'featured');

  let list = db.products.filter((p) => {
    const matchesCat = category === 'All' || p.category === category;
    const matchesDevice = device === 'All Devices' || p.devices.includes(device);
    const matchesBrand = brand === 'All Brands' || p.brand === brand;
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q);
    return matchesCat && matchesDevice && matchesBrand && matchesSearch;
  });

  if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
  if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
  if (sort === 'discount') {
    list = [...list].sort((a, b) => {
      const da = a.compareAtPrice ? (a.compareAtPrice - a.price) / a.compareAtPrice : 0;
      const dbPct = b.compareAtPrice ? (b.compareAtPrice - b.price) / b.compareAtPrice : 0;
      return dbPct - da;
    });
  }

  res.json({ products: list, total: list.length });
});

app.get('/api/products/:id', (req, res) => {
  const db = readDb();
  const product = db.products.find((p) => p.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const reviews = db.reviews.filter((r) => r.productId === product.id);
  res.json({ product, reviews });
});

app.post('/api/products', (req, res) => {
  const { name, category, price, brand, tagline } = req.body ?? {};
  if (!name || !category || !price) {
    res.status(400).json({ error: 'Name, category, and price are required' });
    return;
  }
  const db = readDb();
  const slug = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const product: ProductRecord = {
    id: `${slug}-${Date.now().toString().slice(-4)}`,
    sku: `7P-NW-${Math.floor(100 + Math.random() * 899)}`,
    brand: String(brand || '7 primee'),
    name: String(name),
    category: String(category),
    price: Number(price),
    rating: 5.0,
    reviewCount: 1,
    inStock: true,
    isNew: true,
    badge: 'New',
    tagline: String(tagline || 'Precision everyday carry accessory'),
    description: String(tagline || 'Precision everyday carry accessory engineered by 7 primee.'),
    devices: ['USB-C Universal', 'iPhone 16 / 15'],
    swatches: [{ name: 'Obsidian', hex: '#18181B' }],
    specs: [{ label: 'Warranty', value: '24 Months' }],
    visualType: 'case-aramid',
  };
  db.products.unshift(product);
  writeDb(db);
  logAudit('Super Admin', `Created product ${product.name} (${product.sku})`);
  res.status(201).json({ product });
});

app.patch('/api/products/:id', (req, res) => {
  const db = readDb();
  const product = db.products.find((p) => p.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  if (typeof req.body?.inStock === 'boolean') product.inStock = req.body.inStock;
  if (typeof req.body?.price === 'number' && req.body.price > 0) product.price = req.body.price;
  writeDb(db);
  logAudit('Inventory Manager', `Updated ${product.sku} (inStock=${product.inStock}, price=${product.price})`);
  res.json({ product });
});

app.get('/api/reviews', (_req, res) => {
  const db = readDb();
  res.json({ reviews: db.reviews });
});

app.post('/api/products/:id/reviews', (req, res) => {
  const db = readDb();
  const product = db.products.find((p) => p.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const { author, device, rating, comment } = req.body ?? {};
  if (!author || !comment) {
    res.status(400).json({ error: 'Author and comment are required' });
    return;
  }
  const review = {
    id: `rev-${Date.now()}`,
    productId: product.id,
    author: String(author).trim(),
    device: String(device || product.devices[0]),
    rating: Math.min(5, Math.max(1, Number(rating) || 5)),
    comment: String(comment).trim(),
    helpful: 0,
    verified: true,
    createdAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
  };
  db.reviews.unshift(review);
  writeDb(db);
  res.status(201).json({ review });
});

app.post('/api/reviews/:id/helpful', (req, res) => {
  const db = readDb();
  const review = db.reviews.find((r) => r.id === req.params.id);
  if (!review) {
    res.status(404).json({ error: 'Review not found' });
    return;
  }
  review.helpful += 1;
  writeDb(db);
  res.json({ review });
});

app.delete('/api/reviews/:id', (req, res) => {
  const db = readDb();
  db.reviews = db.reviews.filter((r) => r.id !== req.params.id);
  writeDb(db);
  logAudit('Support Agent', `Removed review ${req.params.id}`);
  res.json({ deleted: true });
});

app.post('/api/auth/login', (req, res) => {
  const { name, email } = req.body ?? {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();
  if (!cleanEmail || !cleanName) {
    res.status(400).json({ error: 'Name and email are required' });
    return;
  }
  const db = readDb();
  let user = db.users.find((u) => u.email === cleanEmail);
  if (!user) {
    user = {
      email: cleanEmail,
      name: cleanName,
      points: 250,
      addresses: ['420 Indiranagar 100ft Rd, Bengaluru 560038'],
    };
    db.users.push(user);
    writeDb(db);
  }
  res.json({ user });
});

app.post('/api/auth/addresses', (req, res) => {
  const { email, address } = req.body ?? {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanAddress = String(address || '').trim();
  if (!cleanEmail || !cleanAddress) {
    res.status(400).json({ error: 'Email and address are required' });
    return;
  }
  const db = readDb();
  const user = db.users.find((u) => u.email === cleanEmail);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  user.addresses.push(cleanAddress);
  writeDb(db);
  res.json({ user });
});

app.get('/api/coupons', (_req, res) => {
  const db = readDb();
  res.json({ coupons: db.coupons });
});

app.post('/api/coupons', (req, res) => {
  const { code, discountPct, minSubtotal } = req.body ?? {};
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode || !discountPct) {
    res.status(400).json({ error: 'Code and discountPct are required' });
    return;
  }
  const db = readDb();
  const coupon = {
    code: cleanCode,
    discountPct: Math.min(50, Math.max(1, Number(discountPct))),
    minSubtotal: Math.max(0, Number(minSubtotal) || 0),
    active: true,
    redemptions: 0,
  };
  db.coupons = [coupon, ...db.coupons.filter((c) => c.code !== cleanCode)];
  writeDb(db);
  logAudit('Store Manager', `Created coupon ${cleanCode} (${coupon.discountPct}% off)`);
  res.status(201).json({ coupon });
});

app.get('/api/orders', (req, res) => {
  const db = readDb();
  const email = String(req.query.email || '').trim().toLowerCase();
  const orders = email
    ? db.orders.filter((o) => o.customerEmail.toLowerCase() === email)
    : db.orders;
  res.json({ orders });
});

app.post('/api/orders', (req, res) => {
  const { customerName, customerEmail, paymentMethod, promoCode, items } = req.body ?? {};
  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Order must contain at least one item' });
    return;
  }

  const db = readDb();
  const verifiedItems: OrderRecord['items'] = [];
  let subtotal = 0;

  for (const raw of items) {
    const prod = db.products.find((p) => p.id === raw.productId);
    if (!prod) {
      res.status(400).json({ error: `Invalid product ID: ${raw.productId}` });
      return;
    }
    const qty = Math.max(1, Math.min(20, Number(raw.qty) || 1));
    subtotal += prod.price * qty;
    verifiedItems.push({
      productId: prod.id,
      name: prod.name,
      swatchName: String(raw.swatchName || prod.swatches[0].name),
      device: String(raw.device || prod.devices[0]),
      qty,
      price: prod.price,
    });
  }

  const code = String(promoCode || '').trim().toUpperCase();
  const coupon = db.coupons.find((c) => c.code === code && c.active && subtotal >= c.minSubtotal);
  const discount = coupon ? Math.round((subtotal * coupon.discountPct) / 100) : 0;
  if (coupon) coupon.redemptions += 1;

  const discounted = subtotal - discount;
  const shipping = discounted >= FREE_SHIPPING_INR ? 0 : SHIPPING_FEE_INR;
  const total = discounted + shipping;

  const order: OrderRecord = {
    id: `7P-${Math.floor(100000 + Math.random() * 900000)}`,
    createdAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    customerName: String(customerName || 'Guest').trim(),
    customerEmail: String(customerEmail || 'guest@7primee.store').trim(),
    paymentMethod: paymentMethod === 'Card' || paymentMethod === 'COD' ? paymentMethod : 'UPI',
    subtotal,
    discount,
    shipping,
    total,
    status: paymentMethod === 'COD' ? 'Order Placed' : 'Payment Confirmed',
    items: verifiedItems,
  };

  db.orders.unshift(order);

  const user = db.users.find((u) => u.email === order.customerEmail.toLowerCase());
  if (user) {
    user.points += 100;
  }

  writeDb(db);
  res.status(201).json({ order });
});

app.patch('/api/orders/:id/status', (req, res) => {
  const db = readDb();
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }
  const nextIdx = Math.min(ORDER_STAGES.length - 1, ORDER_STAGES.indexOf(order.status) + 1);
  order.status = ORDER_STAGES[nextIdx];
  writeDb(db);
  logAudit('Order Manager', `Advanced order ${order.id} to ${order.status}`);
  res.json({ order });
});

app.get('/api/tickets', (_req, res) => {
  const db = readDb();
  res.json({ tickets: db.tickets });
});

app.post('/api/tickets', (req, res) => {
  const { name, email, topic, message } = req.body ?? {};
  if (!name || !email || !message) {
    res.status(400).json({ error: 'Name, email, and message are required' });
    return;
  }
  const db = readDb();
  const ticket = {
    id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
    name: String(name).trim(),
    email: String(email).trim(),
    topic: String(topic || 'Order Support'),
    message: String(message).trim(),
    status: 'Open' as const,
    createdAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
  };
  db.tickets.unshift(ticket);
  writeDb(db);
  res.status(201).json({ ticket });
});

app.get('/api/audit-logs', (_req, res) => {
  const db = readDb();
  res.json({ auditLogs: db.auditLogs });
});

app.post('/api/newsletter', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    res.status(400).json({ error: 'Valid email is required' });
    return;
  }
  const db = readDb();
  if (!db.subscribers.includes(email)) {
    db.subscribers.push(email);
    writeDb(db);
  }
  res.status(201).json({ subscribed: true, email });
});

app.listen(PORT, () => {
  console.log(`7 primee API server listening on http://localhost:${PORT}`);
});
