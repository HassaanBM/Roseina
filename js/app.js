/* Roseina: page behaviour. Needs gsap, ScrollTrigger and Lenis (js/vendor), data.js and gl-layer.js. */
(() => {
  "use strict";

  gsap.registerPlugin(ScrollTrigger);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const money = (n) =>
    "$" + (Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0 });
  const CDN = "https://cdn.shopify.com/s/files/1/0689/4511/7243/files/";
  const img = (f, w) => (f.startsWith("img/") ? f : `${CDN}${encodeURI(f)}?width=${w}`); // "img/..." = a photo kept in this project
  const STORE = "https://roseina.com";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  const GLTILES = fine && !reduced;
  const P = window.ROSEINA_PRODUCTS || [];
  const byHandle = Object.fromEntries(P.map((p) => [p.h, p]));
  const V = window.ROSEINA_VARIANTS || {}; // colour / box options per product handle (js/variants.js)

  /* ---------------- product helpers ---------------- */
  // "S-30 Classic Red" -> "Classic Red"
  const niceValue = (v) => v.replace(/^[A-Z]{1,2}-\d+\s+/, "");
  const niceName = (n) => ({ Color: "Colour", "Box Color": "Box colour" })[n] || n;
  const hasOptions = (p) => !!V[p.h];
  const priceLabel = (p) => {
    const prices = hasOptions(p) ? V[p.h].v.map((row) => row[1]) : [p.p];
    return (Math.min(...prices) < Math.max(...prices) ? "From " : "") + money(Math.min(...prices));
  };
  // every purchasable variant by id: { product index, price, option values, photo }
  const variantById = new Map();
  P.forEach((p, i) => {
    if (hasOptions(p))
      V[p.h].v.forEach((row) =>
        variantById.set(row[0], { p: i, price: row[1], opts: row.slice(2, 5).filter(Boolean), photo: row[6] }),
      );
    else if (p.n === 1) variantById.set(p.v, { p: i, price: p.p, opts: [], photo: p.i[0] });
  });
  const root = document.documentElement;
  if (reduced) root.classList.add("reduced");

  /* ---------------- smooth "liquid" scroll ---------------- */
  let lenis = null;
  const scroll = { y: 0, v: 0 };
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true });
    lenis.on("scroll", (e) => {
      scroll.y = e.scroll;
      scroll.v = e.velocity;
      ScrollTrigger.update();
    });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target) => {
    if (lenis) lenis.scrollTo(target, { offset: -80, duration: 1.6 });
    else (typeof target === "string" ? $(target) : target)?.scrollIntoView({ behavior: "smooth" });
  };
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2 || !$(id)) return;
      e.preventDefault();
      closeMenu();
      scrollTo(id === "#top" ? 0 : id);
    }),
  );

  /* ---------------- catalog (fold 2) ---------------- */
  /* The grid in reading order: each entry is a product (index into data.js) or a colour of a product, written as
     { piece: product handle, value: colour, photo: file in img/catalog }. A colour tile opens that product's quick view
     with the colour already chosen. Five rows of eleven, and no picture appears twice. */
  const colour = (piece, value, photo) => ({ piece, value, photo });
  const CATALOG_ORDER = [
    ...Array.from({ length: 44 }, (_, i) => i), // signature, boxes, vases, crosses, fun, fall, first Christmas piece
    colour("rectangle-travertine-vases", "S-50 Blush Pink", "rectangle-travertine-vases-blush"),
    colour("square-travertine-vases", "S-50 Blush Pink", "square-travertine-vases-blush"),
    colour("round-travertine-vases", "S-50 Blush Pink", "round-travertine-vases-blush"),
    44,
    45,
    46,
    47,
    48, // the other Christmas pieces
    colour("rectangle-travertine-vases", "S-30 Classic Red", "rectangle-travertine-vases-red"),
    colour("square-travertine-vases", "S-30 Classic Red", "square-travertine-vases-red"),
    colour("round-travertine-vases", "S-30 Classic Red", "round-travertine-vases-red"),
  ].map((e) => (typeof e === "number" ? { i: e } : { ...e, i: P.findIndex((p) => p.h === e.piece) }));
  const CATALOG_PIECES = [...new Set(CATALOG_ORDER.map((e) => e.i))]; // each piece once, in grid order (used by quick view)

  // grid pictures are prepared 4:5 portrait shots on white (img/catalog/<handle>.jpg)
  // Opened from a folder, the liquid layer cannot read picture files, so it gets the embedded copies (catalog-inline.js).
  // A picture without one is shown as a plain image there, so it is never blank.
  const fromDisk = location.protocol === "file:";
  const tilePicture = (name) => {
    const inline = window.ROSEINA_INLINE?.[name];
    return { src: inline || `img/catalog/${name}.jpg`, gl: GLTILES && (!fromDisk || !!inline) };
  };

  const grid = $("[data-grid]");
  grid.innerHTML = CATALOG_ORDER.map((e, slot) => {
    const i = e.i;
    const p = P[i];
    const label = e.value ? `${p.t} (${niceValue(e.value)})` : p.t;
    const picture = tilePicture(e.photo || p.h);
    return `
  <div class="tile" role="listitem" tabindex="0" data-i="${i}"${e.value ? ` data-v="${esc(e.value)}"` : ""} data-c="${esc(p.c)}" aria-label="${esc(label)}, ${priceLabel(p)}. Quick view">
    <img src="${picture.src}" alt="" loading="${slot < 22 ? "eager" : "lazy"}" decoding="async"${picture.gl ? ' data-gl="grid"' : ""}>
    <span class="tile__veil"><span class="tile__name">${esc(label)}</span><span class="tile__price">${priceLabel(p)}</span></span>
  </div>`;
  }).join("");
  $("[data-min-price]").textContent = money(Math.min(...CATALOG_PIECES.map((i) => P[i].p)));
  const tiles = $$(".tile", grid);
  const countShown = () => {
    const shown = tiles.filter((t) => !t.hidden && !t.classList.contains("is-dim")).map((t) => t.dataset.i);
    $("[data-count-shown]").textContent = new Set(shown).size;
  };
  countShown();

  grid.addEventListener("click", (e) => {
    const t = e.target.closest(".tile");
    if (!t) return;
    e.preventDefault(); // tiles are not links: a click only opens the quick view
    openQV(+t.dataset.i, t.dataset.v);
  });
  grid.addEventListener("keydown", (e) => {
    const t = e.target.closest?.(".tile");
    if (!t || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    openQV(+t.dataset.i, t.dataset.v);
  });
  grid.addEventListener("mouseenter", () => grid.classList.add("is-hover"));
  grid.addEventListener("mouseleave", () => grid.classList.remove("is-hover"));

  // filters keep every bloom visible, and dim what doesn't match
  $$("[data-filter]").forEach((b) =>
    b.addEventListener("click", () => {
      $$("[data-filter]").forEach((x) => {
        x.classList.toggle("is-on", x === b);
        x.setAttribute("aria-pressed", x === b);
      });
      const f = b.dataset.filter;
      tiles.forEach((t) => {
        const on = f === "all" || t.dataset.c === f;
        t.classList.toggle("is-dim", !on);
        t.tabIndex = on ? 0 : -1;
      });
      countShown();
    }),
  );

  // liquid wave: each column lags the scroll by a different amount
  let cols = 11;
  const measureCols = () => {
    cols = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const rows = Math.floor(tiles.length / cols); // only whole rows are shown
    tiles.forEach((t, i) => (t.hidden = i >= rows * cols));
    countShown();
    tiles.forEach((t, i) =>
      t.style.setProperty("--k", (Math.sin(((i % cols) / Math.max(cols - 1, 1)) * Math.PI) * 0.8 + 0.2).toFixed(3)),
    );
  };
  measureCols();
  addEventListener("resize", measureCols);
  let gv = 0;
  let lastGv = 0;
  if (!reduced && fine)
    gsap.ticker.add(() => {
      gv += (gsap.utils.clamp(-25, 25, scroll.v) - gv) * 0.05;
      if (Math.abs(gv) < 0.01) gv = 0;
      if (gv !== lastGv) {
        lastGv = gv;
        grid.style.setProperty("--v", gv.toFixed(2));
      }
    });
  const gridStyle = document.createElement("style");
  gridStyle.textContent =
    ".tile{transform:translate3d(var(--px,0px),calc(var(--py,0px) + var(--v,0) * var(--k,0) * -0.22px),0)}";

  /* ---- hover lift ----
   A duplicate of the hovered picture floats above the grid: it grows, casts a shadow and rounds its corners, as if the
   picture rose towards the camera. The original tile and its water effect underneath are never touched.
   Two duplicates take turns, so the one being left can settle back while the next one rises. */
  if (GLTILES) {
    const makeLift = () => {
      const el = document.createElement("div");
      el.className = "lift";
      el.innerHTML =
        '<div class="lift__card"><img alt=""><span class="lift__name"></span><span class="lift__price"></span></div>';
      document.body.appendChild(el);
      return { el, img: $("img", el), name: $(".lift__name", el), price: $(".lift__price", el), tile: null };
    };
    const lifts = [makeLift(), makeLift()];
    let turn = 0;
    let hovered = null; // tile currently under the pointer

    const placeLift = (lift) => {
      const r = lift.tile.getBoundingClientRect();
      lift.el.style.transform = `translate3d(${r.left}px, ${r.top}px, 0)`;
      lift.el.style.width = r.width + "px";
      lift.el.style.height = r.height + "px";
    };
    const releaseLift = (lift) => lift.el.classList.remove("is-on"); // settles back, then hides itself

    const raiseLift = (tile) => {
      const product = P[+tile.dataset.i];
      const lift = lifts[turn];
      turn = 1 - turn;
      lift.tile = tile;
      lift.img.src = $("img", tile).src; // the tile's own picture is already loaded, so the card never flashes empty
      lift.name.textContent = $(".tile__name", tile).textContent;
      lift.price.textContent = priceLabel(product);
      lift.el.classList.toggle("is-dim", tile.classList.contains("is-dim"));
      lift.el.classList.remove("is-on");
      placeLift(lift);
      void lift.el.offsetWidth; // register the flat starting state, then rise
      lift.el.classList.add("is-on");
    };

    grid.addEventListener("pointerover", (e) => {
      const tile = e.target.closest(".tile");
      if (!tile || tile === hovered) return;
      lifts.forEach(releaseLift);
      hovered = tile;
      raiseLift(tile);
    });
    grid.addEventListener("pointerleave", () => {
      lifts.forEach(releaseLift);
      hovered = null;
    });
    // follow the tiles while the page scrolls underneath
    gsap.ticker.add(() => {
      lifts.forEach((lift) => {
        if (lift.tile) placeLift(lift);
      });
    });
  }
  document.head.appendChild(gridStyle);

  /* ---------------- featured, encyclopaedia style ---------------- */
  const FEAT = [
    [
      "roseina-signature-collection-1",
      "The Signature",
      "Our signature at its most generous: a full, layered dome of roses in soft, warm tones, raised on a gold vessel. Made for the centre of a table, and usually the centre of the conversation.",
    ],
    [
      "rose-in-glass-dome",
      "Rose in Glass Dome",
      "One red rose under crystal-clear glass. The oldest way of saying forever, kept exactly as it was on the day it opened. A small gift that feels anything but.",
    ],
    [
      "50-roses-heart-box",
      "Fifty Roses, One Heart",
      "Fifty roses set by hand, shoulder to shoulder, into a heart. Choose the rose colour and the box, and let it say what you have been meaning to say.",
    ],
    [
      "round-travertine-vases",
      "Travertine, Round",
      "Preserved roses set into a vessel of natural travertine stone. The veining of the stone is different in every piece, so no two are ever quite alike.",
    ],
    [
      "fun-colorful-rose-colors-in-beautiful-white-velvet-box",
      "Colour, Without Rules",
      "For people who never pick just one favourite. A joyful mix of soft and bright roses with delicate fillers, gathered in a white velvet box.",
    ],
  ];
  $("[data-featured]").innerHTML = FEAT.map(([h, name, copy], k) => {
    const p = byHandle[h];
    if (!p) return "";
    const i = P.indexOf(p);
    return `<article class="feat">
    <figure class="feat__media"><img data-gl src="${img(p.i[0], 1400)}" alt="${esc(p.t)}" crossorigin="anonymous" loading="lazy"></figure>
    <div class="feat__text">
      <span class="feat__rule"></span>
      <span class="feat__no">No. ${k + 1} &middot; ${esc(p.l)}</span>
      <h3 class="feat__title" data-split><span class="line">${esc(name)}</span></h3>
      <p class="feat__desc">${esc(copy)}</p>
      <p class="feat__price">${priceLabel(p)}</p>
      <div class="feat__ctas">
        ${hasOptions(p) ? `<button class="btn btn--dark magnetic" data-qv-open="${i}"><span>Choose your colours</span><i aria-hidden="true">&rarr;</i></button>` : `<button class="btn btn--dark magnetic" data-add="${p.v}"><span>Add to bag</span></button>`}
        <button class="btn btn--ghost magnetic" data-qv-open="${i}"><span>Quick look</span></button>
      </div>
    </div>
  </article>`;
  }).join("");
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-add]");
    if (a) {
      addToBag(+a.dataset.add, 1, a);
      return;
    }
    const q = e.target.closest("[data-qv-open]");
    if (q) openQV(+q.dataset.qvOpen);
  });

  /* ---------------- bag (checks out on the Shopify store) ---------------- */
  const BAG_KEY = "roseina-bag-v2"; // items are { v: variant id, q: quantity }
  let bag = [];
  try {
    bag = JSON.parse(localStorage.getItem(BAG_KEY) || "[]").filter((x) => variantById.has(x.v));
  } catch {
    bag = [];
  }
  const saveBag = () => {
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(bag));
    } catch {}
  };
  function renderBag(bump) {
    const count = bag.reduce((sum, x) => sum + x.q, 0);
    const c = $("[data-bag-count]");
    c.textContent = count;
    c.classList.toggle("has", count > 0);
    if (bump) {
      c.classList.remove("bump");
      void c.offsetWidth;
      c.classList.add("bump");
    }
    const box = $("[data-bag-items]");
    box.innerHTML = bag.length
      ? bag
          .map((x) => {
            const info = variantById.get(x.v);
            const p = P[info.p];
            const fallback = img(p.i[0], 200);
            return `
    <div class="bag__item">
      <img src="${img(info.photo || p.i[0], 200)}" alt="" onerror="this.onerror=null;this.src='${fallback}'">
      <div><h4>${esc(p.t)}</h4>${info.opts.length ? `<small class="bag__opts">${esc(info.opts.map(niceValue).join(" · "))}</small>` : ""}<div class="qty"><button data-bq="${x.v}" data-d="-1" aria-label="One less">&minus;</button><span>${x.q}</span><button data-bq="${x.v}" data-d="1" aria-label="One more">+</button></div></div>
      <div style="text-align:right"><div>${money(info.price * x.q)}</div><button class="bag__rm" data-brm="${x.v}">Remove</button></div>
    </div>`;
          })
          .join("")
      : '<p class="bag__empty">Your bag is empty. The whole collection is <a class="ulink" href="#catalog" data-close>one scroll away</a>.</p>';
    $("[data-bag-total]").textContent = money(bag.reduce((sum, x) => sum + variantById.get(x.v).price * x.q, 0));
    const co = $("[data-checkout]");
    co.href = bag.length ? `${STORE}/cart/${bag.map((x) => `${x.v}:${x.q}`).join(",")}` : `${STORE}/collections/all`;
    co.classList.toggle("is-disabled", !bag.length);
  }
  function addToBag(variantId, q = 1, btn) {
    const info = variantById.get(variantId);
    if (!info) return;
    const existing = bag.find((x) => x.v === variantId);
    existing ? (existing.q += q) : bag.push({ v: variantId, q });
    saveBag();
    renderBag(true);
    toast(
      `Added to your bag: ${P[info.p].t}${info.opts.length ? " (" + info.opts.map(niceValue).join(", ") + ")" : ""}`,
    );
    if (btn) {
      const label = btn.querySelector("span");
      const original = label.textContent;
      btn.classList.add("is-added");
      label.textContent = "Added ✓";
      setTimeout(() => {
        btn.classList.remove("is-added");
        label.textContent = original;
      }, 1600);
    }
  }
  $("[data-bag-items]").addEventListener("click", (e) => {
    const step = e.target.closest("[data-bq]");
    const remove = e.target.closest("[data-brm]");
    if (step) {
      const item = bag.find((y) => y.v === +step.dataset.bq);
      item.q += +step.dataset.d;
      if (item.q < 1) bag = bag.filter((y) => y !== item);
    } else if (remove) bag = bag.filter((y) => y.v !== +remove.dataset.brm);
    else return;
    saveBag();
    renderBag();
  });
  renderBag();

  /* ---------------- sheets ---------------- */
  let lastFocus = null;
  function openSheet(el) {
    lastFocus = document.activeElement;
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    lenis?.stop();
    setTimeout(() => el.querySelector(".sheet__x")?.focus(), 50);
  }
  function closeSheet(el) {
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    lenis?.start();
    lastFocus?.focus?.();
  }
  $$(".sheet").forEach((s) =>
    s.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) closeSheet(s);
    }),
  );
  $$("[data-open-bag]").forEach((b) => b.addEventListener("click", () => openSheet($("[data-bag]"))));
  addEventListener("keydown", (e) => {
    const open = $(".sheet.is-open");
    if (e.key === "Escape" && open) closeSheet(open);
    if (open?.matches("[data-qv]") && (e.key === "ArrowRight" || e.key === "ArrowLeft"))
      stepQV(e.key === "ArrowRight" ? 1 : -1);
  });

  /* quick view: colour and box options, add to bag, or start a custom order from this design */
  const qv = $("[data-qv]");
  let qvI = 0; // product index shown
  let qvQ = 1; // quantity
  let qvSel = []; // chosen option values, one per option group

  const variantsOf = (p) => (hasOptions(p) ? V[p.h].v : [[p.v, p.p, null, null, null, 1, p.i[0]]]);
  const rowFor = (p, sel) => variantsOf(p).find((row) => sel.every((val, k) => row[2 + k] === val));
  const inStock = (p, sel) => !!rowFor(p, sel)?.[5];

  function fillQV(want) {
    const p = P[qvI];
    qvQ = 1;
    const rows = variantsOf(p);
    const first = rows.find((row) => row[5]) || rows[0];
    const wanted = want && rows.find((row) => row[2] === want); // a colour tile opens the product with its colour chosen
    qvSel = hasOptions(p) ? (wanted || first).slice(2, 2 + V[p.h].o.length) : [];
    $("[data-qv-cat]", qv).textContent = p.l;
    $("[data-qv-title]", qv).textContent = p.t;
    $("[data-qv-desc]", qv).textContent = p.d;
    $("[data-qv-link]", qv).href = `${STORE}/products/${p.h}`;
    renderOptions();
    showVariant();
  }

  // one row of pills per option (colour, box colour, ...). Combinations that are sold out are crossed out.
  function renderOptions() {
    const p = P[qvI];
    const groups = hasOptions(p) ? V[p.h].o : [];
    $("[data-qv-opts]", qv).innerHTML = groups
      .map(([name, values], k) => {
        const pills = values
          .map((val) => {
            const test = qvSel.map((chosen, j) => (j === k ? val : chosen));
            const row = V[p.h].v.find((r) => r[2 + k] === val && r[5]) || V[p.h].v.find((r) => r[2 + k] === val);
            const dot =
              k === 0 && groups.length > 0 && row[6]
                ? `<img class="opt__dot" src="${img(row[6], 80)}" alt="" onerror="this.remove()">`
                : "";
            const cls = ["opt__pill", val === qvSel[k] ? "is-on" : "", inStock(p, test) ? "" : "is-out"].join(" ");
            return `<button type="button" class="${cls}" data-opt="${k}" data-val="${esc(val)}" aria-pressed="${val === qvSel[k]}">${dot}<span>${esc(niceValue(val))}</span></button>`;
          })
          .join("");
        return `<fieldset class="opt"><legend>${esc(niceName(name))}: <b>${esc(niceValue(qvSel[k]))}</b></legend><div class="opt__list">${pills}</div></fieldset>`;
      })
      .join("");
  }

  // photo, price and buy button for the chosen combination
  function showVariant() {
    const p = P[qvI];
    const row = rowFor(p, qvSel) || variantsOf(p)[0];
    const im = $("[data-qv-img]", qv);
    const src = img(row[6] || p.i[0], 1100);
    const backdrop = $("[data-qv-backdrop]", qv);
    const paint = (url) => {
      im.src = url;
      backdrop.style.backgroundImage = `url("${url}")`;
    };
    if (im.getAttribute("src") !== src) {
      im.onerror = () => {
        im.onerror = null;
        paint(img(p.i[0], 1100)); // a variant photo that can't load falls back to the main picture
      };
      gsap.fromTo(im, { opacity: 0.35 }, { opacity: 1, duration: 0.45, ease: "power2.out" });
      paint(src);
    }
    im.alt = p.t;
    $("[data-qv-price]", qv).textContent = money(row[1]);
    $(".qv__custom", qv).hidden = !row[0]; // made-to-order colours already have the custom button as their main action
    $("[data-qv-buy]", qv).innerHTML = !row[0]
      ? `<button class="btn btn--dark" data-qv-customise><span>Order this design</span></button>` // not in the store yet: made to order
      : row[5]
      ? `<div class="qty"><button data-q="-1" aria-label="One less">&minus;</button><span data-qn>${qvQ}</span><button data-q="1" aria-label="One more">+</button></div><button class="btn btn--dark" data-qv-add="${row[0]}"><span>Add to bag</span></button>`
      : `<button class="btn btn--dark is-disabled" disabled><span>Sold out. Try another option</span></button>`;
  }

  function openQV(i, want) {
    qvI = i;
    fillQV(want);
    openSheet(qv);
  }
  function stepQV(d) {
    const at = CATALOG_PIECES.indexOf(qvI);
    qvI = CATALOG_PIECES[(at + d + CATALOG_PIECES.length) % CATALOG_PIECES.length];
    const m = $(".qv__media img", qv);
    gsap.fromTo(m, { opacity: 0.2, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.6, ease: "power3.out" });
    fillQV();
  }
  $("[data-qv-prev]").addEventListener("click", () => stepQV(-1));
  $("[data-qv-next]").addEventListener("click", () => stepQV(1));
  qv.addEventListener("click", (e) => {
    const q = e.target.closest("[data-q]");
    if (q) {
      qvQ = Math.max(1, qvQ + +q.dataset.q);
      $("[data-qn]", qv).textContent = qvQ;
    }
    const a = e.target.closest("[data-qv-add]");
    if (a) addToBag(+a.dataset.qvAdd, qvQ, a);

    const pill = e.target.closest("[data-opt]");
    if (pill) {
      const p = P[qvI];
      const k = +pill.dataset.opt;
      const next = qvSel.map((chosen, j) => (j === k ? pill.dataset.val : chosen));
      if (!rowFor(p, next)) {
        // that exact combination doesn't exist: keep the new choice and take the rest from the closest variant
        const near =
          V[p.h].v.find((r) => r[2 + k] === pill.dataset.val && r[5]) ||
          V[p.h].v.find((r) => r[2 + k] === pill.dataset.val);
        near.slice(2, 2 + next.length).forEach((val, j) => (next[j] = val));
      } else if (!inStock(p, next)) {
        // sold out with the current other choices: switch them to something that is available
        const near = V[p.h].v.find((r) => r[2 + k] === pill.dataset.val && r[5]);
        if (near) near.slice(2, 2 + next.length).forEach((val, j) => (next[j] = val));
      }
      qvSel = next;
      renderOptions();
      showVariant();
    }

    if (e.target.closest("[data-qv-customise]")) startCustom();
  });

  /* ---------------- custom order, started from a design ---------------- */
  const customBase = $("[data-custom-base]");
  const customCta = $("[data-custom-cta]");
  const CUSTOM_URL = `${STORE}/pages/custom-orders`;
  function renderBase(base) {
    customBase.hidden = !base;
    if (!base) {
      customCta.href = CUSTOM_URL;
      return;
    }
    const thumb = $("img", customBase);
    thumb.onerror = () => {
      thumb.onerror = null;
      thumb.src = base.fallback; // a variant photo that can't load falls back to the main picture
    };
    thumb.src = base.photo;
    $("[data-base-title]", customBase).textContent = base.title;
    $("[data-base-opts]", customBase).textContent = base.opts.join(" · ");
    // the store's custom-order page receives the chosen design as URL parameters
    customCta.href = `${CUSTOM_URL}?${new URLSearchParams(base.query)}`;
  }
  function startCustom() {
    const p = P[qvI];
    const row = rowFor(p, qvSel) || variantsOf(p)[0];
    const query = { base: p.h, design: p.t };
    if (hasOptions(p))
      V[p.h].o.forEach(([name], k) => (query[name.toLowerCase().replace(/\s+/g, "_")] = niceValue(qvSel[k])));
    renderBase({
      title: p.t,
      photo: img(row[6] || p.i[0], 200),
      fallback: img(p.i[0], 200),
      opts: qvSel.map(niceValue),
      query,
    });
    closeSheet(qv);
    // bring the starting-design card into view, a little above the middle of the screen
    setTimeout(() => {
      if (lenis) lenis.scrollTo(customBase, { offset: -innerHeight * 0.4, duration: 1.6 });
      else customBase.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }
  $("[data-base-clear]").addEventListener("click", () => renderBase(null));

  /* toast */
  let tt;
  function toast(msg) {
    const t = $("[data-toast]");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove("is-on"), 2600);
  }

  /* ---------------- nav ---------------- */
  const nav = $("[data-nav]");
  let lastY = 0;
  /* The header hides only when scrolling down past a quarter of the first screen, and returns only when scrolling up.
     Small scroll movements (such as the smooth-scroll slowing to a stop) never change it. */
  const HIDE_AFTER = () => innerHeight * 0.25;
  const onScrollNav = () => {
    const y = lenis ? scroll.y : scrollY;
    const delta = y - lastY;
    nav.classList.toggle("is-scrolled", y > 40);
    if (y < HIDE_AFTER() || delta < -4)
      nav.classList.remove("is-hidden"); // near the top, or scrolling up
    else if (delta > 4 && !root.classList.contains("menu-open")) nav.classList.add("is-hidden"); // scrolling down
    if (Math.abs(delta) > 4 || y < HIDE_AFTER()) lastY = y;
  };
  lenis ? lenis.on("scroll", onScrollNav) : addEventListener("scroll", onScrollNav, { passive: true });
  const burger = $("[data-menu]");
  function closeMenu() {
    root.classList.remove("menu-open");
    burger.setAttribute("aria-expanded", "false");
    $("[data-menu-panel]").setAttribute("aria-hidden", "true");
  }
  burger.addEventListener("click", () => {
    const o = root.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", o);
    $("[data-menu-panel]").setAttribute("aria-hidden", !o);
  });
  $$("[data-menu-panel] a").forEach((a) => a.addEventListener("click", closeMenu));

  /* ---------------- reviews ---------------- */
  const revs = $$(".review");
  const dots = $$(".reviews__dots button");
  let rv = 0;
  const showRev = (i) => {
    rv = i;
    revs.forEach((r, k) => r.classList.toggle("is-on", k === i));
    dots.forEach((d, k) => d.classList.toggle("is-on", k === i));
  };
  dots.forEach((d, k) =>
    d.addEventListener("click", () => {
      showRev(k);
      clearInterval(revT);
    }),
  );
  const revT = setInterval(() => showRev((rv + 1) % revs.length), 6000);

  /* ---------------- faq: smooth open/close ---------------- */
  $$(".faq details").forEach((d) => {
    const s = d.querySelector("summary");
    const body = d.querySelector("div");
    s.addEventListener("click", (e) => {
      if (reduced) return;
      e.preventDefault();
      if (d.open)
        gsap.to(body, {
          height: 0,
          duration: 0.5,
          ease: "power3.inOut",
          onComplete: () => {
            d.open = false;
            body.style.height = "";
          },
        });
      else {
        d.open = true;
        gsap.fromTo(body, { height: 0 }, { height: "auto", duration: 0.6, ease: "power3.out" });
      }
    });
  });

  /* ---------------- newsletter ---------------- */
  $("[data-newsletter]").addEventListener("submit", () => {
    setTimeout(() => {
      $("[data-nl-ok]").hidden = false;
      $("[data-newsletter]").reset();
    }, 300);
  });
  $$("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));

  /* ---------------- cursor + magnetic microinteractions ---------------- */
  if (fine && !reduced) {
    root.classList.add("has-cursor");
    const c = $(".cursor");
    const lbl = $(".cursor__label", c);
    const pos = { x: innerWidth / 2, y: innerHeight / 2 };
    const cur = { ...pos };
    addEventListener("pointermove", (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
    });
    gsap.ticker.add(() => {
      cur.x += (pos.x - cur.x) * 0.2;
      cur.y += (pos.y - cur.y) * 0.2;
      c.style.transform = `translate3d(${cur.x}px,${cur.y}px,0)`;
    });
    document.addEventListener("pointerover", (e) => {
      const t = e.target;
      const view = t.closest(".tile");
      c.classList.toggle("is-view", !!view);
      lbl.textContent = "View";
      c.classList.toggle("is-link", !view && !!t.closest("a, button, summary, input"));
    });
    $$(".magnetic").forEach((m) => {
      m.addEventListener("pointermove", (e) => {
        const r = m.getBoundingClientRect();
        gsap.to(m, {
          x: (e.clientX - r.left - r.width / 2) * 0.25,
          y: (e.clientY - r.top - r.height / 2) * 0.35,
          duration: 0.5,
          ease: "power3.out",
        });
      });
      m.addEventListener("pointerleave", () => gsap.to(m, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1,0.4)" }));
    });
  }

  /* ---------------- scroll-triggered animation ---------------- */
  function splitLines() {
    $$("[data-split] .line").forEach((l) => {
      if (!l.firstElementChild || l.firstElementChild.tagName === "EM") l.innerHTML = `<span>${l.innerHTML}</span>`;
    });
  }
  function animate() {
    if (reduced) return;
    splitLines();
    // hero intro
    const tl = gsap.timeline({
      delay: 0.15,
      onComplete: () => $$(".hero__title .line").forEach((l) => (l.style.overflow = "visible")),
    });
    tl.from(".hero__title .line>span", { yPercent: 120, duration: 1.4, ease: "expo.out", stagger: 0.12 })
      .from(".hero__img", { y: 80, opacity: 0, duration: 1.6, ease: "expo.out", stagger: 0.1 }, 0.25)
      .to(".hero .reveal-up", { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.08 }, 0.5)
      .from(".proof li", { y: 20, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.07 }, 0.8)
      .from(
        ".nav>*",
        { y: -24, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.1, clearProps: "transform,opacity" },
        0.4,
      );
    // hero parallax
    $$("[data-speed]").forEach((el) =>
      gsap.to(el, {
        yPercent: () => +el.dataset.speed * -100,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      }),
    );
    // section titles
    $$("[data-split]").forEach((h) => {
      if (h.closest(".hero") || h.closest(".feat")) return;
      gsap.from($$(".line>span", h), {
        yPercent: 120,
        duration: 1.3,
        ease: "expo.out",
        stagger: 0.1,
        scrollTrigger: { trigger: h, start: "top 85%" },
        onComplete: () => $$(".line", h).forEach((l) => (l.style.overflow = "visible")),
      });
    });
    ScrollTrigger.batch(".reveal-up:not(.hero .reveal-up)", {
      start: "top 90%",
      onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.08 }),
    });
    // catalog tiles cascade in like plates being laid on a table
    gsap.from(tiles, {
      opacity: 0,
      y: 40,
      scale: 0.94,
      duration: 1,
      ease: "expo.out",
      stagger: { each: 0.012, grid: "auto", from: "start" },
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: grid, start: "top 85%" },
    });
    gsap.from(".chip", {
      opacity: 0,
      y: 14,
      duration: 0.8,
      ease: "expo.out",
      stagger: 0.05,
      scrollTrigger: { trigger: ".filters", start: "top 90%" },
    });
    // statement: words light up as you read
    const st = $("[data-words]");
    st.innerHTML = st.textContent
      .split(" ")
      .map((w) => `<span class="w">${esc(w)}</span>`)
      .join(" ");
    const sec = $(".statement");
    gsap.from(".statement__in", {
      opacity: 0,
      y: 80,
      scale: 0.97,
      ease: "none",
      scrollTrigger: { trigger: sec, start: "top 85%", end: "top 15%", scrub: true },
    });
    gsap
      .timeline({
        scrollTrigger: {
          trigger: sec,
          start: "top top",
          end: () => "+=" + Math.round(innerHeight * (innerWidth < 700 ? 0.9 : 1.15)),
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
        },
      })
      .to($$(".w", st), { opacity: 1, stagger: 0.05, ease: "none" })
      .from(".statement .btn", { opacity: 0, y: 24, duration: 0.5 }, ">-0.15");
    // featured: the picture and its words fill in together, driven by the scroll (same range as the liquid level in the image)
    $$(".feat").forEach((f) => {
      const tlf = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: f, start: "top 92%", end: "top 46%", scrub: 0.8 },
      });
      tlf
        .from($(".feat__rule", f), { scaleX: 0, duration: 1 })
        .from($$(".feat__title .line>span", f), { yPercent: 115, duration: 1 }, 0.1)
        .from(
          $$(".feat__no, .feat__desc, .feat__price, .feat__ctas", f),
          { opacity: 0, y: 26, duration: 1, stagger: 0.12 },
          0.2,
        );
    });
    gsap.from(".step", {
      opacity: 0,
      y: 40,
      duration: 1,
      ease: "expo.out",
      stagger: 0.12,
      scrollTrigger: { trigger: ".steps", start: "top 80%" },
    });
    $$(".occ__card").forEach((c) =>
      gsap.from($$("h3, p", c), {
        opacity: 0,
        y: 30,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: c, start: "top 96%", end: "top 52%", scrub: 0.8 },
      }),
    );
    gsap.from(".faq details", {
      opacity: 0,
      y: 24,
      duration: 0.9,
      ease: "expo.out",
      stagger: 0.06,
      scrollTrigger: { trigger: ".faq__list", start: "top 85%" },
    });
  }

  /* ---------------- liquid section edges ----------------
   The seam between two sections is a thin water surface. It lies almost flat at rest, and sloshes with the scroll speed,
   the same way the pictures do. Only drawn while the seam is on screen. */
  function liquidEdges() {
    if (reduced) return;
    const NS = "http://www.w3.org/2000/svg";
    const EH = 64;
    const N = 28;
    const colourOf = (el) => {
      for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
        const c = getComputedStyle(n).backgroundColor;
        if (c && !c.startsWith("rgba(0, 0, 0, 0)") && c !== "transparent") return c;
      }
      return getComputedStyle(document.body).backgroundColor;
    };
    const edges = [".catalog", ".craft", ".custom", ".faq", ".foot"]
      .map((q) => $(q))
      .filter(Boolean)
      .map((sec) => {
        let prev = sec.previousElementSibling;
        if (prev?.classList.contains("pin-spacer")) prev = prev.firstElementChild;
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("class", "edge");
        svg.setAttribute("viewBox", `0 0 100 ${EH}`);
        svg.setAttribute("preserveAspectRatio", "none");
        svg.setAttribute("aria-hidden", "true");
        svg.style.setProperty("--eh", EH + "px");
        const path = document.createElementNS(NS, "path");
        svg.appendChild(path);
        sec.prepend(svg);
        svg.style.fill = colourOf(prev || document.body); // the colour of the section above pours down into this one
        return { sec, path, seed: Math.random() * 6 };
      });
    let v = 0;
    let lastD = "";
    gsap.ticker.add((time) => {
      v += (gsap.utils.clamp(-30, 30, scroll.v) - v) * 0.08;
      const sp = Math.min(Math.abs(v) / 24, 1);
      for (const e of edges) {
        const top = e.sec.getBoundingClientRect().top;
        if (top > innerHeight + EH || top < -EH * 3) continue;
        const base = EH * 0.42;
        const amp = EH * (0.05 + 0.36 * sp);
        const ph = scroll.y * 0.0035 + time * (0.5 + sp * 1.6) + e.seed;
        const tilt = gsap.utils.clamp(-1, 1, v / 30) * EH * 0.22; // scrolling drags the surface to one side
        let d = `M0 0H100V${base.toFixed(1)}`;
        for (let i = N; i >= 0; i--) {
          const x = (i / N) * 100;
          const y =
            base +
            amp * (Math.sin(x * 0.075 + ph) * 0.62 + Math.sin(x * 0.19 - ph * 1.35) * 0.38) +
            tilt * ((x - 50) / 50);
          d += `L${x.toFixed(1)} ${Math.max(0, Math.min(EH, y)).toFixed(1)}`;
        }
        d += "Z";
        if (d !== e.d) {
          e.path.setAttribute("d", d);
          e.d = d;
        }
      }
    });
  }

  /* ---------------- loader ---------------- */
  const bar = $(".loader__bar span");
  const crit = $$(".hero img, .tile img").slice(0, 25);
  let done = 0;
  const tick = () => {
    done++;
    bar.style.width = Math.round((done / crit.length) * 100) + "%";
  };
  const ready = Promise.all(
    crit.map((im) =>
      im.complete
        ? (tick(), 1)
        : new Promise((r) => {
            im.addEventListener(
              "load",
              () => {
                tick();
                r();
              },
              { once: true },
            );
            im.addEventListener(
              "error",
              () => {
                tick();
                r();
              },
              { once: true },
            );
          }),
    ),
  );
  Promise.race([ready, new Promise((r) => setTimeout(r, 4500))]).then(() => {
    root.classList.add("is-loaded");
    animate();
    liquidEdges();
    if (!reduced) initLiquidLayer({ scroll });
    setTimeout(() => ScrollTrigger.refresh(), 400);
  });
})();
