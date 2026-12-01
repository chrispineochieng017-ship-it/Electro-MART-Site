import { escapeHTML, money, readStorage, STORAGE, writeStorage, updateHeaderCounts, notify } from "./core.js";

export function init({ products }) {
  const app = document.querySelector("#app");
  let step = 1;
  const data = {};
  function cartLines() {
    return readStorage(STORAGE.cart, []).filter((line) => products.some((product) => product.id === line.id));
  }
  function render() {
    const lines = cartLines();
    if (!lines.length) {
      app.innerHTML = `<section class="container empty-state page-empty"><span class="empty-icon">🛒</span><h1>Nothing to check out</h1><p>Add sample products to your cart before checking out.</p><a class="button button-primary" href="products.html">Browse products</a></section>`;
      return;
    }
    const subtotal = lines.reduce((sum, line) => sum + products.find((product) => product.id === line.id).price * line.quantity, 0);
    const delivery = subtotal >= 10000 ? 0 : 500;
    app.innerHTML = `<section class="page-banner"><div class="container"><p class="eyebrow">Secure checkout demo</p><h1>Checkout</h1><p>This is a simulation only. No real payment or order will be processed.</p></div></section>
    <section class="container checkout-layout"><div class="checkout-main"><ol class="step-indicator">${["Customer", "Delivery", "Review", "Payment"].map((label, index) => `<li class="${step === index + 1 ? "active" : ""} ${step > index + 1 ? "complete" : ""}"><span>${step > index + 1 ? "✓" : index + 1}</span>${label}</li>`).join("")}</ol>
    <form id="checkout-form" novalidate><section class="checkout-step">
      ${step === 1 ? `<h2>Customer information</h2><p class="muted">Enter demo details. They are stored only in this browser.</p><label class="field-label" for="full-name">Full name</label><input id="full-name" name="name" autocomplete="name" required value="${escapeHTML(data.name || "")}"><small class="validation"></small><label class="field-label" for="email">Email address</label><input id="email" name="email" type="email" autocomplete="email" required value="${escapeHTML(data.email || "")}"><small class="validation"></small><label class="field-label" for="phone">Phone number</label><input id="phone" name="phone" type="tel" required value="${escapeHTML(data.phone || "")}"><small class="validation">Use 9–16 digits, spaces, +, parentheses or hyphens.</small>` : ""}
      ${step === 2 ? `<h2>Delivery information</h2><p class="muted">Delivery details are for demonstration only.</p><label class="field-label" for="county">County</label><select id="county" name="county" required><option value="">Choose county</option>${["Nairobi","Mombasa","Kiambu","Nakuru","Kisumu","Uasin Gishu","Other"].map((county) => `<option ${data.county === county ? "selected" : ""}>${county}</option>`).join("")}</select><small class="validation"></small><label class="field-label" for="town">Town</label><input id="town" name="town" required value="${escapeHTML(data.town || "")}"><small class="validation"></small><label class="field-label" for="street">Street / building</label><input id="street" name="street" required value="${escapeHTML(data.street || "")}"><small class="validation"></small><label class="field-label" for="instructions">Additional delivery instructions <span class="muted">(optional)</span></label><textarea id="instructions" name="instructions" rows="3">${escapeHTML(data.instructions || "")}</textarea>` : ""}
      ${step === 3 ? `<h2>Review your order</h2><p class="muted">Confirm quantities and delivery total before choosing a simulated payment method.</p><div class="review-lines">${lines.map((line) => { const product = products.find((item) => item.id === line.id); return `<div><span>${escapeHTML(product.name)} × ${line.quantity}</span><strong>${money(product.price * line.quantity)}</strong></div>`; }).join("")}</div><div class="summary-row"><span>Delivery</span><strong>${delivery ? money(delivery) : "Free"}</strong></div><div class="summary-row summary-total"><span>Total</span><strong>${money(subtotal + delivery)}</strong></div><p class="delivery-address">${escapeHTML(data.name)}, ${escapeHTML(data.street)}, ${escapeHTML(data.town)}, ${escapeHTML(data.county)}</p>` : ""}
      ${step === 4 ? `<h2>Choose a simulated payment method</h2><div class="demo-alert"><strong>Payment simulation only</strong><p>No real payments are taken. Never enter card numbers, security codes or an M-Pesa PIN on this demo.</p></div><fieldset class="payment-options"><legend>Payment option</legend><label><input type="radio" name="payment" value="M-Pesa demo" required checked> M-Pesa (simulation)</label><label><input type="radio" name="payment" value="Card demo"> Card (simulation — no card details requested)</label><label><input type="radio" name="payment" value="Cash on delivery demo"> Cash on delivery (simulation)</label></fieldset>` : ""}
      <div class="checkout-buttons">${step > 1 ? `<button type="button" class="button button-outline" id="back-step">Back</button>` : ""}<button type="submit" class="button button-primary">${step < 4 ? "Continue" : "Place simulated order"}</button></div>
    </section></form></div><aside class="summary-card checkout-summary"><h2>Order summary</h2>${lines.map((line) => { const product = products.find((item) => item.id === line.id); return `<div class="summary-row"><span>${escapeHTML(product.name)} × ${line.quantity}</span><strong>${money(product.price * line.quantity)}</strong></div>`; }).join("")}<div class="summary-row"><span>Subtotal</span><strong>${money(subtotal)}</strong></div><div class="summary-row"><span>Delivery</span><strong>${delivery ? money(delivery) : "Free"}</strong></div><div class="summary-row summary-total"><span>Total</span><strong>${money(subtotal + delivery)}</strong></div></aside></section>`;
    document.querySelector("#checkout-form").addEventListener("submit", submitStep);
    document.querySelector("#back-step")?.addEventListener("click", () => { step--; render(); });
  }
  function submitStep(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (step < 3) {
      let valid = true;
      form.querySelectorAll("[required]").forEach((field) => {
        const message = field.nextElementSibling;
        if (field.name === "phone") {
          field.setCustomValidity(/^(?=.*\d)\+?[0-9 ()-]{9,16}$/.test(field.value) ? "" : "Enter a valid phone number.");
        }
        if (!field.checkValidity()) {
          valid = false;
          if (message?.classList.contains("validation")) message.textContent = field.validity.valueMissing ? "This field is required." : "Enter a valid value.";
          field.setAttribute("aria-invalid", "true");
        } else {
          if (message?.classList.contains("validation")) message.textContent = "";
          field.removeAttribute("aria-invalid");
        }
      });
      if (!valid) { form.querySelector("[aria-invalid]")?.focus(); return; }
      Object.assign(data, Object.fromEntries(new FormData(form).entries()));
      step++;
      render();
      return;
    }
    if (step === 3) {
      step++;
      render();
      return;
    }
    const payment = new FormData(form).get("payment");
    if (!payment) { notify("Choose a simulated payment method."); return; }
    const lines = cartLines();
    if (!lines.length) { notify("Your cart is empty."); render(); return; }
    const unavailable = lines.find((line) => line.quantity > products.find((product) => product.id === line.id).stock);
    if (unavailable) {
      notify("A cart quantity exceeds current demo stock. Update your cart before checkout.");
      return;
    }
    const subtotal = lines.reduce((sum, line) => sum + products.find((product) => product.id === line.id).price * line.quantity, 0);
    const delivery = subtotal >= 10000 ? 0 : 500;
    const order = {
      reference: `EM-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(), customer: { name: data.name, email: data.email, phone: data.phone },
      delivery: { county: data.county, town: data.town, street: data.street },
      items: lines.map((line) => ({ ...line, name: products.find((product) => product.id === line.id).name, price: products.find((product) => product.id === line.id).price })),
      subtotal, delivery, total: subtotal + delivery, payment, status: "Demo order"
    };
    const orders = readStorage(STORAGE.orders, []);
    orders.unshift(order);
    writeStorage(STORAGE.orders, orders);
    const overrides = new Map(readStorage(STORAGE.products, []).map((product) => [product.id, product]));
    lines.forEach((line) => {
      const product = products.find((item) => item.id === line.id);
      overrides.set(product.id, { ...product, stock: product.stock - line.quantity });
    });
    writeStorage(STORAGE.products, [...overrides.values()]);
    writeStorage(STORAGE.cart, []);
    updateHeaderCounts();
    app.innerHTML = `<section class="container confirmation-card"><span class="confirmation-icon">✓</span><p class="eyebrow">Simulation complete</p><h1>Order demonstration confirmed</h1><p>No real order or payment was processed. This confirmation is saved in this browser only.</p><div class="order-reference">Demo reference <strong>${escapeHTML(order.reference)}</strong></div><p>Payment option: ${escapeHTML(payment)}</p><a class="button button-primary" href="products.html">Continue exploring</a></section>`;
  }
  render();
}
