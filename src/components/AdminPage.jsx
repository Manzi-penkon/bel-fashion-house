import { useMemo, useState } from 'react';
import { formatPrice } from '../cart';
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  getOrdersSorted,
  getPaymentStatus,
  markPaymentFailed,
  paymentMethodLabel,
  setOrderStatus,
  updateDeliveryInfo,
  verifyOrderPayment,
} from '../orders';
import {
  ADMIN_ACCESS_CODE,
  endAdminSession,
  isAdminSessionValid,
  startAdminSession,
} from '../adminConfig';

// =========================
// ADMINISTRATOR ORDERS (#/admin)
// =========================
// There is no backend yet, so this page runs entirely in the browser and
// its passcode is a convenience gate, NOT real security. It is reachable
// only by URL (no public navigation link), but anyone who knows the passcode
// can open it and orders are read from this browser's localStorage only.
//
// A real deployment needs: server-side login with roles, an admin-only API
// for verification/status/delivery updates, and shared database storage.

const STATUS_OPTIONS = [
  ORDER_STATUS.PROCESSING,
  ORDER_STATUS.SHIPPED,
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.CANCELLED,
];

function AdminLogin({ onSuccess }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (code.trim() !== ADMIN_ACCESS_CODE) {
      setError('Incorrect access code.');
      return;
    }
    startAdminSession();
    onSuccess();
  };

  return (
    <section className="checkout admin-page">
      <div className="admin-login">
        <p className="section-label">STAFF ONLY</p>
        <h2>Administrator sign in</h2>
        <p className="admin-warning">
          This demo gate runs in the browser and is not secure. Real staff
          authentication must be done by a backend before this shop accepts
          live orders.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="admin-code">Access code</label>
            <input
              id="admin-code"
              type="password"
              autoComplete="current-password"
              value={code}
              onChange={(event) => {
                setCode(event.target.value);
                setError('');
              }}
            />
          </div>

          {error && (
            <p className="checkout-alert" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="checkout-button">
            SIGN IN
          </button>
        </form>
      </div>
    </section>
  );
}

function AdminOrderDetail({ order, onChanged }) {
  const [trackingNumber, setTrackingNumber] = useState(
    order.delivery?.trackingNumber ?? ''
  );
  const [estimatedDelivery, setEstimatedDelivery] = useState(
    order.delivery?.estimatedDelivery ?? ''
  );
  const [message, setMessage] = useState('');

  const paymentStatus = getPaymentStatus(order);

  const run = (action, successMessage) => {
    try {
      action();
      setMessage(successMessage);
      onChanged();
    } catch (error) {
      setMessage(error?.message || 'The change could not be saved.');
    }
  };

  return (
    <div className="admin-detail">
      <div className="admin-detail-head">
        <div>
          <h2>{order.orderNumber}</h2>
          <p className="admin-muted">
            {new Date(order.createdAt).toLocaleString('en-GB')}
          </p>
        </div>
        <div className="tracking-chips">
          <span className="status-chip">{paymentStatus}</span>
          <span className="status-chip solid">{order.status}</span>
        </div>
      </div>

      {message && (
        <p className="admin-message" role="status">
          {message}
        </p>
      )}

      <div className="tracking-columns">
        <div className="tracking-block">
          <h3>Customer</h3>
          <div className="review-details">
            <div className="review-row">
              <span>Name</span>
              <span>{order.customer.name}</span>
            </div>
            <div className="review-row">
              <span>Email</span>
              <span>{order.customer.email}</span>
            </div>
            <div className="review-row">
              <span>Phone</span>
              <span>{order.customer.phone}</span>
            </div>
            <div className="review-row">
              <span>Address</span>
              <span>
                {[order.customer.address, order.customer.city, order.customer.country]
                  .filter(Boolean)
                  .join(', ')}
              </span>
            </div>
          </div>
        </div>

        <div className="tracking-block">
          <h3>Payment</h3>
          <div className="review-details">
            <div className="review-row">
              <span>Method</span>
              <span>{paymentMethodLabel(order.paymentMethod)}</span>
            </div>
            <div className="review-row">
              <span>Reference</span>
              <span>{order.payment?.reference || 'Not submitted'}</span>
            </div>
            <div className="review-row">
              <span>Receipt</span>
              <span>{order.payment?.receipt?.name || 'Not attached'}</span>
            </div>
            <div className="review-row">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="checkout-button"
              disabled={paymentStatus === PAYMENT_STATUS.VERIFIED}
              onClick={() =>
                run(
                  () => verifyOrderPayment(order.orderNumber, 'Verified by admin'),
                  'Payment marked as verified.'
                )
              }
            >
              VERIFY PAYMENT
            </button>
            <button
              type="button"
              className="continue-button"
              disabled={paymentStatus === PAYMENT_STATUS.FAILED}
              onClick={() =>
                run(
                  () =>
                    markPaymentFailed(
                      order.orderNumber,
                      'Marked as failed by admin'
                    ),
                  'Payment marked as failed.'
                )
              }
            >
              MARK PAYMENT FAILED
            </button>
          </div>
        </div>
      </div>

      <div className="tracking-block">
        <h3>Ordered products</h3>
        <div className="summary-items">
          {order.items.map((item) => (
            <div className="summary-item" key={item.id}>
              <div className="summary-item-info">
                <h4>{item.name}</h4>
                <p>
                  {item.quantity} × {formatPrice(item.price)}
                </p>
              </div>
              <span className="summary-item-total">
                {formatPrice(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="summary-row summary-total">
          <span>TOTAL</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </div>

      <div className="tracking-columns">
        <div className="tracking-block">
          <h3>Order status</h3>
          <p className="admin-muted">
            Verification is manual. Moving the order to processing or later
            records the payment as verified.
          </p>
          <div className="admin-actions wrap">
            {STATUS_OPTIONS.map((status) => (
              <button
                key={status}
                type="button"
                className="continue-button"
                disabled={order.status === status}
                onClick={() =>
                  run(
                    () => setOrderStatus(order.orderNumber, status),
                    `Order status set to ${status}.`
                  )
                }
              >
                {status.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="tracking-block">
          <h3>Delivery</h3>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="admin-tracking">Tracking number</label>
              <input
                id="admin-tracking"
                type="text"
                value={trackingNumber}
                onChange={(event) => setTrackingNumber(event.target.value)}
                placeholder="Only if the courier provided one"
              />
            </div>
            <div className="form-field">
              <label htmlFor="admin-eta">Estimated delivery date</label>
              <input
                id="admin-eta"
                type="date"
                value={estimatedDelivery}
                onChange={(event) => setEstimatedDelivery(event.target.value)}
              />
            </div>
          </div>

          <button
            type="button"
            className="checkout-button"
            onClick={() =>
              run(
                () =>
                  updateDeliveryInfo(order.orderNumber, {
                    trackingNumber,
                    estimatedDelivery,
                  }),
                'Delivery information saved.'
              )
            }
          >
            SAVE DELIVERY INFO
          </button>

          <p className="admin-muted">
            Leave these blank unless the information is real. Customers see
            "not provided yet" instead of an invented tracking number or date.
          </p>
        </div>
      </div>
    </div>
  );
}

function AdminPage() {
  const [signedIn, setSignedIn] = useState(isAdminSessionValid);
  const [orders, setOrders] = useState(() => getOrdersSorted());
  const [query, setQuery] = useState('');
  const [selectedNumber, setSelectedNumber] = useState('');

  const refresh = () => setOrders(getOrdersSorted());

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return orders;

    return orders.filter((order) =>
      [order.orderNumber, order.customer?.name, order.customer?.email, order.customer?.phone]
        .join(' ')
        .toLowerCase()
        .includes(value)
    );
  }, [orders, query]);

  const selected =
    orders.find((order) => order.orderNumber === selectedNumber) ?? null;

  if (!signedIn) {
    return (
      <AdminLogin
        onSuccess={() => {
          refresh();
          setSignedIn(true);
        }}
      />
    );
  }

  return (
    <>
      <section className="category-hero">
        <p className="section-label">BEL FASHION HOUSE</p>
        <h1>Order Management</h1>
        <p className="category-tagline">
          Verify manual payments, update orders and add delivery details.
        </p>
      </section>

      <section className="checkout admin-page">
        <div className="admin-warning">
          <strong>Local demo only.</strong> These orders are stored in this
          browser, not on a server. The passcode gate is not real security.
          A backend with staff authentication is required for production use.
        </div>

        <div className="admin-toolbar">
          <div className="form-field">
            <label htmlFor="admin-search">Search orders</label>
            <input
              id="admin-search"
              type="search"
              placeholder="Order number, name, email or phone"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <button
            type="button"
            className="continue-button"
            onClick={() => {
              endAdminSession();
              setSignedIn(false);
              setSelectedNumber('');
            }}
          >
            SIGN OUT
          </button>
        </div>

        <div className="admin-layout">
          <div className="admin-list">
            <p className="admin-muted">
              {filtered.length} {filtered.length === 1 ? 'order' : 'orders'}
            </p>

            {filtered.length === 0 ? (
              <p className="admin-empty">
                No orders found. Orders placed in this browser will appear here.
              </p>
            ) : (
              <ul>
                {filtered.map((order) => {
                  const payment = getPaymentStatus(order);
                  return (
                    <li key={order.orderNumber}>
                      <button
                        type="button"
                        className={`admin-order-button${
                          order.orderNumber === selectedNumber ? ' active' : ''
                        }`}
                        onClick={() => setSelectedNumber(order.orderNumber)}
                      >
                        <span className="admin-order-number">
                          {order.orderNumber}
                        </span>
                        <span className="admin-order-meta">
                          {order.customer.name} · {formatPrice(order.total)}
                        </span>
                        <span className="admin-order-statuses">
                          <span className="status-chip">{payment}</span>
                          <span className="status-chip solid">
                            {order.status}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="admin-panel">
            {selected ? (
              <AdminOrderDetail
                key={selected.orderNumber}
                order={selected}
                onChanged={refresh}
              />
            ) : (
              <p className="admin-empty">
                Select an order to view its details.
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export default AdminPage;
