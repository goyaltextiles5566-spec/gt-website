# Goyal Textiles

## Local preview

Install Node.js 22.12 or later, then double-click **Start Goyal Textiles.cmd**. Close the previous launcher first if port 8000 is already in use. Vite updates the preview as you edit the site.

To preview from a phone on the same Wi-Fi, run this in the VS Code PowerShell terminal. Replace the example with your computer’s Wi-Fi IPv4 address from `ipconfig`, then open that address with port `8000` on your phone.

```powershell
& '.\Start Goyal Textiles.cmd' --lan 192.168.1.47
```

## Edit the catalogue

Create `frontend/data/products/navy-suiting.json` using the example below or copy a similar product. Use lowercase letters, numbers and hyphens in the filename. The filename determines the web address, so `navy-suiting.json` appears at `/fabric/navy-suiting/` when published. Delete a product’s file to remove the listing.

```json
{
  "name": "Navy Suiting",
  "categorySlug": "suits",
  "description": "Deep navy fabric for tailored suits and blazers.",
  "hi": {
    "name": "नेवी सूट का कपड़ा",
    "description": "सूट और ब्लेज़र सिलवाने के लिए गहरे नेवी रंग का कपड़ा।"
  },
  "available": true,
  "published": false,
  "imageDir": "/images/navy-suiting/",
  "images": [
    {
      "file": "front.webp",
      "alt": "Folded navy suiting fabric showing the weave",
      "altHi": "तह किए हुए नेवी सूट के कपड़े की बुनाई"
    }
  ]
}
```

- Use a category slug from `frontend/data/categories.json`. That file also controls the category order.
- Add Hindi copy in `hi` for `name`, `description`, and any `colourDescription` or `imageNote`. Give each photo an `altHi` alongside `alt`. Keep brand names, codes and measurements as supplied.
- Save `front.webp` in `public/images/navy-suiting/`. Use `"images": []` for a placeholder. The first photo becomes the catalogue cover.
- Use `displayScale` to adjust a photo’s framing across the site and `galleryScale` for the product gallery. A value of `0.9` makes the photo 10% smaller in its frame.
- For close-ups, supply the original photo at 2,000 px or larger when possible. The zoom viewer uses the original by default. An optional `zoomUrl` on a photo can point to a separate full-resolution image. Add `videoUrl` on the same photo to offer a muted looping fabric video. Use a path starting with `/images/` or a full HTTPS URL. Both fields are optional.
- Use `colours` for selectable swatches. Use `shownColours` for an array of colour names illustrated in photos, without promising those combinations are in stock. Keep colour labels in sync with `frontend/lib/catalogueLocalization.js`.
- Occasion filters use the category and fabric details by default. To override them for one item, add `occasions` as an array of the relevant values from `wedding`, `office`, `festive` and `gifting`.
- For products with an outer sleeve, tag the closed box, sleeve and open box with `"packagingRole": "box"`, `"packagingRole": "sleeve"` and `"packagingRole": "open"`. The closed box becomes the cover. The gallery shows the closed box, the comparison and then the open box.
- `featured`, `festival` and `sample` default to `false`. `colours` can be omitted. To add prices, use `"pricing": { "wholesale": 550, "retailMrp": 699 }`. `retailMrp` is optional.
- Set `"published": true` when the entry is ready. Drafts and hidden samples are excluded from generated pages and JavaScript. Vite copies images in `public/` to the deployed site, so keep private photos outside that folder until you publish them.
- `frontend/data/store.json` holds contact details, Google Maps links and the `showDemo` switch. Set `showDemo` to `false` to hide sample products. Update `heroSlides` to change the homepage slideshow images and order.
- Update `hours` in the same file when the shop schedule changes. Group days with the same schedule and enter `opens` and `closes` in 24-hour `HH:mm` format. The Visit page and LocalBusiness markup both use these hours.

The build names the product file when a published entry has an unknown category, a missing or duplicate photo, or a photo without `alt` text.

## Shop details

Edit `frontend/data/store.json` to update the address, contact information and hours. The Visit page checks opening times in India. Use `href`, `label` and `labelHi` on each slide to link it to the matching category.

The following fields are optional. Sections without content stay hidden.

- Add `storefrontImage` for Home and Visit, `ownerImage` for Our Story, and `shopPhotos` for an array of counter and shop photos. Each photo uses `url`, `alt` and `altHi`. Use real photographs and get permission before including identifiable customers.
- Add verified Metro, landmark and lane instructions in `localDirections` and `hi.localDirections`.
- Add approved testimonials to `customerQuotes` as an array of objects with `quote`, `quoteHi`, optional `name` and `approved`. A quote appears only with both translations and `approved` set to `true`.

Enquiry lists store product slugs in the visitor’s browser. WhatsApp opens a draft with links in the current language. Set `VITE_SITE_URL` to the public HTTPS origin for production links and structured data. The current browser origin is used for enquiries when no public URL is configured.

## Keep photos small

Keep the full-size WebP in `public/images/` and refer to it in the catalogue as usual. The preview launcher and `npm run build` generate 240, 800 and 1,600 px WebP copies when smaller than the original. For originals over 300 KB, the generator also tries AVIF and offers it only when every size saves bytes. Zoom still uses the full-size image. No catalogue edits are needed for the generated copies. Restart the preview after adding photos to pick up new variants.

The build warns about originals over 300 KB. Run `npm run images` to list them, or pass a path to shrink an original explicitly. Keep high-resolution zoom originals out of this manual resizing step.

```powershell
npm run images -- public/images/navy-suiting
```

Add `--check` before the path to list large photos there. The manual tool caps the longest side at 1,600 px and tries WebP qualities 92, 88 and 84 in order. It stops when a result reaches 300 KB or less, or uses the smallest result if all three exceed 300 KB. It replaces a still WebP only if the result is at least 10% smaller.

Rebuild and deploy after changing catalogue data or images.

## Deploy on Cloudflare Pages

Use build command `npm run build` and output directory `dist`. Set `VITE_SITE_URL` to your public HTTPS origin in the build settings. The build emits a sitemap and enables indexing when the public origin is set and `showDemo` is off.

The existing routes serve English and their `/hi/` equivalents serve Hindi. Both sets are rendered at build time with their own titles. With a public origin, each indexable page points to its language counterpart through `hreflang`.

For a direct upload, run `npm ci` and `npm run build`, then upload the generated `dist` folder.
