import { useState } from 'react';
import { formatPrice } from '../cart';
import ProductImage from './ProductImage';

// =========================
// PRODUCT CARD
// =========================
// Displays one product. Safe against missing/optional data:
// missing image  -> branded placeholder
// missing price  -> "Price on request"
// missing name/category/description -> neutral label / simply not shown
// Optional discount (oldPrice) and rating are only shown when present
// on the product data. Never crashes on incomplete product objects.

const HEART_PATH =
  'M20.8 5.1a5.1 5.1 0 0 0-7.2 0L12 6.7l-1.6-1.6a5.1 5.1 0 1 0-7.2 7.2L12 21l8.8-8.7a5.1 5.1 0 0 0 0-7.2Z';

function ProductCard({
  product,
  onAddToCart,
  onShowDetails,
  isNew = false,
}) {
  const [saved, setSaved] = useState(false);

  if (!product) {
    return null;
  }

  const name = product.name ?? 'Product';
  const showDetails = () => onShowDetails?.(product);

  const hasDiscount =
    typeof product.oldPrice === 'number' &&
    typeof product.price === 'number' &&
    product.oldPrice > product.price;

  const discountPercent = hasDiscount
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  return (
    <article className="product-card">

      <div className="product-media">

        {/* Clickable image -> product details */}
        <button
          type="button"
          className="product-image"
          onClick={showDetails}
          aria-label={`View details for ${name}`}
        >
          <ProductImage src={product.image} alt={name} />
          {isNew && <span className="product-badge">NEW</span>}
          {hasDiscount && (
            <span className="product-badge product-badge-sale">
              −{discountPercent}%
            </span>
          )}
          <span className="quick-view">QUICK VIEW</span>
        </button>

        {/* Favourite — visual save toggle */}
        <button
          type="button"
          className={`wishlist-button${saved ? ' saved' : ''}`}
          onClick={() => setSaved((current) => !current)}
          aria-label={saved ? `Remove ${name} from favourites` : `Add ${name} to favourites`}
          aria-pressed={saved}
          title={saved ? 'Saved' : 'Add to favourites'}
        >
          <svg viewBox="0 0 24 24" width="17" height="17" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={HEART_PATH} />
          </svg>
        </button>

      </div>

      <div className="product-info">

        {product.category && (
          <p className="product-category">{product.category}</p>
        )}

        <h3>
          <button
            type="button"
            className="product-title"
            onClick={showDetails}
          >
            {name}
          </button>
        </h3>

        {typeof product.rating === 'number' && (
          <p className="product-rating" aria-label={`Rated ${product.rating} out of 5`}>
            <span aria-hidden="true">★</span> {product.rating.toFixed(1)}
          </p>
        )}

        {product.description && (
          <p className="product-description">{product.description}</p>
        )}

        <div className="product-price-row">
          <p className="product-price">{formatPrice(product.price)}</p>
          {hasDiscount && (
            <p className="product-price-old">{formatPrice(product.oldPrice)}</p>
          )}
        </div>

        <button
          type="button"
          className="add-cart-button"
          onClick={() => onAddToCart?.(product)}
        >
          ADD TO CART
        </button>

      </div>
    </article>
  );
}

export default ProductCard;
