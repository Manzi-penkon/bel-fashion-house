import { useState } from 'react';
import { formatPrice } from '../cart';
import { DELIVERY_FEE } from '../payments';
import ProductImage from './ProductImage';

// =========================
// PRODUCT DETAILS MODAL
// =========================
// Shows full product information: image, category, name, price and
// description, with size / colour selection interfaces, a quantity
// selector, delivery information, related products and Add to Cart /
// Continue Shopping actions.
// The quantity is handed to the same cart system used everywhere else
// (App -> cart.js), so there is only one cart in the application.
// Closes via the ✕ button, clicking the dark overlay, or Escape
// (Escape is handled centrally in App.jsx).

const SIZE_OPTIONS = ['S', 'M', 'L', 'XL'];

const COLOUR_OPTIONS = [
  { name: 'Black', hex: '#111111' },
  { name: 'Ivory', hex: '#f2ede3' },
  { name: 'Beige', hex: '#c8b08a' },
  { name: 'Gold', hex: '#c6a15b' },
];

function ProductDetails({
  product,
  relatedProducts = [],
  onSelectProduct,
  onClose,
  onAddToCart,
}) {
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColour, setSelectedColour] = useState('Black');

  if (!product) {
    return null;
  }

  const name = product.name ?? 'Product';
  const lineTotal =
    typeof product.price === 'number'
      ? formatPrice(product.price * quantity)
      : formatPrice(product.price);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="product-modal"
        role="dialog"
        aria-modal="true"
        aria-label={name}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close product details"
        >
          ✕
        </button>

        <div className="modal-image">
          <ProductImage src={product.image} alt={name} caption />
          {Array.isArray(product.images) && product.images.length > 1 && (
            <div className="modal-thumbs" aria-label="Product images">
              {product.images.slice(0, 4).map((image, index) => (
                <span className="modal-thumb" key={index}>
                  <ProductImage src={image} alt={`${name} view ${index + 1}`} />
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="modal-info">
          {product.category && (
            <p className="product-category">{product.category}</p>
          )}

          <h2>{name}</h2>

          <div className="modal-price-row">
            <p className="modal-price">{formatPrice(product.price)}</p>
            <span className="modal-tax-note">Delivered across Rwanda</span>
          </div>

          <div className="modal-divider" />

          <p className="modal-description">
            {product.description ??
              'Contact BEL FASHION HOUSE for more information about this product.'}
          </p>

          {/* ---------- SIZE + COLOUR ---------- */}
          <div className="product-options">
            <div className="option-group">
              <span className="option-label">
                Size <em>{selectedSize}</em>
              </span>
              <div className="option-values" role="group" aria-label="Select size">
                {SIZE_OPTIONS.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`option-chip${selectedSize === size ? ' selected' : ''}`}
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={selectedSize === size}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="option-group">
              <span className="option-label">
                Colour <em>{selectedColour}</em>
              </span>
              <div className="option-values" role="group" aria-label="Select colour">
                {COLOUR_OPTIONS.map((colour) => (
                  <button
                    key={colour.name}
                    type="button"
                    className={`colour-swatch${selectedColour === colour.name ? ' selected' : ''}`}
                    style={{ '--swatch': colour.hex }}
                    onClick={() => setSelectedColour(colour.name)}
                    aria-label={colour.name}
                    aria-pressed={selectedColour === colour.name}
                    title={colour.name}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* ---------- QUANTITY ---------- */}
          <div className="modal-quantity">
            <span className="quantity-label">Quantity</span>

            <div className="quantity-controls">
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span
                className="quantity-value"
                aria-label="Quantity"
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((current) => current + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <span className="modal-line-total">{lineTotal}</span>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="add-cart-button"
              onClick={() => onAddToCart?.(product, quantity)}
            >
              ADD TO CART
            </button>
            <button
              type="button"
              className="continue-button"
              onClick={onClose}
            >
              CONTINUE SHOPPING
            </button>
          </div>

          {/* ---------- DELIVERY INFORMATION ---------- */}
          <div className="modal-delivery">
            <div className="delivery-item">
              <strong>Delivery</strong>
              <span>
                Flat delivery fee of {formatPrice(DELIVERY_FEE)}, added at
                checkout.
              </span>
            </div>
            <div className="delivery-item">
              <strong>Payment</strong>
              <span>Bank Transfer or Mobile Money — verified manually.</span>
            </div>
            <div className="delivery-item">
              <strong>After you order</strong>
              <span>Track your order anytime with your order number.</span>
            </div>
          </div>

          <p className="modal-note">
            Need help choosing? Contact BEL FASHION HOUSE for sizes and
            availability.
          </p>

          {/* ---------- RELATED PRODUCTS ---------- */}
          {relatedProducts.length > 0 && (
            <div className="modal-related">
              <h3>You may also like</h3>
              <div className="related-grid">
                {relatedProducts.slice(0, 4).map((related) => (
                  <button
                    key={related.id}
                    type="button"
                    className="related-card"
                    onClick={() => onSelectProduct?.(related)}
                  >
                    <span className="related-image">
                      <ProductImage src={related.image} alt={related.name} />
                    </span>
                    <span className="related-name">{related.name}</span>
                    <span className="related-price">
                      {formatPrice(related.price)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
