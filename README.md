# Goyal Textiles

## Local preview

Install Node.js 22.12 or later, then double-click **Start Goyal Textiles.cmd**. The desktop browser opens automatically. To preview on a phone, connect it to the same Wi-Fi and open the **Network** URL shown in the launcher window. If several addresses appear, use the one for your computer’s Wi-Fi or Ethernet adapter.

Keep the window open while you preview. Vite updates both devices as you edit. Press Ctrl+C to stop the preview before starting another one on port 8000.

The preview is accessible to other devices on the network. Use a trusted network and, if Windows asks, allow Node.js on private networks only. For a desktop-only preview, use `& '.\Start Goyal Textiles.cmd' --local` in PowerShell.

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
- Add Hindi copy in `hi` for `name` and `description`. Give each photo an `altHi` alongside `alt`. Keep brand names, codes and measurements as supplied.
- Save `front.webp` in `public/images/navy-suiting/`. Use `"images": []` for a placeholder. The first photo becomes the catalogue cover.
- Use `displayScale` to adjust a photo’s framing across the site and `galleryScale` for the product gallery. A value of `0.9` makes the photo 10% smaller in its frame.
- For close-ups, supply the original photo at 2,000 px or larger when possible. The zoom viewer uses the original by default. An optional `zoomUrl` on a photo can point to a separate full-resolution image. Add `videoUrl` on the same photo to offer a muted looping fabric video. Use a path starting with `/images/` or a full HTTPS URL. Both fields are optional.
- Use `colours` for selectable swatches. For loose fabrics, `shownColours` can list example colours in the photos. Gift boxes derive their colours from the shirt and pant fields below.
- Occasion filters use the category and fabric details by default. To override them for one item, add `occasions` as an array of the relevant values from `wedding`, `office`, `festive` and `gifting`.
- For products with an outer sleeve, tag the closed box, sleeve and open box with `"packagingRole": "box"`, `"packagingRole": "sleeve"` and `"packagingRole": "open"`. The closed box becomes the cover. The gallery shows the closed box, the comparison and then the open box.
- `featured`, `festival` and `sample` default to `false`. `colours` can be omitted. To add prices, use `"pricing": { "wholesale": 550, "retailMrp": 699 }`. The `wholesale` field holds the shared retail and wholesale selling price. It supplies the displayed price, search filters and Product offer. `retailMrp` is optional.
- Set `"published": true` when the entry is ready. Drafts and hidden samples are excluded from generated pages and JavaScript. Vite copies images in `public/` to the deployed site, so keep private photos outside that folder until you publish them.
- `frontend/data/store.json` holds contact details, Google Maps links and the `showDemo` switch. Set `showDemo` to `false` to hide sample products. Update `heroSlides` to change the homepage slideshow images and order.
- Update `hours` in the same file when the shop schedule changes. Group days with the same schedule and enter `opens` and `closes` in 24-hour `HH:mm` format. The Visit page and LocalBusiness markup both use these hours.

The build names the product file when a published entry has an unknown category, a missing or duplicate photo, or a photo without `alt` text.

### Gift box fabrics

Each published, non-sample `gifting-boxes` product needs a style and one or more example shades for each piece. For example, the following fields describe a checked shirt fabric paired with plain pant fabric.

```json
{
  "shirtStyle": "checked",
  "shirtShades": ["Light Grey"],
  "pantStyle": "plain",
  "pantShades": ["Dark Charcoal"]
}
```

Use `plain`, `checked` or `patterned` for each style. Enter alternative colours as separate strings in each array. Keep English labels consistent across products and add any new Hindi equivalents in `frontend/lib/catalogueLocalization.js`. Changing these fields updates the card, search, filters and “What's inside” together. The shared one-person note lives in `frontend/data/categories.json`.

“What's inside” pairs each fabric with its existing measurements. Use `shirtLength` and `shirtWidth` for the shirt and `pantLength` and `pantWidth` for the pants. Include the unit in each value, such as `"2.25 m"` or `"90 cm"`.

The fabric samples illustrate the shades. For a new shade, add its English name to `clothColours` in `frontend/components/BoxContents.jsx`. Use one hex colour for a single shade or three for a range. A shade without a sample still displays its name in the selected language.

## Shop details

Edit `frontend/data/store.json` to update the address, contact information and hours. The Visit page checks opening times in India. Use `href`, `label` and `labelHi` on each slide to link it to the matching category.

The following fields are optional. Sections without content stay hidden.

- Add `storefrontImage` for Visit and Our Story, `ownerImage` for the portrait and `shopPhotos` for counter or shop photos. Our Story shows up to two photos, starting with the portrait and storefront. Without those photos, it uses `storyImage` or a fabric photo from the slideshow. Each photo uses `url`, `alt` and `altHi`. Use real photographs and get permission before including identifiable customers.
- Set `heroSlides` and `festivalImage` in `frontend/data/store.json` and the five category images in `frontend/data/categories.json`. Phones show only the first hero slide. A Hindi phone opening the root page defaults to Hindi unless the visitor has already chosen a language. Links to specific pages keep their own language.
- Add verified Metro, landmark and lane instructions in `localDirections` and `hi.localDirections`.
- Add approved testimonials to `customerQuotes` as an array of objects with `quote`, `quoteHi`, optional `name` and `approved`. A quote appears only with both translations and `approved` set to `true`.

Enquiry lists store product slugs in the visitor’s browser. WhatsApp opens a draft with links in the current language. Set `VITE_SITE_URL` to the public HTTPS origin for production links and structured data. The current browser origin is used for enquiries when no public URL is configured.

## Keep photos small

Keep the full-size WebP in `public/images/` and refer to it in the catalogue as usual. The preview launcher and `npm run build` generate 240, 800, 1,200 and 1,600 px WebP copies when smaller than the original. For originals over 300 KB, the generator also tries AVIF and offers it only when every size saves bytes. Zoom still uses the full-size image. No catalogue edits are needed for the generated copies. Restart the preview after adding photos to pick up new variants.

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
