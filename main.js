(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TOUCH = matchMedia("(hover: none)").matches;
  const D = window.SITE;
  const EMAIL = "vinayakhotanahalli72@gmail.com";
  let VW = innerWidth, VH = innerHeight;
  const mouse = { x: VW / 2, y: VH / 2, nx: 0, ny: 0 };
  const rng = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  if (!location.hash && "scrollRestoration" in history) { history.scrollRestoration = "manual"; scrollTo(0, 0); }

  /* ---------- frame loop ---------- */
  const frames = new Set();
  const loop = t => { for (const f of frames) f(t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.nx = e.clientX / VW - .5; mouse.ny = e.clientY / VH - .5; }, { passive: true });

  /* ---------- toast + copy ---------- */
  const toastEl = $(".toast");
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(toastEl._h); toastEl._h = setTimeout(() => toastEl.classList.remove("show"), 2000); }
  async function copyEmail() {
    try { await navigator.clipboard.writeText(EMAIL); }
    catch (e) { const ta = document.createElement("textarea"); ta.value = EMAIL; document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
  }
  $$(".copy-mail").forEach(b => b.addEventListener("click", async () => {
    await copyEmail(); b.textContent = "Copied!"; toast("Email copied. Talk soon ✉"); burst(b, ["✉", "@", "hi!", "✓"]);
    setTimeout(() => (b.textContent = "Copy"), 1600);
  }));

  function burst(el, words) {
    if (RM) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 12; i++) {
      const s = document.createElement("span");
      s.className = "burst"; s.textContent = words[i % words.length];
      s.style.left = r.left + r.width / 2 + "px"; s.style.top = r.top + r.height / 2 + "px";
      s.style.color = ["#2342ff", "#ff3e8e", "#1e9e57", "#f39200"][i % 4];
      document.body.append(s);
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 90;
      s.animate([{ transform: "translate(-50%,-50%) scale(.6)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 40}px)) scale(1.1) rotate(${(Math.random() - .5) * 60}deg)`, opacity: 0 }], { duration: 900 + Math.random() * 400, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = () => s.remove();
    }
  }

  /* ---------- hero tokens ---------- */
  const WORDS = ["SELECT *", "GROUP BY", "MERGE INTO gold", "PARTITION BY dt", "df.groupBy()", "spark.read", "LEFT JOIN", "COALESCE()", "p95 < 100ms", "200 OK", "UNION ALL", "CREATE VIEW", ".parquet", "dropDuplicates()", "watermark", "lineage ✓", "IS NULL?", "{ }", "ETL", "ELT", "Σ", "row_count", "schema drift", "git push", "WHERE dt = today", "✓ validated", "Δ", "dt=2026-06-01", ".jsonl", "k-fold", "FAISS", "YOLOv8", "bronze → silver", "silver → gold", "@daily 02:00", "repartition(64)", "cache()", "AQE on", "SCD2", "INSERT", "OVER()", "COUNT(*)", "→ Power BI", "Logic App ✉"];
  const tokWrap = $(".tokens");
  const toks = [];
  const nTok = VW < 700 ? 10 : 22;
  const R = Math.random;
  function spawnTok(t, first) {
    const d = R();
    t.d = d; t.ph = R() * 6.28; t.life = 0; t.max = 6000 + R() * 9000;
    t.x = R() < .5 ? 1 + R() * 20 : 76 + R() * 13;
    t.y = 30 + R() * 66;
    if (first) t.life = R() * t.max;
    t.el.textContent = WORDS[(R() * WORDS.length) | 0];
    t.el.style.setProperty("--s", (12 + d * 10).toFixed(1) + "px");
    t.el.style.setProperty("--b", ((1 - d) * 2.6).toFixed(2) + "px");
    t.el.style.left = t.x + "%"; t.el.style.top = t.y + "%";
  }
  for (let i = 0; i < nTok; i++) { const el = document.createElement("span"); tokWrap.append(el); const t = { el }; spawnTok(t, true); toks.push(t); }
  let lastT = 0;
  frames.add(now => {
    const dt = Math.min(64, now - lastT); lastT = now;
    if (scrollY > VH * 2) return;
    for (const t of toks) {
      t.life += dt;
      const k = t.life / t.max;
      if (k >= 1) { spawnTok(t); continue; }
      const fade = Math.min(1, k * 6, (1 - k) * 6);
      const px = -mouse.nx * 30 * (t.d + .2), py = -mouse.ny * 20 * (t.d + .2) - k * 40;
      t.el.style.opacity = (fade * (.18 + .42 * t.d)).toFixed(3);
      t.el.style.transform = `translate(${px.toFixed(1)}px,${(py + Math.sin(now / 1400 + t.ph) * 6).toFixed(1)}px)`;
    }
  });

  /* ---------- portrait: stipple base + live code-glyph layer ---------- */
  // Base: a fine stipple image (head-stipple.webp) at 72% opacity carries the photographic detail.
  // Overlay: one code glyph per grid cell, sized/inked by the tone map (R = ink, G = mask).
  // Near the cursor glyphs heat up to blue, get pushed away, swap characters and spring home.
  const pc = $("#portrait"), pctx = pc.getContext("2d"), pimg = $(".head-img");
  const PW = window.PORTRAIT.w, PH = window.PORTRAIT.h;
  const EYE = [.3, .36, .73, .455];
  const RAMP = ".,:-~=+*<>/(){}[]#$&".split(""), CODE = "{}<>/;=+*#01()[]$&".split("");
  const CH = [...new Set([...RAMP, ...CODE])], IDX = Object.fromEntries(CH.map((c, i) => [c, i]));
  const SZ = [.32, .4, .5, .62, .76, .92, 1.1, 1.3, 1.55, 1.85];
  const lvl = z => { let b = 0; for (let i = 1; i < SZ.length; i++) if (Math.abs(SZ[i] - z) < Math.abs(SZ[b] - z)) b = i; return b; };
  const rndCode = () => IDX[CODE[(R() * CODE.length) | 0]];
  const tone = new Image();
  let PT = [], bins = [], tcols = 1, atlas = null, AK = [], AY = [], A = 0, cell = 4, pw = 0, ph = 0, dpr = 1;
  let ready = false, raf = 0, last = 0, t0 = 0, heroP = 0, act = [], prevRect = null, idleT = 0, demo = 0, demoed = false;
  const TSZ = 40, ptr = { x: -1e4, y: -1e4, on: false };
  const alphaOf = p => Math.min(.5, .05 + p.v * .55);
  const blit = (p, blue, al) => {
    const k = lvl(p.sz * (1 + p.heat * .35)), K = AK[k];
    pctx.globalAlpha = al;
    pctx.drawImage(atlas, p.ch * K, AY[k] + (blue ? K : 0), K, K, Math.round(p.x * dpr - K / 2), Math.round(p.y * dpr - K / 2), K, K);
  };
  const drawP = p => { const al = alphaOf(p); if (p.heat > .45) blit(p, true, Math.min(1, al + .35) * Math.min(1, p.heat * 1.4)); else blit(p, false, al * (1 - p.heat * .8)); };
  function buildPortrait() {
    const r = pc.getBoundingClientRect();
    pw = r.width; ph = r.height;
    if (!pw || !tone.naturalWidth) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    cell = Math.max(3, Math.min(4, pw / 140));
    pc.width = Math.round(pw * dpr); pc.height = Math.round(ph * dpr);
    A = Math.ceil(cell * 1.5 * dpr); AK = SZ.map(z => Math.max(3, Math.round(A * z))); AY = [];
    let ay = 0; AK.forEach(k => { AY.push(ay); ay += k * 2; });
    atlas = document.createElement("canvas"); atlas.width = Math.max(...AK) * CH.length; atlas.height = ay;
    const ax = atlas.getContext("2d"); ax.textAlign = "center"; ax.textBaseline = "middle";
    AK.forEach((k, li) => {
      ax.font = `600 ${cell * 1.22 * dpr * SZ[li]}px "JetBrains Mono", ui-monospace, Consolas, monospace`;
      CH.forEach((c, i) => { ax.fillStyle = "#070707"; ax.fillText(c, i * k + k / 2, AY[li] + k / 2); ax.fillStyle = "#1f3dff"; ax.fillText(c, i * k + k / 2, AY[li] + k + k / 2); });
    });
    const TW = tone.naturalWidth, TH = tone.naturalHeight;
    const sample = (sx, sy, sw, sh, cols, rows) => {
      const o = document.createElement("canvas"); o.width = cols; o.height = rows;
      const ox = o.getContext("2d", { willReadFrequently: true }); ox.imageSmoothingQuality = "high";
      ox.drawImage(tone, sx, sy, sw, sh, 0, 0, cols, rows);
      return ox.getImageData(0, 0, cols, rows).data;
    };
    const ex0 = EYE[0] * pw, ey0 = EYE[1] * ph, ex1 = EYE[2] * pw, ey1 = EYE[3] * ph, fe = cell * 1.4;
    const eyeW = (x, y) => clamp(Math.min(x - ex0, ex1 - x, y - ey0, ey1 - y) / fe);
    const mk = (hx, hy, v, sz) => { const a = R() * 6.283, s2 = 40 + R() * 220, g = IDX[RAMP[Math.min(RAMP.length - 1, (v * RAMP.length) | 0)]]; return { hx, hy, x: RM ? hx : hx + Math.cos(a) * s2, y: RM ? hy : hy + Math.sin(a) * s2 - 30, vx: 0, vy: 0, v, sz, ch: g, base: g, heat: 0, a: false, dl: R() * .7 + (1 - hy / ph) * .25 }; };
    PT = [];
    const fc = cell / 1.9, fcols = Math.floor((ex1 - ex0) / fc), frows = Math.floor((ey1 - ey0) / fc);
    const fd = sample(EYE[0] * TW, EYE[1] * TH, (EYE[2] - EYE[0]) * TW, (EYE[3] - EYE[1]) * TH, fcols, frows);
    for (let r2 = 0; r2 < frows; r2++) for (let c = 0; c < fcols; c++) {
      const hx = ex0 + (c + .5 + (R() - .5) * .3) * fc, hy = ey0 + (r2 + .5 + (R() - .5) * .3) * fc;
      if (R() > eyeW(hx, hy)) continue;
      const o = (r2 * fcols + c) * 4, ink = fd[o] / 255, m = fd[o + 1] / 255;
      const v = Math.min(1, Math.pow(ink, 1.15) * 1.2) * Math.min(1, m * 1.4);
      if (v < .05 && R() > v * 12) continue;
      PT.push(mk(hx, hy, v, (.62 + v * .55) / 1.75));
    }
    const cols = Math.floor(pw / cell), rows = Math.floor(ph / cell), d = sample(0, 0, TW, TH, cols, rows);
    for (let r2 = 0; r2 < rows; r2++) for (let c = 0; c < cols; c++) {
      const o = (r2 * cols + c) * 4, ink = d[o] / 255, m = d[o + 1] / 255;
      const v = Math.min(1, Math.pow(ink, 1.25) * 1.15) * Math.min(1, m * 1.4);
      if (v < .06 && R() > v * 10) continue;
      if (v > .55 && R() < .45) continue;
      if (R() < eyeW((c + .5) * cell, (r2 + .5) * cell)) continue;
      PT.push(mk((c + .5 + (R() - .5) * .35) * cell, (r2 + .5 + (R() - .5) * .3) * cell, v, .7 + v * .62));
    }
    tcols = Math.ceil(pw / TSZ); bins = [];
    PT.forEach(p => { const k = Math.floor(p.hy / TSZ) * tcols + Math.floor(p.hx / TSZ); (bins[k] || (bins[k] = [])).push(p); });
    act = []; prevRect = null; t0 = performance.now(); ready = true;
    pimg.classList.add("on");
    kick();
    if (!demoed && !RM) { demoed = true; setTimeout(sweep, 3100); }
  }
  function drawAll(now) {
    pctx.setTransform(1, 0, 0, 1, 0, 0); pctx.clearRect(0, 0, pc.width, pc.height);
    for (const p of PT) {
      const ap = RM ? 1 : clamp(((now - t0) / 1e3 - p.dl) / .5);
      if (ap <= 0) continue;
      const al = alphaOf(p) * ap;
      if (p.heat < .98) blit(p, false, al * (1 - p.heat));
      if (p.heat > .02) blit(p, true, Math.min(1, al + .35) * p.heat);
    }
    pctx.globalAlpha = 1;
  }
  function drawRegion(x0, y0, x1, y1) {
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(pw, x1); y1 = Math.min(ph, y1);
    if (x1 <= x0 || y1 <= y0) return;
    const X0 = Math.floor(x0 * dpr), Y0 = Math.floor(y0 * dpr), WW = Math.ceil((x1 - x0) * dpr) + 1, HH = Math.ceil((y1 - y0) * dpr) + 1;
    pctx.save(); pctx.beginPath(); pctx.rect(X0, Y0, WW, HH); pctx.clip(); pctx.clearRect(X0, Y0, WW, HH);
    const m = 8;
    for (let j = Math.floor((y0 - m) / TSZ); j <= Math.floor((y1 + m) / TSZ); j++)
      for (let i = Math.max(0, Math.floor((x0 - m) / TSZ)); i <= Math.min(tcols - 1, Math.floor((x1 + m) / TSZ)); i++) {
        const b = bins[j * tcols + i]; if (!b) continue;
        for (const p of b) if (!p.a && p.x > x0 - m && p.x < x1 + m && p.y > y0 - m && p.y < y1 + m) blit(p, false, alphaOf(p));
      }
    for (const p of act) if (p.x > x0 - m && p.x < x1 + m && p.y > y0 - m && p.y < y1 + m) drawP(p);
    pctx.restore(); pctx.globalAlpha = 1;
  }
  function step(now) {
    raf = 0;
    if (!ready) return;
    const dt = Math.min(2, last ? (now - last) / 16.7 : 1); last = now;
    const R2 = Math.max(44, pw * .17), R22 = R2 * R2, intro = !RM && now - t0 < 2600;
    let moving = false;
    for (const p of act) p.a = false;
    act = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const grow = (x, y) => { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; };
    if (ptr.on) { grow(ptr.x - R2, ptr.y - R2); grow(ptr.x + R2, ptr.y + R2); }
    const sp = intro ? .055 : .085, dm = Math.pow(intro ? .8 : .74, dt), el = (now - t0) / 1e3;
    if (!intro && ptr.on) {
      // only particles near the pointer or already moving need physics
      const cand = new Set(act);
      for (let j = Math.floor((ptr.y - R2) / TSZ); j <= Math.floor((ptr.y + R2) / TSZ); j++)
        for (let i = Math.max(0, Math.floor((ptr.x - R2) / TSZ)); i <= Math.min(tcols - 1, Math.floor((ptr.x + R2) / TSZ)); i++) { const b = bins[j * tcols + i]; if (b) for (const p of b) cand.add(p); }
      for (const p of moverList) cand.add(p);
      moverList = [];
      for (const p of cand) moving = phys(p, dt, sp, dm, el, R2, R22, false, grow) || moving;
    } else if (!intro) {
      const list = moverList; moverList = [];
      for (const p of list) moving = phys(p, dt, sp, dm, el, R2, R22, false, grow) || moving;
    } else {
      for (const p of PT) moving = phys(p, dt, sp, dm, el, R2, R22, true, grow) || moving;
    }
    if (intro) {
      for (let i = 0; i < 10; i++) { const p = PT[(R() * PT.length) | 0]; if (p && p.heat < .05) p.ch = R() < .5 ? p.base : rndCode(); }
      drawAll(now); prevRect = null; wasIntro = true;
    } else {
      if (wasIntro) { wasIntro = false; for (const p of PT) { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; p.ch = p.base; } drawAll(now); }
      const pad = A / dpr + 4;
      let rx0 = x0 - pad, ry0 = y0 - pad, rx1 = x1 + pad, ry1 = y1 + pad;
      if (prevRect) { rx0 = Math.min(rx0, prevRect[0]); ry0 = Math.min(ry0, prevRect[1]); rx1 = Math.max(rx1, prevRect[2]); ry1 = Math.max(ry1, prevRect[3]); }
      if (x1 > x0 || prevRect) drawRegion(rx0, ry0, rx1, ry1);
      prevRect = x1 > x0 ? [x0 - pad, y0 - pad, x1 + pad, y1 + pad] : null;
    }
    if (heroP < 1 && (moving || ptr.on || intro || prevRect)) raf = requestAnimationFrame(step);
    else { last = 0; idle(); }
  }
  let moverList = [], wasIntro = false;
  function phys(p, dt, sp, dm, el, R2, R22, intro, grow) {
    if (el > p.dl) { p.vx += (p.hx - p.x) * sp * dt; p.vy += (p.hy - p.y) * sp * dt; }
    let target = 0;
    if (ptr.on) {
      const dx = p.x - ptr.x, dy = p.y - ptr.y, q = dx * dx + dy * dy;
      if (q < R22) {
        const dd = Math.sqrt(q) || 1, f = 1 - dd / R2, push = f * f * 7.5 * dt;
        target = f; p.vx += dx / dd * push; p.vy += dy / dd * push;
        if (R() < f * .25) p.ch = rndCode();
      }
    }
    p.heat += (target - p.heat) * (target > p.heat ? .35 : intro ? .06 : .14);
    if (p.heat < .05 && p.ch !== p.base && R() < .04) p.ch = p.base;
    p.vx *= dm; p.vy *= dm; p.x += p.vx * dt; p.y += p.vy * dt;
    if (Math.abs(p.vx) + Math.abs(p.vy) > .03 || p.heat > .01 || Math.abs(p.hx - p.x) + Math.abs(p.hy - p.y) > .3) {
      if (!intro) { p.a = true; act.push(p); moverList.push(p); grow(p.x, p.y); grow(p.hx, p.hy); }
      return true;
    }
    if (!intro) { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; p.heat = 0; p.ch = p.base; }
    return false;
  }
  function kick() { if (!raf && ready) { if (RM) drawAll(performance.now()); else { clearTimeout(idleT); raf = requestAnimationFrame(step); } } }
  // a few glyphs quietly flicker while idle, like a live data feed
  function idle() {
    clearTimeout(idleT); if (RM) return;
    idleT = setTimeout(() => {
      if (raf || heroP >= .3) return idle();
      for (let i = 0; i < 8; i++) {
        const p = PT[(R() * PT.length) | 0]; if (!p || p.heat > .02) continue;
        p.ch = R() < .5 ? p.base : rndCode();
        const K = AK[lvl(p.sz)], D2 = K + 2, x = Math.round(p.x * dpr - K / 2) - 1, y = Math.round(p.y * dpr - K / 2) - 1;
        pctx.clearRect(x, y, D2, D2); blit(p, false, alphaOf(p)); pctx.globalAlpha = 1;
      }
      idle();
    }, 180);
  }
  // one-time demo: an invisible cursor sweeps across the shoulders so visitors discover the effect
  function sweep() {
    if (ptr.on || scrollY > 40) return;
    const s0 = performance.now(), D2 = 2400; demo = 1;
    const f = now => {
      const t = (now - s0) / D2;
      if (!demo || t >= 1 || scrollY > 40) { if (demo) { demo = 0; ptr.on = false; kick(); } return; }
      const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      ptr.x = pw * (-.12 + 1.24 * e); ptr.y = ph * (.8 - .06 * Math.sin(Math.PI * e)); ptr.on = true; kick();
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  addEventListener("pointermove", e => {
    if (!ready) return;
    const r = pc.getBoundingClientRect(), k = pw / r.width;
    const x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k, m = pw * .25;
    if (x > -m && y > -m && x < pw + m && y < ph + m && heroP < .3) { demo = 0; ptr.x = x; ptr.y = y; ptr.on = true; kick(); }
    else if (ptr.on && !demo) { ptr.on = false; kick(); }
  }, { passive: true });
  const ptrOff = () => { if (ptr.on && !demo) { ptr.on = false; kick(); } };
  document.addEventListener("pointerout", e => { if (!e.relatedTarget) ptrOff(); });
  addEventListener("pointerup", e => { if (e.pointerType !== "mouse") ptrOff(); });
  addEventListener("pointercancel", ptrOff);
  // scroll morph: glyph layer fades out, the clean stipple photo comes to full strength
  function portraitMorph(m) { pc.style.opacity = 1 - m * m; pimg.style.opacity = pimg.classList.contains("on") ? .9 + .1 * m : ""; }
  const goPortrait = () => (document.fonts ? document.fonts.load('600 12px "JetBrains Mono"').catch(() => { }) : Promise.resolve()).then(buildPortrait);
  tone.onload = goPortrait;
  tone.src = window.PORTRAIT.src;
  function sizePortrait() { if (Math.abs(pc.getBoundingClientRect().width - pw) > 2) { ready = false; buildPortrait(); } }

  /* ---------- hero scroll choreography ---------- */
  const hero = $(".hero"), heroCopy = $(".hero-copy"), thats = $(".thats-me"), pwrap = $(".portrait-wrap");
  const specs = $(".specs"), extras = $$(".note, .hi, .logos, .scroll-cue"), logo = $(".logo");
  let specsGone = false;
  function heroFrame() {
    const r = hero.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - VH)); heroP = p;
    portraitMorph(clamp((p - .04) / .26));
    const a = clamp(p / .16);
    heroCopy.style.opacity = 1 - a;
    heroCopy.style.filter = a > 0 ? `blur(${a * 14}px)` : "";
    heroCopy.style.transform = `translateY(${-a * 50}px) scale(${1 - a * .05})`;
    const a2 = clamp(p / .12);
    for (const e of extras) { e.style.opacity = 1 - a2; e.style.pointerEvents = a2 > .5 ? "none" : ""; }
    tokWrap.style.opacity = 1 - clamp(p / .3);
    // specs fly into the header logo
    const t = ease(clamp((p - .05) / .27));
    const sr = pwrap.getBoundingClientRect(), lr = logo.getBoundingClientRect();
    const GX = 288.5 / PW, GY = 271.5 / PH, GWID = 250 / PW;
    const cx = sr.left + sr.width * GX, cy = sr.top + sr.height * GY;
    const tx = lr.left + 30 - cx, ty = lr.top + lr.height / 2 - cy;
    const sc = lerp(1, 40 / (sr.width * GWID), t);
    specs.style.transformOrigin = `${GX * 100}% ${GY * 100}%`;
    specs.style.transform = `translate(${tx * t}px, ${ty * t - Math.sin(t * Math.PI) * 120}px) rotate(${-t * 380}deg) scale(${sc})`;
    specs.style.opacity = t > .96 ? 0 : 1;
    if (t > .96 && !specsGone) { specsGone = true; logo.classList.remove("pop"); void logo.offsetWidth; logo.classList.add("pop"); }
    if (t < .9) specsGone = false;
    const b = clamp((p - .3) / .14), c = clamp((p - .84) / .14);
    thats.style.opacity = b * (1 - c);
    thats.style.filter = b < 1 ? `blur(${(1 - b) * 12}px)` : "";
    thats.style.transform = `translateY(${(1 - b) * 30 - c * 40}px)`;
    const c2 = clamp((p - .62) / .34);
    pwrap.style.opacity = 1 - c2;
    pwrap.style.filter = c2 > 0 ? `blur(${c2 * 10}px)` : "";
    pwrap.style.transform = `translateX(-50%) translateY(${-c2 * 40}px) scale(${1 - c2 * .06})`;
  }

  $(".hi").addEventListener("click", e => {
    const b = e.currentTarget; b.classList.remove("waving"); void b.offsetWidth; b.classList.add("waving");
    burst(b, ["namaste 🙏", "hello!", "👋", "SELECT hi;"]); toast("Namaste! Scroll down to see how I work.");
  });

  /* ---------- intro word reveal ---------- */
  const intro = $("#intro"), words = [];
  $$(".lede, .statement", intro).forEach(el => {
    [...el.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) frag.append(w); else { const s = document.createElement("span"); s.className = "w"; s.textContent = w; frag.append(s); words.push(s); } });
        n.replaceWith(frag);
      } else { n.classList.add("w"); words.push(n); }
    });
  });
  function introFrame() {
    const r = intro.getBoundingClientRect();
    const q = RM ? 1 : clamp((VH * .92 - r.top) / (r.height * .62));
    const on = Math.round(q * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < on));
  }

  /* ---------- process ---------- */
  const proc = $("#process"), win = $(".win"), notesEl = $(".notes"), stepBtns = $$(".step"), cap = $(".caption"), badge = $(".win-badge");
  const LISTEN = [[14, 16, -6], [38, 12, 4], [63, 15, -3], [86, 20, 6], [20, 40, 5], [45, 36, -4], [70, 42, 3], [90, 50, -7], [12, 64, -3], [36, 62, 6], [58, 66, -5], [82, 74, 4], [24, 87, 4], [48, 88, -6], [70, 90, 2], [93, 86, -4]];
  const PERM = [5, 1, 10, 14, 3, 8, 12, 0, 2, 4, 6, 7, 9, 11, 13, 15];
  // Impact x effort matrix slots (same order as the kept notes in data.js)
  const THINK = [[38, 31, 1.5], [68, 19, -1], [18, 19, -1.5], [88, 33, 1], [18, 42, 1], [68, 43, -1.5], [28, 73, 1]];
  const THINK_M = [[27, 30, 1], [73, 11, -1], [27, 11, -1], [73, 30, 1], [27, 49, 1], [73, 49, -1], [27, 76, 1]];
  const TAGS = ["P1 \u00b7 trust", "P2 \u00b7 cost", "P1 \u00b7 trust", "P2 \u00b7 speed", "P1 \u00b7 alerts", "P2 \u00b7 backfill", "P3 \u00b7 lineage"];
  const SIDE = [[9, 14, -2], [9, 38, 2], [9, 62, -1], [9, 86, 2], [93, 22, 2], [93, 50, -2], [93, 78, 1]];
  const BADGES = ["16 new requests", "7 that matter", "pl_vehicle_telemetry", "PR #214 · ready", "all green · sample"];
  const noteEls = D.notes.map(n => { const el = document.createElement("div"); el.className = "ncard " + n.c; el.innerHTML = `<small>${n.from}</small><p>${n.text}</p>`; notesEl.append(el); return el; });
  { let k = 0; D.notes.forEach((n, i) => { if (n.keep) noteEls[i].insertAdjacentHTML("beforeend", `<span class="tag2">${TAGS[k++]}</span>`); }); }
  let curStep = -1, stepTimers = [];
  function applyStep(s) {
    if (s === curStep) return; curStep = s;
    stepTimers.forEach(clearTimeout); stepTimers = [];
    win.dataset.step = s;
    stepBtns.forEach((b, i) => { b.classList.toggle("on", i === s); b.setAttribute("aria-selected", i === s); });
    cap.innerHTML = `<b>${D.steps[s][0]}</b> <span>${D.steps[s][1]}</span>`;
    badge.textContent = BADGES[s];
    let k = 0;
    D.notes.forEach((n, i) => {
      const el = noteEls[i]; el.classList.remove("struck", "gone", "side", "hide", "keep");
      let pos = LISTEN[PERM[i]];
      if (s === 1) {
        if (n.keep) { pos = THINK[k]; el.classList.add("keep"); }
        else { el.classList.add("struck"); stepTimers.push(setTimeout(() => el.classList.add("gone"), 700 + i * 45)); }
      } else if (s === 2) {
        if (n.keep) { pos = SIDE[k]; el.classList.add("side"); } else el.classList.add("gone");
      } else if (s > 2) el.classList.add(n.keep ? "hide" : "gone");
      if (n.keep) k++;
      if (VW < 820 && s === 1 && n.keep) pos = THINK_M[k - 1];
      const px2 = VW < 820 ? (s === 2 || s === 1 ? pos[0] : 24 + pos[0] * .52) : pos[0];
      el.style.setProperty("--x", px2 + "%"); el.style.setProperty("--y", (s === 0 ? 4 + pos[1] * .8 : pos[1]) + "%"); el.style.setProperty("--r", pos[2] + "deg");
    });
    const hold = $(".hold"); if (s !== 3 && s !== 4) { hold.classList.remove("done"); hold.style.setProperty("--p", 0); }
  }
  function procFrame() {
    const r = proc.getBoundingClientRect();
    if (r.bottom < 0 || r.top > VH) return;
    const p = clamp(-r.top / (r.height - VH));
    applyStep(Math.min(4, Math.floor(p * 5)));
  }
  stepBtns.forEach((b, i) => b.addEventListener("click", () => {
    const top = proc.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (i + .5) / 5 * (proc.offsetHeight - VH), behavior: RM ? "auto" : "smooth" });
  }));
  const RUNS = [42, 40, 43, 38, 35, 31, 27, 22, 19, 15, 13, 12, 11, 11];
  const barsEl = $(".bars");
  RUNS.forEach((v, i) => { const b = document.createElement("i"); const h = 330 - i * 16; b.style.cssText = `--h:${(v / 45 * 100).toFixed(1)}%;--c1:hsl(${h},90%,66%);--c2:hsl(${h},85%,52%);transition-delay:${i * 45}ms`; b.title = v + " min"; barsEl.append(b); });

  // freshness heatmap, volume sparkline, live source counters
  const heat = $(".heat");
  for (let i = 0; i < 28; i++) { const c = document.createElement("i"); if (i === 17) c.className = "late"; c.style.transitionDelay = i * 22 + "ms"; c.title = i === 17 ? "late ? 09:40" : "on time"; heat.append(c); }
  { const g = rng(5); let d = "M", pts = []; for (let i = 0; i <= 30; i++) pts.push(18 - Math.sin(i / 4) * 4 - g() * 6 + (i > 22 ? -3 : 0)); d += pts.map((y, i) => `${i * 4} ${y.toFixed(1)}`).join(" L"); $(".spark path").setAttribute("d", d); }
  const srcs = $$(".src b").map(b => ({ b, rate: +b.dataset.rate, v: 0 }));
  let srcLast = 0;
  frames.add(now => {
    if (curStep !== 0 || proc.getBoundingClientRect().top > VH) { srcLast = now; return; }
    if (now - srcLast < 350) return; srcLast = now;
    srcs.forEach(s2 => { const v = s2.rate * (.82 + Math.random() * .36); s2.b.textContent = s2.rate >= 100 ? Math.round(v).toLocaleString("en-US") + "/s" : Math.max(1, Math.round(v)) + "/min"; });
  });

  // hold to ship
  const hold = $(".hold"); let holdP = 0, holding = false, holdRaf = 0;
  function holdTick() {
    holdP = clamp(holdP + (holding ? .022 : -.04));
    hold.style.setProperty("--p", holdP);
    if (holdP >= 1 && !hold.classList.contains("done")) { hold.classList.add("done"); holding = false; burst(hold, ["🚀", "prod ✓", "shipped", "✓"]); toast("Promoted to prod. Alerts are wired."); }
    if ((holding || holdP > 0) && !hold.classList.contains("done")) holdRaf = requestAnimationFrame(holdTick);
  }
  hold.addEventListener("pointerdown", e => { if (hold.classList.contains("done")) return; holding = true; hold.setPointerCapture(e.pointerId); cancelAnimationFrame(holdRaf); holdTick(); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => hold.addEventListener(ev, () => { holding = false; }));
  hold.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && !hold.classList.contains("done")) { e.preventDefault(); holdP = 1; holdTick(); } });

  /* ---------- reveal + counters ---------- */
  $$(".sec-title, .sub, .habit, .role, .b, .rc, .edu, .board, .clocks, .links, .big-mail, .funnel").forEach(el => el.classList.add("reveal"));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    $$("[data-count]", e.target).concat(e.target.matches("[data-count]") ? [e.target] : []).forEach(countUp);
    io.unobserve(e.target);
  }), { threshold: .18 });
  $$(".reveal, .habits, .chat, .receipts, .stat").forEach(el => io.observe(el));
  function countUp(el) {
    if (el._done) return; el._done = true;
    const to = +el.dataset.count, t0 = performance.now();
    const step = now => { const k = ease(clamp((now - t0) / 1400)); el.textContent = Math.round(to * k).toLocaleString("en-US"); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* ---------- canvas art registry (only animate when visible) ---------- */
  const arts = new Map();
  const vis = new IntersectionObserver(es => es.forEach(e => { const a = arts.get(e.target); if (a) a.on = e.isIntersecting; }), { rootMargin: "80px" });
  function registerArt(cv, draw) {
    const a = { cv, ctx: cv.getContext("2d"), draw, on: false, w: 0, h: 0 };
    arts.set(cv, a); vis.observe(cv); sizeArt(a); return a;
  }
  function sizeArt(a) {
    const r = a.cv.getBoundingClientRect(); const d = Math.min(2, devicePixelRatio || 1);
    a.w = r.width; a.h = r.height; a.cv.width = Math.max(1, r.width * d); a.cv.height = Math.max(1, r.height * d); a.ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  frames.add(now => { for (const a of arts.values()) if (a.on && a.w) { a.ctx.clearRect(0, 0, a.w, a.h); a.draw(a.ctx, a.w, a.h, RM ? 2000 : now); } });

  const ART = {};
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  const label = (c, txt, x, y, bg, fg = "#fff") => { c.font = "600 10px JetBrains Mono, monospace"; const w = c.measureText(txt).width + 10; c.fillStyle = bg; rr(c, x, y - 14, w, 14, 3); c.fill(); c.fillStyle = fg; c.fillText(txt, x + 5, y - 4); };
  ART.boxes = (c, w, h, t) => {
    c.fillStyle = "#f6f7fb"; c.fillRect(0, 0, w, h);
    c.setLineDash([5, 5]); c.strokeStyle = "#b9c2ef"; c.lineWidth = 1.5;
    const zones = [[.05, .2, .38, .36, "ZONE A"], [.55, .2, .4, .36, "ZONE B"], [.05, .64, .9, .28, "BILLING"]];
    c.font = "600 10px JetBrains Mono, monospace";
    zones.forEach(z => { c.strokeRect(z[0] * w, z[1] * h, z[2] * w, z[3] * h); c.fillStyle = "#9aa6dd"; c.fillText(z[4], z[0] * w + 6, z[1] * h + 14); });
    c.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const s = t / 1000 * (.25 + i * .04) + i * 1.7;
      const x = w * (.5 + .42 * Math.sin(s * 1.1 + i)), y = h * (.5 + .36 * Math.sin(s * .8 + i * 2.1));
      c.fillStyle = "#121214"; c.beginPath(); c.arc(x, y - 9, 5, 0, 7); c.fill(); rr(c, x - 7, y - 3, 14, 18, 6); c.fill();
      c.strokeStyle = i === 2 ? "#ff3e8e" : "#2342ff"; c.lineWidth = 2; c.strokeRect(x - 14, y - 20, 28, 42);
      label(c, `ID ${String(i * 7 + 3).padStart(2, "0")}`, x - 14, y - 20, i === 2 ? "#ff3e8e" : "#2342ff");
    }
  };
  ART.vectors = (c, w, h, t) => {
    const g = rng(4); const pts = []; for (let i = 0; i < 70; i++) pts.push([g() * w, g() * h]);
    const qx = w / 2 + Math.cos(t / 1800) * w * .28, qy = h / 2 + Math.sin(t / 1300) * h * .28;
    const near = pts.map((p, i) => [Math.hypot(p[0] - qx, p[1] - qy), i]).sort((a, b) => a[0] - b[0]).slice(0, 5);
    c.strokeStyle = "rgba(123,92,255,.55)"; c.lineWidth = 1.5;
    near.forEach(n => { c.beginPath(); c.moveTo(qx, qy); c.lineTo(pts[n[1]][0], pts[n[1]][1]); c.stroke(); });
    const ns = new Set(near.map(n => n[1]));
    pts.forEach((p, i) => { c.fillStyle = ns.has(i) ? "#7b5cff" : "#c9c4e6"; c.beginPath(); c.arc(p[0], p[1], ns.has(i) ? 5 : 3, 0, 7); c.fill(); });
    c.fillStyle = "#ff3e8e"; c.beginPath(); c.arc(qx, qy, 8, 0, 7); c.fill(); c.strokeStyle = "#121214"; c.lineWidth = 2; c.stroke();
    label(c, "query", qx + 10, qy - 6, "#121214");
    near.slice(0, 3).forEach((n, k) => label(c, `#${k + 1} ${(1 - n[0] / w).toFixed(2)}`, pts[n[1]][0] + 7, pts[n[1]][1] - 4, "#7b5cff"));
  };
  ART.heat = (c, w, h, t) => {
    c.fillStyle = "#f3f0ea"; c.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * .55, s = Math.min(w, h) * .32;
    c.fillStyle = "#8b8b86"; c.beginPath(); c.ellipse(cx, cy + s * .25, s * .85, s * .6, 0, 0, 7); c.fill();
    c.beginPath(); c.arc(cx, cy - s * .45, s * .45, 0, 7); c.fill();
    c.beginPath(); c.moveTo(cx - s * .4, cy - s * .7); c.lineTo(cx - s * .25, cy - s * 1.15); c.lineTo(cx - s * .05, cy - s * .8); c.fill();
    c.beginPath(); c.moveTo(cx + s * .4, cy - s * .7); c.lineTo(cx + s * .25, cy - s * 1.15); c.lineTo(cx + s * .05, cy - s * .8); c.fill();
    const hx2 = cx + Math.sin(t / 1500) * s * .25, hy2 = cy - s * .45 + Math.cos(t / 1100) * s * .15;
    const g = c.createRadialGradient(hx2, hy2, 0, hx2, hy2, s * 1.1);
    g.addColorStop(0, "rgba(255,40,40,.85)"); g.addColorStop(.35, "rgba(255,170,0,.6)"); g.addColorStop(.7, "rgba(80,200,255,.25)"); g.addColorStop(1, "rgba(80,200,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const sx2 = (t / 12) % (w + 40) - 20; c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(sx2, 0, 2, h);
    label(c, ["Grad-CAM", "LIME", "SHAP"][Math.floor(t / 2200) % 3], 12, h - 10, "#121214");
    label(c, "cat · 0.97", w - 82, h - 10, "#ff3e8e");
  };
  ART.eeg = (c, w, h, t) => {
    const phase = (t / 6000) % 1, drowsy = phase > .55;
    c.fillStyle = drowsy ? "#fff2f7" : "#f3f5ff"; c.fillRect(0, 0, w, h);
    for (let ch = 0; ch < 3; ch++) {
      const y0 = h * (.3 + ch * .22); c.strokeStyle = ch === 1 ? "#2342ff" : "#121214"; c.globalAlpha = ch === 1 ? 1 : .55; c.lineWidth = 1.8; c.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const tt = x / w, amp = (drowsy ? lerp(1, .25, clamp((phase - .55) / .2)) : 1) * h * .07;
        const fq = drowsy ? .5 : 1;
        const y = y0 + Math.sin(tt * 60 * fq + t / 120 + ch) * amp * .6 + Math.sin(tt * 160 * fq + t / 60 + ch * 2) * amp * .4;
        x ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
    }
    c.globalAlpha = 1; label(c, drowsy ? "DROWSY · alert driver" : "ALERT · 92% acc", 12, h - 10, drowsy ? "#ff3e8e" : "#1e9e57");
  };
  ART.cube = (c, w, h, t) => {
    const a = t / 1600, b = t / 2300, s = Math.min(w, h) * .27;
    const V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [0, -1.6, 0], [0, 1.6, 0]];
    const E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7], [8, 0], [8, 1], [8, 4], [8, 5], [9, 2], [9, 3], [9, 6], [9, 7]];
    const pr = V.map(([x, y, z]) => { let X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a); let Y = y * Math.cos(b) - Z * Math.sin(b); Z = y * Math.sin(b) + Z * Math.cos(b); const p = 3 / (4 + Z); return [w / 2 + X * s * p, h / 2 + Y * s * p, Z]; });
    c.strokeStyle = "#f39200"; c.lineWidth = 2; E.forEach(([i, j]) => { c.beginPath(); c.moveTo(pr[i][0], pr[i][1]); c.lineTo(pr[j][0], pr[j][1]); c.stroke(); });
    pr.forEach(p => { c.fillStyle = "#121214"; c.beginPath(); c.arc(p[0], p[1], 3.5, 0, 7); c.fill(); });
    const stage = Math.floor(t / 1800) % 3; label(c, ["prompt → LLM", "→ image", "→ model.obj"][stage], 12, h - 10, "#121214");
  };
  ART.scope = (c, w, h, t) => {
    const cols = 8, rows = 6, gw = (w - 30) / cols, gh = (h - 70) / rows;
    const sc = Math.floor(t / 2200) % 4, sx0 = [0, 3, 5, 1][sc], sy0 = [0, 2, 1, 3][sc];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const inS = i >= sx0 && i < sx0 + 3 && j >= sy0 && j < sy0 + 3;
      c.fillStyle = inS ? "#1e9e57" : "#dfe6e1"; c.globalAlpha = inS ? .85 : 1; rr(c, 15 + i * gw + 2, 48 + j * gh + 2, gw - 4, gh - 4, 4); c.fill();
    }
    c.globalAlpha = 1; c.strokeStyle = "#121214"; c.lineWidth = 2.5; rr(c, 15 + sx0 * gw - 1, 48 + sy0 * gh - 1, gw * 3 + 2, gh * 3 + 2, 8); c.stroke();
    label(c, ["grade 8 · North", "grade 10 · East", "grade 9 · South", "grade 12 · West"][sc], 15, h - 6, "#121214");
  };
  ART.stars = (c, w, h, t) => {
    for (let r2 = 0; r2 < 3; r2++) {
      const y = 52 + r2 * (h - 60) / 3, k = ((t / 900) - r2 * 1.3) % 6, n = clamp(Math.floor(k), 0, [5, 3, 4][r2]);
      c.fillStyle = "#fff"; rr(c, 14, y, w - 28, (h - 60) / 3 - 8, 12); c.fill();
      c.font = "18px serif"; for (let s = 0; s < 5; s++) { c.fillStyle = s < n ? "#f39200" : "#e3e3e3"; c.fillText("★", 26 + s * 20, y + 26); }
      c.fillStyle = "#5d5d59"; c.font = "500 11px Inter, sans-serif"; c.fillText(["Loved it, fast delivery", "Okay, packaging torn", "Great fit, will reorder"][r2], 130, y + 22);
      if (k > 5) { label(c, "AI reply ✓", w - 96, y + 26, "#ff3e8e"); }
    }
  };
  ART.clusters = (c, w, h, t) => {
    const g = rng(9), C = [[.25, .3, "#2342ff"], [.72, .28, "#ff3e8e"], [.3, .74, "#1e9e57"], [.75, .72, "#f39200"]];
    const k = clamp(((t / 4200) % 1.4) / .7), e = ease(k > 1 ? 2 - k : k);
    for (let i = 0; i < 140; i++) {
      const cl = C[i % 4], a = g() * 6.283, rr2 = g() * .13, rx = g(), ry = g();
      const x = lerp(rx, cl[0] + Math.cos(a) * rr2, e) * w, y = lerp(ry, cl[1] + Math.sin(a) * rr2, e) * h;
      c.fillStyle = e > .2 ? cl[2] : "#9aa0b4"; c.globalAlpha = .8; c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.fill();
    }
    c.globalAlpha = 1; if (e > .8) C.forEach((cl, i) => label(c, ["loyal", "big spenders", "new", "at-risk"][i], cl[0] * w - 20, cl[1] * h - 34, cl[2]));
  };
  ART.lang = (c, w, h, t) => {
    const L = [["EN", "What is Django?"], ["HI", "Django क्या है?"], ["BN", "জ্যাঙ্গো কী?"]];
    const i = Math.floor(t / 1800) % 3, f = (t % 1800) / 1800, al = Math.min(1, f * 5, (1 - f) * 5);
    c.fillStyle = "#121214"; c.font = "700 " + Math.round(Math.min(w / 12, 30)) + "px Inter, 'Nirmala UI', sans-serif"; c.textAlign = "center"; c.globalAlpha = al; c.fillText(L[i][1], w / 2, h / 2 + 8); c.globalAlpha = 1; c.textAlign = "left";
    L.forEach((l, j) => { label(c, l[0], 14 + j * 38, h - 12, j === i ? "#1e9e57" : "#c3c8c0"); });
    label(c, i === 0 ? "source" : "cache hit · Redis", w - 130, h - 14, "#d82c20");
  };
  ART.scrape = (c, w, h, t) => {
    const lw = w * .5;
    for (let i = 0; i < 6; i++) { const x = 14 + (i % 3) * (lw - 20) / 3, y = 56 + Math.floor(i / 3) * (h - 66) / 2; c.fillStyle = "#fff"; rr(c, x, y, (lw - 20) / 3 - 8, (h - 66) / 2 - 10, 8); c.fill(); c.fillStyle = ["#ffd6e5", "#d6e4ff", "#e6f7d0"][i % 3]; rr(c, x + 5, y + 5, (lw - 20) / 3 - 18, (h - 66) / 4, 5); c.fill(); }
    const sy2 = 52 + ((t / 10) % (h - 60)); c.fillStyle = "rgba(35,66,255,.6)"; c.fillRect(10, sy2, lw - 10, 2);
    const lines = ['{ "brand": "…",', '  "products": [62],', '  "hero": [4],', '  "faqs": [18],', '  "socials": {…},', '  "policies": ✓ }'];
    const n = Math.floor(t / 500) % (lines.length + 3);
    c.font = "500 11px JetBrains Mono, monospace";
    lines.slice(0, n).forEach((l, i) => { c.fillStyle = i === n - 1 ? "#2342ff" : "#121214"; c.fillText(l, lw + 12, 62 + i * 18); });
    label(c, "POST /get-insights", lw + 12, h - 12, "#121214");
  };

  $$("canvas.mini").forEach(cv => registerArt(cv, ART[cv.dataset.art]));

  /* ---------- DocketRun feed ---------- */
  const lat = $("#hudLat");
  registerArt($("#feed"), (c, w, h, t) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#c9ccd6"); g.addColorStop(1, "#eef0f4"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(18,18,20,.08)"; c.lineWidth = 1;
    for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(w / 2 + i * w * .02, h * .38); c.lineTo(w / 2 + i * w * .16, h); c.stroke(); }
    for (let j = 0; j < 6; j++) { const y = h * .38 + Math.pow(j / 6, 1.7) * h * .62; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = "#3a3d48"; c.fillRect(0, h * .7, w, h * .12);
    c.fillStyle = "#555a68"; for (let x = -(t / 20 % 30); x < w; x += 30) c.fillRect(x, h * .7, 12, h * .12);
    for (let i = 0; i < 4; i++) {
      const x = ((t / 22 + i * w / 3.2) % (w + 120)) - 60, y = h * .66;
      c.fillStyle = "#c58b4a"; c.fillRect(x, y, 46, h * .06); c.fillStyle = "#a86e33"; c.fillRect(x, y, 46, 5);
      c.strokeStyle = "#b6e94a"; c.lineWidth = 2; c.strokeRect(x - 4, y - 6, 54, h * .06 + 10); label(c, `box 0.${88 + (i * 3) % 10}`, x - 4, y - 6, "#5c8c00");
    }
    for (let i = 0; i < 3; i++) {
      const x = w * (.2 + i * .3) + Math.sin(t / (1400 + i * 300) + i) * w * .1, y = h * (.36 + i * .03), s = h * .3;
      c.fillStyle = ["#2d3142", "#4f5d75", "#3a3d48"][i]; c.beginPath(); c.arc(x, y, s * .12, 0, 7); c.fill(); rr(c, x - s * .18, y + s * .14, s * .36, s * .6, 10); c.fill();
      c.fillStyle = "#ffb020"; c.beginPath(); c.arc(x, y - s * .05, s * .12, Math.PI, 0); c.fill();
      c.strokeStyle = "#2342ff"; c.lineWidth = 2.5; c.strokeRect(x - s * .3, y - s * .2, s * .6, s * .98);
      label(c, `person 0.9${(i * 3 + Math.floor(t / 400)) % 10}`, x - s * .3, y - s * .2, "#2342ff");
    }
    if (lat && (!lat._t || t - lat._t > 600)) { lat._t = t; lat.textContent = "latency " + (68 + Math.floor(Math.random() * 26)) + " ms · 5 fps"; }
  });

  /* ---------- projects ---------- */
  const CAT = { de: "Data Eng", genai: "GenAI", cv: "Vision", analytics: "Analytics", research: "Research" };
  const grid = $("#projects");
  D.projects.forEach((p, i) => {
    const el = document.createElement("article");
    el.className = "card reveal" + (p.wide ? " wide" : "");
    el.dataset.cats = p.cats.join(" ");
    el.tabIndex = 0; el.setAttribute("role", "button"); el.setAttribute("aria-label", `${p.name}: open architecture and details`);
    el.innerHTML = `<div class="art" style="--tint:${p.tint}"><canvas data-art="${p.art}"></canvas><span class="pill badge">${p.cats.map(c => CAT[c]).join(" · ")}</span><span class="yr">${p.year}</span>${p.status ? `<span class="status">${p.status}</span>` : ""}</div>
      <div class="meta">${p.stack.slice(0, 4).map(s => `<span>${s}</span>`).join("")}</div>
      <h3>${p.headline}</h3><p><b>${p.name}.</b> ${p.line}</p><span class="go">View architecture <i>→</i></span>`;
    grid.append(el); io.observe(el);
    registerArt($("canvas", el), ART[p.art]);
    el.addEventListener("click", () => openModal(i));
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(i); } });
    if (!TOUCH && !RM) {
      el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`; });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    }
  });
  $$(".f").forEach(b => b.addEventListener("click", () => {
    $$(".f").forEach(x => x.classList.toggle("on", x === b));
    const f = b.dataset.f;
    $$(".card").forEach(c => { const show = f === "all" || c.dataset.cats.split(" ").includes(f); c.classList.toggle("hide", !show); c.classList.toggle("wide", show && f === "all" && D.projects.find(p => c.querySelector("h3").textContent === p.headline)?.wide); });
    requestAnimationFrame(() => arts.forEach(sizeArt));
  }));

  /* ---------- modal + architecture ---------- */
  const modal = $("#modal"), arch = $(".arch"), tip = $(".arch-tip");
  const KIND = { src: ["#f3f3f0", "#8b8b86", "◉"], ai: ["#f0ebff", "#7b5cff", "✦"], proc: ["#e9edff", "#2342ff", "⚙"], store: ["#effae0", "#4c9a00", "▤"], serve: ["#fff0f6", "#ff3e8e", "▶"] };
  let cur = 0, lastFocus = null;
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  function renderArch(p) {
    const box = arch.parentElement.parentElement.clientWidth - 32;
    if (box <= 0) return;
    const vertical = box < 600;
    const NH = 66;
    const pos = {};
    let W, H, NW, scale;
    if (vertical) {
      // phones: one readable column, ordered by stage; branch edges curve around the sides
      NW = Math.min(300, box - 90);
      const order = [...p.nodes].sort((m, n) => m.c - n.c || m.r - n.r);
      order.forEach((n, i) => (pos[n.id] = { x: 45, y: 10 + i * (NH + 34), n, i }));
      W = NW + 90; H = 24 + order.length * (NH + 34) - 34; scale = 1;
    } else {
      NW = 176;
      const rowsUsed = [...new Set(p.nodes.map(n => n.r))].sort();
      const GX = 54, GY = 30, cols = Math.max(...p.nodes.map(n => n.c)) + 1, rows = rowsUsed.length;
      p.nodes.forEach(n => (pos[n.id] = { x: 10 + n.c * (NW + GX), y: 10 + rowsUsed.indexOf(n.r) * (NH + GY), n }));
      W = 20 + cols * NW + (cols - 1) * GX; H = 24 + rows * NH + (rows - 1) * GY;
      scale = Math.min(1, Math.max(box / W, .8));
    }
    arch.setAttribute("viewBox", `0 0 ${W} ${H}`);
    arch.style.width = Math.round(W * scale) + "px";
    let defs = "", edges = "", pk = "", nodes = "";
    p.edges.forEach(([f, t], i) => {
      const A = pos[f], B = pos[t]; let d;
      if (vertical) {
        if (B.i === A.i + 1) d = `M${A.x + NW / 2} ${A.y + NH} L${B.x + NW / 2} ${B.y}`;
        else {
          const right = i % 2 === 0, ex = right ? A.x + NW : A.x, bulge = right ? 34 + (Math.abs(B.i - A.i) * 3) : -34 - (Math.abs(B.i - A.i) * 3);
          d = `M${ex} ${A.y + NH / 2} C${ex + bulge} ${A.y + NH / 2} ${ex + bulge} ${B.y + NH / 2} ${ex} ${B.y + NH / 2}`;
        }
      } else if (A.n.c !== B.n.c) { const x1 = A.x + NW, y1 = A.y + NH / 2, x2 = B.x, y2 = B.y + NH / 2, m = (x2 - x1) / 2; d = `M${x1} ${y1} C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`; }
      else { const x1 = A.x + NW / 2, y1 = A.y + (B.y > A.y ? NH : 0), x2 = B.x + NW / 2, y2 = B.y + (B.y > A.y ? 0 : NH); d = `M${x1} ${y1} C${x1 + 40} ${y1} ${x2 + 40} ${y2} ${x2} ${y2}`; }
      defs += `<path id="e${i}" d="${d}"/>`;
      edges += `<use href="#e${i}" class="edge"/>`;
      const col = KIND[B.n.k][1], dur = 1.6 + (i % 3) * .3;
      pk += `<circle r="5" fill="${col}" stroke="#121214" stroke-width="1.5"><animateMotion dur="${dur}s" begin="${(A.n.c * .25).toFixed(2)}s" repeatCount="indefinite"><mpath href="#e${i}"/></animateMotion></circle>`;
    });
    p.nodes.forEach(n => {
      const q = pos[n.id], k = KIND[n.k], s2 = n.s.length > 24 ? 9 : n.s.length > 18 ? 9.8 : 10.5;
      nodes += `<g class="an" data-tip="${esc(n.tip || "")}" transform="translate(${q.x} ${q.y})" style="animation-delay:${n.c * .1}s"><rect class="shadow" x="0" y="4" width="${NW}" height="${NH}" rx="16"/><rect width="${NW}" height="${NH}" rx="16" style="fill:${k[0]}"/><circle cx="22" cy="${NH / 2}" r="12" fill="${k[1]}"/><text x="22" y="${NH / 2 + 5}" text-anchor="middle" fill="#fff" font-size="12">${k[2]}</text><text class="t1" x="42" y="${NH / 2 - 3}">${esc(n.t)}</text><text class="t2" x="42" y="${NH / 2 + 14}" style="font-size:${s2}px">${esc(n.s)}</text></g>`;
    });
    arch.innerHTML = `<defs>${defs}</defs>${edges}${RM ? "" : pk}${nodes}`;
    $(".m-arch-bar span").textContent = (vertical ? "data flows top → bottom" : "data flows left → right") + " · " + (TOUCH ? "tap" : "hover") + " a block" + (W * scale > box + 4 ? " · scroll ⇢" : "");
    arch.parentElement.scrollLeft = 0;
    tip.textContent = "";
    $$(".an", arch).forEach(g => { const show = () => (tip.textContent = g.dataset.tip); g.addEventListener("pointerenter", show); g.addEventListener("click", show); });
  }
  function fillModal(i) {
    const p = D.projects[i]; cur = i;
    $(".m-k").textContent = `${p.name} · ${p.year} · ${p.cats.map(c => CAT[c]).join(" / ")}${p.status ? " · " + p.status : ""}`;
    $("#mTitle").textContent = p.headline; $(".m-line").textContent = p.line; $(".m-prob").textContent = p.problem;
    $(".m-built").innerHTML = p.built.map(b => `<li>${esc(b)}</li>`).join("");
    $(".m-metrics").innerHTML = p.metrics.map(m => `<div><b>${esc(m[0])}</b><span>${esc(m[1])}</span></div>`).join("");
    $(".m-stack").innerHTML = p.stack.map(s => `<span>${esc(s)}</span>`).join("");
    $(".m-links").innerHTML = `<a class="pill primary" href="${p.repo}" target="_blank" rel="noopener">View code on GitHub ↗</a>` + (p.demo ? `<a class="pill" href="${p.demo}" target="_blank" rel="noopener">Live demo ↗</a>` : "");
    renderArch(p);
  }
  function openModal(i) {
    lastFocus = document.activeElement; fillModal(i);
    modal.hidden = false; document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(() => { modal.classList.add("open"); renderArch(D.projects[cur]); $(".m-close").focus(); });
    modal.scrollTop = 0;
  }
  function closeModal() { modal.classList.remove("open"); document.documentElement.style.overflow = ""; setTimeout(() => (modal.hidden = true), 300); lastFocus && lastFocus.focus(); }
  $(".m-close").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
  $(".m-prev").addEventListener("click", () => { fillModal((cur - 1 + D.projects.length) % D.projects.length); modal.scrollTop = 0; });
  $(".m-next").addEventListener("click", () => { fillModal((cur + 1) % D.projects.length); modal.scrollTop = 0; });
  document.addEventListener("keydown", e => {
    if (modal.hidden) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowRight") $(".m-next").click();
    if (e.key === "ArrowLeft") $(".m-prev").click();
  });

  /* ---------- AI toggle ---------- */
  const ieee = $(".rc-ieee");
  if (ieee) {
    let d = "M0 60";
    for (let x = 0; x <= 600; x += 4) d += ` L${x} ${(60 + Math.sin(x / 9) * 14 * Math.sin(x / 70) + Math.sin(x / 3.1) * 6 * (x > 380 ? .3 : 1)).toFixed(1)}`;
    ieee.insertAdjacentHTML("beforeend", `<svg class="rc-wave" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`);
  }
  const tgl = $(".tgl");
  tgl.addEventListener("click", () => { tgl.setAttribute("aria-pressed", tgl.getAttribute("aria-pressed") !== "true"); tgl._user = true; });
  setInterval(() => { if (!tgl._user) tgl.setAttribute("aria-pressed", tgl.getAttribute("aria-pressed") !== "true"); }, 2600);

  /* ---------- play board ---------- */
  const board = $("#board"), lanes = $(".board-lanes"), btip = $(".board-tip");
  let mode = "stack", auto = true;
  const chips = D.tools.map(([name, ab, col, layer, used], i) => {
    const el = document.createElement("button");
    el.type = "button"; el.className = "pill tool"; el.innerHTML = `<i style="background:${col}">${ab}</i>${name}`;
    board.append(el);
    return { el, name, layer, used, x: 0, y: 0, r: 0, mx: 0, my: 0, mr: 0, free: false, w: 0, h: 0 };
  });
  lanes.innerHTML = D.layers.map(l => `<div>${l}</div>`).join("");
  function mess() { const W = board.clientWidth, H = board.clientHeight; chips.forEach(c => { c.mx = 10 + R() * Math.max(10, W - c.w - 20); c.my = 10 + R() * Math.max(10, H - c.h - 60); c.mr = (R() - .5) * 26; }); }
  function measure() { chips.forEach(c => { c.w = c.el.offsetWidth; c.h = c.el.offsetHeight; }); }
  function tidyPos() {
    const W = board.clientWidth, H = board.clientHeight, out = new Map(), gap = 10;
    if (mode === "stack") {
      const rows = []; let row = [], rw = 0;
      chips.forEach(c => { if (rw + c.w > W - 40 && row.length) { rows.push([row, rw - gap]); row = []; rw = 0; } row.push(c); rw += c.w + gap; });
      rows.push([row, rw - gap]);
      const rh = chips[0].h + 12, top = (H - rows.length * rh) / 2 - 10;
      rows.forEach(([r2, w2], j) => { let x = (W - w2) / 2; r2.forEach(c => { out.set(c, [x, top + j * rh]); x += c.w + gap; }); });
    } else {
      const L = D.layers, narrow = W < 600, bh = H / L.length, x0 = narrow ? 10 : 120;
      lanes.style.gridTemplateColumns = "1fr"; lanes.style.gridTemplateRows = `repeat(${L.length},1fr)`;
      L.forEach((l, li) => {
        const mine = chips.filter(c => c.layer === l), ch = mine[0] ? mine[0].h : 40;
        let rows = 1, rx = x0; mine.forEach(c => { if (rx + c.w > W - 8) { rows++; rx = x0; } rx += c.w + 8; });
        let x = x0, y = li * bh + (narrow ? 30 : Math.max(4, (bh - rows * ch - (rows - 1) * 6) / 2));
        mine.forEach(c => { if (x + c.w > W - 8) { x = x0; y += c.h + 6; } out.set(c, [x, y]); x += c.w + 8; });
      });
    }
    return out;
  }
  let tidy = new Map();
  function layoutBoard() { measure(); mess(); tidy = tidyPos(); chips.forEach(c => { c.x = c.mx; c.y = c.my; c.r = c.mr; }); }
  layoutBoard();
  frames.add(() => {
    const r = board.getBoundingClientRect();
    if (r.bottom < -100 || r.top > VH + 100) return;
    const q = auto ? ease(clamp((VH * .85 - r.top) / (VH * .55))) : 0;
    chips.forEach(c => {
      if (c.drag) return;
      const tp = tidy.get(c) || [c.mx, c.my];
      const tx = c.free ? c.fx : lerp(c.mx, tp[0], q), ty = c.free ? c.fy : lerp(c.my, tp[1], q), tr = c.free ? c.fr : lerp(c.mr, 0, q);
      c.x += (tx - c.x) * .14; c.y += (ty - c.y) * .14; c.r += (tr - c.r) * .14;
      c.el.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) rotate(${c.r.toFixed(2)}deg)`;
    });
  });
  chips.forEach(c => {
    let sx2, sy2, ox, oy, moved;
    c.el.addEventListener("pointerdown", e => { c.drag = true; moved = false; sx2 = e.clientX; sy2 = e.clientY; ox = c.x; oy = c.y; c.el.setPointerCapture(e.pointerId); c.el.classList.add("drag"); });
    c.el.addEventListener("pointermove", e => {
      if (!c.drag) return;
      const dx = e.clientX - sx2, dy = e.clientY - sy2; if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      c.x = clamp(ox + dx, -10, board.clientWidth - c.w + 10); c.y = clamp(oy + dy, -10, board.clientHeight - c.h + 10); c.r = clamp(dx / 8, -18, 18);
      c.el.style.transform = `translate(${c.x}px,${c.y}px) rotate(${c.r}deg)`;
    });
    const end = () => { if (!c.drag) return; c.drag = false; c.el.classList.remove("drag"); if (moved) { c.free = true; c.fx = c.x; c.fy = c.y; c.fr = (R() - .5) * 14; btip.textContent = "Nice mess. Toggle Auto layout to tidy up."; } else btip.innerHTML = `<b>${c.name}</b> · ${c.used}`; };
    c.el.addEventListener("pointerup", end); c.el.addEventListener("pointercancel", end);
  });
  const autoBtn = $(".play-ctrl .auto");
  autoBtn.addEventListener("click", () => { auto = !auto; autoBtn.setAttribute("aria-pressed", auto); if (auto) chips.forEach(c => (c.free = false)); btip.textContent = auto ? "Auto layout on. Everything in its place." : "Chaos mode. Drag anything."; });
  $(".play-ctrl .vac").addEventListener("click", () => { mess(); chips.forEach(c => (c.free = false)); auto = false; autoBtn.setAttribute("aria-pressed", false); btip.textContent = "🌪 Schema drift! Toggle Auto layout to fix it."; });
  $$(".play-ctrl [data-mode]").forEach(b => b.addEventListener("click", () => {
    mode = b.dataset.mode; $$(".play-ctrl [data-mode]").forEach(x => x.classList.toggle("on", x === b));
    board.classList.toggle("layer", mode === "layer"); tidy = tidyPos(); chips.forEach(c => (c.free = false)); auto = true; autoBtn.setAttribute("aria-pressed", true);
    btip.textContent = mode === "layer" ? "Same tools, sorted by pipeline layer." : "Tip: drag anything.";
  }));

  /* ---------- background: live data pipes ---------- */
  const bg = $("#bg"), bctx = bg.getContext("2d");
  let bw, bh;
  const pipes = [], pg = rng(21);
  for (let i = 0; i < 9; i++) {
    const y0 = pg(), y1 = pg();
    pipes.push({ p: [[-.1, y0], [.3, y0 + (pg() - .5) * .5], [.7, y1 + (pg() - .5) * .5], [1.1, y1]], pk: Array.from({ length: 5 }, () => ({ t: pg(), s: .0006 + pg() * .0012, c: ["#2342ff", "#2342ff", "#ff3e8e", "#b6e94a", "#ffb020"][(pg() * 5) | 0] })) });
  }
  function sizeBg() { const d = Math.min(2, devicePixelRatio || 1); bw = innerWidth; bh = innerHeight; bg.width = bw * d; bg.height = bh * d; bctx.setTransform(d, 0, 0, d, 0, 0); }
  sizeBg();
  const bez = (p, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
  frames.add(() => {
    const op = clamp((scrollY - hero.offsetHeight * .75) / (VH * .6));
    bg.style.opacity = (op * .65).toFixed(3);
    if (op <= 0 || document.hidden) return;
    bctx.clearRect(0, 0, bw, bh);
    const off = -(scrollY * .05) % bh, mx2 = mouse.nx * 24, my2 = mouse.ny * 18;
    pipes.forEach((pp, i) => {
      const P2 = pp.p.map(([x, y]) => [x * bw + mx2 * (i % 3), ((y * bh * 1.2 + off + i * 37) % (bh * 1.2)) - bh * .1 + my2]);
      bctx.strokeStyle = "rgba(35,66,255,.07)"; bctx.lineWidth = 10; bctx.lineCap = "round";
      bctx.beginPath(); bctx.moveTo(...P2[0]); bctx.bezierCurveTo(...P2[1], ...P2[2], ...P2[3]); bctx.stroke();
      bctx.strokeStyle = "rgba(18,18,20,.08)"; bctx.lineWidth = 1; bctx.setLineDash([4, 8]); bctx.stroke(); bctx.setLineDash([]);
      pp.pk.forEach(k => {
        if (!RM) k.t = (k.t + k.s) % 1;
        const [x, y] = bez(P2, k.t);
        bctx.fillStyle = k.c; bctx.globalAlpha = .55; bctx.beginPath(); bctx.arc(x, y, 3.5, 0, 7); bctx.fill();
        for (let j = 1; j < 6; j++) { const [tx, ty] = bez(P2, Math.max(0, k.t - j * .006)); bctx.globalAlpha = .3 - j * .05; bctx.beginPath(); bctx.arc(tx, ty, 3 - j * .4, 0, 7); bctx.fill(); }
        bctx.globalAlpha = 1;
      });
    });
  });

  /* ---------- scroll-driven frame ---------- */
  const navLinks = $$(".nav a"), progress = $(".progress i");
  const targets = navLinks.map(a => $(a.getAttribute("href")));
  frames.add(() => {
    heroFrame(); introFrame(); procFrame();
    progress.style.transform = `scaleX(${clamp(scrollY / (document.documentElement.scrollHeight - VH))})`;
    let on = -1; targets.forEach((t, i) => { const r = t.getBoundingClientRect(); if (r.top < VH * .45 && r.bottom > VH * .45) on = i; });
    if (on === -1 && $("#proof").getBoundingClientRect().top < VH * .45 && $("#play").getBoundingClientRect().top > VH * .45) on = 4;
    navLinks.forEach((a, i) => a.classList.toggle("on", i === on));
  });

  /* ---------- clocks ---------- */
  const clocks = $$("[data-tz]");
  const tick = () => clocks.forEach(c => { try { c.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: c.dataset.tz }).format(new Date()); } catch (e) { } });
  tick(); setInterval(tick, 15000);

  /* ---------- terminal ---------- */
  const term = $("#term"), tout = $(".term-out"), tin = $(".term-in input");
  const hist = []; let hi = 0;
  const print = (s, cls = "") => { const d = document.createElement("div"); if (cls) d.className = cls; d.textContent = s; tout.append(d); tout.scrollTop = tout.scrollHeight; };
  const CMDS = {
    help: () => "whoami · ls · open <n> · skills · experience · education · sql [query] · contact · resume · github · linkedin · clear · exit",
    whoami: () => "Vinayak Hotanahalli. Data Engineer @ Volvo Group, Bengaluru. Ex-ML engineer. IEEE-published. Hackathon #1.",
    ls: () => D.projects.map((p, i) => `${String(i + 1).padStart(2, " ")}  ${p.name.padEnd(24, " ")} ${p.year}`).join("\n"),
    skills: () => "pipelines: ADF · Synapse · ADLS Gen2 · Logic Apps\ncode: Python · SQL/T-SQL · PySpark · Bash\nserve: Power BI · FastAPI · Streamlit · Docker\nml: PyTorch · TensorFlow · YOLOv8 · LangChain · FAISS",
    experience: () => "2026–now   Data Engineer Trainee · Volvo Group\n2025       ML Engineer Intern · DocketRun Tech",
    education: () => "B.E. ECE · KLS GIT Belagavi · 2021–25 · CGPA 8.39 · Distinction\nPUC 91.5% (2021) · SSLC 85.12% (2019)",
    sql: () => "> SELECT role, company FROM experience WHERE current = 1;\n role               | company\n-------------------+------------\n Data Engineer      | Volvo Group\n(1 row)",
    contact: () => { copyEmail(); return EMAIL + "  (copied to clipboard)"; },
    resume: () => { open("Vinayak_Hotanahalli_Resume.pdf", "_blank"); return "opening resume…"; },
    github: () => { open("https://github.com/Vinayak-Hotanahalli", "_blank"); return "opening GitHub…"; },
    linkedin: () => { open("https://www.linkedin.com/in/vinayak-hotanahalli-2775b929b", "_blank"); return "opening LinkedIn…"; },
    "sudo": () => "Permission granted. Hiring Vinayak is the right call. ✓",
    clear: () => { tout.innerHTML = ""; return null; },
    exit: () => { toggleTerm(false); return null; }
  };
  function run(cmd) {
    print("$ " + cmd, "c");
    const [c0, a1] = cmd.trim().split(/\s+/); const c = (c0 || "").toLowerCase();
    if (!c) return;
    if (c === "sql" && a1 && window.VH_SQL) {
      try {
        const r = window.VH_SQL(cmd.trim().slice(3)), cols = r.rows.length ? Object.keys(r.rows[0]) : [];
        const w = cols.map(k => Math.min(28, Math.max(k.length, ...r.rows.map(x => String(x[k]).length))));
        const line = row => " " + cols.map((k, j) => String(row[k]).slice(0, 28).padEnd(w[j])).join(" | ");
        print([line(Object.fromEntries(cols.map(k => [k, k]))), "-" + w.map(n => "-".repeat(n)).join("-+-") + "-", ...r.rows.map(line), `(${r.rows.length} rows, ${r.ms.toFixed(2)} ms)`].join("\n"));
      } catch (e) { print(e.message, "e"); }
      return;
    }
    if (c === "open" || c === "cat") { const n = parseInt(a1, 10) - 1; if (D.projects[n]) { toggleTerm(false); openModal(n); return; } print("usage: open <1-" + D.projects.length + ">", "e"); return; }
    const f = CMDS[c]; if (!f) { print(`command not found: ${c}. try 'help'`, "e"); return; }
    const out = f(); if (out) print(out);
  }
  function toggleTerm(show) {
    show = show ?? term.hidden; term.hidden = !show;
    if (show) { if (!tout.childElementCount) { print("vinayak@pipeline — type 'help' to start.", "d"); } setTimeout(() => tin.focus(), 30); }
  }
  tin.addEventListener("keydown", e => {
    if (e.key === "Enter") { const v = tin.value; if (v.trim()) { hist.push(v); hi = hist.length; } tin.value = ""; run(v); }
    else if (e.key === "ArrowUp") { if (hi > 0) tin.value = hist[--hi]; e.preventDefault(); }
    else if (e.key === "ArrowDown") { tin.value = hi < hist.length - 1 ? hist[++hi] : (hi = hist.length, ""); e.preventDefault(); }
    else if (e.key === "Escape") toggleTerm(false);
    e.stopPropagation();
  });
  $(".term-bar button").addEventListener("click", () => toggleTerm(false));
  document.addEventListener("keydown", e => { if (e.key === "`" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); toggleTerm(); } });
  $(".sign kbd").addEventListener("click", () => toggleTerm(true));
  $(".sign kbd").style.cursor = "pointer";

  /* ---------- resize ---------- */
  let rz;
  addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      VW = innerWidth; VH = innerHeight; sizePortrait(); sizeBg(); arts.forEach(sizeArt); layoutBoard();
      if (!modal.hidden) renderArch(D.projects[cur]);
    }, 150);
  });
  addEventListener("load", () => { arts.forEach(sizeArt); measure(); tidy = tidyPos(); });
  if (document.fonts) document.fonts.ready.then(() => { measure(); tidy = tidyPos(); });

  console.log("%cHey, you opened the console. Press ` for a terminal.", "font:600 14px monospace;color:#2342ff");
})();
