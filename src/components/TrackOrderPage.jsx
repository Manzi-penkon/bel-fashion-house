import { useState } from 'react';
import { formatPrice } from '../cart';
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  findOrderForCustomer,
  getDeliveryStatus,
  getOrderTimeline,
  getPaymentStatus,
  paymentMethodLabel,
} from '../orders';
import ProductImage from './ProductImage';

// =========================
// TRACK MY ORDER (#/track)
// =========================
// Customers must supply the order number AND the email address or phone
// number on the order. Both a missing order and a wrong contact show the
// same message, so this page cannot be used to enumerate orders.
//
// This reads orders from this browser's localStorage (no backend yet), so
// tracking only works on the device where the order was placed.

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function StatusChip({ label, tone = '' }) {
  return <span className={`status-chip${tone ? ` ${tone}` : ''}`}>{label}</span>;
}

function OrderTimeline({ order }) {
  const steps = getOrderTimeline(order);

  return (
    <>
      <ol className="order-timeline" aria-label="Order progress">
        {steps.map((step) => (
          <li key={step.status} className={`timeline-step ${step.state}`}>
            <span className="timeline-marker" aria-hidden="true">
              {step.state === 'completed' ? '✓' : ''}
            </span>
            <span className="timeline-label">{step.label}</span>
          </li>
        ))}
      </ol>

      {order.status === ORDER_STATUS.CANCELLED && (
        <p className="checkout-alert" role="status">
          This order was cancelled. Contact BEL FASHION HOUSE if you have
          already paid.
        </p>
      )}

      {getPaymentStatus(order) === PAYMENT_STATUS.FAILED && (
        <p className="checkout-alert" role="alert">
          The payment for this order could not be verified. Please contact
          BEL FASHION HOUSE before paying again.
        </p>
      )}
    </>
  );
}

function OrderResult({ order }) {
  const paymentStatus = getPaymentStatus(order);
  const delivery = order.delivery ?? {};
  const created = formatDate(order.createdAt);

  return (
    <div className="tracking-result">
      <div className="tracking-result-head">
        <div>
          <p className="section-label">ORDER FOUND</p>
          <h2>{order.orderNumber}</h2>
          {created && <p className="tracking-date">Placed on {created}</p>}
        </div>
        <div className="tracking-chips">
          <StatusChip label={paymentStatus} />
          <StatusChip label={order.status} tone="solid" />
        </div>
      </div>

      <OrderTimeline order={order} />

      <div className="tracking-columns">
        <div className="tracking-block">
          <h3>Customer information</h3>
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
              <span>Delivery address</span>
              <span>
                {[order.customer.address, order.customer.city, order.customer.country]
                  .filter(Boolean)
                  .join(', ')}
              </span>
            </div>
          </div>
        </div>

        <div className="tracking-block">
          <h3>Payment &amp; delivery</h3>
          <div className="review-details">
            <div className="review-row">
              <span>Payment method</span>
              <span>{paymentMethodLabel(order.paymentMethod)}</span>
            </div>
            <div className="review-row">
              <span>Payment status</span>
              <span>{paymentStatus}</span>
            </div>
            <div className="review-row">
              <span>Delivery status</span>
              <span>{getDeliveryStatus(order)}</span>
            </div>
            <div className="review-row">
              <span>Tracking number</span>
              <span>
                {delivery.trackingNumber || 'Not provided yet'}
              </span>
            </div>
            {delivery.estimatedDelivery && (
              <div className="review-row">
                <span>Estimated delivery</span>
                <span>
                  {formatDate(delivery.estimatedDelivery) ||
                    delivery.estimatedDelivery}
                </span>
              </div>
            )}
            <div className="review-row">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>

          {!delivery.estimatedDelivery && (
            <p className="tracking-note">
              An estimated delivery date will appear here once it is provided
              by BEL FASHION HOUSE. We do not guess delivery dates.
            </p>
          )}
        </div>
      </div>

      <div className="tracking-block">
        <h3>Ordered products</h3>
        <div className="summary-items">
          {order.items.map((item) => (
            <div className="summary-item" key={item.id}>
              <div className="summary-item-image">
                <ProductImage src={item.image} alt={item.name} />
              </div>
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
    </div>
  );
}

function TrackOrderPage({ initialOrderNumber = '' }) {
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!orderNumber.trim() || !contact.trim()) {
      setError('Enter your order number and the email or phone used on the order.');
      return;
    }

    const found = findOrderForCustomer({ orderNumber, contact });

    if (!found) {
      setOrder(null);
      setError(
        'No order matches those details. Check the order number and use the same email address or phone number you entered at checkout.'
      );
      return;
    }

    setOrder(found);
  };

  return (
    <>
      <section className="category-hero">
        <p className="section-label">BEL FASHION HOUSE</p>
        <h1>Track My Order</h1>
        <p className="category-tagline">
          Enter your order number and the contact details you used at checkout.
        </p>
      </section>

      <section className="checkout tracking-page">
        <div className="tracking-panel">
          <form className="tracking-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="track-order-number">Order number</label>
                <input
                  id="track-order-number"
                  type="text"
                  placeholder="BFH-2026-0001"
                  autoComplete="off"
                  value={orderNumber}
                  onChange={(event) => {
                    setOrderNumber(event.target.value);
                    setError('');
                  }}
                />
              </div>

              <div className="form-field">
                <label htmlFor="track-contact">
                  Email or phone number
                </label>
                <input
                  id="track-contact"
                  type="text"
                  placeholder="The email or phone used on the order"
                  autoComplete="email"
                  value={contact}
                  onChange={(event) => {
                    setContact(event.target.value);
                    setError('');
                  }}
                />
              </div>
            </div>

            {error && (
              <p className="checkout-alert" role="alert">
                {error}
              </p>
            )}

            <div className="checkout-actions">
              <button type="submit" className="checkout-button">
                TRACK MY ORDER
              </button>
            </div>
          </form>

          <div className="tracking-privacy">
            <p className="section-label">YOUR PRIVACY</p>
            <p>
              Order details are only shown when the order number and contact
              details both match. This website never asks for your bank
              password, Mobile Money PIN, OTP or card security code.
            </p>
          </div>
        </div>

        {order && <OrderResult order={order} />}
      </section>
    </>
  );
}

export default TrackOrderPage;
