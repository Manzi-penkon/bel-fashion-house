import { useEffect, useState } from 'react';
import logo from '../assets/logo.jpeg';

// =========================
// NAVIGATION BAR
// =========================
// Hash-based navigation with an announcement strip, an elegant brand
// lockup, icon actions and a responsive slide-down menu for tablets and
// phones. Search opens the full catalogue, the account icon opens order
// tracking and the bag opens the existing cart drawer.

const ANNOUNCEMENTS = [
  'WELCOME TO BEL FASHION HOUSE | STYLE. QUALITY. YOU.',
  'DISCOVER YOUR STYLE. ELEVATE YOUR CONFIDENCE.',
  'EXPLORE OUR LATEST FASHION COLLECTIONS.',
  'YOUR STYLE, YOUR IDENTITY, YOUR STATEMENT.',
  'THANK YOU FOR CHOOSING BEL FASHION HOUSE.',
];

const LINKS = [
  { route: 'home', label: 'Home' },
  { route: 'clothes', label: 'Clothes' },
  { route: 'shoes', label: 'Shoes' },
  { route: 'bags', label: 'Bags' },
  { route: 'watches', label: 'Watches' },
  { route: 'track', label: 'Track Order' },
];

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <line x1="16.5" y1="16.5" x2="21" y2="21" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.8 5.1a5.1 5.1 0 0 0-7.2 0L12 6.7l-1.6-1.6a5.1 5.1 0 1 0-7.2 7.2L12 21l8.8-8.7a5.1 5.1 0 0 0 0-7.2Z" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5.5 8h13l1 12.5h-15L5.5 8Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </svg>
  );
}

function Navbar({ route, cartCount, cartOpen, onCartClick }) {
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu whenever navigation happens.
  useEffect(() => {
    const closeMenu = () => setMenuOpen(false);
    window.addEventListener('hashchange', closeMenu);
    return () => window.removeEventListener('hashchange', closeMenu);
  }, []);

  return (
    <>
      <div
        className="announcement-bar"
        role="region"
        aria-label="Store announcements"
      >
        <div className="announcement-marquee">
          <div className="announcement-track">
            {[false, true].map((duplicate) => (
              <div
                className="announcement-group"
                key={duplicate ? 'clone' : 'original'}
                aria-hidden={duplicate ? 'true' : undefined}
              >
                {ANNOUNCEMENTS.map((message) => (
                  <span className="announcement-item" key={message}>
                    <span>{message}</span>
                    <span className="announcement-star" aria-hidden="true">
                      ✦
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <nav className="navbar" aria-label="Main navigation">
        <div className="nav-inner">

          {/* Brand / Home */}
          <a className="brand" href="#/" onClick={() => setMenuOpen(false)}>
            <img
              src={logo}
              alt="BFH - BEL FASHION HOUSE"
              className="logo-image"
            />
            <span className="brand-copy">
              <span className="brand-name">BEL FASHION HOUSE</span>
              <span className="brand-sub">Style · Quality · You</span>
            </span>
          </a>

          {/* Navigation links */}
          <div className={`nav-links${menuOpen ? ' open' : ''}`}>
            {LINKS.map((link) => (
              <a
                key={link.route}
                href={link.route === 'home' ? '#/' : `#/${link.route}`}
                className={route === link.route ? 'active' : ''}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Icon actions + mobile menu toggle */}
          <div className="nav-actions">
            <a
              className="icon-button search-button"
              href="#/shop"
              aria-label="Search the collection"
              title="Search"
              onClick={() => setMenuOpen(false)}
            >
              <SearchIcon />
            </a>

            <a
              className="icon-button wishlist-link"
              href="#/shop"
              aria-label="Wishlist — discover pieces to love"
              title="Wishlist"
              onClick={() => setMenuOpen(false)}
            >
              <HeartIcon />
            </a>

            <a
              className="icon-button account-link"
              href="#/track"
              aria-label="Track your order"
              title="My orders"
              onClick={() => setMenuOpen(false)}
            >
              <UserIcon />
            </a>

            <button
              type="button"
              className={`icon-button cart-button${cartOpen ? ' active' : ''}`}
              onClick={onCartClick}
              aria-label="Open shopping bag"
              title="Shopping bag"
            >
              <BagIcon />
              {cartCount > 0 && (
                <span className="cart-badge">{cartCount}</span>
              )}
            </button>

            <button
              type="button"
              className={`menu-button${menuOpen ? ' open' : ''}`}
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
            >
              <span className="menu-line" />
              <span className="menu-line" />
              <span className="menu-line" />
            </button>
          </div>

        </div>
      </nav>
    </>
  );
}

export default Navbar;
