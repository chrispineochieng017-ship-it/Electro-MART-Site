import { addToCart, escapeHTML, money, readStorage, STORAGE, writeStorage, updateHeaderCounts, notify } from "./core.js";

export function init({ products, page }) {
  const app = document.querySelector("#app");
  const isWishlist = page === "wishlist";
  function render() {
    const cart = readStorage(STORAGE.cart, []);
    const wishlist = readStorage(STORAGE.wishlist, []);
    const lines = isWishlist
      ? wishlist.map((id) => ({ id, quantity: 1 })).filter((line) => products.some((product) => product.id === line.id))
      : cart.filter((line) => products.some((product) => product.id === line.id));
    if (isWishlist) {
      const validIds = lines.map((line) => line.id);
      if (validIds.length !== wishlist.length) writeStorage(STORAGE.wishlist, validIds);
    }
    const title = isWishlist ? "Your wishlist" : "Your shopping cart";
    if (!lines.length) {
      app.innerHTML = `<section class="container empty-state page-empty"><span class="empty-icon">${isWishlist ? "♡" : "🛒"}</span><h1>${isWishlist ? "Your wishlist is waiting" : "Your cart is empty"}</h1><p>${isWishlist ? "Save products you would like to explore later." : "Browse the sample catalogue and add something you like."}</p><a class="button button-primary" href="products.html">Explore products</a></section>`;
      return;
    }
    const subtotal = lines.reduce((sum, line) => sum + products.find((item) => item.id === line.id).price * line.quantity, 0);
    app.innerHTML = `<section class="page-banner"><div class="container"><p class="eyebrow">Your ElectroMart</p><h1>${title}</h1><p>${isWishlist ? "Your saved demonstration products." : `${lines.reduce((sum, line) => sum + line.quantity, 0)} item(s) in your cart.`}</p></div></section>
    <section class="container cart-layout"><div class="cart-lines">${lines.map((line) => {
      const product = products.find((item) => item.id === line.id);
      return `<article class="cart-line"><a class="cart-thumb" href="product-details.html?id=${encodeURIComponent(product.id)}"><img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" onerror="this.onerror=null;this.src='assets/product-placeholder.svg'"></a><div class="cart-product"><p class="eyebrow">${escapeHTML(product.brand)}</p><a href="product-details.html?id=${encodeURIComponent(product.id)}">${escapeHTML(product.name)}</a><span class="stock-status ${product.stock ? "in-stock" : "out-stock"}">${product.stock ? `${product.stock} in demo stock` : "Out of stock"}</span></div><strong class="cart-price">${money(product.price)}</strong>
      ${isWishlist ? `<div class="cart-actions"><button type="button" class="button button-outline button-small" data-move="${escapeHTML(product.id)}" ${product.stock ? "" : "disabled"}>Move to cart</button><button type="button" class="text-button danger" data-remove="${escapeHTML(product.id)}">Remove</button></div>` : `<div class="quantity-control"><button type="button" aria-label="Decrease quantity" data-qty="${escapeHTML(product.id)}" data-change="-1">−</button><span>${line.quantity}</span><button type="button" aria-label="Increase quantity" data-qty="${escapeHTML(product.id)}" data-change="1" ${line.quantity >= product.stock ? "disabled" : ""}>+</button></div><button type="button" class="text-button danger" data-remove="${escapeHTML(product.id)}">Remove</button><strong class="line-total">${money(product.price * line.quantity)}</strong>`}</article>`;
    }).join("")}</div>
    ${isWishlist ? `<aside class="summary-card"><h2>Saved for later</h2><p>${lines.length} sample product${lines.length === 1 ? "" : "s"} in your wishlist.</p><a class="button button-primary button-full" href="products.html">Continue shopping</a><button type="button" class="text-button danger clear-wishlist">Clear wishlist</button></aside>` : `<aside class="summary-card"><h2>Order summary</h2><div class="summary-row"><span>Subtotal</span><strong>${money(subtotal)}</strong></div><div class="summary-row"><span>Delivery</span><span>Calculated at checkout</span></div><div class="summary-row summary-total"><span>Total</span><strong>${money(subtotal)}</strong></div><p class="summary-note">Free delivery on demo orders over KES 10,000. Otherwise KES 500.</p><a class="button button-primary button-full" href="checkout.html">Proceed to checkout</a><button type="button" class="text-button danger clear-cart">Empty cart</button></aside>`}
    </section>`;
    updateHeaderCounts();
  }
  app.addEventListener("click", (event) => {
    const change = event.target.closest("[data-qty]");
    const remove = event.target.closest("[data-remove]");
    const move = event.target.closest("[data-move]");
    if (change) {
      const cart = readStorage(STORAGE.cart, []);
      const line = cart.find((item) => item.id === change.dataset.qty);
      const product = products.find((item) => item.id === change.dataset.qty);
      if (line && product) {
        const quantity = line.quantity + Number(change.dataset.change);
        if (quantity > product.stock) notify(`Only ${product.stock} available in demo stock.`);
        else if (quantity < 1) return;
        else line.quantity = quantity;
        writeStorage(STORAGE.cart, cart);
        render();
      }
    } else if (remove) {
      const key = isWishlist ? STORAGE.wishlist : STORAGE.cart;
      const current = readStorage(key, []);
      writeStorage(key, isWishlist ? current.filter((id) => id !== remove.dataset.remove) : current.filter((line) => line.id !== remove.dataset.remove));
      render();
      notify("Item removed.");
    } else if (move) {
      const product = products.find((item) => item.id === move.dataset.move);
      const currentCart = readStorage(STORAGE.cart, []);
      const existing = currentCart.find((line) => line.id === move.dataset.move);
      if (product && product.stock > 0 && (!existing || existing.quantity < product.stock)) {
        addToCart(product);
        writeStorage(STORAGE.wishlist, readStorage(STORAGE.wishlist, []).filter((id) => id !== move.dataset.move));
        render();
      } else if (product) {
        notify(product.stock < 1 ? "This product is out of stock." : `Only ${product.stock} available in demo stock.`);
      }
    } else if (event.target.closest(".clear-cart, .clear-wishlist")) {
      const key = isWishlist ? STORAGE.wishlist : STORAGE.cart;
      if (window.confirm(`Remove all ${isWishlist ? "saved products" : "items"}?`)) {
        writeStorage(key, []);
        render();
        notify(isWishlist ? "Wishlist cleared." : "Cart emptied.");
      }
    }
  });
  render();
}
