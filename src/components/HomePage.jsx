import { useState } from 'react';
import products from '../products';
import CATEGORIES from '../categories';
import { newArrivals, isNewProduct } from '../newArrivals';
import ProductCard from './ProductCard';
import heroImage from '../assets/editorial/hero-editorial.jpg';
import bannerImage from '../assets/editorial/banner-editorial.jpg';

// =========================
// HOME PAGE
// =========================
// Editorial storefront: hero -> brand introduction -> featured
// collections -> best sellers -> promotional banner -> new arrivals ->
// why choose us -> client stories -> newsletter -> call to action.
// Uses only existing product data and product photos.

// Two products from every category, so the home page always presents
// the whole range instead of only the first category in the list.
const FEATURED_IDS = [1, 6, 7, 9, 11, 13, 15, 16];

const FEATURED_PRODUCTS = FEATURED_IDS.map((id) =>
  products.find((product) => product.id === id)
).filter(Boolean);

// Honest value statements — no fake statistics.
const VALUES = [
  {
    number: '01',
    title: 'Wholesale sourcing',
    line: 'We buy from wholesale suppliers and bring the collection to you, without the long search.',
  },
  {
    number: '02',
    title: 'Four essentials, one house',
    line: 'Clothes, shoes, bags and watches — the pieces that actually build an outfit.',
  },
  {
    number: '03',
    title: 'Clear RWF pricing',
    line: 'Every price is shown plainly in Rwandan francs, from the product card to the cart.',
  },
  {
    number: '04',
    title: 'Selected with care',
    line: 'Each product is chosen for its style, finish and everyday use before it reaches the shop.',
  },
];

// Design-only client stories for the testimonial section.
const TESTIMONIALS = [
  {
    quote:
      'The leather jacket felt even better than the photos. Everything arrived neatly and the whole experience felt considered.',
    name: 'Aline M.',
    detail: 'Kigali',
  },
  {
    quote:
      'A real sense of style without the noise. I found the watch and shoes I needed in one place, with clear pricing.',
    name: 'Eric N.',
    detail: 'Remera',
  },
  {
    quote:
      'Elegant, simple and reliable. BEL FASHION HOUSE has become my first stop for pieces that complete a look.',
    name: 'Diane U.',
    detail: 'Kimihurura',
  },
];

function ProductGrid({ list, onAddToCart, onShowDetails }) {
  return (
    <div className="products-grid">
      {list.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isNew={isNewProduct(product)}
          onAddToCart={onAddToCart}
          onShowDetails={onShowDetails}
        />
      ))}
    </div>
  );
}

function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  if (subscribed) {
    return (
      <p className="newsletter-success" role="status">
        Welcome to the inner circle. Thank you for joining BEL FASHION HOUSE.
      </p>
    );
  }

  return (
    <form className="newsletter-form" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="newsletter-email">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        placeholder="Your email address"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      <button type="submit">SUBSCRIBE</button>
    </form>
  );
}

function HomePage({ onAddToCart, onShowDetails }) {
  return (
    <>

      {/* ---------- HERO ---------- */}
      <section className="hero">
        <div className="hero-media" aria-hidden="true">
          <img src={heroImage} alt="" />
        </div>

        <div className="hero-content">
          <p className="welcome">BEL FASHION HOUSE · RWANDA</p>
          <h1>BEL FASHION HOUSE</h1>
          <span className="hero-divider" />
          <p className="tagline">STYLE. QUALITY. YOU.</p>
          <p className="hero-description">
            Discover timeless fashion, elevate your style, and express your
            individuality with BEL FASHION HOUSE.
          </p>
          <div className="hero-actions">
            <a className="shop-button" href="#/clothes">
              SHOP COLLECTION
            </a>
            <a className="hero-secondary-button" href="#/shop">
              EXPLORE MORE
            </a>
          </div>
          <p className="hero-meta">
            Curated clothing, footwear, bags &amp; timepieces — priced in RWF.
          </p>
        </div>
      </section>


      {/* ---------- BRAND INTRODUCTION ---------- */}
      <section className="brand-intro" data-reveal>
        <div className="brand-intro-images">
          {CATEGORIES.map((category) => (
            <div className="brand-intro-image" key={category.route}>
              {category.image ? (
                <img
                  src={category.image}
                  alt={`${category.name} from BEL FASHION HOUSE`}
                  loading="lazy"
                />
              ) : (
                <span className="brand-intro-emoji">{category.icon}</span>
              )}
            </div>
          ))}
        </div>

        <div className="brand-intro-content">
          <p className="section-label">THE HOUSE</p>
          <h2>A fashion house built on style and quiet confidence</h2>

          <p>
            BEL FASHION HOUSE is a fashion store for clothes, shoes, bags
            and watches. We source from wholesale suppliers and pass the
            collection on to you — carefully chosen pieces, in one place.
          </p>

          <p>
            One store, four essentials, and a simple promise:{' '}
            <strong>Style. Quality. You.</strong>
          </p>

          <ul className="brand-intro-list">
            {CATEGORIES.map((category) => (
              <li key={category.route}>
                <a href={`#/${category.route}`}>{category.name}</a>
              </li>
            ))}
          </ul>

          <a className="outline-button" href="#/shop">
            DISCOVER THE COLLECTION
          </a>
        </div>
      </section>


      {/* ---------- FEATURED COLLECTIONS ---------- */}
      <section className="categories" data-reveal>
        <div className="section-heading">
          <p className="section-label">FEATURED COLLECTIONS</p>
          <h2>Shop By Collection</h2>
          <p className="section-subtitle">
            Four considered edits — each one a complete way to dress.
          </p>
        </div>

        <div className="category-grid">
          {CATEGORIES.map((category) => (
            <a
              key={category.route}
              className="category-card"
              href={`#/${category.route}`}
            >
              <span className="category-icon">
                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                  />
                ) : (
                  <span className="category-emoji">{category.icon}</span>
                )}
              </span>
              <h3>{category.name}</h3>
              <p>{category.line}</p>
              <span className="category-cta">
                SHOP {category.name.toUpperCase()} <span aria-hidden="true">→</span>
              </span>
            </a>
          ))}
        </div>
      </section>


      {/* ---------- BEST SELLERS ---------- */}
      <section className="products-section" data-reveal>
        <div className="products-header">
          <p className="section-label">MOST LOVED</p>
          <h2>Best Sellers</h2>
          <p className="section-subtitle">
            The pieces our clients reach for again and again.
          </p>
        </div>

        <ProductGrid
          list={FEATURED_PRODUCTS}
          onAddToCart={onAddToCart}
          onShowDetails={onShowDetails}
        />

        <div className="section-cta">
          <a className="outline-button" href="#/shop">
            VIEW ALL PRODUCTS
          </a>
        </div>
      </section>


      {/* ---------- PROMOTIONAL BANNER ---------- */}
      <section className="promo-banner" data-reveal>
        <div className="promo-banner-media" aria-hidden="true">
          <img src={bannerImage} alt="" loading="lazy" />
        </div>
        <div className="promo-banner-content">
          <p className="section-label">THE EDIT</p>
          <h2>Tailored for the modern wardrobe</h2>
          <p>
            Sharp silhouettes, rich textures and timeless accessories —
            discover the pieces that define a considered look.
          </p>
          <div className="promo-actions">
            <a className="shop-button" href="#/clothes">
              EXPLORE CLOTHING
            </a>
            <a className="hero-secondary-button" href="#/watches">
              SHOP WATCHES
            </a>
          </div>
        </div>
      </section>


      {/* ---------- NEW ARRIVALS ---------- */}
      <section className="products-section new-arrivals" data-reveal>
        <div className="products-header">
          <p className="section-label">JUST IN</p>
          <h2>New Arrivals</h2>
          <p className="section-subtitle">
            The latest pieces added to the BEL FASHION HOUSE catalogue.
          </p>
        </div>

        <ProductGrid
          list={newArrivals}
          onAddToCart={onAddToCart}
          onShowDetails={onShowDetails}
        />
      </section>


      {/* ---------- WHY CHOOSE US ---------- */}
      <section className="values" data-reveal>
        <div className="values-inner">
          <div className="products-header">
            <p className="section-label">WHY BEL FASHION HOUSE</p>
            <h2>The house promise</h2>
          </div>

          <div className="values-grid">
            {VALUES.map((value) => (
              <div className="value-card" key={value.number}>
                <span className="value-number">{value.number}</span>
                <h3>{value.title}</h3>
                <p>{value.line}</p>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* ---------- TESTIMONIALS ---------- */}
      <section className="testimonials" data-reveal>
        <div className="section-heading">
          <p className="section-label">CLIENT STORIES</p>
          <h2>Worn with confidence</h2>
          <p className="section-subtitle">
            A few words from the people who wear BEL FASHION HOUSE.
          </p>
        </div>

        <div className="testimonial-grid">
          {TESTIMONIALS.map((testimonial) => (
            <figure className="testimonial-card" key={testimonial.name}>
              <span className="testimonial-stars" aria-hidden="true">
                ★ ★ ★ ★ ★
              </span>
              <blockquote>“{testimonial.quote}”</blockquote>
              <figcaption className="testimonial-author">
                <strong>{testimonial.name}</strong>
                <span>{testimonial.detail}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>


      {/* ---------- NEWSLETTER ---------- */}
      <section className="newsletter" data-reveal>
        <div className="newsletter-inner">
          <p className="section-label">THE BEL LIST</p>
          <h2>Join the inner circle</h2>
          <p className="newsletter-text">
            Be first to discover new arrivals, seasonal edits and private
            offers from BEL FASHION HOUSE.
          </p>
          <NewsletterForm />
          <p className="newsletter-note">
            No noise — only beautiful things, delivered to your inbox.
          </p>
        </div>
      </section>


      {/* ---------- CALL TO ACTION ---------- */}
      <section className="cta" data-reveal>
        <p className="section-label">READY WHEN YOU ARE</p>
        <h2>Find your next look today</h2>
        <p className="cta-text">
          Browse clothes, shoes, bags and watches in one place.
        </p>

        <div className="cta-actions">
          <a className="cta-button" href="#/clothes">
            SHOP CLOTHES
          </a>
          <a className="cta-button cta-button-light" href="#/shop">
            SHOP ALL PRODUCTS
          </a>
        </div>
      </section>

    </>
  );
}

export default HomePage;
