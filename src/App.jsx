import { useEffect, useMemo, useState } from 'react';
import './App.css';
import products from './products';
import CATEGORIES from './categories';
import { isNewProduct } from './newArrivals';
import Catalog from './components/Catalog';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import CheckoutPage from './components/CheckoutPage';
import TrackOrderPage from './components/TrackOrderPage';
import AdminPage from './components/AdminPage';
import Footer from './components/Footer';
import ProductDetails from './components/ProductDetails';
import CartDrawer from './components/CartDrawer';
import {
  addToCart,
  cartTotals,
  changeQuantity,
  removeFromCart,
} from './cart';

// =========================
// ROUTING (hash based)
// =========================
// Simple and reliable: #/ = Home, #/shop, #/checkout, #/track,
// #/admin, #/clothes, #/shoes, #/bags, #/watches.
// A query string is allowed (e.g. #/track?order=BFH-2026-0001) so the
// confirmation page can link customers straight to their order.
// No extra packages needed, links are real anchors (they work with the
// browser back button and never produce blank pages).

const VALID_ROUTES = [
  'home',
  'shop',
  'checkout',
  'track',
  'admin',
  ...CATEGORIES.map((category) => category.route),
];

function parseHash(hash) {
  const cleaned = hash.replace(/^#\/?/, '');
  const [path, queryString = ''] = cleaned.split('?');
  const route = path.trim().toLowerCase();

  return {
    route: VALID_ROUTES.includes(route) ? route : 'home',
    params: new URLSearchParams(queryString),
  };
}

function useHashRoute() {
  const [location, setLocation] = useState(() => parseHash(window.location.hash));

  useEffect(() => {
    const handleHashChange = () => {
      setLocation(parseHash(window.location.hash));
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return location;
}


function App() {
  const { route, params } = useHashRoute();

  // ---------- CART STATE ----------
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [detailsProduct, setDetailsProduct] = useState(null);

  const totals = useMemo(() => cartTotals(cart), [cart]);
  const overlayOpen = cartOpen || detailsProduct !== null;

  const handleAddToCart = (product, quantity = 1) => {
    setCart((current) => addToCart(current, product, quantity));
    setDetailsProduct(null);
    setCartOpen(true); // show the cart so the addition is visible
  };

  const handleChangeQuantity = (productId, delta) => {
    setCart((current) => changeQuantity(current, productId, delta));
  };

  const handleRemove = (productId) => {
    setCart((current) => removeFromCart(current, productId));
  };

  const handleStartShopping = () => {
    setCartOpen(false);
    if (window.location.hash !== '#/' && window.location.hash !== '') {
      window.location.hash = '#/';
    }
  };

  // Lock page scrolling while a modal or the cart drawer is open.
  useEffect(() => {
    document.body.classList.toggle('no-scroll', overlayOpen);
    return () => document.body.classList.remove('no-scroll');
  }, [overlayOpen]);

  // Escape closes the product details modal or the cart drawer.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setCartOpen(false);
        setDetailsProduct(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Subtle scroll-reveal for sections marked with [data-reveal].
  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll('[data-reveal]')
    );

    if (elements.length === 0) return undefined;

    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [route]);

  // ---------- CURRENT PAGE ----------
  const activeCategory = CATEGORIES.find(
    (category) => category.route === route
  );

  const categoryProducts = useMemo(() => {
    if (!activeCategory) return [];
    return products.filter(
      (product) => product.category === activeCategory.name
    );
  }, [activeCategory]);

  const relatedProducts = useMemo(() => {
    if (!detailsProduct) return [];
    return products
      .filter(
        (product) =>
          product.category === detailsProduct.category &&
          product.id !== detailsProduct.id
      )
      .slice(0, 4);
  }, [detailsProduct]);

  return (
    <div className="website">

      {/* ================= NAVIGATION ================= */}
      <Navbar
        route={route}
        cartCount={totals.quantity}
        cartOpen={cartOpen}
        onCartClick={() => setCartOpen((open) => !open)}
      />

      <main>
        {route === 'checkout' ? (
          /* ================= CHECKOUT ================= */
          <CheckoutPage
            items={cart}
            onContinueShopping={handleStartShopping}
            onOrderPlaced={() => setCart([])}
          />
        ) : route === 'track' ? (
          /* ================= TRACK MY ORDER ================= */
          <TrackOrderPage
            key={params.get('order') ?? 'track'}
            initialOrderNumber={params.get('order') ?? ''}
          />
        ) : route === 'admin' ? (
          /* ================= ADMIN (no public link) ================= */
          <AdminPage />
        ) : route === 'home' ? (
          /* ================= HOME ================= */
          <HomePage
            onAddToCart={handleAddToCart}
            onShowDetails={setDetailsProduct}
          />
        ) : route === 'shop' ? (
          /* ================= SHOP (all products) ================= */
          <>

            {/* ---------- SHOP BANNER ---------- */}
            <section className="category-hero">
              <nav className="breadcrumb" aria-label="Breadcrumb">
                <a href="#/">Home</a>
                <span aria-hidden="true">/</span>
                <span>Shop</span>
              </nav>
              <p className="section-label">BEL FASHION HOUSE</p>
              <h1>Shop</h1>
              <p className="category-tagline">
                Search, filter and sort the complete collection.
              </p>
              <p className="category-count">
                {products.length} products in the catalogue
              </p>
            </section>


            {/* ---------- FULL CATALOGUE ---------- */}
            <section className="products-section">
              <div className="products-header">
                <p className="section-label">ALL PRODUCTS</p>
                <h2>Shop Everything</h2>
              </div>

              <Catalog
                key={route}
                products={products}
                showCategoryFilter
                isNew={isNewProduct}
                onAddToCart={handleAddToCart}
                onShowDetails={setDetailsProduct}
              />
            </section>

          </>
        ) : (
          /* ================= CATEGORY PAGE ================= */
          <>

            {/* ---------- CATEGORY BANNER ---------- */}
            <section className="category-hero">
              <nav className="breadcrumb" aria-label="Breadcrumb">
                <a href="#/">Home</a>
                <span aria-hidden="true">/</span>
                <span>{activeCategory.name}</span>
              </nav>
              <p className="section-label">BEL FASHION HOUSE</p>
              <h1>{activeCategory.name}</h1>
              <p className="category-tagline">{activeCategory.line}</p>
              <p className="category-count">
                {categoryProducts.length} products in this collection
              </p>
            </section>


            {/* ---------- CATEGORY PRODUCTS ---------- */}
            <section className="products-section">
              <div className="products-header">
                <p className="section-label">SHOP BY CATEGORY</p>
                <h2>All {activeCategory.name}</h2>
              </div>

              <Catalog
                key={route}
                products={categoryProducts}
                isNew={isNewProduct}
                onAddToCart={handleAddToCart}
                onShowDetails={setDetailsProduct}
              />
            </section>

          </>
        )}
      </main>


      {/* ================= FOOTER ================= */}
      <Footer />


      {/* ================= OVERLAYS ================= */}
      {cartOpen && (
        <CartDrawer
          items={cart}
          onClose={() => setCartOpen(false)}
          onChangeQuantity={handleChangeQuantity}
          onRemove={handleRemove}
          onStartShopping={handleStartShopping}
          onCheckout={() => {
            setCartOpen(false);
            window.location.hash = '#/checkout';
          }}
        />
      )}

      {detailsProduct && (
        <ProductDetails
          key={detailsProduct.id}
          product={detailsProduct}
          relatedProducts={relatedProducts}
          onSelectProduct={setDetailsProduct}
          onClose={() => setDetailsProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

    </div>
  );
}

export default App;
