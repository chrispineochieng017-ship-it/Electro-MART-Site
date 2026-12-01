import { loadProducts, bindProductActions, notify } from "./core.js";
import { renderSite } from "./site.js";

const page = document.body.dataset.page;
document.querySelector("#app").innerHTML = `<div class="loading-state" role="status"><span class="loading-spinner" aria-hidden="true"></span><p>Loading the ElectroMart demo…</p></div>`;
try {
  const products = await loadProducts();
  renderSite();
  bindProductActions(products);
  const modules = {
    home: "./home.js", products: "./catalog.js", product: "./product.js",
    cart: "./cart.js", wishlist: "./cart.js", checkout: "./checkout.js",
    login: "./auth.js", register: "./auth.js", admin: "./admin.js"
  };
  if (!modules[page]) throw new Error(`Unknown page: ${page}`);
  const module = await import(modules[page]);
  await module.init({ products, page });
} catch (error) {
  console.error(error);
  const app = document.querySelector("#app");
  if (app) app.innerHTML = `<section class="container error-state"><h1>We couldn't load the store</h1><p>${error.message}</p><p>Start a local web server and refresh the page.</p></section>`;
}
