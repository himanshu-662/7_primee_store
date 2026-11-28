import express from 'express';
import cors from 'cors';
import { readDb, writeDb, type OrderRecord } from './db.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const FREE_SHIPPING_INR = 499;
const SHIPPING_FEE_INR = 79;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: '7-primee-api', timestamp: new Date().toISOString() });
});

app.get('/api/products', (req, res) => {
  const db = readDb();
  const category = String(req.query.category || 'All');
  const device = String(req.query.device || 'All Devices');
  const q = String(req.query.q || '').trim().toLowerCase();
  const sort = String(req.query.sort || 'featured');

  let list = db.products.filter((p) => {
    const matchesCat = category === 'All' || p.category === category;
    const matchesDevice = device === 'All Devices' || p.devices.includes(device);
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q);
    return matchesCat && matchesDevice && matchesSearch;
  });

  if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
  if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);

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

  // Server-side price lookup (never trust client-submitted prices)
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

  const promoValid = String(promoCode || '').trim().toUpperCase() === 'PRIME10';
  const discount = promoValid ? Math.round(subtotal * 0.1) : 0;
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
    status: 'Confirmed',
    items: verifiedItems,
  };

  db.orders.unshift(order);

  // Award 100 loyalty points if user exists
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
  const flow: OrderRecord['status'][] = ['Confirmed', 'Packed', 'Dispatched'];
  const nextIdx = Math.min(flow.length - 1, flow.indexOf(order.status) + 1);
  order.status = flow[nextIdx];
  writeDb(db);
  res.json({ order });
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
