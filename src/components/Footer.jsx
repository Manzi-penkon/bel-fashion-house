import logo from '../assets/logo.jpeg';

// =========================
// FOOTER
// =========================
// Four columns: brand, shop links, collections and customer support.
// No contact details are invented — the support column says plainly
// that direct contact information is not published yet.

const SHOP_LINKS = [
  { href: '#/shop', label: 'All Products' },
  { href: '#/track', label: 'Track My Order' },
  { href: '#/checkout', label: 'Checkout' },
];

const COLLECTION_LINKS = [
  { href: '#/clothes', label: 'Clothes' },
  { href: '#/shoes', label: 'Shoes' },
  { href: '#/bags', label: 'Bags' },
  { href: '#/watches', label: 'Watches' },
];

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">

        {/* ---------- BRAND ---------- */}
        <div className="footer-brand">
          <img
            src={logo}
            alt="BEL FASHION HOUSE logo"
            className="footer-logo"
          />
          <h2>BEL FASHION HOUSE</h2>
          <p className="footer-tagline">Style. Quality. You.</p>
          <p className="footer-text">
            Clothes, shoes, bags and watches — sourced from wholesale
            suppliers and brought together in one considered house.
          </p>
          <p className="footer-text">
            All prices are shown in Rwandan francs (RWF).
          </p>
        </div>

        {/* ---------- SHOP ---------- */}
        <div className="footer-column">
          <h3>Shop</h3>
          <ul>
            {SHOP_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* ---------- COLLECTIONS ---------- */}
        <div className="footer-column">
          <h3>Collections</h3>
          <ul>
            {COLLECTION_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* ---------- CUSTOMER SUPPORT ---------- */}
        <div className="footer-column">
          <h3>Client Care</h3>
          <p>
            Questions about a product or an order? Direct support contact
            details are not published yet — this section will be updated as
            soon as they are available.
          </p>
          <p>
            <a className="footer-inline-link" href="#/track">
              Track your order
            </a>{' '}
            with your order number and the email or phone you used at
            checkout.
          </p>
          <p>
            Looking for something specific?{' '}
            <a className="footer-inline-link" href="#/shop">
              Search the full catalogue
            </a>
            .
          </p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 BEL FASHION HOUSE. All rights reserved.</p>
        <p className="footer-payment">
          Bank Transfer · Mobile Money · RWF
        </p>
        <p className="footer-slogan">Style. Quality. You.</p>
      </div>
    </footer>
  );
}

export default Footer;
