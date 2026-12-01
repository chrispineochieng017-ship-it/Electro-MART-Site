import { escapeHTML, money, readStorage, STORAGE, writeStorage, notify } from "./core.js";

export function init({ products }) {
  const app = document.querySelector("#app");
  const categories = [...new Set(products.map((product) => product.category))].sort();
  function render() {
    const orders = readStorage(STORAGE.orders, []);
    const sales = orders.reduce((total, order) => total + order.total, 0);
    const lowStock = products.filter((product) => product.stock <= 5);
    app.innerHTML = `<section class="page-banner"><div class="container"><p class="eyebrow">Store tools · frontend demo</p><h1>Admin dashboard</h1><p>Changes and sample order data are stored only in this browser. This dashboard is not production-secure.</p></div></section>
    <section class="container admin-content"><div class="demo-alert"><strong>Demonstration only</strong><p>There is no backend, access control or real sales data. Do not use this admin interface for a live store.</p></div>
    <div class="stats-grid"><article class="stat-card"><span>Total products</span><strong>${products.length}</strong></article><article class="stat-card"><span>Demo orders</span><strong>${orders.length}</strong></article><article class="stat-card"><span>Demo sales</span><strong>${money(sales)}</strong></article><article class="stat-card"><span>Low stock (≤ 5)</span><strong>${lowStock.length}</strong></article></div>
    <div class="admin-columns"><section class="admin-panel"><div class="panel-heading"><div><p class="eyebrow">Catalogue management</p><h2>Products</h2></div><button id="new-product" class="button button-primary button-small" type="button">+ Add product</button></div>
      <form id="product-form" class="product-form" hidden><h3 id="form-title">Add sample product</h3><input type="hidden" name="id"><div class="form-grid"><label>Name<input name="name" required></label><label>Brand<input name="brand" required></label><label>Category<select name="category" required>${categories.map((category) => `<option>${escapeHTML(category)}</option>`).join("")}</select></label><label>Price (KES)<input name="price" type="number" min="1" required></label><label>Previous price (optional)<input name="previousPrice" type="number" min="0"></label><label>Stock<input name="stock" type="number" min="0" required></label><label>Image URL<input name="image" type="url" required placeholder="https://..."></label><label>Description<input name="description" required></label></div><div class="checkout-buttons"><button class="button button-primary button-small" type="submit">Save product</button><button class="button button-outline button-small" id="cancel-product" type="button">Cancel</button></div></form>
      <div class="table-wrap"><table><thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead><tbody>${products.map((product) => `<tr><td><strong>${escapeHTML(product.name)}</strong><small>${escapeHTML(product.brand)} · ${escapeHTML(product.category)}</small></td><td>${money(product.price)}</td><td class="${product.stock <= 5 ? "low-stock" : ""}">${product.stock}</td><td><button class="text-button" data-edit="${escapeHTML(product.id)}">Edit</button><button class="text-button danger" data-delete="${escapeHTML(product.id)}">Delete</button></td></tr>`).join("")}</tbody></table></div>
    </section><section class="admin-panel"><p class="eyebrow">Demo orders</p><h2>Recent orders</h2>${orders.length ? `<div class="table-wrap"><table><thead><tr><th>Reference</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>${orders.slice(0, 8).map((order) => `<tr><td>${escapeHTML(order.reference)}</td><td>${escapeHTML(order.customer.name)}</td><td>${money(order.total)}</td><td>${escapeHTML(order.status)}</td></tr>`).join("")}</tbody></table></div>` : `<div class="empty-state compact-empty"><p>No demo orders yet. Complete a simulated checkout to see orders here.</p></div>`}</section></div></section>`;
    document.querySelector("#new-product").addEventListener("click", () => showForm());
    document.querySelector("#cancel-product").addEventListener("click", hideForm);
    document.querySelector("#product-form").addEventListener("submit", saveProduct);
    app.addEventListener("click", handleProductActions);
  }
  function handleProductActions(event) {
    const edit = event.target.closest("[data-edit]");
    const remove = event.target.closest("[data-delete]");
    if (edit) {
      const product = products.find((item) => item.id === edit.dataset.edit);
      if (product) showForm(product);
    }
    if (remove) {
      const product = products.find((item) => item.id === remove.dataset.delete);
      if (!product || !window.confirm(`Delete "${product.name}" from the demo catalogue?`)) return;
      const overrides = readStorage(STORAGE.products, []);
      writeStorage(STORAGE.products, [...overrides.filter((item) => item.id !== product.id), { id: product.id, deleted: true }]);
      notify("Demo product deleted.");
      location.reload();
    }
  }
  function showForm(product = null) {
    const form = document.querySelector("#product-form");
    form.hidden = false;
    document.querySelector("#form-title").textContent = product ? "Edit sample product" : "Add sample product";
    form.elements.id.value = product?.id || "";
    form.elements.name.value = product?.name || "";
    form.elements.brand.value = product?.brand || "";
    form.elements.category.value = product?.category || categories[0];
    form.elements.price.value = product?.price ?? "";
    form.elements.previousPrice.value = product?.previousPrice ?? "";
    form.elements.stock.value = product?.stock ?? 0;
    form.elements.image.value = product?.image || "";
    form.elements.description.value = product?.description || "";
    form.scrollIntoView({ behavior: "smooth", block: "center" });
    form.elements.name.focus();
  }
  function hideForm() { document.querySelector("#product-form").hidden = true; }
  function saveProduct(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const fields = Object.fromEntries(new FormData(form).entries());
    const existing = products.find((product) => product.id === fields.id);
    const product = {
      ...(existing || {}),
      id: fields.id || `demo-${Date.now().toString(36)}`,
      name: fields.name.trim(), brand: fields.brand.trim(), category: fields.category,
      price: Number(fields.price), previousPrice: fields.previousPrice ? Number(fields.previousPrice) : null,
      stock: Number(fields.stock), image: fields.image.trim(), description: fields.description.trim(),
      rating: existing?.rating || 0, reviews: existing?.reviews || 0,
      createdAt: existing?.createdAt || new Date().toISOString().slice(0, 10),
      specs: existing?.specs || {}
    };
    const overrides = readStorage(STORAGE.products, []).filter((item) => item.id !== product.id);
    writeStorage(STORAGE.products, [...overrides, product]);
    notify(existing ? "Demo product updated." : "Demo product added.");
    location.reload();
  }
  render();
}
