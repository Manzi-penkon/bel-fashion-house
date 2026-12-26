import { cartTotals, formatPrice } from '../cart';
import ProductImage from './ProductImage';

// =========================
// SHOPPING CART DRAWER
// =========================
// Slide-in panel showing cart contents:
// - quantity increase / decrease (quantity 0 = line removed)
// - remove button per line
// - subtotal, total quantity, total price
// - empty-cart state with a "Start Shopping" action
// Checkout navigates to the #/checkout page (frontend only, no
// online payment yet).

function CartDrawer({
  items,
  onClose,
  onChangeQuantity,
  onRemove,
  onStartShopping,
  onCheckout,
}) {
  const totals = cartTotals(items);

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />

      <aside className="cart-drawer" aria-label="Shopping cart">

        <div className="cart-header">
          <h2>YOUR CART ({totals.quantity})</h2>
          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close shopping cart"
          >
            ✕
          </button>
        </div>

        {items.length === 0 ? (
          /* ---------- EMPTY CART ---------- */
          <div className="cart-empty">
            <span className="cart-empty-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5.5 8h13l1 12.5h-15L5.5 8Z" />
                <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
              </svg>
            </span>
            <h3>Your cart is empty</h3>
            <p>Products you add will appear here.</p>
            <button
              type="button"
              className="shop-button"
              onClick={onStartShopping}
            >
              START SHOPPING
            </button>
          </div>
        ) : (
          <>
            {/* ---------- CART ITEMS ---------- */}
            <div className="cart-items">
              {items.map((item) => (
                <div className="cart-item" key={item.id}>
                  <div className="cart-item-image">
                    <ProductImage src={item.image} alt={item.name} />
                  </div>

                  <div className="cart-item-details">
                    {item.category && (
                      <p className="cart-item-category">{item.category}</p>
                    )}
                    <h4>{item.name}</h4>
                    <p className="cart-item-price">
                      {formatPrice(item.price)}
                    </p>

                    <div className="cart-item-row">
                      <div className="quantity-controls">
                        <button
                          type="button"
                          onClick={() => onChangeQuantity?.(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          −
                        </button>
                        <span
                          className="quantity-value"
                          aria-label="Quantity"
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onChangeQuantity?.(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="remove-button"
                        onClick={() => onRemove?.(item.id)}
                      >
                        REMOVE
                      </button>
                    </div>
                  </div>

                  <p className="cart-line-total">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            {/* ---------- SUMMARY ---------- */}
            <div className="cart-summary">
              <div className="summary-row">
                <span>Subtotal ({totals.quantity} items)</span>
                <span>{formatPrice(totals.subtotal)}</span>
              </div>

              <div className="summary-row summary-total">
                <span>TOTAL</span>
                <span>{formatPrice(totals.subtotal)}</span>
              </div>

              <button
                type="button"
                className="checkout-button"
                onClick={onCheckout}
              >
                PROCEED TO CHECKOUT
              </button>

              <button
                type="button"
                className="continue-button"
                onClick={onClose}
              >
                CONTINUE SHOPPING
              </button>
            </div>
          </>
        )}

      </aside>
    </>
  );
}

export default CartDrawer;
