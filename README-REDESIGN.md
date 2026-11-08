# ProductHub – Storefront and Cart Update

## Scope
- React/Vite storefront with responsive header, search, category navigation and footer.
- Homepage with introduction, featured products, categories, brand statement, FAQ and contact sections.
- Product catalogue and filters at `/shop`.
- Category shortcuts at `/phones`, `/laptops` and `/accessories`.
- Shopping cart at `/products` (the `/cart` alias redirects there).
- Product cards and product detail pages support adding an item to the cart.
- Cart contents, quantities and totals are stored locally in the browser using `localStorage`.
- Purchase confirmation is a frontend-only simulation: it creates a local mock order reference, clears the cart and does not request payment.
- Admin login and CRUD workflows retained.
- Flask API, Firebase Authentication and Firestore integration retained. No backend endpoints or Firestore schema were changed.

## Static images and icons
All frontend static image and icon files are centralized under `frontend/public/pictures/`:

- `brand/` – ProductHub logo.
- `hero/` – homepage/campaign artwork.
- `icons/` – SVG interface and social icons.
- `placeholders/` – local fallback product image.
- `categories/` – category artwork.
- `products/` – product images grouped by category and brand.

Example Samsung Galaxy S26 image path:

`/pictures/products/phones/samsung/galaxy/s26/main.webp`

Save the file in:

`frontend/public/pictures/products/phones/samsung/galaxy/s26/main.webp`

Then set the corresponding Firestore `image_url` value to that root-relative path. Existing HTTPS image URLs continue to work. Vite/React sample images were removed, and the ProductHub logo is used as the site favicon.

## Setup

### Backend
1. Open PowerShell in `backend`.
2. Activate the existing Python virtual environment.
3. Ensure dependencies from `requirements.txt` are installed.
4. Keep the existing `.env` and Firebase service-account path configured on the user's machine.
5. Start with `python run.py`.

### Frontend
1. Open a second PowerShell window in `frontend`.
2. Keep the existing `.env` Firebase Web App configuration.
3. If dependencies are already installed, run `npm run dev`; otherwise run `npm ci` first.
4. Open `http://localhost:5173`.

The frontend continues to call the Flask API at `http://127.0.0.1:5000/api`.

## Windows PowerShell start commands
Backend terminal:

```powershell
cd D:\tlu\phat-trien-ung-dung-voi-python\ProductHub\backend
.\.venv\Scripts\Activate.ps1
python run.py
```

Frontend terminal:

```powershell
cd D:\tlu\phat-trien-ung-dung-voi-python\ProductHub\frontend
npm run dev
```

## Security and scope
- `.env`, Firebase service-account JSON files, Python virtual environments, `node_modules`, and build output are excluded from this archive.
- No Flask routes, Firebase configuration, Firestore collections, authentication claims or Admin CRUD code were intentionally changed.
- The cart and mock order history are browser-local demo data, not real orders and not synchronized between devices.
