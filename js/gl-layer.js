/* Liquid image layer (three.js). Loaded before app.js, which calls initLiquidLayer(). */
(() => {
  "use strict";
  const {
    WebGLRenderer,
    Scene,
    OrthographicCamera,
    PlaneGeometry,
    ShaderMaterial,
    Mesh,
    TextureLoader,
    CanvasTexture,
    Vector2,
    Vector3,
    LinearFilter,
    NoColorSpace,
    LinearSRGBColorSpace,
  } = THREE;

  /*
  Liquid layer.
  Every <img data-gl> (and the footer line, drawn to a canvas) is mirrored onto a WebGL plane that follows its DOM box.
  - scroll: planes lean very slightly with scroll velocity
  - hover:  ripples spread from the cursor only while it is moving, and fade a moment after it stops.
            The picture's edge never moves, only the inside is disturbed. Catalog tiles share one
            continuous water surface (same rings across neighbouring tiles) and never move or scale.
  - intro:  a liquid edge rises through the picture when it scrolls into view
*/
  const vert = /* glsl */ `
  uniform float uVel; uniform vec2 uSize;
  varying vec2 vUv;
  void main(){
    vUv = uv;
    vec3 p = position;
    p.y -= sin(uv.x * 3.14159265) * uVel * 0.32 / uSize.y;
    p.x += sin(uv.y * 3.14159265) * uVel * 0.05 / uSize.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
  const frag = /* glsl */ `
  precision highp float;
  uniform sampler2D uTex; uniform vec2 uImg; uniform vec2 uSize; uniform vec2 uMouse;
  uniform float uVel; uniform float uEnergy; uniform float uTime; uniform float uReveal; uniform float uAlpha;
  uniform vec3 uBg; uniform float uMul; uniform float uRadius; uniform float uAmp; uniform float uRad; uniform float uEdge;
  uniform float uAmbient; uniform float uCover; uniform float uGray; uniform float uHard;
  varying vec2 vUv;
  vec2 cover(vec2 uv){
    float ra = uSize.x / uSize.y, ri = uImg.x / uImg.y;
    vec2 s = ra > ri ? vec2(1.0, ri / ra) : vec2(ra / ri, 1.0);
    return (uv - 0.5) * s + 0.5;
  }
  void main(){
    vec2 px = vUv * uSize;
    vec2 rq = abs(px - uSize * 0.5) - uSize * 0.5 + uRadius;
    float rd = length(max(rq, 0.0)) + min(max(rq.x, rq.y), 0.0) - uRadius;   // < 0 inside the picture, in pixels
    if (rd > 0.5) discard;
    float edge = uReveal * 1.25 - 0.12 + sin(vUv.x * 7.0 + uTime * 1.4) * 0.035 * (1.0 - uReveal);
    if (vUv.y > edge) discard;

    vec2 uv = vUv;
    // rings from the cursor. They fade out towards the border so the outline stays perfectly still
    vec2 dv = px - uMouse; float dist = length(dv);
    vec2 dir = dv / max(dist, 1e-3);
    float env = exp(-pow(dist / uRad, 2.0));
    float inner = uEdge > 0.5 ? smoothstep(0.0, uEdge, -rd) : 1.0;
    float wave = sin(dist * 0.058 - uTime * 5.5) + 0.5 * sin(dist * 0.024 - uTime * 3.2);
    uv += dir * wave * env * inner * uAmp * uEnergy / uSize;
    // slow swell (footer line only)
    uv.y += sin(vUv.x * 14.0 + uTime * 1.3) * 0.006 * uAmbient;
    uv.x += sin(vUv.y * 9.0 + uTime * 1.0) * 0.003 * uAmbient;
    // very gentle flow while scrolling
    uv.x += sin(vUv.y * 7.0 + uTime * 1.2) * uVel * 0.00003;
    if (uCover > 0.5) uv = cover(uv);

    float shift = clamp(uVel, -40.0, 40.0) * 0.00002;
    vec4 c0 = texture2D(uTex, uv);
    vec3 col = vec3(texture2D(uTex, uv + vec2(0.0, shift)).r, c0.g, texture2D(uTex, uv - vec2(0.0, shift)).b);
    col = mix(col, vec3(dot(col, vec3(0.299, 0.587, 0.114))), uGray);
    col = mix(col, col * uBg, uMul);                // same as CSS multiply onto the page colour
    float aa = uHard > 0.5 ? 1.0 : 1.0 - smoothstep(-0.8, 0.5, rd);
    gl_FragColor = vec4(col, uAlpha * c0.a * aa);
  }`;

  const rgb = (c) => {
    const m = c.match(/[\d.]+/g).map(Number);
    return new Vector3(m[0] / 255, m[1] / 255, m[2] / 255);
  };
  function bgOf(el) {
    let n = el;
    while (n && n !== document.documentElement) {
      const c = getComputedStyle(n).backgroundColor;
      if (c && !c.startsWith("rgba(0, 0, 0, 0)") && c !== "transparent") return rgb(c);
      n = n.parentElement;
    }
    return rgb(getComputedStyle(document.body).backgroundColor);
  }

  /* draws a line of DOM text to a canvas so it can be given the same liquid treatment */
  function textCanvas(el) {
    const cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const text = el.textContent.trim();
    const pad = fs * 0.2;
    const c = document.createElement("canvas");
    const x = c.getContext("2d");
    const font = `${cs.fontStyle} ${cs.fontWeight} ${fs * dpr}px ${cs.fontFamily}`;
    const ls = `${(parseFloat(cs.letterSpacing) || 0) * dpr}px`;
    x.font = font;
    if ("letterSpacing" in x) x.letterSpacing = ls;
    const tw = x.measureText(text).width;
    c.width = Math.ceil(tw + pad * 2 * dpr);
    c.height = Math.ceil(fs * 1.5 * dpr);
    x.font = font;
    if ("letterSpacing" in x) x.letterSpacing = ls;
    x.fillStyle = cs.color;
    x.textBaseline = "alphabetic";
    x.fillText(text, pad * dpr, fs * 1.02 * dpr);
    return { canvas: c, w: c.width / dpr, h: c.height / dpr, pad, fs };
  }

  function initLiquidLayer({ scroll }) {
    const canvas = document.querySelector("canvas.gl");
    let renderer;
    try {
      renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch (e) {
      return;
    }
    if (!renderer.getContext()) return;
    const coarse = matchMedia("(pointer: coarse)").matches;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    renderer.outputColorSpace = LinearSRGBColorSpace;
    renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2));
    document.documentElement.classList.add("has-gl");

    const scene = new Scene();
    let W = canvas.clientWidth || innerWidth,
      H = canvas.clientHeight || innerHeight;
    const cam = new OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -1000, 1000);
    const geo = new PlaneGeometry(1, 1, coarse ? 16 : 32, coarse ? 16 : 32);
    const geoFlat = new PlaneGeometry(1, 1, 1, 1); // catalog tiles never bend, so they need no vertices
    const loader = new TextureLoader();
    loader.setCrossOrigin("anonymous");
    const items = [];
    const grid = document.querySelector("[data-grid]");

    const resize = () => {
      W = canvas.clientWidth || innerWidth;
      H = canvas.clientHeight || innerHeight;
      renderer.setSize(W, H, false);
      Object.assign(cam, { left: -W / 2, right: W / 2, top: H / 2, bottom: -H / 2 });
      cam.updateProjectionMatrix();
      items.forEach((it) => {
        if (!it.text) it.u.uBg.value = bgOf(it.fig.parentElement);
      });
      dirty = true;
    };
    let dirty = true;

    /* ---- pointer: ripples exist only while the mouse is actually moving ---- */
    const ptr = { x: 0, y: 0, sx: 0, sy: 0, e: 0, ok: false };
    if (fine) {
      addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType === "touch") return;
          const sp = ptr.ok ? Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) : 0;
          ptr.x = e.clientX;
          ptr.y = e.clientY;
          if (!ptr.ok) {
            ptr.sx = ptr.x;
            ptr.sy = ptr.y;
            ptr.ok = true;
          }
          if (sp > 0.5) ptr.e = Math.min(1, ptr.e + sp * 0.018);
        },
        { passive: true },
      );
      document.documentElement.addEventListener("pointerleave", () => {
        ptr.ok = false;
      });
    }

    const baseUniforms = () => ({
      uTex: { value: null },
      uImg: { value: new Vector2(1, 1) },
      uSize: { value: new Vector2(1, 1) },
      uMouse: { value: new Vector2(-9999, -9999) },
      uVel: { value: 0 },
      uEnergy: { value: 0 },
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uAlpha: { value: 1 },
      uRadius: { value: 0 },
      uAmp: { value: 6 },
      uRad: { value: 180 },
      uEdge: { value: 26 },
      uAmbient: { value: 0 },
      uCover: { value: 1 },
      uGray: { value: 0 },
      uHard: { value: 0 },
      uBg: { value: new Vector3(1, 1, 1) },
      uMul: { value: 0 },
    });
    const makeMesh = (u, g = geo) => {
      const mesh = new Mesh(
        g,
        new ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: frag, transparent: true }),
      );
      mesh.visible = false;
      return mesh;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    /* ---- pictures (loaded when they come near the screen) ---- */
    const loadItem = (it) => {
      it.loading = true;
      loader.load(
        it.el.currentSrc || it.el.src,
        (t) => {
          t.colorSpace = NoColorSpace;
          t.minFilter = LinearFilter;
          t.generateMipmaps = false;
          const u = it.u;
          u.uTex.value = t;
          u.uImg.value.set(t.image.width, t.image.height);
          it.ready = true;
          it.el.classList.add("gl-on");
          scene.add(it.mesh);
          dirty = true;
          if (it.grid)
            u.uReveal.value = 1; // tiles already cascade in through the DOM
          else if (it.el.closest(".hero"))
            gsap.to(u.uReveal, { value: 1, duration: 1.8, ease: "power3.out", delay: 0.2 });
          else
            gsap.fromTo(
              u.uReveal,
              { value: 0 },
              {
                // the liquid level rises and falls with the scroll, in step with the text beside it
                value: 1,
                ease: "none",
                scrollTrigger: { trigger: it.fig, start: "top 96%", end: "top 52%", scrub: 0.8 },
              },
            );
        },
        undefined,
        () => {
          it.loading = false;
          it.failed = true; /* keep the plain <img> if a texture can't load */
        },
      );
    };
    document.querySelectorAll("img[data-gl]").forEach((el) => {
      const u = baseUniforms();
      const isGrid = el.dataset.gl === "grid";
      u.uBg.value = bgOf(el.parentElement);
      u.uMul.value = getComputedStyle(el).mixBlendMode === "multiply" ? 1 : 0;
      if (isGrid)
        Object.assign(u, { uHard: { value: 1 }, uAmp: { value: 4.5 }, uEdge: { value: 10 }, uRad: { value: 240 } });
      items.push({
        el,
        fig: el.parentElement,
        mesh: makeMesh(u, isGrid ? geoFlat : geo),
        u,
        ready: false,
        loading: false,
        box: null,
        grid: isGrid,
        h: 0,
      });
    });

    /* ---- footer line ---- */
    const textEl = document.querySelector("[data-gl-text]");
    const buildText = () => {
      if (!textEl) return;
      const tc = textCanvas(textEl);
      const u = baseUniforms();
      Object.assign(u, { uCover: { value: 0 }, uAmp: { value: 9 }, uRad: { value: 260 }, uEdge: { value: 0 } });
      const tex = new CanvasTexture(tc.canvas);
      tex.colorSpace = NoColorSpace;
      tex.minFilter = LinearFilter;
      tex.generateMipmaps = false;
      u.uTex.value = tex;
      u.uImg.value.set(tc.canvas.width, tc.canvas.height);
      const it = { el: null, fig: textEl, mesh: makeMesh(u), u, ready: true, box: null, text: tc, h: 0 };
      items.push(it);
      scene.add(it.mesh);
      ScrollTrigger.create({
        trigger: textEl,
        start: "top 98%",
        once: true,
        onEnter: () =>
          gsap.to(u.uReveal, {
            value: 1,
            duration: 2.2,
            ease: "power3.out",
            onUpdate: () => {
              dirty = true;
            },
          }),
      });
      document.documentElement.classList.add("has-gl-text");
    };
    (document.fonts?.ready || Promise.resolve()).then(buildText);

    /* ---- footer icons: each [data-gl-icon] link's SVG is drawn to a texture and rippled like the pictures ---- */
    const buildIcon = (el) => {
      const svg = el.querySelector("svg");
      if (!svg) return;
      const size = 512;
      const clone = svg.cloneNode(true);
      clone.setAttribute("width", size);
      clone.setAttribute("height", size);
      clone.setAttribute("fill", getComputedStyle(el).color);
      const image = new Image();
      image.onload = () => {
        const c = document.createElement("canvas");
        c.width = c.height = size;
        c.getContext("2d").drawImage(image, 0, 0, size, size);
        const u = baseUniforms();
        Object.assign(u, { uCover: { value: 0 }, uAmp: { value: 9 }, uRad: { value: 200 }, uEdge: { value: 0 } });
        const tex = new CanvasTexture(c);
        tex.colorSpace = NoColorSpace;
        tex.minFilter = LinearFilter;
        tex.generateMipmaps = false;
        u.uTex.value = tex;
        u.uImg.value.set(size, size);
        const it = { el: null, fig: el, mesh: makeMesh(u), u, ready: true, box: null, icon: true, h: 0 };
        items.push(it);
        scene.add(it.mesh);
        ScrollTrigger.create({
          trigger: el,
          start: "top 98%",
          once: true,
          onEnter: () =>
            gsap.to(u.uReveal, { value: 1, duration: 2.2, ease: "power3.out", onUpdate: () => (dirty = true) }),
        });
        document.documentElement.classList.add("has-gl-icons");
      };
      image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(clone));
    };
    document.querySelectorAll("[data-gl-icon]").forEach(buildIcon);

    let vel = 0;
    const t0 = performance.now();
    let last = t0;
    let gridHot = 0;
    let hadVisible = true;
    gsap.ticker.add(() => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      vel += (Math.max(-30, Math.min(30, scroll.v || 0)) - vel) * 0.06;
      const time = (now - t0) / 1000;
      ptr.e *= Math.pow(0.5, dt / 0.4); // energy drains ~0.4s after the mouse stops
      if (ptr.e < 0.003) ptr.e = 0;
      const f = 1 - Math.exp(-dt * 14);
      ptr.sx += (ptr.x - ptr.sx) * f;
      ptr.sy += (ptr.y - ptr.sy) * f;
      const k = 1 - Math.exp(-dt * 7);
      const gr = grid ? grid.getBoundingClientRect() : null;
      const inGrid = !!gr && ptr.ok && ptr.x > gr.left && ptr.x < gr.right && ptr.y > gr.top && ptr.y < gr.bottom;
      gridHot += ((inGrid ? 1 : 0) - gridHot) * k;
      const energyOn = ptr.e > 0 || vel > 0.05 || vel < -0.05;
      let any = false;
      for (const it of items) {
        const r = it.fig.getBoundingClientRect();
        if (!it.ready) {
          if (!it.loading && !it.failed && it.el && r.top < H * 2 && r.bottom > -H) loadItem(it);
          continue;
        }
        let b;
        if (it.text) {
          // plane sits over the DOM line, widened a little for italic overshoot
          const pl = parseFloat(getComputedStyle(it.fig).paddingLeft) || 0;
          b = { x: r.left + pl - it.text.pad, y: r.top + r.height / 2 - it.text.h * 0.52, w: it.text.w, h: it.text.h };
        } else if (it.icon) b = { x: r.left, y: r.top, w: r.width, h: r.height };
        else if (it.grid)
          b = { x: r.left - 0.5, y: r.top - 0.5, w: r.width + 1, h: r.height + 1 }; // 1px overlap hides seams
        else b = { x: r.left, y: r.top, w: r.width, h: r.height };
        it.box = b;
        const vis = b.y + b.h > -50 && b.y < H + 50 && b.w > 0;
        it.mesh.visible = vis;
        if (!vis) continue;
        any = true;
        const u = it.u;
        let alpha = 1;
        let gray = 0;
        if (it.grid) {
          const cs = getComputedStyle(it.fig);
          alpha = parseFloat(cs.opacity);
          const m = cs.filter.match(/grayscale\(([\d.]+)/);
          gray = m ? +m[1] : 0;
        } else if (!it.text && !it.icon) {
          const o = parseFloat(it.fig.style.opacity);
          alpha = Number.isNaN(o) ? 1 : o;
        }
        if (!it.text && !it.icon && !it.grid) u.uRadius.value = parseFloat(getComputedStyle(it.fig).borderTopLeftRadius) || 0;
        // how strongly this plane is being rippled
        let hot;
        if (it.grid) hot = gridHot;
        else {
          const inside = ptr.ok && ptr.x > b.x && ptr.x < b.x + b.w && ptr.y > b.y && ptr.y < b.y + b.h;
          it.h += ((inside ? 1 : 0) - it.h) * k;
          hot = it.h;
        }
        const energy = ptr.e * hot;
        if (!it.grid && !it.text && !it.icon) u.uRad.value = Math.max(140, Math.max(b.w, b.h) * 0.36);
        if (it.grid) u.uRad.value = Math.max(200, (gr ? gr.width : 1200) / 6);
        if (energy > 0) u.uMouse.value.set(ptr.sx - b.x, b.y + b.h - ptr.sy);
        u.uEnergy.value = energy;
        u.uGray.value = gray;
        u.uAlpha.value = alpha;
        u.uSize.value.set(b.w, b.h);
        u.uVel.value = it.grid ? 0 : vel;
        u.uTime.value = time;
        it.mesh.position.set(b.x + b.w / 2 - W / 2, H / 2 - b.y - b.h / 2, 0);
        it.mesh.scale.set(b.w, b.h, 1);
        const sig = b.x + "|" + b.y + "|" + b.w + "|" + b.h + "|" + alpha + "|" + gray + "|" + u.uReveal.value;
        if (sig !== it.sig) {
          it.sig = sig;
          dirty = true;
        }
      }
      if (energyOn || (any && gridHot > 0.01) || dirty || hadVisible !== any) renderer.render(scene, cam); // a still page costs nothing
      dirty = false;
      hadVisible = any;
    });
  }

  window.initLiquidLayer = initLiquidLayer;
})();
