// =========================
// STORE CATEGORIES
// =========================
// Shared by App (routing + category pages) and the home page, so the
// four categories are declared exactly once.
// `image` reuses an existing product photo so the category cards show
// real catalogue pictures; the emoji stays as a fallback when no photo
// is available.

import products from './products';

const CATEGORIES = [
  {
    route: 'clothes',
    name: 'Clothes',
    icon: '👕',
    line: 'Discover your next look.',
  },
  {
    route: 'shoes',
    name: 'Shoes',
    icon: '👟',
    line: 'Step into your style.',
  },
  {
    route: 'bags',
    name: 'Bags',
    icon: '👜',
    line: 'Complete your look.',
  },
  {
    route: 'watches',
    name: 'Watches',
    icon: '⌚',
    line: 'Time meets elegance.',
  },
].map((category) => ({
  ...category,
  image:
    products.find((product) => product.category === category.name)?.image ??
    null,
}));

export default CATEGORIES;
