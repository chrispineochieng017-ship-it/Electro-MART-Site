import { addToCart, escapeHTML, money, readStorage, STORAGE, toggleWishlist } from "./core.js";

export function init({ products }) {
  const product = products.find((item) => item.id === new URLSearchParams(location.search).get("id"));
  const app = document.querySelector("#app");
  if (!product) {
    app.innerHTML = `<section class="container empty-state page-empty"><span class="empty-icon">?</span><h1>Product not found</h1><p>This product may have been removed from the demo catalogue.</p><a class="button button-primary" href="products.html">Browse products</a></section>`;
    return;
  }
  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  const discount = product.discountPercentage;
  const specs = Object.entries(product.specs || {});
  const stockText = product.stock > 5 ? "In stock" : product.stock > 0 ? `Only ${product.stock} left in demo stock` : "Out of stock";
  app.innerHTML = `<div class="container breadcrumbs"><a href="index.html">Home</a><span>/</span><a href="products.html">Products</a><span>/</span><span>${escapeHTML(product.name)}</span></div>
  <section class="container product-detail"><div class="detail-gallery"><div class="detail-main-image"><img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" onerror="this.onerror=null;this.src='assets/product-placeholder.svg'">${discount ? `<span class="badge badge-sale">-${discount}%</span>` : ""}</div><div class="gallery-caption">Product image shown for demonstration purposes.</div></div>
  <div class="detail-copy"><p class="eyebrow">${escapeHTML(product.brand)} · ${escapeHTML(product.category)}</p><h1>${escapeHTML(product.name)}</h1><p class="rating large-rating"><span aria-hidden="true">★</span> ${product.rating} <span class="muted">(${product.reviews} sample ratings)</span></p><div class="detail-price"><strong>${money(product.price)}</strong>${product.previousPrice ? `<del>${money(product.previousPrice)}</del><span class="badge badge-sale">${discount}% off</span>` : ""}</div>
  <p class="stock-status ${product.stock ? "in-stock" : "out-stock"}">${stockText}</p><p class="detail-description">${escapeHTML(product.description)}</p>
  <div class="purchase-row"><label for="quantity">Quantity</label><input id="quantity" type="number" min="1" max="${Math.max(1, product.stock)}" value="1" ${product.stock ? "" : "disabled"}><button id="detail-add" class="button button-primary" type="button" ${product.stock ? "" : "disabled"}>Add to cart</button><button id="detail-wish" class="button button-outline" type="button">♡ Wishlist</button></div>
  <div class="spec-panel"><h2>Specifications</h2><dl>${specs.map(([key, value]) => `<div><dt>${escapeHTML(key)}</dt><dd>${escapeHTML(value)}</dd></div>`).join("")}<div><dt>Demo stock</dt><dd>${product.stock} units</dd></div></dl></div></div></section>
  <section class="section section-soft"><div class="container"><div class="section-heading"><div><p class="eyebrow">From the community</p><h2>Ratings &amp; reviews</h2></div></div><div class="review-disclaimer"><span class="rating large-rating">★ ${product.rating} / 5</span><p>${product.reviews} sample ratings are shown for catalogue demonstration. No individual customer reviews are represented as real.</p></div></div></section>
  ${related.length ? `<section class="section container"><div class="section-heading"><div><p class="eyebrow">More to explore</p><h2>Related products</h2></div></div><div class="product-grid">${related.map((item) => `<article class="product-card"><a class="product-image" href="product-details.html?id=${encodeURIComponent(item.id)}"><img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" loading="lazy" onerror="this.onerror=null;this.src='assets/product-placeholder.svg'"></a><div class="product-info"><p class="eyebrow">${escapeHTML(item.brand)}</p><a class="product-name" href="product-details.html?id=${encodeURIComponent(item.id)}">${escapeHTML(item.name)}</a><strong>${money(item.price)}</strong></div></article>`).join("")}</div></section>` : ""}`;
  document.querySelector("#detail-add").addEventListener("click", () => {
    const quantity = Number(document.querySelector("#quantity").value);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) {
      document.querySelector("#quantity").setCustomValidity(`Enter a whole number from 1 to ${product.stock}.`);
      document.querySelector("#quantity").reportValidity();
      return;
    }
    document.querySelector("#quantity").setCustomValidity("");
    addToCart(product, quantity);
  });
  document.querySelector("#quantity").addEventListener("input", (event) => event.target.setCustomValidity(""));
  document.querySelector("#detail-wish").addEventListener("click", () => toggleWishlist(product));
}
