import { escapeHTML, readStorage, STORAGE, writeStorage, notify } from "./core.js";
import { updateAccountLink } from "./site.js";

export function init({ page }) {
  const isRegister = page === "register";
  const app = document.querySelector("#app");
  app.innerHTML = `<section class="auth-wrap"><div class="auth-card"><a class="back-link" href="index.html">← Back to ElectroMart</a><p class="eyebrow">${isRegister ? "Join the demo" : "Welcome back"}</p><h1>${isRegister ? "Create your account" : "Sign in"}</h1><p class="muted">This frontend-only account is for demonstration. LocalStorage authentication is not secure.</p>
    <form id="auth-form" novalidate>${isRegister ? `<label class="field-label" for="auth-name">Full name</label><input id="auth-name" name="name" autocomplete="name" required minlength="2"><small class="validation"></small>` : ""}
    <label class="field-label" for="auth-email">Email address</label><input id="auth-email" name="email" type="email" autocomplete="email" required><small class="validation"></small>
    <label class="field-label" for="auth-password">Password</label><div class="password-field"><input id="auth-password" name="password" type="password" autocomplete="${isRegister ? "new-password" : "current-password"}" minlength="8" required><button type="button" class="text-button" id="toggle-password" aria-label="Show password">Show</button></div><small class="validation">At least 8 characters. Passwords are not saved by this demo.</small>
    <button class="button button-primary button-full" type="submit">${isRegister ? "Create demo account" : "Sign in to demo"}</button><p class="auth-switch">${isRegister ? "Already have an account?" : "New to ElectroMart?"} <a href="${isRegister ? "login.html" : "register.html"}">${isRegister ? "Sign in" : "Create an account"}</a></p></form>
    </div></section>`;
  const form = document.querySelector("#auth-form");
  document.querySelector("#toggle-password").addEventListener("click", (event) => {
    const input = document.querySelector("#auth-password");
    const visible = input.type === "password";
    input.type = visible ? "text" : "password";
    event.currentTarget.textContent = visible ? "Hide" : "Show";
    event.currentTarget.setAttribute("aria-label", visible ? "Hide password" : "Show password");
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = [...form.querySelectorAll("[required]")];
    let valid = true;
    for (const field of fields) {
      const feedback = field.closest(".password-field")?.nextElementSibling || field.nextElementSibling;
      if (!field.checkValidity()) {
        valid = false;
        if (feedback?.classList.contains("validation")) feedback.textContent = field.validity.valueMissing ? "This field is required." : field.validity.typeMismatch ? "Enter a valid email address." : `Enter at least ${field.minLength} characters.`;
        field.setAttribute("aria-invalid", "true");
      } else {
        if (feedback?.classList.contains("validation")) feedback.textContent = "";
        field.removeAttribute("aria-invalid");
      }
    }
    if (!valid) { form.querySelector("[aria-invalid]")?.focus(); return; }
    const values = Object.fromEntries(new FormData(form).entries());
    const accounts = readStorage(STORAGE.accounts, []);
    let name = values.name;
    if (isRegister) {
      if (accounts.some((account) => account.email.toLowerCase() === values.email.toLowerCase())) {
        document.querySelector("#auth-email").setCustomValidity("An account already exists for this email.");
        document.querySelector("#auth-email").reportValidity();
        return;
      }
      accounts.push({ name, email: values.email });
      writeStorage(STORAGE.accounts, accounts);
    } else {
      const account = accounts.find((item) => item.email.toLowerCase() === values.email.toLowerCase());
      name = account?.name || values.email.split("@")[0];
    }
    writeStorage(STORAGE.user, { name, email: values.email, signedInAt: new Date().toISOString() });
    updateAccountLink();
    notify(isRegister ? "Demo account created." : "You are signed in to the demo.");
    window.location.href = "index.html";
  });
  document.querySelector("#auth-email").addEventListener("input", (event) => event.target.setCustomValidity(""));
}
