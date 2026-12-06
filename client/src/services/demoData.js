// A small, curated catalogue keeps the public Vercel demo useful without MongoDB.
const catalog = [
  ['Nova Phone Pro', 'Electronics', 449, 4.7, 'Fast 5G phone with a bright OLED display and all day battery.'],
  ['Aster Wireless Headphones', 'Electronics', 89, 4.6, 'Noise cancelling headphones with clear calls and a compact case.'],
  ['Orbit Smart Watch', 'Electronics', 129, 4.3, 'Fitness tracking, notifications and sleep insights on your wrist.'],
  ['Quantum USB C Charger', 'Electronics', 29, 4.5, 'Compact fast charger for phones, tablets and laptops.'],
  ['Zenith 4K Monitor', 'Electronics', 379, 4.8, 'A crisp 27 inch monitor for work, design and streaming.'],
  ['Halo Mechanical Keyboard', 'Electronics', 99, 4.4, 'Quiet mechanical keyboard with a comfortable wireless layout.'],
  ['Pulse Bluetooth Speaker', 'Electronics', 59, 4.2, 'Portable waterproof speaker with rich sound for travel.'],
  ['Aster Air Fryer', 'Home & Kitchen', 119, 4.6, 'Family size air fryer with quick presets and easy cleanup.'],
  ['Nova Coffee Maker', 'Home & Kitchen', 74, 4.1, 'Simple drip coffee maker with a reusable filter.'],
  ['Orbit Desk Lamp', 'Home & Kitchen', 42, 4.5, 'Dimmable LED desk lamp with USB charging and warm light.'],
  ['Zenith Cookware Set', 'Home & Kitchen', 159, 4.3, 'Durable nonstick pans for everyday home cooking.'],
  ['The Design of Everyday Things', 'Books', 24, 4.8, 'A practical book about thoughtful product and interface design.'],
  ['Aster Daily Notebook', 'Books', 12, 4.2, 'A ruled notebook for notes, journaling and planning.'],
  ['Quantum Data Science Handbook', 'Books', 39, 4.6, 'A friendly introduction to data analysis and machine learning.'],
  ['Nova Running Shoes', 'Sports', 89, 4.4, 'Lightweight running shoes for road training and daily walks.'],
  ['Orbit Yoga Mat', 'Sports', 35, 4.5, 'Non slip exercise mat with a comfortable cushioned surface.'],
  ['Pulse Water Bottle', 'Sports', 19, 4.1, 'Insulated stainless steel bottle for the gym and commute.'],
  ['Halo Everyday Backpack', 'Clothing', 64, 4.3, 'Water resistant backpack with a padded laptop sleeve.'],
  ['Aster Classic Hoodie', 'Clothing', 48, 4.2, 'Soft cotton blend hoodie for cool days and travel.'],
  ['Zenith Face Serum', 'Beauty', 32, 4.5, 'Lightweight daily face serum in a recyclable glass bottle.'],
  ['Nova Car Phone Mount', 'Automotive', 22, 4.0, 'Adjustable dashboard mount for hands free navigation.'],
  ['Orbit Building Blocks', 'Toys', 31, 4.7, 'Creative construction blocks for open ended play.'],
].map(([title, category, price, rating, description], i) => ({
  _id: `demo-${i + 1}`, title, category, price, rating, description,
  popularity: 1000 - i * 31,
  keywords: `${title} ${category} ${description}`.toLowerCase().split(/\W+/).filter(Boolean),
}));

const suggestions = [...new Set(catalog.flatMap((p) => [p.title, p.category, ...p.keywords]))];

export function demoSearch(params = {}) {
  const q = String(params.q || '').trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  const minPrice = params.minPrice === undefined ? -Infinity : Number(params.minPrice);
  const maxPrice = params.maxPrice === undefined ? Infinity : Number(params.maxPrice);
  const minRating = params.minRating === undefined ? -Infinity : Number(params.minRating);
  let found = catalog.filter((p) => (!params.category || p.category === params.category)
    && p.price >= minPrice && p.price <= maxPrice && p.rating >= minRating
    && words.every((word) => p.keywords.some((term) => term.includes(word))));
  if (params.sort === 'price_asc') found.sort((a, b) => a.price - b.price);
  else if (params.sort === 'price_desc') found.sort((a, b) => b.price - a.price);
  else if (params.sort === 'rating') found.sort((a, b) => b.rating - a.rating);
  else if (params.sort === 'popularity') found.sort((a, b) => b.popularity - a.popularity);
  else found.sort((a, b) => score(b, words) - score(a, words) || b.popularity - a.popularity);
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.max(1, Math.min(50, Number(params.limit) || 12));
  const totalResults = found.length;
  const results = found.slice((page - 1) * limit, page * limit).map((p) => ({
    ...p,
    ...(q ? { _relevance: { score: Number(score(p, words).toFixed(2)) } } : {}),
  }));
  const totalPages = Math.max(1, Math.ceil(totalResults / limit));
  return {
    query: q,
    results,
    pagination: { page, limit, totalResults, totalPages, hasNextPage: page < totalPages, hasPreviousPage: page > 1 },
    cacheSource: 'demo',
    _meta: { responseTimeMs: 1, instanceId: 'browser-demo', cacheSource: 'demo' },
  };
}

function score(product, words) {
  return words.reduce((sum, word) => sum + (product.title.toLowerCase().includes(word) ? 3 : product.keywords.includes(word) ? 1 : 0), 0);
}

export function demoAutocomplete(q, limit = 8) {
  const query = String(q || '').trim().toLowerCase();
  return { query, suggestions: suggestions.filter((word) => word.toLowerCase().includes(query)).slice(0, limit).map((word) => ({ word, score: 1 })) };
}

export const demoMetrics = () => ({
  requestCount: 1842, requestsPerSecond: 0.14, errorRate: 0.002, uptimeSec: 86400,
  latency: { search: { p50: 8, p95: 21, p99: 34, samples: 946 }, autocomplete: { p50: 4, p95: 12, p99: 19, samples: 896 } },
  cache: { lru: { hitRate: 0.61 }, redis: { hitRate: 0.78 }, bloomFilter: { currentFalsePositiveRate: 0.003 } },
  rateLimit: { rejectedCount: 3 },
});
export const demoAnalytics = () => ({ totalSearches: 946, zeroResultQueries: 27, averageResponseTimeMs: 8, topQueries: [
  { query: 'phone', count: 116 }, { query: 'wireless', count: 83 }, { query: 'books', count: 61 }, { query: 'headphones', count: 48 },
] });
