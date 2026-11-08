# ProductHub pictures

All static image and icon files used by the frontend are stored here.

- `brand/`: ProductHub identity assets, including the logo.
- `hero/`: homepage and campaign artwork.
- `icons/`: reusable SVG interface and social icons.
- `placeholders/`: local fallback assets when a product has no image.
- `categories/`: category artwork.
- `products/`: product images grouped by category and manufacturer.

Example product path:

`/pictures/products/phones/samsung/galaxy/s26/main.webp`

Place the corresponding file at:

`frontend/public/pictures/products/phones/samsung/galaxy/s26/main.webp`

For a product with multiple images, use descriptive names such as `main.webp`, `front.webp`, `back.webp`, and `side.webp`. Set the Firestore `image_url` field to the corresponding root-relative path (starting with `/pictures/`). Remote HTTPS image URLs remain supported.
