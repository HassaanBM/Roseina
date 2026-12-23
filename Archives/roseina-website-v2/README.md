# Roseina website

A plain HTML, CSS and JavaScript site. There is nothing to install and no build step.
Open `index.html` in Chrome, Edge or Safari (it needs internet, because the product photos and fonts load from roseina.com and Google Fonts).

## Files

```
index.html          every section and all the copy
css/style.css       the whole design. Colours and fonts are the variables at the top, then one commented block per section
js/data.js          the 66 products (names, prices, photos, variant ids)
js/app.js           page behaviour: smooth scroll, scroll animations, catalog, hover lift, quick view, bag, menu, FAQ
js/gl-layer.js      the liquid image effect (three.js): water ripples on pictures, the footer line
js/vendor/          libraries, unmodified: GSAP, ScrollTrigger, Lenis, three.js (only the parts used)
```

Scripts load in this order (see the bottom of `index.html`): vendor libraries, `data.js`, `gl-layer.js`, `app.js`.

## Where to change things

| To change | Edit |
| --- | --- |
| Headlines and copy | `index.html` |
| Colours, fonts, spacing | variables at the top of `css/style.css` |
| Products and prices | `js/data.js` |
| Hover lift on catalog pictures (size, shadow, corner radius) | `.lift` rules at the end of `css/style.css` |
| Ripple strength and size | `uAmp` and `uRad` values in `js/gl-layer.js` |
| Scroll animations | the `animate()` function in `js/app.js` |

## How it works

- Catalog pictures are drawn by the liquid layer. Moving the mouse sends ripples across them; the tiles themselves never move.
- Hovering a tile shows a duplicate of its picture floating above the grid (bigger, with a shadow and rounder corners). The original tile and its ripples are not touched.
- Touch devices and visitors who prefer reduced motion get plain images, no ripples and no hover lift.
- Buying: products with one option use "Add to bag", and "Checkout securely" opens Shopify checkout with the items already in the cart (`roseina.com/cart/VARIANT:QTY`). Products with colour or stem options open their roseina.com product page.
- The newsletter form posts to the store's Shopify customer list with the tag "newsletter".
