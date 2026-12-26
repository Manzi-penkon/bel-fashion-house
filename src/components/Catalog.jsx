import { useMemo, useState } from 'react';
import ProductCard from './ProductCard';

// =========================
// PRODUCT CATALOG (search / filter / sort)
// =========================
// Reusable browser for a list of products. Used by the category pages
// and by the #/shop page.
// - search by product name
// - optional category filter (shop page only)
// - price band filter
// - sorting: featured, price low->high, price high->low, name A-Z
// Everything runs locally in the browser: no extra packages, no
// external services.

const CATEGORY_FILTER_OPTIONS = ['All', 'Clothes', 'Shoes', 'Bags', 'Watches'];

const PRICE_BANDS = [
  { value: 'any', label: 'Any price' },
  { value: 'under-30000', label: 'Under 30,000 RWF' },
  { value: '30000-59999', label: '30,000 – 59,999 RWF' },
  { value: '60000-plus', label: '60,000 RWF and above' },
];

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A – Z' },
];

function matchesPriceBand(price, band) {
  const value = typeof price === 'number' ? price : 0;

  switch (band) {
    case 'under-30000':
      return value < 30000;
    case '30000-59999':
      return value >= 30000 && value < 60000;
    case '60000-plus':
      return value >= 60000;
    default:
      return true;
  }
}

function sortProducts(list, sort) {
  switch (sort) {
    case 'price-asc':
      return [...list].sort(
        (a, b) => (a.price ?? 0) - (b.price ?? 0)
      );
    case 'price-desc':
      return [...list].sort(
        (a, b) => (b.price ?? 0) - (a.price ?? 0)
      );
    case 'name-asc':
      return [...list].sort((a, b) =>
        String(a.name ?? '').localeCompare(String(b.name ?? ''))
      );
    default:
      return list;
  }
}

function Catalog({
  products,
  showCategoryFilter = false,
  isNew,
  onAddToCart,
  onShowDetails,
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [priceBand, setPriceBand] = useState('any');
  const [sort, setSort] = useState('featured');

  const visibleProducts = useMemo(() => {
    const search = query.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesSearch =
        search === '' ||
        String(product.name ?? '').toLowerCase().includes(search);

      const matchesCategory =
        !showCategoryFilter ||
        category === 'All' ||
        product.category === category;

      const matchesPrice = matchesPriceBand(product.price, priceBand);

      return matchesSearch && matchesCategory && matchesPrice;
    });

    return sortProducts(filtered, sort);
  }, [products, query, showCategoryFilter, category, priceBand, sort]);

  const filtersActive =
    query.trim() !== '' ||
    category !== 'All' ||
    priceBand !== 'any' ||
    sort !== 'featured';

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
    setPriceBand('any');
    setSort('featured');
  };

  // This category has no products at all (nothing to do with filtering).
  if (products.length === 0) {
    return (
      <p className="no-products">
        No products in this category yet — new arrivals are coming soon.
      </p>
    );
  }

  return (
    <div className="catalog">

      {/* ---------- SEARCH + FILTERS ---------- */}
      <div className="catalog-toolbar">
        <div className="search-field">
          <span className="search-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.5" y1="16.5" x2="21" y2="21" />
            </svg>
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products by name..."
            aria-label="Search products by name"
          />
        </div>

        <div className="catalog-filters">
          {showCategoryFilter && (
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter by category"
            >
              {CATEGORY_FILTER_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option === 'All' ? 'All categories' : option}
                </option>
              ))}
            </select>
          )}

          <select
            value={priceBand}
            onChange={(event) => setPriceBand(event.target.value)}
            aria-label="Filter by price"
          >
            {PRICE_BANDS.map((band) => (
              <option key={band.value} value={band.value}>
                {band.label}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Sort products"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ---------- RESULT COUNT ---------- */}
      <div className="catalog-meta">
        <p className="results-count">
          {visibleProducts.length}{' '}
          {visibleProducts.length === 1 ? 'product' : 'products'}
        </p>

        {filtersActive && (
          <button
            type="button"
            className="clear-filters"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        )}
      </div>

      {/* ---------- RESULTS ---------- */}
      {visibleProducts.length === 0 ? (
        <div className="no-results">
          <h3>No products match your search</h3>
          <p>
            Try another name, or clear the filters to see the full
            catalogue again.
          </p>
          <button
            type="button"
            className="continue-button"
            onClick={clearFilters}
          >
            CLEAR FILTERS
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isNew={isNew?.(product) ?? false}
              onAddToCart={onAddToCart}
              onShowDetails={onShowDetails}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Catalog;
