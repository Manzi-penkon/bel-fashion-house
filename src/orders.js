// =========================
// ORDERS (manual payment flow)
// =========================
// Creates and stores orders for the manual payment checkout, and provides
// the lookups used by order tracking and the administrator page.
//
// IMPORTANT: orders are saved in this browser's localStorage. That is
// enough to demonstrate the checkout and tracking flows, but it is NOT
// secure production storage: orders live only on the customer's device,
// can be edited by the customer, and the shop owner cannot see them.
// A real backend (with an authenticated admin API) is required before
// this is used for real money. See the notes at the bottom of this file.
//
// Payment verification is never automatic. A new order starts at
// "Pending Payment"; submitting a transaction reference only moves it to
// "Payment Submitted". Only the administrator page (client-side demo, see
// AdminPage.jsx) may set "Payment Verified" / "Payment Failed".

import { DELIVERY_FEE, PAYMENT_METHOD_LABELS } from './payments';

export const ORDER_STATUS = {
  PENDING_PAYMENT: 'Pending Payment',
  PAYMENT_SUBMITTED: 'Payment Submitted',
  PAYMENT_VERIFIED: 'Payment Verified',
  PROCESSING: 'Processing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export const PAYMENT_STATUS = {
  PENDING: 'Pending Payment',
  SUBMITTED: 'Payment Submitted',
  VERIFIED: 'Payment Verified',
  FAILED: 'Payment Failed',
};

// The only status change a customer submission is allowed to make.
export const CUSTOMER_STATUS_TRANSITIONS = {
  [ORDER_STATUS.PENDING_PAYMENT]: ORDER_STATUS.PAYMENT_SUBMITTED,
};

// Customer-facing progress steps. "Order Placed" is the moment the order
// is created, which is stored as "Pending Payment".
export const ORDER_TIMELINE = [
  { status: ORDER_STATUS.PENDING_PAYMENT, label: 'Order Placed' },
  { status: ORDER_STATUS.PAYMENT_SUBMITTED, label: 'Payment Submitted' },
  { status: ORDER_STATUS.PAYMENT_VERIFIED, label: 'Payment Verified' },
  { status: ORDER_STATUS.PROCESSING, label: 'Processing' },
  { status: ORDER_STATUS.SHIPPED, label: 'Shipped' },
  { status: ORDER_STATUS.DELIVERED, label: 'Delivered' },
];

const STORAGE_KEY = 'bfh_orders_v1';

function readOrders() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeOrders(orders) {
  // Throws when storage is unavailable or full, so checkout can show an
  // error instead of silently losing the order.
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

export function getOrders() {
  return readOrders();
}

// Newest first, for the administrator list.
export function getOrdersSorted() {
  return readOrders().sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
}

export function getOrder(orderNumber) {
  const wanted = String(orderNumber ?? '').trim().toUpperCase();
  if (!wanted) return null;

  return (
    readOrders().find(
      (order) => String(order.orderNumber).toUpperCase() === wanted
    ) ?? null
  );
}

// Readable, sequential order numbers: BFH-2026-0001, BFH-2026-0002, ...
// The next number is derived from orders already stored for that year and
// checked against every existing order, so no duplicates are produced.
function generateOrderNumber(existingOrders) {
  const year = new Date().getFullYear();
  const prefix = `BFH-${year}-`;
  const taken = new Set(
    existingOrders.map((order) => String(order.orderNumber).toUpperCase())
  );

  let highest = 0;
  existingOrders.forEach((order) => {
    const match = String(order.orderNumber ?? '').match(
      new RegExp(`^BFH-${year}-(\\d+)$`, 'i')
    );
    if (match) highest = Math.max(highest, Number(match[1]));
  });

  let sequence = highest + 1;
  let orderNumber = `${prefix}${String(sequence).padStart(4, '0')}`;
  while (taken.has(orderNumber.toUpperCase())) {
    sequence += 1;
    orderNumber = `${prefix}${String(sequence).padStart(4, '0')}`;
  }

  return orderNumber;
}

export function summarizeItems(items) {
  return items.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category ?? '',
    price: item.price,
    quantity: item.quantity,
    image: item.image ?? null,
  }));
}

function orderAmounts(items) {
  const subtotal = items.reduce(
    (sum, item) => sum + (item.price || 0) * (item.quantity || 0),
    0
  );
  const deliveryFee = DELIVERY_FEE;
  return { subtotal, deliveryFee, total: subtotal + deliveryFee };
}

// Older orders (created before payment statuses existed) did not store a
// paymentStatus. Derive a sensible one from their order status instead of
// inventing a payment result: anything past "Payment Submitted" can only
// have been reached after an administrator verified the payment.
export function getPaymentStatus(order) {
  if (!order) return PAYMENT_STATUS.PENDING;
  if (order.paymentStatus) return order.paymentStatus;

  switch (order.status) {
    case ORDER_STATUS.PAYMENT_SUBMITTED:
      return PAYMENT_STATUS.SUBMITTED;
    case ORDER_STATUS.PAYMENT_VERIFIED:
    case ORDER_STATUS.PROCESSING:
    case ORDER_STATUS.SHIPPED:
    case ORDER_STATUS.DELIVERED:
      return PAYMENT_STATUS.VERIFIED;
    default:
      return PAYMENT_STATUS.PENDING;
  }
}

// Builder used by both checkout and the tracking/admin pages.
export function getOrderTimeline(order) {
  if (!order) return [];

  const reached = new Set([ORDER_STATUS.PENDING_PAYMENT]);
  (Array.isArray(order.history) ? order.history : []).forEach((entry) => {
    reached.add(entry.status);
  });
  reached.add(order.status);

  const highestIndex = ORDER_TIMELINE.reduce(
    (highest, entry, index) =>
      reached.has(entry.status) ? Math.max(highest, index) : highest,
    0
  );

  const cancelled = order.status === ORDER_STATUS.CANCELLED;
  const complete = order.status === ORDER_STATUS.DELIVERED;

  return ORDER_TIMELINE.map((entry, index) => {
    let state = 'upcoming';

    if (index < highestIndex || (index === highestIndex && (cancelled || complete))) {
      state = 'completed';
    } else if (index === highestIndex) {
      state = 'current';
    }

    return { ...entry, state };
  });
}

// Human-readable delivery state. This is derived from the real order
// status; no tracking number or delivery date is ever invented.
export function getDeliveryStatus(order) {
  switch (order?.status) {
    case ORDER_STATUS.PROCESSING:
      return 'Being prepared for delivery';
    case ORDER_STATUS.SHIPPED:
      return 'On the way';
    case ORDER_STATUS.DELIVERED:
      return 'Delivered';
    case ORDER_STATUS.CANCELLED:
      return 'Cancelled';
    default:
      return 'Waiting for payment confirmation';
  }
}

export function createOrder({ customer, items, paymentMethod }) {
  const existing = readOrders();
  const snapshot = summarizeItems(items);
  const amounts = orderAmounts(snapshot);
  const createdAt = new Date().toISOString();

  return {
    orderNumber: generateOrderNumber(existing),
    status: ORDER_STATUS.PENDING_PAYMENT,
    paymentStatus: PAYMENT_STATUS.PENDING,
    createdAt,
    customer,
    items: snapshot,
    paymentMethod,
    ...amounts,
    payment: { reference: '', receipt: null, submittedAt: null },
    delivery: { trackingNumber: '', estimatedDelivery: '' },
    history: [{ status: ORDER_STATUS.PENDING_PAYMENT, at: createdAt }],
  };
}

// Inserts or replaces an order (matched by order number).
export function saveOrder(order) {
  const orders = readOrders();
  const index = orders.findIndex(
    (entry) =>
      String(entry.orderNumber).toUpperCase() ===
      String(order.orderNumber).toUpperCase()
  );

  if (index === -1) {
    orders.push(order);
  } else {
    orders[index] = order;
  }

  writeOrders(orders);
  return order;
}

// Saves the payment reference / receipt and moves the order to
// "Payment Submitted". Nothing is ever marked as verified or paid here.
export function submitPayment(orderNumber, { reference, receipt }) {
  const order = getOrder(orderNumber);

  if (!order) {
    throw new Error('This order could not be found. Please start again.');
  }

  if (order.status !== ORDER_STATUS.PENDING_PAYMENT) {
    throw new Error(
      `This order is already "${order.status}" and cannot be submitted again.`
    );
  }

  const at = new Date().toISOString();
  const updated = {
    ...order,
    status: ORDER_STATUS.PAYMENT_SUBMITTED,
    paymentStatus: PAYMENT_STATUS.SUBMITTED,
    payment: {
      ...order.payment,
      reference: reference.trim(),
      receipt: receipt ?? null,
      submittedAt: at,
    },
    history: [
      ...order.history,
      { status: ORDER_STATUS.PAYMENT_SUBMITTED, at },
    ],
  };

  return saveOrder(updated);
}

function assertOrder(orderNumber) {
  const order = getOrder(orderNumber);
  if (!order) throw new Error('Order not found.');
  return order;
}

function assertStatus(status) {
  if (!Object.values(ORDER_STATUS).includes(status)) {
    throw new Error(`Unknown order status: ${status}`);
  }
}

// Reserved for the administrator page. It is intentionally not wired to
// any customer-facing control: this frontend has no authenticated server,
// so the gate on the admin page is a convenience, not real security.
export function setOrderStatus(orderNumber, status, note = '') {
  assertStatus(status);

  const order = assertOrder(orderNumber);
  const at = new Date().toISOString();

  const paymentStatus =
    status === ORDER_STATUS.PAYMENT_VERIFIED ||
    status === ORDER_STATUS.PROCESSING ||
    status === ORDER_STATUS.SHIPPED ||
    status === ORDER_STATUS.DELIVERED
      ? PAYMENT_STATUS.VERIFIED
      : getPaymentStatus(order);

  const updated = {
    ...order,
    status,
    paymentStatus,
    history: [...(order.history ?? []), { status, at, note }],
  };

  return saveOrder(updated);
}

// Administrator: confirm a manual payment after checking the transaction.
export function verifyOrderPayment(orderNumber, note = '') {
  const order = assertOrder(orderNumber);
  const at = new Date().toISOString();

  return saveOrder({
    ...order,
    status: ORDER_STATUS.PAYMENT_VERIFIED,
    paymentStatus: PAYMENT_STATUS.VERIFIED,
    payment: {
      ...order.payment,
      verified: true,
      verifiedAt: at,
    },
    history: [
      ...(order.history ?? []),
      { status: ORDER_STATUS.PAYMENT_VERIFIED, at, note },
    ],
  });
}

// Administrator: mark a manual payment as failed (e.g. reference invalid).
export function markPaymentFailed(orderNumber, note = '') {
  const order = assertOrder(orderNumber);
  const at = new Date().toISOString();

  return saveOrder({
    ...order,
    paymentStatus: PAYMENT_STATUS.FAILED,
    payment: {
      ...order.payment,
      verified: false,
      failedAt: at,
    },
    history: [
      ...(order.history ?? []),
      { status: order.status, at, note: note || 'Payment failed' },
    ],
  });
}

// Administrator: delivery information. Empty values are allowed and are
// displayed as "not provided" rather than being invented.
export function updateDeliveryInfo(
  orderNumber,
  { trackingNumber = '', estimatedDelivery = '' } = {}
) {
  const order = assertOrder(orderNumber);

  return saveOrder({
    ...order,
    delivery: {
      ...(order.delivery ?? {}),
      trackingNumber: trackingNumber.trim(),
      estimatedDelivery: estimatedDelivery.trim(),
    },
  });
}

function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

function normalizePhone(value) {
  return String(value ?? '').replace(/\D/g, '');
}

// Tracking lookup: the order number AND the email address or phone number
// on the order must match. Returns null for both "not found" and
// "details do not match" so the page cannot be used to probe orders.
export function findOrderForCustomer({ orderNumber, contact }) {
  const order = getOrder(orderNumber);
  if (!order) return null;

  const value = String(contact ?? '').trim();
  if (!value) return null;

  const email = normalizeEmail(order.customer?.email);
  const phone = normalizePhone(order.customer?.phone);
  const digits = normalizePhone(value);

  const matchesEmail = email !== '' && normalizeEmail(value) === email;
  const matchesPhone =
    phone.length >= 7 &&
    digits.length >= 7 &&
    (phone === digits || phone.endsWith(digits) || digits.endsWith(phone));

  return matchesEmail || matchesPhone ? order : null;
}

export function paymentMethodLabel(paymentMethod) {
  return PAYMENT_METHOD_LABELS[paymentMethod] ?? paymentMethod ?? '';
}

// =========================
// BACKEND REQUIREMENTS (not implemented here)
// =========================
// The frontend cannot securely provide these; they need a server:
// - Store orders in a shared database instead of localStorage.
// - Authenticate administrators and authorise verification/status calls.
// - Accept and store receipt uploads.
// - Generate order numbers atomically so concurrent checkouts cannot clash.
// - Recalculate totals server-side and never trust client-sent prices.
// - Rate-limit tracking lookups to slow down guess attempts.
