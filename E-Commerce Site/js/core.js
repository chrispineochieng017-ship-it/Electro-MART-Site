export const STORAGE = {
  cart: "electromart.cart",
  wishlist: "electromart.wishlist",
  theme: "electromart.theme",
  user: "electromart.user",
  accounts: "electromart.accounts",
  orders: "electromart.orders",
  products: "electromart.products"
};

export async function loadProducts() {
  const response = await fetch("./data/products.json");
  if (!response.ok) throw new Error("Could not load the product catalogue.");
  const products = await response.json();
  const overrides = readStorage(STORAGE.products, []);
  const changed = new Map(overrides.map((product) => [product.id, product]));
  const merged = products.map((product) => changed.get(product.id) || product)
    .filter((product) => !product.deleted)
    .concat(overrides.filter((product) => !product.deleted && !products.some((item) => item.id === product.id)));
  return merged.map((product) => ({
    ...product,
    discountPercentage: product.previousPrice ? Math.round((1 - product.price / product.previousPrice) * 100) : 0
  }));
}

export function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    console.error(`Unable to read ${key} from localStorage.`, error);
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Unable to save ${key} to localStorage.`, error);
    notify("Your browser could not save this change.");
  }
}

export function money(value) {
  return new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(value);
}

export function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

export function notify(message) {
  const toast = document.querySelector("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(notify.timeout);
  notify.timeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

export function imageHTML(product, className = "") {
  const src = escapeHTML(product.image || "");
  const alt = escapeHTML(product.name);
  return `<img class="${className}" src="${src}" alt="${alt}" loading="lazy" onerror="this.onerror=null;this.src='assets/product-placeholder.svg'">`;
}

export function productCard(product) {
  const discount = product.discountPercentage;
  return `<article class="product-card">
    <a class="product-image" href="product-details.html?id=${encodeURIComponent(product.id)}">
      ${imageHTML(product)}
      ${discount ? `<span class="badge badge-sale">-${discount}%</span>` : ""}
    </a>
    <button class="icon-button card-wish" type="button" aria-label="Add ${escapeHTML(product.name)} to wishlist" data-wish="${escapeHTML(product.id)}">♡</button>
    <div class="product-info">
      <p class="eyebrow">${escapeHTML(product.brand)} · ${escapeHTML(product.category)}</p>
      <a class="product-name" href="product-details.html?id=${encodeURIComponent(product.id)}">${escapeHTML(product.name)}</a>
      <p class="rating"><span aria-hidden="true">★</span> ${product.rating} <span class="muted">(${product.reviews})</span></p>
      <div class="price-row"><strong>${money(product.price)}</strong>${product.previousPrice ? `<del>${money(product.previousPrice)}</del>` : ""}</div>
      <button class="button button-outline button-small" type="button" data-add="${escapeHTML(product.id)}" ${product.stock < 1 ? "disabled" : ""}>${product.stock < 1 ? "Out of stock" : "Add to cart"}</button>
    </div>
  </article>`;
}

export function addToCart(product, quantity = 1) {
  if (!product || product.stock < 1) return notify("This product is currently out of stock.");
  const cart = readStorage(STORAGE.cart, []);
  const line = cart.find((item) => item.id === product.id);
  if (line) {
    if (line.quantity + quantity > product.stock) return notify(`Only ${product.stock} available in demo stock.`);
    line.quantity += quantity;
  } else {
    cart.push({ id: product.id, quantity: Math.min(quantity, product.stock) });
  }
  writeStorage(STORAGE.cart, cart);
  updateHeaderCounts();
  notify("Added to your cart.");
}

export function toggleWishlist(product) {
  const list = readStorage(STORAGE.wishlist, []);
  const exists = list.includes(product.id);
  writeStorage(STORAGE.wishlist, exists ? list.filter((id) => id !== product.id) : [...list, product.id]);
  updateHeaderCounts();
  notify(exists ? "Removed from wishlist." : "Added to wishlist.");
}

export function updateHeaderCounts() {
  const cart = readStorage(STORAGE.cart, []);
  const wishlist = readStorage(STORAGE.wishlist, []);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  document.querySelectorAll("[data-cart-count]").forEach((el) => { el.textContent = cartCount; });
  document.querySelectorAll("[data-wish-count]").forEach((el) => { el.textContent = wishlist.length; });
}

export function bindProductActions(products) {
  document.addEventListener("click", (event) => {
    const add = event.target.closest("[data-add]");
    const wish = event.target.closest("[data-wish]");
    if (add) {
      const product = products.find((item) => item.id === add.dataset.add);
      if (product) addToCart(product);
    } else if (wish) {
      const product = products.find((item) => item.id === wish.dataset.wish);
      if (product) toggleWishlist(product);
    }
  });
}
