// =========================
// SHOPPING CART LOGIC
// =========================
// Pure functions with no React dependency, so the cart behaviour can be
// verified directly with Node:
//   node -e "import('./src/cart.js').then(async m => { ... })"


// Formats a price in Rwandan francs.
export function formatPrice(value) {
  return typeof value === 'number' && Number.isFinite(value)
    ? `${value.toLocaleString()} RWF`
    : 'Price on request';
}


// Adds a product to the cart (quantity defaults to 1).
// If the product already exists, its quantity increases instead of
// creating a duplicate line. Invalid quantities (0, negative, NaN)
// fall back to 1, so a line can never start at or below zero.
export function addToCart(cart, product, quantity = 1) {
  if (!product || product.id === undefined || product.id === null) {
    return cart;
  }

  const amount =
    Number.isInteger(quantity) && quantity > 0 ? quantity : 1;

  const alreadyInCart = cart.some((item) => item.id === product.id);

  if (alreadyInCart) {
    return cart.map((item) =>
      item.id === product.id
        ? { ...item, quantity: item.quantity + amount }
        : item
    );
  }

  return [
    ...cart,
    {
      id: product.id,
      name: product.name ?? 'Product',
      category: product.category ?? '',
      price: typeof product.price === 'number' ? product.price : 0,
      image: product.image ?? null,
      quantity: amount,
    },
  ];
}


// Increases (delta = 1) or decreases (delta = -1) an item's quantity.
// A quantity reaching 0 removes the line completely.
export function changeQuantity(cart, productId, delta) {
  return cart
    .map((item) =>
      item.id === productId
        ? { ...item, quantity: item.quantity + delta }
        : item
    )
    .filter((item) => item.quantity > 0);
}


// Removes a product from the cart entirely.
export function removeFromCart(cart, productId) {
  return cart.filter((item) => item.id !== productId);
}


// Calculates total quantity of items and the subtotal price.
export function cartTotals(cart) {
  return cart.reduce(
    (totals, item) => {
      const quantity = item.quantity || 0;
      totals.quantity += quantity;
      totals.subtotal += (item.price || 0) * quantity;
      return totals;
    },
    { quantity: 0, subtotal: 0 }
  );
}
