# Coffee Jones Webstore

Single-page, mobile-first storefront for ordering coffee, pastries, and snacks. Built with HTML + TailwindCSS + Alpine.js and vanilla JS loops. No backend required.

## Features
- Hero, Menu, Cart sidebar, Checkout (Pickup/Delivery), Social section.
- Client-only API loops:
  - fetchMenuItems: loads catalog from `data/menu.json`.
  - processOrder: simulates Stripe/YAPPY payments; returns confirmation.
  - socialFeedLoop: mock Instagram + Facebook posts for embedding.
  - emailConfirmation: mock email sender (ready to replace with EmailJS/SendGrid).
- LocalStorage cart persistence.

## Run locally
Just open `index.html` in your browser.

If your browser blocks local file fetch for `data/menu.json`, serve a tiny static server:
- Python: `python -m http.server 5500`
- Node (http-server): `npx http-server -p 5500`
Then browse: `http://localhost:5500/` and open `index.html`.

## Structure
- `index.html`: UI and sections. Loads `./assets/app.js`.
- `assets/app.js`: Alpine component `app()` and loops.
- `data/menu.json`: Menu catalog (id, category, name, description, price, imageUrl).

## Configure payments (optional)
Replace `processOrder()` with real gateways:
- Stripe: Use Payment Intents on your server or Stripe Elements + Payment Links.
- Yappy (Banco General): Use their official docs; from frontend, call your server webhook that creates a payment session.

Do NOT expose secret keys in frontend code. Keep keys on a server or use serverless functions.

## Email confirmations (optional)
Swap `emailConfirmation()` with a real service:
- EmailJS: client-side templates (requires public key).
- SendGrid/Mailgun/Postmark: via server/serverless.

## Social feeds
In production, integrate:
- Instagram Basic Display API to fetch media by user id.
- Facebook Graph API for page posts.

The app ships with CORS-safe placeholder posts to avoid API keys.

## Images
All demo images from Pixabay with permissive licenses. Keep images under 25MB as noted.

## Notes
- Cart persists via `localStorage` under key `cj_cart`.
- Order IDs use format `CJ-YYYYMMDD-####`.

## License
MIT
