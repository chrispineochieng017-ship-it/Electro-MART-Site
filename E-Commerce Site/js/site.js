import { readStorage, STORAGE, updateHeaderCounts, escapeHTML, notify } from "./core.js";

export function renderSite() {
  const header = document.querySelector("#site-header");
  const footer = document.querySelector("#site-footer");
  header.innerHTML = `<div class="announcement">Demo store · Enjoy free delivery on orders over KES 10,000</div>
    <header class="site-header"><div class="header-main container">
      <a class="brand" href="index.html" aria-label="ElectroMart home"><span class="brand-mark">E</span><span>Electro<span>Mart</span><small>Technology Within Your Reach</small></span></a>
      <form class="search-form" role="search" action="products.html"><label class="sr-only" for="site-search">Search products</label><input id="site-search" name="q" placeholder="Search phones, laptops, audio..." autocomplete="off"><button aria-label="Search">⌕</button></form>
      <div class="header-actions">
        <button class="icon-button menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false">☰</button>
        <a class="header-link" href="login.html"><span aria-hidden="true">♙</span><span class="hide-mobile">Account</span></a>
        <a class="header-link count-link" href="wishlist.html" aria-label="Wishlist"><span aria-hidden="true">♡</span><span class="count" data-wish-count>0</span></a>
        <a class="header-link count-link" href="cart.html" aria-label="Shopping cart"><span aria-hidden="true">🛒</span><span class="count" data-cart-count>0</span></a>
        <button class="icon-button theme-toggle" type="button" aria-label="Toggle colour theme">☾</button>
      </div>
    </div>
    <nav class="main-nav"><div class="container nav-inner">
      <a href="products.html">Shop all</a><a href="products.html?category=Smartphones">Smartphones</a><a href="products.html?category=Laptops%20and%20computers">Computers</a><a href="products.html?category=Televisions">TV &amp; Home</a><a href="products.html?category=Gaming%20consoles">Gaming</a><a href="products.html?sort=discount">Offers</a><a href="admin.html" class="admin-link">Demo admin</a>
    </div></nav></header>`;
  footer.innerHTML = `<footer class="site-footer"><div class="container footer-grid">
    <div><a class="brand brand-footer" href="index.html"><span class="brand-mark">E</span><span>Electro<span>Mart</span><small>Technology Within Your Reach</small></span></a><p class="footer-copy">A frontend-only shopping experience using sample products, prices and orders.</p></div>
    <div><h3>Explore</h3><a href="products.html">All products</a><a href="wishlist.html">Wishlist</a><a href="cart.html">Shopping cart</a></div>
    <div><h3>Help</h3><a href="checkout.html">Checkout demo</a><a href="login.html">Demo account</a><a href="admin.html">Admin demo</a></div>
    <div><h3>Contact</h3><p>Nairobi, Kenya</p><p>hello@electromart.example</p><p>Mon–Sat · 9:00–18:00</p></div>
  </div><div class="container footer-bottom"><span>© 2026 ElectroMart · Demonstration content only</span><span>No real orders or payments are processed.</span></div></footer>`;
  const theme = readStorage(STORAGE.theme, "light");
  document.documentElement.dataset.theme = theme;
  updateHeaderCounts();
  header.addEventListener("click", (event) => {
    const menuButton = event.target.closest(".menu-toggle");
    if (menuButton) {
      const nav = document.querySelector(".main-nav");
      const expanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("nav-open", !expanded);
    }
    if (event.target.closest(".theme-toggle")) {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem(STORAGE.theme, JSON.stringify(next)); } catch (error) { notify("Could not save your theme preference."); }
    }
    if (event.target.closest("[data-logout]")) {
      event.preventDefault();
      localStorage.removeItem(STORAGE.user);
      notify("You have signed out.");
      window.location.reload();
    }
  });
  document.querySelector(".search-form").addEventListener("submit", (event) => {
    const query = new FormData(event.currentTarget).get("q").trim();
    if (!query) { event.preventDefault(); notify("Enter a product or brand to search."); }
  });
  updateAccountLink();
}

export function updateAccountLink() {
  const user = readStorage(STORAGE.user, null);
  const link = document.querySelector(".header-link[href='login.html']");
  if (link && user) {
    link.href = "#logout";
    link.dataset.logout = "";
    link.innerHTML = `<span aria-hidden="true">♙</span><span class="hide-mobile">${escapeHTML(user.name.split(" ")[0])} · Sign out</span>`;
  }
}
