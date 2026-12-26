// ================= TEMPORARY E2E VERIFICATION HARNESS =================
// Drives headless Chrome (remote debugging port 9222) against the Vite dev
// server to verify: rendering, images, navigation, product details, cart,
// mobile responsiveness, console/network errors. Not part of the app.

const APP = 'http://localhost:5173/';
const DEBUG = 'http://127.0.0.1:9222';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let failures = 0;
function assert(name, cond, extra = '') {
  if (cond) {
    console.log('PASS:', name);
  } else {
    failures++;
    console.log('FAIL:', name, extra ? `| ${extra}` : '');
  }
}

async function newTarget(url) {
  let res = await fetch(`${DEBUG}/json/new?${encodeURIComponent(url)}`, {
    method: 'PUT',
  });
  if (!res.ok) {
    res = await fetch(`${DEBUG}/json/new?${encodeURIComponent(url)}`);
  }
  return res.json();
}

const target = await newTarget(APP);
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.onopen = resolve;
  ws.onerror = () => reject(new Error('WebSocket connection failed'));
});

let msgId = 0;
const pending = new Map();
const consoleErrors = [];
const exceptions = [];
const badResponses = [];
const failedRequests = [];
const requestUrls = new Map();

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);

  if (msg.id !== undefined && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
    return;
  }

  switch (msg.method) {
    case 'Runtime.consoleAPICalled': {
      if (msg.params.type === 'error') {
        const text = msg.params.args
          .map((a) => a.value ?? a.description ?? '')
          .join(' ');
        consoleErrors.push(text);
      }
      break;
    }
    case 'Runtime.exceptionThrown': {
      const d = msg.params.exceptionDetails;
      exceptions.push(
        d.exception?.description || d.text || 'unknown exception'
      );
      break;
    }
    case 'Log.entryAdded': {
      const e = msg.params.entry;
      if (e.level === 'error') {
        consoleErrors.push(`[${e.source}] ${e.text} ${e.url ?? ''}`.trim());
      }
      break;
    }
    case 'Network.requestWillBeSent': {
      requestUrls.set(msg.params.requestId, msg.params.request.url);
      break;
    }
    case 'Network.responseReceived': {
      const r = msg.params.response;
      if (r.status >= 400) badResponses.push(`${r.status} ${r.url}`);
      break;
    }
    case 'Network.loadingFailed': {
      const url =
        requestUrls.get(msg.params.requestId) ||
        msg.params.blockedReason ||
        'unknown';
      failedRequests.push(`${msg.params.errorText} ${url}`);
      break;
    }
    default:
      break;
  }
};

function send(method, params = {}) {
  return new Promise((resolve) => {
    const id = ++msgId;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function js(expression, { awaitPromise = false } = {}) {
  const res = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise,
  });
  if (res.result?.exceptionDetails) {
    throw new Error(
      res.result.exceptionDetails.exception?.description ||
        'evaluation failed'
    );
  }
  return res.result?.result?.value;
}

async function waitFor(expression, timeout = 12000, interval = 200) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const value = await js(expression);
      if (value) return value;
    } catch {
      /* keep polling */
    }
    await sleep(interval);
  }
  return null;
}

// Sets a React-controlled <input> value and fires the input event.
async function setInput(selector, value) {
  await js(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value'
    ).set;
    setter.call(el, ${JSON.stringify(value)});
    el.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  await sleep(350);
}

// Sets a React-controlled <select> value and fires the change event.
async function setSelect(selector, value) {
  await js(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(
      HTMLSelectElement.prototype,
      'value'
    ).set;
    setter.call(el, ${JSON.stringify(value)});
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`);
  await sleep(350);
}

async function click(selector) {
  const found = await js(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return false;
    el.click();
    return true;
  })()`);
  if (!found) assert(`click target exists: ${selector}`, false, 'not found');
  await sleep(500);
  return found;
}

// =====================================================================
// 1. HOME PAGE RENDER (blank page check)
// =====================================================================
await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', {
  width: 1366,
  height: 900,
  deviceScaleFactor: 1,
  mobile: false,
});
await send('Page.navigate', { url: APP });

assert(
  'React renders (website container present, no blank page)',
  Boolean(await waitFor('Boolean(document.querySelector(".website"))'))
);
assert(
  'Hero heading rendered',
  (await js('document.querySelector(".hero h1")?.textContent')) ===
    'BEL FASHION HOUSE'
);
assert(
  '12 product cards on home (8 featured + 4 new arrivals)',
  (await js('document.querySelectorAll(".product-card").length')) === 12,
  String(await js('document.querySelectorAll(".product-card").length'))
);
assert(
  'Brand introduction section rendered',
  (await js('document.querySelector(".brand-intro") !== null')) === true
);
assert(
  'Shop-by-category cards show real product photos (4)',
  (await js('document.querySelectorAll(".category-icon img").length')) === 4,
  String(await js('document.querySelectorAll(".category-icon img").length'))
);
assert(
  'Why-choose-us section rendered (4 value cards)',
  (await js('document.querySelectorAll(".value-card").length')) === 4,
  String(await js('document.querySelectorAll(".value-card").length'))
);
assert(
  'Call-to-action section rendered',
  (await js('document.querySelector(".cta") !== null')) === true
);
assert(
  '5 navigation links',
  (await js('document.querySelectorAll(".nav-links a").length')) === 5
);
assert(
  'Cart button present',
  (await js('document.querySelector(".cart-button") !== null')) === true
);
assert(
  '4 category cards',
  (await js('document.querySelectorAll(".category-card").length')) === 4
);
assert(
  'Footer rendered',
  (await js('document.querySelector(".footer") !== null')) === true
);
assert(
  'No Vite error overlay',
  (await js('document.querySelectorAll("vite-error-overlay").length')) === 0
);

// =====================================================================
// 2. IMAGES
// =====================================================================
await js(
  `Promise.race([
    Promise.all([...document.images].map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((r) => {
            img.addEventListener('load', r, { once: true });
            img.addEventListener('error', r, { once: true });
          })
    )),
    new Promise((r) => setTimeout(r, 45000)),
  ])`,
  { awaitPromise: true }
);

const imgReport = await js(`(() => {
  const all = [...document.images];
  const broken = all
    .filter((img) => img.complete && img.naturalWidth === 0)
    .map((img) => img.currentSrc || img.src);
  return { total: all.length, loaded: all.filter((i) => i.naturalWidth > 0).length, broken };
})()`);

assert(
  `all ${imgReport.total} home images loaded (0 broken)`,
  imgReport.broken.length === 0,
  JSON.stringify(imgReport.broken)
);
assert(
  'Sport Watch shows branded placeholder (no photo exists)',
  (await js(
    'document.querySelectorAll(".product-card .image-placeholder").length'
  )) === 1
);

// =====================================================================
// 3. NAVIGATION (all routes)
// ====================================================

async function visit(route, expectedTitle, expectedCount) {
  await click(`.nav-links a[href="#/${route}"]`);
  await waitFor(
    `location.hash === '#/${route}' && Boolean(document.querySelector(".category-hero"))`
  );
  assert(
    `route #/${route} renders (${expectedTitle} page)`,
    (await js('document.querySelector(".category-hero h1")?.textContent')) ===
      expectedTitle
  );
  assert(
    `#${route} shows ${expectedCount} products`,
    (await js('document.querySelectorAll(".product-card").length')) ===
      expectedCount,
    String(await js('document.querySelectorAll(".product-card").length'))
  );
  assert(
    `#${route} active nav link highlighted`,
    (await js(
      'document.querySelector(".nav-links a.active")?.getAttribute("href")'
    )) === `#/${route}`
  );
}

await visit('clothes', 'Clothes', 6);
await visit('shoes', 'Shoes', 4);
await visit('bags', 'Bags', 4);
await visit('watches', 'Watches', 4);

assert(
  'Watches page: Casual Watch has its image',
  Boolean(
    await js(
      `[...document.querySelectorAll(".product-card")].some((c) =>
        c.textContent.includes("Casual Watch") && c.querySelector("img[src*='casual-watch']"))`
    )
  )
);
assert(
  'Watches page: Sport Watch uses placeholder, not broken image',
  Boolean(
    await js(
      `[...document.querySelectorAll(".product-card")].some((c) =>
        c.textContent.includes("Sport Watch") && c.querySelector(".image-placeholder"))`
    )
  )
);

// Back home
await click('.nav-links a[href="#/"]');
await waitFor('location.hash === "#/" || location.hash === ""');
assert(
  'Home route restores home sections (12 cards)',
  (await js('document.querySelectorAll(".product-card").length')) === 12,
  String(await js('document.querySelectorAll(".product-card").length'))
);

// =====================================================================
// 3b. SHOP PAGE (search / filter / sort)
// ====================================================
await click('.search-button');
await waitFor('location.hash === "#/shop"');
assert(
  'Shop page renders with search toolbar',
  Boolean(await waitFor('Boolean(document.querySelector(".catalog-toolbar"))'))
);
assert(
  'Shop page lists all 18 products',
  (await js('document.querySelectorAll(".product-card").length')) === 18,
  String(await js('document.querySelectorAll(".product-card").length'))
);

await setInput('.search-field input', 'watch');
await sleep(400);
assert(
  'Search by name "watch" -> 4 watches',
  (await js('document.querySelectorAll(".product-card").length')) === 4,
  String(await js('document.querySelectorAll(".product-card").length'))
);

await setInput('.search-field input', 'qqqq');
await sleep(400);
assert(
  'No-match search shows empty state',
  Boolean(await js('document.querySelector(".no-results") !== null'))
);
await click('.no-results .continue-button');
assert(
  'Clear filters restores full shop list',
  (await js('document.querySelectorAll(".product-card").length')) === 18,
  String(await js('document.querySelectorAll(".product-card").length'))
);

await setSelect('select[aria-label="Sort products"]', 'price-asc');
await sleep(350);
assert(
  'Sort price low->high puts 18,000 RWF first',
  (String(await js('document.querySelector(".product-card .product-price")?.textContent') || '')).startsWith('18,000'),
  String(await js('document.querySelector(".product-card .product-price")?.textContent'))
);

// Back to the default order and return home for the modal/cart tests.
await setSelect('select[aria-label="Sort products"]', 'featured');
await click('.nav-links a[href="#/"]');
await waitFor('location.hash === "#/" || location.hash === ""');
await sleep(300);
assert(
  'Back on home after shop visit',
  (await js('document.querySelectorAll(".product-card").length')) === 12,
  String(await js('document.querySelectorAll(".product-card").length'))
);

// =====================================================================
// 4. PRODUCT DETAILS MODAL
// =====================================================================
await click('.product-card .product-image');
assert(
  'Product details modal opens',
  Boolean(await waitFor('Boolean(document.querySelector(".product-modal"))'))
);
assert(
  'Modal shows product name',
  (await js('document.querySelector(".product-modal h2")?.textContent')) ===
    'Classic Black Shirt'
);
assert(
  'Modal shows price in RWF',
  (await js('document.querySelector(".modal-price")?.textContent')).includes(
    'RWF'
  )
);

// Escape closes it
await js(
  "window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))"
);
await sleep(400);
assert(
  'Escape closes the modal',
  (await js('document.querySelectorAll(".product-modal").length')) === 0
);

// =====================================================================
// 5. SHOPPING CART
// =====================================================================
// Add Classic Black Shirt (25,000)
await click('.product-card .add-cart-button');
assert(
  'Cart drawer opens after Add to Cart',
  Boolean(await waitFor('Boolean(document.querySelector(".cart-drawer"))'))
);
assert(
  'Cart badge shows 1',
  (await js('document.querySelector(".cart-badge")?.textContent')) === '1'
);
assert(
  'Cart header shows 1 item',
  (await js('document.querySelector(".cart-header h2")?.textContent')) ===
    'YOUR CART (1)'
);
assert(
  'Line total = 25,000 RWF',
  (await js('document.querySelector(".cart-line-total")?.textContent')) ===
    (25000).toLocaleString() + ' RWF'
);

// Increase quantity
await click('.quantity-controls button:last-child');
assert(
  'Quantity + updates badge to 2 (duplicate adds increment)',
  (await js('document.querySelector(".cart-badge")?.textContent')) === '2'
);
assert(
  'Line total doubles to 50,000 RWF',
  (await js('document.querySelector(".cart-line-total")?.textContent')) ===
    (50000).toLocaleString() + ' RWF'
);

// Add a second, different product
await click('.drawer-close');
await sleep(300);
const cards = await js('document.querySelectorAll(".product-card").length');
assert('cards reachable again after closing drawer', cards === 12, String(cards));
await js('document.querySelectorAll(".product-card")[1].querySelector(".add-cart-button").click()');
await sleep(500);
assert(
  'Second product adds new line (badge = 3)',
  (await js('document.querySelector(".cart-badge")?.textContent')) === '3'
);
const totalText = await js(
  'document.querySelector(".summary-total span:last-child")?.textContent'
);
assert(
  'Subtotal = 110,000 RWF (50k + 60k)',
  totalText === (110000).toLocaleString() + ' RWF',
  String(totalText)
);
assert(
  'Two cart lines rendered',
  (await js('document.querySelectorAll(".cart-item").length')) === 2
);

// Decrease second item (qty 1) -> removed
await js(
  'document.querySelectorAll(".cart-item")[1].querySelector(".quantity-controls button").click()'
);
await sleep(400);
assert(
  'Decrease from qty 1 removes the line',
  (await js('document.querySelectorAll(".cart-item").length')) === 1
);
assert(
  'Totals recalculate after removal (badge = 2)',
  (await js('document.querySelector(".cart-badge")?.textContent')) === '2'
);

// Decrease first item twice -> empty state
await click('.quantity-controls button');
await sleep(300);
assert(
  'Quantity decreased to 1',
  (await js('document.querySelector(".quantity-value")?.textContent')) === '1'
);
await click('.quantity-controls button');
assert(
  'Empty-cart state appears when last item removed',
  Boolean(await waitFor('Boolean(document.querySelector(".cart-empty"))'))
);
assert(
  'Badge hidden when cart empty',
  (await js('document.querySelectorAll(".cart-badge").length')) === 0
);
assert(
  'Cart header shows 0',
  (await js('document.querySelector(".cart-header h2")?.textContent')) ===
    'YOUR CART (0)'
);

// Start shopping closes drawer
await click('.cart-empty .shop-button');
await sleep(400);
assert(
  '"Start Shopping" closes the drawer',
  (await js('document.querySelectorAll(".cart-drawer").length')) === 0
);

// REMOVE button path
await js('document.querySelectorAll(".product-card")[2].querySelector(".add-cart-button").click()');
await sleep(500);
await click('.remove-button');
assert(
  'REMOVE button empties the cart',
  Boolean(await waitFor('Boolean(document.querySelector(".cart-empty"))'))
);
await click('.drawer-close');

// =====================================================================
// 5b. PRODUCT DETAILS QUANTITY SELECTOR
// =====================================================================
await click('.product-card .product-image');
assert(
  'Modal opens for the quantity test',
  Boolean(await waitFor('Boolean(document.querySelector(".product-modal"))'))
);
assert(
  'Modal quantity starts at 1 with minus disabled',
  (await js('document.querySelector(".modal-quantity .quantity-value")?.textContent')) === '1' &&
    (await js('document.querySelector(".modal-quantity .quantity-controls button")?.disabled')) === true
);
await click('.modal-quantity .quantity-controls button:last-child');
assert(
  'Modal quantity increases to 2',
  (await js('document.querySelector(".modal-quantity .quantity-value")?.textContent')) === '2',
  String(await js('document.querySelector(".modal-quantity .quantity-value")?.textContent'))
);
assert(
  'Modal line total = 50,000 RWF (2 × 25,000)',
  (await js('document.querySelector(".modal-line-total")?.textContent')) ===
    (50000).toLocaleString() + ' RWF',
  String(await js('document.querySelector(".modal-line-total")?.textContent'))
);
await click('.modal-actions .add-cart-button');
assert(
  'Adding quantity 2 from the modal puts 2 in the cart',
  Boolean(await waitFor('Boolean(document.querySelector(".cart-drawer"))')) &&
    (await js('document.querySelector(".cart-badge")?.textContent')) === '2',
  String(await js('document.querySelector(".cart-badge")?.textContent'))
);
assert(
  'Modal closed after adding to cart',
  (await js('document.querySelectorAll(".product-modal").length')) === 0
);
await click('.drawer-close');
await sleep(300);

// =====================================================================
// 6. MOBILE RESPONSIVENESS (below 600px)
// =====================================================================
await send('Emulation.setDeviceMetricsOverride', {
  width: 390,
  height: 844,
  deviceScaleFactor: 2,
  mobile: true,
});
await sleep(600);

assert(
  'Mobile: hamburger button visible',
  (await js(
    'getComputedStyle(document.querySelector(".menu-button")).display'
  )) !== 'none'
);
assert(
  'Mobile: desktop links hidden by default',
  (await js('getComputedStyle(document.querySelector(".nav-links")).display')) ===
    'none'
);
assert(
  'Mobile: no horizontal overflow',
  (await js('document.documentElement.scrollWidth')) <= 391,
  String(await js('document.documentElement.scrollWidth'))
);
assert(
  'Mobile: single-column product grid',
  (await js(
    'getComputedStyle(document.querySelector(".products-grid")).gridTemplateColumns.split(" ").length'
  )) === 1
);

await click('.menu-button');
assert(
  'Mobile: menu opens with all 5 links',
  (await js('document.querySelectorAll(".nav-links.open a").length')) === 5
);
await click('.nav-links a[href="#/watches"]');
await waitFor('location.hash === "#/watches"');
await sleep(400);
assert(
  'Mobile: navigating from menu works and menu closes',
  (await js('document.querySelectorAll(".nav-links.open").length')) === 0 &&
    (await js('document.querySelector(".category-hero h1")?.textContent')) ===
      'Watches'
);

// Cart at mobile width
await js(
  'document.querySelector(".product-card .add-cart-button").click()'
);
await sleep(600);
assert(
  'Mobile: cart drawer opens full-width',
  (await js('Boolean(document.querySelector(".cart-drawer"))')) &&
    (await js('document.querySelector(".cart-drawer").getBoundingClientRect().width')) >= 389
);
assert(
  'Mobile: no horizontal overflow with cart open',
  (await js('document.documentElement.scrollWidth')) <= 391
);
await click('.drawer-close');
await click('.menu-button');
await click('.nav-links a[href="#/"]');

// Back to desktop for the final audit
await send('Emulation.setDeviceMetricsOverride', {
  width: 1366,
  height: 900,
  deviceScaleFactor: 1,
  mobile: false,
});
await sleep(500);

// =====================================================================
// 7. CONSOLE / NETWORK AUDIT
// =====================================================================
await sleep(1500);

const appBadResponses = badResponses.filter((line) =>
  line.includes('localhost:5173')
);
const appFailedRequests = failedRequests.filter((line) =>
  line.includes('localhost:5173')
);
const externalNoise = [...badResponses, ...failedRequests].filter(
  (line) => !line.includes('localhost:5173')
);
const appConsoleErrors = consoleErrors.filter(
  (line) => !/fonts\.(googleapis|gstatic)/.test(line)
);

assert(
  'No runtime exceptions',
  exceptions.length === 0,
  exceptions.slice(0, 3).join(' || ')
);
assert(
  'No console errors from the app',
  appConsoleErrors.length === 0,
  appConsoleErrors.slice(0, 3).join(' || ')
);
assert(
  'No failed local requests (404s etc.)',
  appBadResponses.length === 0 && appFailedRequests.length === 0,
  [...appBadResponses, ...appFailedRequests].slice(0, 5).join(' || ')
);

if (exceptions.length) console.log('\nEXCEPTIONS:', exceptions.join('\n'));
if (consoleErrors.length)
  console.log('\nCONSOLE ERRORS:', consoleErrors.join('\n'));
if (badResponses.length)
  console.log('\nBAD RESPONSES:', badResponses.join('\n'));
if (failedRequests.length)
  console.log('\nFAILED REQUESTS:', failedRequests.join('\n'));
if (externalNoise.length)
  console.log('\nEXTERNAL (non-app) NETWORK NOTES:', externalNoise.join('\n'));

console.log(
  `\n===== ${failures === 0 ? 'ALL CHECKS PASSED' : failures + ' CHECK(S) FAILED'} =====`
);
process.exit(failures === 0 ? 0 : 1);
