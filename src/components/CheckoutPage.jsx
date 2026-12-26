import { useState } from 'react';
import { cartTotals, formatPrice } from '../cart';
import {
  BANK_TRANSFER,
  DELIVERY_FEE,
  MOBILE_MONEY,
  PAYMENT_METHOD_LABELS,
} from '../payments';
import {
  ORDER_STATUS,
  createOrder,
  getDeliveryStatus,
  getPaymentStatus,
  paymentMethodLabel,
  saveOrder,
  submitPayment,
  summarizeItems,
} from '../orders';
import ProductImage from './ProductImage';

// =========================
// CHECKOUT PAGE (#/checkout)
// =========================
// Manual payment checkout:
// 1. Customer details + payment method (Bank Transfer or Mobile Money).
// 2. Payment instructions with copy buttons, then a confirmation form
//    where the customer submits the transaction reference (and an
//    optional receipt).
// 3. Success screen — the order is saved as "Payment Submitted", never
//    as paid. An administrator verifies the payment later.
//
// No card numbers, PINs, passwords or OTPs are ever requested or stored.

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  country: '',
};

const PAYMENT_OPTIONS = [
  {
    id: 'bank',
    label: PAYMENT_METHOD_LABELS.bank,
    description: 'Transfer the exact order total to our bank account.',
  },
  {
    id: 'momo',
    label: PAYMENT_METHOD_LABELS.momo,
    description: 'Pay with the BEL FASHION HOUSE Mobile Money code.',
  },
];

const STEP_LABELS = ['Your details', 'Payment', 'Confirmation'];

const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;
const RECEIPT_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];

function validateDetails(form) {
  const errors = {};

  if (!form.name.trim()) errors.name = 'Please enter your full name.';

  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!form.phone.trim()) {
    errors.phone = 'Please enter a phone number.';
  } else if (form.phone.replace(/\D/g, '').length < 7) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!form.address.trim()) {
    errors.address = 'Please enter a street address.';
  }

  if (!form.city.trim()) errors.city = 'Please enter a city or district.';

  if (!form.country.trim()) errors.country = 'Please enter a country.';

  return errors;
}

function validateReceipt(file) {
  if (!file) return '';
  if (!RECEIPT_TYPES.includes(file.type)) {
    return 'Upload a JPG, PNG, WEBP or PDF file.';
  }
  if (file.size > MAX_RECEIPT_BYTES) {
    return 'The receipt must be 5 MB or smaller.';
  }
  return '';
}

async function copyToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy method */
  }

  try {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(field);
    return copied;
  } catch {
    return false;
  }
}

function CopyButton({ value, copied, onCopy, label }) {
  return (
    <button
      type="button"
      className={`copy-button${copied ? ' copied' : ''}`}
      onClick={() => onCopy(value)}
      aria-label={`Copy ${label}`}
    >
      {copied ? 'COPIED ✓' : 'COPY'}
    </button>
  );
}

function StepIndicator({ current }) {
  return (
    <ol className="checkout-steps" aria-label="Checkout progress">
      {STEP_LABELS.map((label, index) => {
        const number = index + 1;
        const state =
          number < current ? 'done' : number === current ? 'active' : '';

        return (
          <li key={label} className={`checkout-step ${state}`}>
            <span className="checkout-step-number" aria-hidden="true">
              {number < current ? '✓' : number}
            </span>
            <span className="checkout-step-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function CheckoutPage({ items, onContinueShopping, onOrderPlaced }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('');
  const [step, setStep] = useState('details');

  const [order, setOrder] = useState(null);
  const [reference, setReference] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [paymentErrors, setPaymentErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [copiedField, setCopiedField] = useState('');
  const [copyNotice, setCopyNotice] = useState('');

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleCopy = async (field, value) => {
    const copied = await copyToClipboard(value);

    setCopiedField(copied ? field : '');
    setCopyNotice(
      copied
        ? 'Copied to clipboard.'
        : 'Could not copy automatically — please select the number and copy it manually.'
    );

    window.setTimeout(() => {
      setCopiedField((current) => (current === field ? '' : current));
      setCopyNotice('');
    }, 2600);
  };

  /* ---------- STEP 1: DETAILS + PAYMENT METHOD ---------- */
  const handleDetailsSubmit = (event) => {
    event.preventDefault();
    setSubmitError('');

    if (items.length === 0) {
      setSubmitError('Your cart is empty. Add products before checking out.');
      return;
    }

    const nextErrors = validateDetails(form);
    if (!paymentMethod) {
      nextErrors.paymentMethod = 'Please choose a payment method.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const customer = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      country: form.country.trim(),
    };

    const cartSnapshot = summarizeItems(items);
    const subtotal = cartTotals(items).subtotal;

    try {
      let nextOrder;

      if (order) {
        // Editing details before the payment was submitted keeps the same
        // order number and refreshes the details and totals.
        nextOrder = {
          ...order,
          customer,
          items: cartSnapshot,
          paymentMethod,
          subtotal,
          deliveryFee: DELIVERY_FEE,
          total: subtotal + DELIVERY_FEE,
          updatedAt: new Date().toISOString(),
        };
        saveOrder(nextOrder);
      } else {
        nextOrder = createOrder({ customer, items, paymentMethod });
        saveOrder(nextOrder);
      }

      setOrder(nextOrder);
      setStep('payment');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSubmitError(
        'Your order could not be saved in this browser. Please check that ' +
          'storage is available and try again, or contact support.'
      );
    }
  };

  /* ---------- STEP 2: PAYMENT CONFIRMATION ---------- */
  const handlePaymentSubmit = async (event) => {
    event.preventDefault();
    if (!order) return;

    const nextErrors = {};
    if (reference.trim().length < 4) {
      nextErrors.reference =
        'Enter the transaction ID or payment reference from your payment (at least 4 characters).';
    }

    const receiptError = validateReceipt(receipt);
    if (receiptError) nextErrors.receipt = receiptError;

    setPaymentErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      // Keep the loading state visible while the order is written.
      await new Promise((resolve) => window.setTimeout(resolve, 450));

      const receiptInfo = receipt
        ? { name: receipt.name, size: receipt.size, type: receipt.type }
        : null;

      const updated = submitPayment(order.orderNumber, {
        reference,
        receipt: receiptInfo,
      });

      setSubmittedOrder(updated);
      setStep('confirmation');
      onOrderPlaced?.(); // cart is cleared only after the order is saved
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setSubmitError(
        error?.message ||
          'Your payment details could not be saved. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------- SUMMARY VALUES ---------- */
  const activeOrder = submittedOrder ?? order;
  const rawTotals = cartTotals(items);

  const summaryItems = activeOrder ? activeOrder.items : items;
  const summaryQuantity = activeOrder
    ? activeOrder.items.reduce((sum, item) => sum + item.quantity, 0)
    : rawTotals.quantity;
  const summarySubtotal = activeOrder
    ? activeOrder.subtotal
    : rawTotals.subtotal;
  const summaryDelivery = activeOrder
    ? activeOrder.deliveryFee
    : DELIVERY_FEE;
  const summaryTotal = activeOrder
    ? activeOrder.total
    : summarySubtotal + summaryDelivery;

  /* ---------- EMPTY CART ---------- */
  if (!submittedOrder && items.length === 0) {
    return (
      <>
        <section className="category-hero">
          <p className="section-label">BEL FASHION HOUSE</p>
          <h1>Checkout</h1>
          <p className="category-tagline">Complete your order in a few steps.</p>
        </section>

        <section className="checkout">
          <div className="checkout-empty">
            <span className="cart-empty-icon">🛒</span>
            <h2>Your cart is empty</h2>
            <p>Add the products you want before going to checkout.</p>
            <button
              type="button"
              className="shop-button"
              onClick={onContinueShopping}
            >
              START SHOPPING
            </button>
          </div>
        </section>
      </>
    );
  }

  const currentStep = submittedOrder ? 3 : step === 'payment' ? 2 : 1;

  return (
    <>
      <section className="category-hero">
        <p className="section-label">BEL FASHION HOUSE</p>
        <h1>Checkout</h1>
        <p className="category-tagline">
          Style. Quality. You. — pay by bank transfer or Mobile Money.
        </p>
      </section>

      <section className="checkout">
        <StepIndicator current={currentStep} />

        <div className="checkout-grid">
          <div className="checkout-panel">
            {/* ================= SUCCESS ================= */}
            {submittedOrder ? (
              <div className="checkout-success">
                <span className="review-check" aria-hidden="true">
                  ✓
                </span>

                <h2>Thank you, {submittedOrder.customer.name}</h2>

                <p className="success-message">
                  Your order has been submitted. Your payment will be
                  verified before your order is confirmed.
                </p>

                <div className="review-details">
                  <div className="review-row">
                    <span>Order number</span>
                    <span>{submittedOrder.orderNumber}</span>
                  </div>
                  <div className="review-row">
                    <span>Payment method</span>
                    <span>
                      {paymentMethodLabel(submittedOrder.paymentMethod)}
                    </span>
                  </div>
                  <div className="review-row">
                    <span>Reference</span>
                    <span>{submittedOrder.payment.reference}</span>
                  </div>
                  <div className="review-row">
                    <span>Payment status</span>
                    <span>{getPaymentStatus(submittedOrder)}</span>
                  </div>
                  <div className="review-row">
                    <span>Order status</span>
                    <span className="status-chip">
                      {submittedOrder.status}
                    </span>
                  </div>
                  <div className="review-row">
                    <span>Total</span>
                    <span>{formatPrice(submittedOrder.total)}</span>
                  </div>
                </div>

                <div className="review-details confirmation-customer">
                  <div className="review-row">
                    <span>Customer</span>
                    <span>{submittedOrder.customer.name}</span>
                  </div>
                  <div className="review-row">
                    <span>Email</span>
                    <span>{submittedOrder.customer.email}</span>
                  </div>
                  <div className="review-row">
                    <span>Phone</span>
                    <span>{submittedOrder.customer.phone}</span>
                  </div>
                  <div className="review-row">
                    <span>Delivery address</span>
                    <span>
                      {[
                        submittedOrder.customer.address,
                        submittedOrder.customer.city,
                        submittedOrder.customer.country,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </span>
                  </div>
                  <div className="review-row">
                    <span>Delivery status</span>
                    <span>{getDeliveryStatus(submittedOrder)}</span>
                  </div>
                </div>

                <div className="payment-pending">
                  <h3>Payment not yet verified</h3>
                  <p>
                    We have received your payment reference, but we have not
                    confirmed the payment. Keep your order number and
                    transaction reference — our team will verify the payment
                    and contact you at {submittedOrder.customer.phone}.
                  </p>
                </div>

                {submittedOrder.payment.receipt && (
                  <p className="receipt-note">
                    Receipt attached: {submittedOrder.payment.receipt.name}
                  </p>
                )}

                <div className="review-actions">
                  <a
                    className="shop-button"
                    href={`#/track?order=${encodeURIComponent(
                      submittedOrder.orderNumber
                    )}`}
                  >
                    TRACK THIS ORDER
                  </a>
                  <button
                    type="button"
                    className="continue-button"
                    onClick={onContinueShopping}
                  >
                    CONTINUE SHOPPING
                  </button>
                </div>
              </div>
            ) : step === 'payment' ? (
              /* ================= STEP 2: PAYMENT ================= */
              <div className="checkout-payment">
                <h2>
                  2. Pay with {paymentMethodLabel(paymentMethod)}
                </h2>

                <div className="payment-amount">
                  <span>Exact amount to pay</span>
                  <strong>{formatPrice(order.total)}</strong>
                </div>

                {paymentMethod === 'bank' ? (
                  <>
                    <div className="payment-details">
                      <h3>Bank transfer details</h3>

                      <div className="payment-detail-row">
                        <span className="payment-detail-label">Bank name</span>
                        {BANK_TRANSFER.bankName ? (
                          <span className="payment-detail-value">
                            {BANK_TRANSFER.bankName}
                          </span>
                        ) : (
                          <span className="payment-detail-missing">
                            Not added yet
                          </span>
                        )}
                      </div>

                      <div className="payment-detail-row">
                        <span className="payment-detail-label">
                          Account holder
                        </span>
                        {BANK_TRANSFER.accountHolder ? (
                          <span className="payment-detail-value">
                            {BANK_TRANSFER.accountHolder}
                          </span>
                        ) : (
                          <span className="payment-detail-missing">
                            Not added yet
                          </span>
                        )}
                      </div>

                      <div className="payment-detail-row">
                        <span className="payment-detail-label">
                          Account number
                        </span>
                        <span className="payment-detail-value payment-code">
                          {BANK_TRANSFER.accountNumber}
                          <CopyButton
                            value={BANK_TRANSFER.accountNumber}
                            copied={copiedField === 'bank'}
                            onCopy={(value) => handleCopy('bank', value)}
                            label="bank account number"
                          />
                        </span>
                      </div>

                      {copyNotice && (
                        <p className="copy-feedback" role="status">
                          {copyNotice}
                        </p>
                      )}

                      {(!BANK_TRANSFER.bankName ||
                        !BANK_TRANSFER.accountHolder) && (
                        <p className="payment-detail-hint">
                          The bank name and account holder are not published
                          yet. Please confirm them with BEL FASHION HOUSE
                          before transferring — you can update them in{' '}
                          <code>src/payments.js</code>.
                        </p>
                      )}
                    </div>

                    <ol className="payment-instructions">
                      <li>Copy the account number above.</li>
                      <li>Open your banking application.</li>
                      <li>
                        Transfer exactly {formatPrice(order.total)} and use{' '}
                        <strong>{order.orderNumber}</strong> as the payment
                        reference.
                      </li>
                      <li>Keep the transaction reference or receipt.</li>
                      <li>
                        Return to this page and submit the payment reference
                        below.
                      </li>
                    </ol>
                  </>
                ) : (
                  <>
                    <div className="payment-details">
                      <h3>Mobile Money details</h3>

                      <div className="payment-detail-row">
                        <span className="payment-detail-label">
                          MoMo provider
                        </span>
                        {MOBILE_MONEY.provider ? (
                          <span className="payment-detail-value">
                            {MOBILE_MONEY.provider}
                          </span>
                        ) : (
                          <span className="payment-detail-missing">
                            Not added yet
                          </span>
                        )}
                      </div>

                      <div className="payment-detail-row">
                        <span className="payment-detail-label">
                          Payment code
                        </span>
                        <span className="payment-detail-value payment-code">
                          {MOBILE_MONEY.paymentCode}
                          <CopyButton
                            value={MOBILE_MONEY.paymentCode}
                            copied={copiedField === 'momo'}
                            onCopy={(value) => handleCopy('momo', value)}
                            label="Mobile Money payment code"
                          />
                        </span>
                      </div>

                      {copyNotice && (
                        <p className="copy-feedback" role="status">
                          {copyNotice}
                        </p>
                      )}

                      {!MOBILE_MONEY.provider && (
                        <p className="payment-detail-hint">
                          The Mobile Money provider is not published yet.
                          Please confirm which service to use with BEL FASHION
                          HOUSE — you can update it in{' '}
                          <code>src/payments.js</code>.
                        </p>
                      )}
                    </div>

                    <ol className="payment-instructions">
                      <li>Copy the MoMo payment code above.</li>
                      <li>
                        Complete the payment using the appropriate Mobile
                        Money service.
                      </li>
                      <li>
                        Pay exactly {formatPrice(order.total)} and keep the
                        transaction ID sent by your provider.
                      </li>
                      <li>
                        Enter that transaction ID or reference in the form
                        below.
                      </li>
                      <li>Submit the order for payment verification.</li>
                    </ol>
                  </>
                )}

                <p className="payment-security">
                  <strong>Never share your PIN.</strong> BEL FASHION HOUSE
                  will never ask for your Mobile Money PIN, bank password,
                  one-time code (OTP) or card security code. This website
                  does not collect them.
                </p>

                <form
                  className="payment-confirm-form"
                  onSubmit={handlePaymentSubmit}
                  noValidate
                >
                  <h3>3. Confirm your payment</h3>
                  <p className="payment-confirm-note">
                    Submitting this form does not confirm your payment. Your
                    order stays <strong>{ORDER_STATUS.PENDING_PAYMENT}</strong>{' '}
                    until we verify it.
                  </p>

                  <div className="form-grid">
                    <div className="form-field">
                      <label htmlFor="checkout-order-number">
                        Order number
                      </label>
                      <input
                        id="checkout-order-number"
                        type="text"
                        value={order.orderNumber}
                        readOnly
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="checkout-payment-method">
                        Payment method
                      </label>
                      <input
                        id="checkout-payment-method"
                        type="text"
                        value={paymentMethodLabel(paymentMethod)}
                        readOnly
                      />
                    </div>

                    <div className="form-field full">
                      <label htmlFor="checkout-reference">
                        Transaction ID / payment reference
                      </label>
                      <input
                        id="checkout-reference"
                        type="text"
                        placeholder="e.g. bank transaction reference or MoMo transaction ID"
                        value={reference}
                        className={paymentErrors.reference ? 'invalid' : ''}
                        onChange={(event) => {
                          setReference(event.target.value);
                          setPaymentErrors((current) => ({
                            ...current,
                            reference: undefined,
                          }));
                        }}
                      />
                      {paymentErrors.reference && (
                        <span className="field-error">
                          {paymentErrors.reference}
                        </span>
                      )}
                    </div>

                    <div className="form-field full">
                      <label htmlFor="checkout-receipt">
                        Payment receipt (optional)
                      </label>
                      <input
                        id="checkout-receipt"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        className={paymentErrors.receipt ? 'invalid' : ''}
                        onChange={(event) => {
                          const file = event.target.files?.[0] ?? null;
                          setReceipt(file);
                          setPaymentErrors((current) => ({
                            ...current,
                            receipt: validateReceipt(file) || undefined,
                          }));
                        }}
                      />
                      <span className="field-hint">
                        JPG, PNG, WEBP or PDF, up to 5 MB. Never upload a photo
                        of your PIN or bank password.
                      </span>
                      {paymentErrors.receipt && (
                        <span className="field-error">
                          {paymentErrors.receipt}
                        </span>
                      )}
                    </div>
                  </div>

                  {submitError && (
                    <p className="checkout-alert" role="alert">
                      {submitError}
                    </p>
                  )}

                  <div className="checkout-actions">
                    <button
                      type="submit"
                      className="checkout-button"
                      disabled={submitting}
                    >
                      {submitting
                        ? 'SUBMITTING…'
                        : 'SUBMIT PAYMENT FOR VERIFICATION'}
                    </button>

                    <button
                      type="button"
                      className="continue-button"
                      disabled={submitting}
                      onClick={() => {
                        setStep('details');
                        setSubmitError('');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      EDIT MY DETAILS
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              /* ================= STEP 1: DETAILS ================= */
              <form
                className="checkout-form"
                onSubmit={handleDetailsSubmit}
                noValidate
              >
                <h2>1. Contact &amp; delivery</h2>

                <div className="form-grid">
                  <div className="form-field full">
                    <label htmlFor="checkout-name">Full name</label>
                    <input
                      id="checkout-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Your full name"
                      value={form.name}
                      className={errors.name ? 'invalid' : ''}
                      onChange={(event) =>
                        updateField('name', event.target.value)
                      }
                    />
                    {errors.name && (
                      <span className="field-error">{errors.name}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="checkout-email">Email</label>
                    <input
                      id="checkout-email"
                      type="email"
                      autoComplete="email"
                      placeholder="name@example.com"
                      value={form.email}
                      className={errors.email ? 'invalid' : ''}
                      onChange={(event) =>
                        updateField('email', event.target.value)
                      }
                    />
                    {errors.email && (
                      <span className="field-error">{errors.email}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="checkout-phone">Phone</label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="Your phone number"
                      value={form.phone}
                      className={errors.phone ? 'invalid' : ''}
                      onChange={(event) =>
                        updateField('phone', event.target.value)
                      }
                    />
                    {errors.phone && (
                      <span className="field-error">{errors.phone}</span>
                    )}
                  </div>

                  <div className="form-field full">
                    <label htmlFor="checkout-address">Delivery address</label>
                    <input
                      id="checkout-address"
                      type="text"
                      autoComplete="street-address"
                      placeholder="Street and house number"
                      value={form.address}
                      className={errors.address ? 'invalid' : ''}
                      onChange={(event) =>
                        updateField('address', event.target.value)
                      }
                    />
                    {errors.address && (
                      <span className="field-error">{errors.address}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="checkout-city">City</label>
                    <input
                      id="checkout-city"
                      type="text"
                      autoComplete="address-level2"
                      placeholder="City or district"
                      value={form.city}
                      className={errors.city ? 'invalid' : ''}
                      onChange={(event) =>
                        updateField('city', event.target.value)
                      }
                    />
                    {errors.city && (
                      <span className="field-error">{errors.city}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="checkout-country">Country</label>
                    <input
                      id="checkout-country"
                      type="text"
                      autoComplete="country-name"
                      placeholder="Country"
                      value={form.country}
                      className={errors.country ? 'invalid' : ''}
                      onChange={(event) =>
                        updateField('country', event.target.value)
                      }
                    />
                    {errors.country && (
                      <span className="field-error">{errors.country}</span>
                    )}
                  </div>
                </div>

                <div className="checkout-block">
                  <h2>2. Payment method</h2>

                  <div
                    className="payment-methods"
                    role="radiogroup"
                    aria-label="Payment method"
                  >
                    {PAYMENT_OPTIONS.map((option) => (
                      <label
                        key={option.id}
                        className={`payment-method${
                          paymentMethod === option.id ? ' selected' : ''
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment-method"
                          value={option.id}
                          checked={paymentMethod === option.id}
                          onChange={() => {
                            setPaymentMethod(option.id);
                            setErrors((current) => ({
                              ...current,
                              paymentMethod: undefined,
                            }));
                          }}
                        />
                        <span className="payment-method-body">
                          <span className="payment-method-label">
                            {option.label}
                          </span>
                          <span className="payment-method-description">
                            {option.description}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>

                  {errors.paymentMethod && (
                    <span className="field-error">{errors.paymentMethod}</span>
                  )}

                  <p className="payment-note">
                    This is a manual payment system. The next step shows the
                    bank account number or MoMo payment code. After you pay,
                    you submit your transaction reference and the order is
                    marked <strong>{ORDER_STATUS.PAYMENT_SUBMITTED}</strong> —
                    never automatically as paid.
                  </p>
                </div>

                {submitError && (
                  <p className="checkout-alert" role="alert">
                    {submitError}
                  </p>
                )}

                <div className="checkout-actions">
                  <button type="submit" className="checkout-button">
                    CONTINUE TO PAYMENT
                  </button>
                  <button
                    type="button"
                    className="continue-button"
                    onClick={onContinueShopping}
                  >
                    CONTINUE SHOPPING
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* ================= ORDER SUMMARY ================= */}
          <aside className="order-summary">
            <h2>Order summary</h2>

            <div className="summary-items">
              {summaryItems.map((item) => (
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

            <div className="summary-row">
              <span>Subtotal ({summaryQuantity} items)</span>
              <span>{formatPrice(summarySubtotal)}</span>
            </div>

            <div className="summary-row summary-delivery">
              <span>Delivery fee</span>
              <span>
                {summaryDelivery > 0 ? formatPrice(summaryDelivery) : 'Free'}
              </span>
            </div>

            <div className="summary-row summary-total">
              <span>TOTAL</span>
              <span>{formatPrice(summaryTotal)}</span>
            </div>

            <p className="summary-payment-method">
              Payment:{' '}
              {paymentMethod
                ? paymentMethodLabel(paymentMethod)
                : 'Choose a method at checkout'}
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}

export default CheckoutPage;
