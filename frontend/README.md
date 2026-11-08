# ProductHub Frontend

React 19 + Vite storefront for ProductHub.

## Main routes

- `/` – homepage.
- `/shop` – catalogue, search and category filters.
- `/phones`, `/laptops`, `/accessories` – category shortcuts.
- `/products` – shopping cart.
- `/products/:id` – product detail.
- `/login`, `/admin` – existing Firebase Admin authentication and product management.

## Shopping cart

Cart data is stored in browser `localStorage` under `producthub.cart.v1`. The confirmation flow creates a simulated order reference and stores up to ten recent mock orders under `producthub.mockOrders`. No payment or backend order creation occurs.

## Images and icons

Static image and icon assets are stored in `public/pictures/`. For example, a Samsung Galaxy S26 main image can be referenced with:

`/pictures/products/phones/samsung/galaxy/s26/main.webp`

## Commands

```powershell
npm run dev
npm run build
npm run lint
```

The API client expects Flask at `http://127.0.0.1:5000/api`. Keep the local `.env` file containing the existing Firebase Web App configuration; do not commit it.
