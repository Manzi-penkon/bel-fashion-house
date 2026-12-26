// =========================
// MANUAL PAYMENT CONFIGURATION
// =========================
// These values are shown on the checkout page. Only the account number
// and the MoMo payment code were supplied by the business.
// The empty fields below are intentionally blank: fill them in with the
// real bank name, account holder and MoMo provider. The checkout shows a
// clearly labelled "not set yet" note instead of inventing them.

export const BANK_TRANSFER = {
  bankName: '',           // e.g. 'Bank of Kigali' — add the real bank name
  accountHolder: '',      // add the real account holder name
  accountNumber: '8004467',
};

export const MOBILE_MONEY = {
  provider: '',           // e.g. 'MTN MoMo' or 'Airtel Money' — add the real provider
  paymentCode: '1335504',
};

// Delivery fee in Rwandan francs, added to every order at checkout.
// Set to 0 if delivery is free. Change this once the real rate is known.
export const DELIVERY_FEE = 3000;

// Payment methods a customer can pick at checkout, keyed by the id
// stored on the order.
export const PAYMENT_METHOD_LABELS = {
  bank: 'Bank Transfer',
  momo: 'Mobile Money (MoMo)',
};

export const CURRENCY = 'RWF';
