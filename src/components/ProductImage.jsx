import { useState } from 'react';
import logo from '../assets/logo.jpeg';

// =========================
// PRODUCT IMAGE (with safe fallback)
// =========================
// Shows the product photo when it exists. When the image is missing or
// fails to load, it renders a branded BEL FASHION HOUSE placeholder
// instead of a broken image icon.
// Reused by ProductCard, ProductDetails and CartDrawer.

function ProductImage({ src, alt = '', caption = false }) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span className="image-placeholder">
      <img src={logo} alt="" className="placeholder-logo" />
      {caption && (
        <span className="placeholder-text">Photo coming soon</span>
      )}
    </span>
  );
}

export default ProductImage;
