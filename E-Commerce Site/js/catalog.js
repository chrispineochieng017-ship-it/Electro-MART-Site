import { productCard, escapeHTML, money } from "./core.js";

export function init({ products }) {
  const app = document.querySelector("#app");
  const params = new URLSearchParams(location.search);
  const brands = [...new Set(products.map((product) => product.brand))].sort();
  const categories = [...new Set(products.map((product) => product.category))].sort();
  app.innerHTML = `<section class="page-banner"><div class="container"><p class="eyebrow">ElectroMart catalogue</p><h1>Find your next favourite</h1><p>Explore sample products, prices and availability for demonstration.</p></div></section>
  <section class="container catalog-layout"><aside class="filters" aria-label="Product filters"><div class="filter-heading"><h2>Filters</h2><button class="text-button" type="button" id="clear-filters">Clear all</button></div>
    <label class="field-label" for="filter-category">Category</label><select id="filter-category"><option value="">All categories</option>${categories.map((category) => `<option>${escapeHTML(category)}</option>`).join("")}</select>
    <label class="field-label" for="filter-brand">Brand</label><select id="filter-brand"><option value="">All brands</option>${brands.map((brand) => `<option>${escapeHTML(brand)}</option>`).join("")}</select>
    <span class="field-label">Price range (KES)</span><div class="price-inputs"><label class="sr-only" for="min-price">Minimum price</label><input id="min-price" type="number" min="0" placeholder="Min"><label class="sr-only" for="max-price">Maximum price</label><input id="max-price" type="number" min="0" placeholder="Max"></div>
    <label class="field-label" for="filter-rating">Minimum rating</label><select id="filter-rating"><option value="0">Any rating</option><option value="4">4 stars &amp; up</option><option value="4.5">4.5 stars &amp; up</option></select>
    <p class="filter-note">All ratings, stock and product details are sample demonstration data.</p>
  </aside><div class="catalog-results"><div class="catalog-toolbar"><p id="result-count" aria-live="polite"></p><label>Sort by <select id="sort-products"><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="popular">Popularity</option><option value="newest">Newest</option><option value="discount">Biggest discount</option></select></label></div>
    <div id="catalog-grid" class="product-grid"></div><div class="load-more-wrap"><button id="load-more" class="button button-outline" type="button">Load more</button></div>
  </div></section>`;
  const category = params.get("category");
  if (categories.includes(category)) document.querySelector("#filter-category").value = category;
  document.querySelector("#sort-products").value = ["popular", "newest", "discount"].includes(params.get("sort")) ? params.get("sort") : "featured";
  const query = params.get("q");
  if (query) {
    const search = document.querySelector("#site-search");
    if (search) search.value = query;
  }
  let visible = 9;
  function render() {
    const chosenCategory = document.querySelector("#filter-category").value;
    const brand = document.querySelector("#filter-brand").value;
    const min = Number(document.querySelector("#min-price").value) || 0;
    const max = Number(document.querySelector("#max-price").value) || Infinity;
    const rating = Number(document.querySelector("#filter-rating").value);
    const term = (document.querySelector("#site-search")?.value || query || "").trim().toLowerCase();
    const list = products.filter((product) =>
      (!chosenCategory || product.category === chosenCategory) &&
      (!brand || product.brand === brand) &&
      product.price >= min && product.price <= max &&
      product.rating >= rating &&
      (!term || `${product.name} ${product.brand} ${product.category} ${product.description}`.toLowerCase().includes(term))
    );
    const sort = document.querySelector("#sort-products").value;
    if (sort === "price-low") list.sort((a, b) => a.price - b.price);
    if (sort === "price-high") list.sort((a, b) => b.price - a.price);
    if (sort === "popular") list.sort((a, b) => b.reviews - a.reviews);
    if (sort === "newest") list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (sort === "discount") list.sort((a, b) => b.discountPercentage - a.discountPercentage);
    document.querySelector("#result-count").textContent = `${list.length} sample product${list.length === 1 ? "" : "s"}`;
    document.querySelector("#catalog-grid").innerHTML = list.length
      ? list.slice(0, visible).map(productCard).join("")
      : `<div class="empty-state"><span class="empty-icon">⌕</span><h2>No matching products</h2><p>Try adjusting or clearing your filters.</p></div>`;
    document.querySelector("#load-more").hidden = visible >= list.length || list.length === 0;
  }
  document.querySelector(".filters").addEventListener("input", () => { visible = 9; render(); });
  document.querySelector("#sort-products").addEventListener("change", render);
  document.querySelector("#site-search").addEventListener("input", render);
  document.querySelector("#load-more").addEventListener("click", () => { visible += 9; render(); });
  document.querySelector("#clear-filters").addEventListener("click", () => {
    document.querySelectorAll(".filters select").forEach((select) => { select.selectedIndex = 0; });
    document.querySelector("#min-price").value = "";
    document.querySelector("#max-price").value = "";
    if (document.querySelector("#site-search")) document.querySelector("#site-search").value = "";
    visible = 9;
    render();
  });
  document.querySelector("#min-price").setAttribute("aria-label", "Minimum price");
  document.querySelector("#max-price").setAttribute("aria-label", "Maximum price");
  render();
}
