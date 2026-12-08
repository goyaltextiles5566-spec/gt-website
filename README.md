# Goyal Textiles

## Local preview

Install Node.js 22.12 or later, then double-click **Start Goyal Textiles.cmd**. Close the previous launcher first if port 8000 is already in use. Vite updates the preview as you edit the site.

To preview from a phone on the same Wi-Fi, run this in the VS Code PowerShell terminal. Replace the example with your computer’s Wi-Fi IPv4 address from `ipconfig`, then open that address with port `8000` on your phone.

```powershell
& '.\Start Goyal Textiles.cmd' --lan 192.168.1.47
```

## Edit the catalogue

- `frontend/data/products.json` contains products, photos, availability, and featured and festival selections. Keep each product slug unique and use an existing `categorySlug`.
- `frontend/data/categories.json` controls the categories and their order.
- `frontend/data/store.json` holds contact details, the Google Maps links, and the `showDemo` switch. Set `showDemo` to `false` when the real catalogue is ready. Update `heroSlides` to change the homepage slideshow images and their order.
- Save compressed product photos as WebP in `public/images/`. Use paths like `/images/navy-suiting.webp` with descriptive `alt` text.
- Set a photo’s optional `displayScale` to match its framing to the other product photos. Use `galleryScale` to adjust the product gallery separately. A value of `1` uses the original scale, and `0.9` makes the image 10% smaller in its frame.
- For products with an outer sleeve, tag the closed box, sleeve and open box photos with `"packagingRole": "box"`, `"packagingRole": "sleeve"` and `"packagingRole": "open"` in the product’s `images` list. The closed box is the catalogue cover. The gallery shows the closed box, the comparison and then the open box.

Rebuild and deploy after changing catalogue data or images.

## Deploy on Cloudflare Pages

Use build command `npm run build` and output directory `dist`. Set `VITE_SITE_URL` to your public HTTPS origin in the build settings. The build emits a sitemap and enables indexing when the public origin is set and `showDemo` is off.

For a direct upload, run `npm ci` and `npm run build`, then upload the generated `dist` folder.
