# Roseina website

A plain HTML, CSS and JavaScript site. There is nothing to install and no build step.
Open `index.html` in Chrome, Edge or Safari (it needs internet, because the product photos and fonts load from roseina.com and Google Fonts).

## Files

```
index.html          every section and all the copy
css/style.css       the whole design. Colours and fonts are the variables at the top, then one commented block per section
js/data.js          the products (names, prices, photos, variant ids)
js/variants.js      colour and box options for the products that have them, shown in quick view
js/app.js           page behaviour: smooth scroll, scroll animations, catalog, hover lift, quick view, bag, menu, FAQ
js/gl-layer.js      the liquid image effect (three.js): water ripples on pictures and the large footer social icons
js/vendor/          libraries, unmodified: GSAP, ScrollTrigger, Lenis, three.js (only the parts used)
```

Scripts load in this order (see the bottom of `index.html`): vendor libraries, `data.js`, `gl-layer.js`, `app.js`.

## Where to change things

| To change | Edit |
| --- | --- |
| Headlines and copy | `index.html` |
| Colours, fonts, spacing | variables at the top of `css/style.css` |
| Products and prices | `js/data.js` and `js/variants.js` |
| Which pieces appear in the grid, and in what order | `CATALOG_ORDER` near the top of the catalog section in `js/app.js` |
| Social links and icons (large, liquid) | the `.foot__icons` block in the footer of `index.html`; each link carries `data-gl-icon`, and its inline SVG is what the liquid layer draws (icons from [Phosphor Icons](https://phosphoricons.com), MIT licence; copy any icon's SVG from there) |
| Hover lift on catalog pictures (size, shadow, corner radius) | `.lift` rules at the end of `css/style.css` |
| Ripple strength and size | `uAmp` and `uRad` values in `js/gl-layer.js` |
| Scroll animations | the `animate()` function in `js/app.js` |

## How it works

- Catalog pictures are drawn by the liquid layer. Moving the mouse sends ripples across them; the tiles themselves never move.
- Hovering a tile shows a duplicate of its picture floating above the grid (bigger, with a shadow and rounder corners). The original tile and its ripples are not touched.
- Touch devices and visitors who prefer reduced motion get plain images, no ripples and no hover lift.
- Quick view shows the colour and box options of each piece, with the matching photo and price. Sold-out combinations are crossed out. "Customise this design" closes quick view, scrolls to the custom-order section and shows the piece as "Your starting design". The "Start your custom order" button then opens the store's custom-order page with the design and options in the address (`?base=...&design=...&color=...`). The page needs to read those values to prefill itself.
- Buying: products with one option use "Add to bag", and "Checkout securely" opens Shopify checkout with the items already in the cart (`roseina.com/cart/VARIANT:QTY`). Products with colour or stem options open their roseina.com product page.
- The newsletter form posts to the store's Shopify customer list with the tag "newsletter".

## Catalog pictures

The grid uses `img/catalog/<product-handle>.jpg`: 600 x 750 (4:5 portrait) photos on a pure white background, one per product.
They were made from the store photos by levelling the beige studio backdrop to white and centring each piece with even padding.
To add a product, drop a 4:5 white-background photo with the product's handle as the file name into that folder.
The quick view still shows the full store photo (and the photo of the chosen colour) straight from the store's CDN.

## Colour tiles and made-to-order colours

`CATALOG_ORDER` in `js/app.js` can hold a colour of a product (`colour(handle, value, photo)`). Its tile opens that product's quick view with the colour already chosen.
The Blush Pink travertine vases use photos kept in `img/variants/`. Their variant id in `js/variants.js` is `null` because the store has no such variant yet, so the quick view offers "Order this design". Paste the real variant id there once it exists and the button becomes Add to bag.

`js/catalog-inline.js` holds small embedded copies of the same pictures. It loads only when `index.html` is opened straight from a folder, so the water effect works there too. It never loads from a web server.

The heart box in the first screen is a cut-out with no background: `img/hero/heart.webp`. If you replace it, update the `hero-heart` copy in `js/catalog-inline.js` too, or the old picture shows when the site is opened from a folder.
