import './App.css';
import logo from './assets/logo.jpeg';

function App() {
  return (
    <div className="website">

      {/* ================= NAVIGATION ================= */}
      <nav className="navbar">

        {/* BFH Logo */}
        <div className="brand">
          <img
            src={logo}
            alt="BFH - BEL FASHION HOUSE"
            className="logo-image"
          />

          <span>BEL FASHION HOUSE</span>
        </div>

        {/* Navigation Links */}
        <div className="nav-links">
          <a href="#">Home</a>
          <a href="#">Clothes</a>
          <a href="#">Shoes</a>
          <a href="#">Bags</a>
          <a href="#">Watches</a>
        </div>

        {/* Shopping Cart */}
        <button className="cart-button" type="button">
          🛒
        </button>

      </nav>


      {/* ================= HERO ================= */}
      <section className="hero">

        <div className="hero-content">

          <p className="welcome">
            WELCOME TO
          </p>

          <h1>
            BEL FASHION HOUSE
          </h1>

          <p className="tagline">
            Style. Quality. You.
          </p>

          <p className="hero-description">
            Discover carefully selected clothes, shoes,
            bags and watches designed to elevate your style.
          </p>

          <button className="shop-button" type="button">
            SHOP NOW
          </button>

        </div>

      </section>


      {/* ================= CATEGORIES ================= */}
      <section className="categories">

        <p className="section-label">
          EXPLORE
        </p>

        <h2>
          Shop By Category
        </h2>

        <div className="category-grid">

          {/* Clothes */}
          <div className="category-card">

            <div className="category-icon">
              👕
            </div>

            <h3>
              Clothes
            </h3>

            <p>
              Discover your next look.
            </p>

            <button type="button">
              SHOP CLOTHES
            </button>

          </div>


          {/* Shoes */}
          <div className="category-card">

            <div className="category-icon">
              👟
            </div>

            <h3>
              Shoes
            </h3>

            <p>
              Step into your style.
            </p>

            <button type="button">
              SHOP SHOES
            </button>

          </div>


          {/* Bags */}
          <div className="category-card">

            <div className="category-icon">
              👜
            </div>

            <h3>
              Bags
            </h3>

            <p>
              Complete your look.
            </p>

            <button type="button">
              SHOP BAGS
            </button>

          </div>


          {/* Watches */}
          <div className="category-card">

            <div className="category-icon">
              ⌚
            </div>

            <h3>
              Watches
            </h3>

            <p>
              Time meets elegance.
            </p>

            <button type="button">
              SHOP WATCHES
            </button>

          </div>

        </div>

      </section>


      {/* ================= FOOTER ================= */}
      <footer className="footer">

        <img
          src={logo}
          alt="BFH Logo"
          className="footer-logo"
        />

        <h2>
          BEL FASHION HOUSE
        </h2>

        <p>
          Style. Quality. You.
        </p>

        <p className="copyright">
          © 2026 BEL FASHION HOUSE. All rights reserved.
        </p>

      </footer>

    </div>
  );
}

export default App;