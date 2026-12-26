// =========================
// NEW ARRIVALS
// =========================
// The most recently added products in the catalogue. They power the
// "New arrivals" section on the home page and carry the NEW badge on
// their product card. Derived from the existing product list, so no
// extra data has to be maintained by hand.

import products from './products';

export const newArrivals = products.slice(-4);

const newArrivalIds = new Set(newArrivals.map((product) => product.id));

export function isNewProduct(product) {
  return Boolean(product) && newArrivalIds.has(product.id);
}
