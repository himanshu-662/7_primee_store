import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import { UPLOAD_DIR, store, type OrderRecord, type OrderStatus, type UserRecord } from './db.js';
import { recommendProductsNlp } from './nlp.js';
import { hasPermission, type PermissionKey, type RoleName } from './rbac.js';
import type { ProductRecord } from './seed.js';

export const app = express();
const PORT = Number(process.env.PORT) || 4000;

const ORDER_STAGES: OrderStatus[] = [
  'Order Placed',
  'Payment Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

interface AuthedRequest extends Request {
  user?: UserRecord;
  token?: string;
}

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use('/uploads/products', express.static(UPLOAD_DIR));

function extractBearerToken(req: Request): string {
  const authHeader = String(req.headers.authorization || '');
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }
  return '';
}

function attachUser(req: AuthedRequest): UserRecord | undefined {
  if (req.user) return req.user;
  const token = extractBearerToken(req);
  if (!token) return undefined;
  const user = store.getSession(token);
  if (user && user.active) {
    req.user = user;
    req.token = token;
    return user;
  }
  return undefined;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const user = attachUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  next();
}

function requireAnyPermission(...perms: PermissionKey[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const user = attachUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const allowed = perms.some((perm) => hasPermission(user.role, perm));
    if (!allowed) {
      res.status(403).json({ error: `Forbidden for role ${user.role}` });
      return;
    }
    next();
  };
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: 'sqlite',
    service: '7-primee-api',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/products', (req, res) => {
  const category = String(req.query.category || 'All');
  const device = String(req.query.device || 'All Devices');
  const brand = String(req.query.brand || 'All Brands');
  const q = String(req.query.q || '').trim().toLowerCase();
  const sort = String(req.query.sort || 'featured');

  let list = store.listProducts().filter((p) => {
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
  const product = store.getProductById(String(req.params.id));
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const reviews = store.listReviews(product.id);
  const recommendations = recommendProductsNlp(product, store.listProducts(), 4);
  res.json({ product, reviews, recommendations });
});

app.get('/api/products/:id/recommendations', (req, res) => {
  const product = store.getProductById(String(req.params.id));
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const limit = Math.min(8, Math.max(1, Number(req.query.limit) || 4));
  const recommendations = recommendProductsNlp(product, store.listProducts(), limit);
  res.json({ recommendations });
});

app.post('/api/products', requireAnyPermission('products:write'), (req: AuthedRequest, res) => {
  const {
    name,
    category,
    price,
    compareAtPrice,
    brand,
    tagline,
    description,
    devices,
    swatches,
    highlights,
    warranty,
    inStock,
    uploadedImages,
  } = req.body ?? {};
  if (!name || !category || !price) {
    res.status(400).json({ error: 'Name, category, and price are required' });
    return;
  }
  const slug = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const product: ProductRecord = {
    id: `${slug}-${Date.now().toString().slice(-4)}`,
    sku: `7P-NW-${Math.floor(100 + Math.random() * 899)}`,
    brand: String(brand || '7 primee'),
    name: String(name),
    category: String(category),
    price: Number(price),
    compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
    rating: 5.0,
    reviewCount: 1,
    inStock: typeof inStock === 'boolean' ? inStock : true,
    isNew: true,
    badge: 'New',
    tagline: String(tagline || 'Precision everyday carry accessory'),
    description: String(description || tagline || 'Precision everyday carry accessory engineered by 7 primee.'),
    devices: Array.isArray(devices) && devices.length > 0 ? devices : ['USB-C Universal', 'iPhone 16 / 15'],
    swatches:
      Array.isArray(swatches) && swatches.length > 0
        ? swatches
        : [{ name: 'Obsidian', hex: '#18181B' }],
    specs: [{ label: 'Warranty', value: String(warranty || '24 Months') }],
    highlights: Array.isArray(highlights) && highlights.length > 0 ? highlights : undefined,
    warranty: warranty ? String(warranty) : undefined,
    visualType: 'case-aramid',
  };
  let saved = store.insertProduct(product);
  if (Array.isArray(uploadedImages) && uploadedImages.length > 0) {
    store.saveProductImages(product.id, uploadedImages);
    saved = store.getProductById(product.id) ?? saved;
  }
  store.insertAuditLog(`${req.user!.name} (${req.user!.role})`, `Created product ${saved.name} (${saved.sku})`);
  res.status(201).json({ product: saved });
});

app.put('/api/products/:id', requireAnyPermission('products:write'), (req: AuthedRequest, res) => {
  const id = String(req.params.id);
  const updated = store.replaceProduct(id, req.body ?? {});
  if (!updated) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  store.insertAuditLog(`${req.user!.name} (${req.user!.role})`, `Updated product ${updated.name} (${updated.sku})`);
  res.json({ product: updated });
});

app.post('/api/products/:id/images', requireAnyPermission('products:write'), (req: AuthedRequest, res) => {
  const id = String(req.params.id);
  const existing = store.getProductById(id);
  if (!existing) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const { images } = req.body ?? {};
  if (!Array.isArray(images) || images.length === 0) {
    res.status(400).json({ error: 'Images array is required' });
    return;
  }
  const saved = store.saveProductImages(id, images);
  const updated = store.getProductById(id);
  store.insertAuditLog(`${req.user!.name} (${req.user!.role})`, `Uploaded ${saved.length} images for ${id}`);
  res.json({ images: saved, product: updated });
});

app.delete('/api/products/:id', requireAnyPermission('products:write'), (req: AuthedRequest, res) => {
  const id = String(req.params.id);
  const existing = store.getProductById(id);
  if (!existing) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  store.deleteProduct(id);
  store.insertAuditLog(`${req.user!.name} (${req.user!.role})`, `Deleted product ${existing.name} (${existing.sku})`);
  res.json({ deleted: true, id });
});

app.patch('/api/products/:id', requireAnyPermission('products:write', 'inventory:write'), (req: AuthedRequest, res) => {
  const updated = store.updateProduct(String(req.params.id), {
    inStock: typeof req.body?.inStock === 'boolean' ? req.body.inStock : undefined,
    price: typeof req.body?.price === 'number' ? req.body.price : undefined,
  });
  if (!updated) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  store.insertAuditLog(
    `${req.user!.name} (${req.user!.role})`,
    `Updated ${updated.sku} (inStock=${updated.inStock}, price=${updated.price})`
  );
  res.json({ product: updated });
});

app.get('/api/reviews', (_req, res) => {
  res.json({ reviews: store.listReviews() });
});

app.post('/api/products/:id/reviews', (req, res) => {
  const product = store.getProductById(req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const { author, device, rating, comment } = req.body ?? {};
  if (!author || !comment) {
    res.status(400).json({ error: 'Author and comment are required' });
    return;
  }
  const review = store.insertReview({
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
  });
  res.status(201).json({ review });
});

app.post('/api/reviews/:id/helpful', (req, res) => {
  const review = store.incrementReviewHelpful(req.params.id);
  if (!review) {
    res.status(404).json({ error: 'Review not found' });
    return;
  }
  res.json({ review });
});

app.delete('/api/reviews/:id', requireAnyPermission('products:write', 'orders:manage_all'), (req: AuthedRequest, res) => {
  const reviewId = String(req.params.id);
  store.deleteReview(reviewId);
  store.insertAuditLog(`${req.user!.name} (${req.user!.role})`, `Removed review ${reviewId}`);
  res.json({ deleted: true });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPassword = String(password || '');
  if (!cleanEmail || !cleanPassword) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }
  const user = store.authenticateUser(cleanEmail, cleanPassword);
  if (!user) {
    res.status(401).json({ error: 'Invalid credentials or deactivated account' });
    return;
  }
  const session = store.createSession(user);
  store.insertAuditLog(`${user.name} (${user.role})`, 'Signed in');
  res.json({ token: session.token, user });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body ?? {};
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPassword = String(password || '');
  if (!cleanName || !cleanEmail || cleanPassword.length < 6) {
    res.status(400).json({ error: 'Name, valid email, and password (6+ chars) are required' });
    return;
  }
  const result = store.registerCustomer(cleanName, cleanEmail, cleanPassword);
  if ('error' in result) {
    res.status(409).json({ error: result.error });
    return;
  }
  const session = store.createSession(result);
  store.insertAuditLog(`${result.name} (CUSTOMER)`, 'Registered new customer account');
  res.status(201).json({ token: session.token, user: result });
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
  res.json({ user: req.user });
});

app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
  if (req.token) {
    store.deleteSession(req.token);
  }
  res.json({ ok: true });
});

app.post('/api/auth/addresses', requireAuth, (req: AuthedRequest, res) => {
  const { email, address } = req.body ?? {};
  const cleanAddress = String(address || '').trim();
  const targetEmail =
    hasPermission(req.user!.role, 'customers:manage') && email
      ? String(email).trim().toLowerCase()
      : req.user!.email;

  if (!cleanAddress) {
    res.status(400).json({ error: 'Address is required' });
    return;
  }
  const user = store.addUserAddress(targetEmail, cleanAddress);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ user });
});

app.get('/api/users', requireAnyPermission('users:manage', 'deliveries:assign'), (req: AuthedRequest, res) => {
  const roleParam = req.query.role ? (String(req.query.role) as RoleName) : undefined;
  if (!hasPermission(req.user!.role, 'users:manage')) {
    if (roleParam === 'DELIVERY_PARTNER') {
      res.json({ users: store.listUsers('DELIVERY_PARTNER') });
      return;
    }
    res.status(403).json({ error: 'Forbidden: Super Admin access required for full user management' });
    return;
  }
  res.json({ users: store.listUsers(roleParam) });
});

app.post('/api/users', requireAnyPermission('users:manage'), (req: AuthedRequest, res) => {
  const { name, email, password, role, storeLocation, phone } = req.body ?? {};
  if (!name || !email || !password || !role) {
    res.status(400).json({ error: 'Name, email, password, and role are required' });
    return;
  }
  const allowedRoles: RoleName[] = ['CUSTOMER', 'SUPER_ADMIN', 'STORE_MANAGER', 'DELIVERY_PARTNER'];
  if (!allowedRoles.includes(role)) {
    res.status(400).json({ error: 'Invalid role' });
    return;
  }
  const result = store.createManagedUser({
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    password: String(password),
    role,
    storeLocation: storeLocation ? String(storeLocation).trim() : undefined,
    phone: phone ? String(phone).trim() : undefined,
  });
  if ('error' in result) {
    res.status(409).json({ error: result.error });
    return;
  }
  store.insertAuditLog(`${req.user!.name} (${req.user!.role})`, `Created ${role} user ${result.email}`);
  res.status(201).json({ user: result });
});

app.patch('/api/users/:email/toggle', requireAnyPermission('users:manage'), (req: AuthedRequest, res) => {
  const targetEmail = decodeURIComponent(String(req.params.email)).toLowerCase();
  if (targetEmail === req.user!.email) {
    res.status(400).json({ error: 'Cannot deactivate your own Super Admin account' });
    return;
  }
  const updated = store.toggleUserActive(targetEmail);
  if (!updated) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  store.insertAuditLog(
    `${req.user!.name} (${req.user!.role})`,
    `${updated.active ? 'Activated' : 'Deactivated'} user ${updated.email}`
  );
  res.json({ user: updated });
});

app.get('/api/coupons', (_req, res) => {
  res.json({ coupons: store.listCoupons() });
});

app.post('/api/coupons', requireAnyPermission('coupons:manage'), (req: AuthedRequest, res) => {
  const { code, discountPct, minSubtotal } = req.body ?? {};
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode || !discountPct) {
    res.status(400).json({ error: 'Code and discountPct are required' });
    return;
  }
  const coupon = store.upsertCoupon({
    code: cleanCode,
    discountPct: Math.min(50, Math.max(1, Number(discountPct))),
    minSubtotal: Math.max(0, Number(minSubtotal) || 0),
    active: true,
    redemptions: 0,
  });
  store.insertAuditLog(`${req.user!.name} (${req.user!.role})`, `Created coupon ${cleanCode} (${coupon.discountPct}% off)`);
  res.status(201).json({ coupon });
});

app.get('/api/orders', requireAnyPermission('orders:manage_all', 'orders:read_own'), (req: AuthedRequest, res) => {
  const user = req.user!;
  if (hasPermission(user.role, 'orders:manage_all')) {
    const email = String(req.query.email || '').trim();
    res.json({ orders: store.listOrders(email || undefined) });
    return;
  }
  res.json({ orders: store.listOrders(user.email) });
});

app.post('/api/orders', (req: AuthedRequest, res) => {
  const authedUser = attachUser(req);
  const { customerName, customerEmail, paymentMethod, fulfillmentType, promoCode, items } = req.body ?? {};
  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Order must contain at least one item' });
    return;
  }

  const verifiedItems: OrderRecord['items'] = [];
  let subtotal = 0;

  for (const raw of items) {
    const prod = store.getProductById(String(raw.productId));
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
  const coupon = store
    .listCoupons()
    .find((c) => c.code === code && c.active && subtotal >= c.minSubtotal);
  const discount = coupon ? Math.round((subtotal * coupon.discountPct) / 100) : 0;

  const settings = store.getSettings();
  const discounted = subtotal - discount;
  const resolvedFulfillment = fulfillmentType === 'pickup' ? 'pickup' : 'delivery';
  const shipping =
    resolvedFulfillment === 'pickup' || discounted >= settings.freeShippingThreshold
      ? 0
      : settings.shippingFee;
  const total = discounted + shipping;

  const order: OrderRecord = {
    id: `7P-${Math.floor(100000 + Math.random() * 900000)}`,
    createdAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    customerName: String(customerName || authedUser?.name || 'Guest').trim(),
    customerEmail: String(authedUser?.email || customerEmail || 'guest@7primee.store')
      .trim()
      .toLowerCase(),
    paymentMethod: paymentMethod === 'Card' || paymentMethod === 'COD' ? paymentMethod : 'UPI',
    fulfillmentType: resolvedFulfillment,
    orderChannel: 'online',
    subtotal,
    discount,
    shipping,
    total,
    status: paymentMethod === 'COD' ? 'Order Placed' : 'Payment Confirmed',
    items: verifiedItems,
  };

  store.createOrderTransaction(order, coupon?.code);
  res.status(201).json({ order });
});

app.post('/api/pos/bills', requireAnyPermission('pos:manage'), (req: AuthedRequest, res) => {
  const { customerName, customerEmail, paymentMethod, items, promoCode } = req.body ?? {};
  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'POS bill must contain at least one item' });
    return;
  }

  const verifiedItems: OrderRecord['items'] = [];
  let subtotal = 0;

  for (const raw of items) {
    const prod = store.getProductById(String(raw.productId));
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
  const coupon = store
    .listCoupons()
    .find((c) => c.code === code && c.active && subtotal >= c.minSubtotal);
  const discount = coupon ? Math.round((subtotal * coupon.discountPct) / 100) : 0;
  const total = subtotal - discount;

  const order: OrderRecord = {
    id: `POS-${Math.floor(100000 + Math.random() * 900000)}`,
    createdAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    customerName: String(customerName || 'Walk-in Customer').trim(),
    customerEmail: String(customerEmail || 'walkin@7primee.store').trim().toLowerCase(),
    paymentMethod: paymentMethod === 'Card' || paymentMethod === 'Cash' ? paymentMethod : 'UPI',
    fulfillmentType: 'pickup',
    orderChannel: 'pos',
    subtotal,
    discount,
    shipping: 0,
    total,
    status: 'Delivered',
    items: verifiedItems,
  };

  store.createOrderTransaction(order, coupon?.code);
  store.insertAuditLog(
    `${req.user!.name} (${req.user!.role})`,
    `Generated POS bill ${order.id} (₹${order.total})`
  );
  res.status(201).json({ order });
});

app.patch('/api/orders/:id/status', requireAnyPermission('orders:manage_all'), (req: AuthedRequest, res) => {
  const existing = store.getOrderById(String(req.params.id));
  if (!existing) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }
  const requestedStatus = req.body?.status as OrderStatus | undefined;
  let nextStatus: OrderStatus;
  if (requestedStatus) {
    nextStatus = requestedStatus;
  } else {
    const idx = ORDER_STAGES.indexOf(existing.status);
    const nextIdx = idx === -1 ? 0 : Math.min(ORDER_STAGES.length - 1, idx + 1);
    nextStatus = ORDER_STAGES[nextIdx];
  }
  const updated = store.updateOrderStatus(existing.id, nextStatus);
  store.insertAuditLog(`${req.user!.name} (${req.user!.role})`, `Updated order ${existing.id} to ${nextStatus}`);
  res.json({ order: updated });
});

app.post('/api/orders/:id/cancel', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!;
  const existing = store.getOrderById(String(req.params.id));
  if (!existing) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }
  const isStaff = hasPermission(user.role, 'orders:manage_all');
  if (!isStaff && existing.customerEmail !== user.email) {
    res.status(403).json({ error: 'Cannot cancel another customer order' });
    return;
  }
  if (!isStaff && ['Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].includes(existing.status)) {
    res.status(400).json({ error: `Order cannot be cancelled in status ${existing.status}` });
    return;
  }
  const updated = store.updateOrderStatus(existing.id, 'Cancelled');
  store.insertAuditLog(`${user.name} (${user.role})`, `Cancelled order ${existing.id}`);
  res.json({ order: updated });
});

app.post('/api/orders/:id/return', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!;
  const existing = store.getOrderById(String(req.params.id));
  if (!existing) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }
  const isStaff = hasPermission(user.role, 'returns:manage');
  if (!isStaff && existing.customerEmail !== user.email) {
    res.status(403).json({ error: 'Cannot request return for another customer order' });
    return;
  }
  if (existing.status !== 'Delivered') {
    res.status(400).json({ error: 'Only delivered orders are eligible for return' });
    return;
  }
  const updated = store.updateOrderStatus(existing.id, 'Return Requested');
  store.insertAuditLog(`${user.name} (${user.role})`, `Requested return for order ${existing.id}`);
  res.json({ order: updated });
});

app.get('/api/deliveries', requireAnyPermission('deliveries:assign', 'deliveries:assigned_only'), (req: AuthedRequest, res) => {
  const user = req.user!;
  if (hasPermission(user.role, 'deliveries:assign')) {
    res.json({ deliveries: store.listDeliveries() });
    return;
  }
  res.json({ deliveries: store.listDeliveries(user.email) });
});

app.post('/api/deliveries/assign', requireAnyPermission('deliveries:assign'), (req: AuthedRequest, res) => {
  const { orderId, partnerEmail, deliveryAddress } = req.body ?? {};
  if (!orderId || !partnerEmail) {
    res.status(400).json({ error: 'orderId and partnerEmail are required' });
    return;
  }
  const order = store.getOrderById(String(orderId));
  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }
  const partner = store.getUserByEmail(String(partnerEmail).trim().toLowerCase());
  if (!partner || partner.role !== 'DELIVERY_PARTNER' || !partner.active) {
    res.status(400).json({ error: 'Valid active DELIVERY_PARTNER required' });
    return;
  }
  const customer = store.getUserByEmail(order.customerEmail);
  const resolvedAddress =
    String(deliveryAddress || '').trim() ||
    customer?.addresses[0] ||
    'Hyderabad Metro Delivery Zone';
  const assignment = store.assignDelivery({
    order,
    partner,
    deliveryAddress: resolvedAddress,
  });
  store.updateOrderStatus(order.id, 'Out for Delivery');
  store.insertAuditLog(
    `${req.user!.name} (${req.user!.role})`,
    `Assigned order ${order.id} to ${partner.name} (${partner.email})`
  );
  res.status(201).json({ delivery: assignment });
});

app.patch('/api/deliveries/:id', requireAnyPermission('deliveries:assigned_only', 'deliveries:assign'), (req: AuthedRequest, res) => {
  const user = req.user!;
  const { status, codCollected, proofNote, failureReason } = req.body ?? {};
  const allowedStatuses = ['Out for Delivery', 'Delivered', 'Failed'] as const;
  if (!allowedStatuses.includes(status)) {
    res.status(400).json({ error: 'Status must be Out for Delivery, Delivered, or Failed' });
    return;
  }
  if (status === 'Failed' && !String(failureReason || '').trim()) {
    res.status(400).json({ error: 'Failure reason is required when marking delivery as Failed' });
    return;
  }
  const isSupervisor = hasPermission(user.role, 'deliveries:assign');
  const deliveryId = String(req.params.id);
  const existing = store.listDeliveries().find((d) => d.id === deliveryId);
  if (!existing) {
    res.status(404).json({ error: 'Delivery assignment not found' });
    return;
  }
  if (!isSupervisor && existing.partnerEmail !== user.email) {
    res.status(403).json({ error: 'Forbidden: cannot update delivery assigned to another partner' });
    return;
  }
  const updated = store.updateDelivery(deliveryId, existing.partnerEmail, {
    status,
    codCollected: typeof codCollected === 'boolean' ? codCollected : undefined,
    proofNote: typeof proofNote === 'string' ? proofNote : undefined,
    failureReason: typeof failureReason === 'string' ? failureReason : undefined,
  });
  store.insertAuditLog(
    `${user.name} (${user.role})`,
    `Updated delivery ${existing.id} (${existing.orderId}) to ${status}`
  );
  res.json({ delivery: updated });
});

app.get('/api/tickets', requireAnyPermission('orders:manage_all', 'customers:manage'), (_req, res) => {
  res.json({ tickets: store.listTickets() });
});

app.post('/api/tickets', (req, res) => {
  const { name, email, topic, message } = req.body ?? {};
  if (!name || !email || !message) {
    res.status(400).json({ error: 'Name, email, and message are required' });
    return;
  }
  const ticket = store.insertTicket({
    id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
    name: String(name).trim(),
    email: String(email).trim(),
    topic: String(topic || 'Order Support'),
    message: String(message).trim(),
    status: 'Open',
    createdAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
  });
  res.status(201).json({ ticket });
});

app.get('/api/audit-logs', requireAnyPermission('audit:read'), (_req, res) => {
  res.json({ auditLogs: store.listAuditLogs() });
});

app.get('/api/settings', (_req, res) => {
  res.json({ settings: store.getSettings() });
});

app.patch('/api/settings', requireAnyPermission('settings:manage'), (req: AuthedRequest, res) => {
  const { storeName, freeShippingThreshold, shippingFee, supportEmail, pickupAddress } = req.body ?? {};
  const settings = store.updateSettings({
    storeName: typeof storeName === 'string' ? storeName : undefined,
    freeShippingThreshold: typeof freeShippingThreshold === 'number' ? freeShippingThreshold : undefined,
    shippingFee: typeof shippingFee === 'number' ? shippingFee : undefined,
    supportEmail: typeof supportEmail === 'string' ? supportEmail : undefined,
    pickupAddress: typeof pickupAddress === 'string' ? pickupAddress : undefined,
  });
  store.insertAuditLog(`${req.user!.name} (${req.user!.role})`, 'Updated global store settings');
  res.json({ settings });
});

app.post('/api/newsletter', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    res.status(400).json({ error: 'Valid email is required' });
    return;
  }
  store.addSubscriber(email);
  res.status(201).json({ subscribed: true, email });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`7 primee SQLite API server listening on http://localhost:${PORT}`);
  });
}
