# ElectroMart

ElectroMart is a responsive, frontend-only electronics storefront demonstration built with HTML, CSS, vanilla JavaScript modules and JSON sample data.

## Run locally

The catalogue is loaded with `fetch`, so serve this folder over HTTP instead of opening the HTML files directly. With Python installed:

```powershell
py -m http.server 8000
```

Then open `http://localhost:8000` in a browser.

## Demo features

- Search, category/brand/price/rating filters, sorting and load-more catalogue.
- Product details, sample specifications and related products.
- Cart quantity and stock controls, wishlist and browser-local persistence.
- Four-step checkout that records a simulated order only; no payment is processed.
- Demo login/registration that stores a browser-local session, not passwords.
- Admin product management and demo order summaries stored in localStorage.
- Responsive navigation and a persisted light/dark theme.

## Important limitations

This project contains sample product names, images, ratings, prices, stock and review counts for demonstration. Testimonials and all order/customer records are illustrative; no real reviews or business claims are made. Checkout does not process payments or create real orders. Never enter payment credentials. Authentication and the admin interface are frontend-only, localStorage is not secure, and this project is not suitable for production use.

Product data lives in `data/products.json`. Cart, wishlist, preferences, demo accounts, catalogue overrides and simulated orders are stored in the current browser's localStorage.
