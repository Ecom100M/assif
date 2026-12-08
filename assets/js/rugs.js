/* =========================================================
   ASSIF — Atelier de composition
   Dessine en temps réel l'aperçu d'un tapis sur mesure :
   grille de nœuds, motifs du style choisi, velours, abrash,
   lisières irrégulières et franges.
   ========================================================= */
(function () {
  "use strict";

  const PAL = {
    ivory: [236, 228, 212], sand: [212, 188, 152], greige: [190, 180, 164], taupe: [148, 134, 118], taupeDark: [116, 102, 88],
    umber: [96, 70, 52], charcoal: [46, 42, 39], black: [30, 28, 27],
    saffron: [206, 148, 54], orange: [206, 102, 50], henna: [166, 74, 46], madder: [150, 46, 40], rose: [196, 106, 110], blush: [216, 156, 146], plum: [98, 48, 72],
    indigo: [44, 58, 96], indigoLight: [70, 86, 126], indigoDark: [28, 36, 62], sky: [120, 150, 190], teal: [40, 94, 94],
    olive: [112, 112, 60], moss: [84, 90, 58], mossLight: [108, 114, 76], mossDark: [62, 66, 42]
  };
  const css = (n) => { const c = PAL[n] || [200, 200, 200]; return `rgb(${c[0]},${c[1]},${c[2]})`; };

  /* ---------- Bruit ---------- */
  function h2(x, y, s) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  const sm = (t) => t * t * (3 - 2 * t);
  function vn(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y), u = sm(x - xi), v = sm(y - yi);
    const a = h2(xi, yi, s), b = h2(xi + 1, yi, s), c = h2(xi, yi + 1, s), d = h2(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const mod = (a, n) => ((a % n) + n) % n;

  /* ---------- Primitives sur la grille de nœuds ---------- */
  function set(G, x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < G.KW && y < G.KH) G.g[y * G.KW + x] = c; }
  function diamond(G, cx, cy, rx, ry, col, o) {
    o = o || {}; const th = o.th || 1;
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
      const m = Math.abs(x - cx) / rx + Math.abs(y - cy) / ry;
      if (o.rings) { if (m < 1) set(G, x, y, o.rings[Math.min(o.rings.length - 1, Math.floor(m * o.rings.length))]); }
      else if (o.fill) { if (m <= 1) set(G, x, y, col); }
      else if (Math.abs(m - 1) * Math.min(rx, ry) < th) set(G, x, y, col);
    }
  }
  function zig(G, x0, y0, y1, amp, per, th, c) {
    const slope = 4 * amp / per, thx = th * Math.sqrt(1 + slope * slope) * 0.6;
    for (let y = Math.floor(y0); y <= y1; y++) {
      const ph = mod((y - y0) / per, 1), xc = x0 + amp * (Math.abs(ph * 2 - 1) * 2 - 1);
      for (let x = Math.floor(xc - thx); x <= Math.ceil(xc + thx); x++) if (Math.abs(x - xc) <= thx) set(G, x, y, c);
    }
  }
  function rect(G, x0, y0, x1, y1, c) { for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) set(G, x, y, c); }

  /* ---------- Styles ---------- */
  function patLattice(G, sp) {
    const { KW, KH, g } = G, P = sp.period, t = sp.thick, k = sp.stretch, s = sp.seed, cx = KW / 2, cy = KH / 2;
    for (let y = 0; y < KH; y++) for (let x = 0; x < KW; x++) {
      const X = x - cx + (vn(x * .05, y * .05, s) - .5) * 3.2, Y = (y - cy + (vn(x * .05 + 31, y * .05 + 17, s) - .5) * 3.2) / k;
      const u = (X + Y) / P, v = (Y - X) / P, fu = u - Math.floor(u), fv = v - Math.floor(v);
      const du = Math.min(fu, 1 - fu) * P * .7071, dv = Math.min(fv, 1 - fv) * P * .7071;
      let c = 0;
      if (sp.checker && ((Math.floor(u) + Math.floor(v)) & 1)) c = 2;
      let line = du < t || dv < t;
      if (sp.double && !line) line = (du > 2.4 * t && du < 3.3 * t) || (dv > 2.4 * t && dv < 3.3 * t);
      if (line && sp.breaks && vn(x * .12, y * .12, s + 5) > .8) line = false;
      if (line) c = 1;
      if (sp.dots && Math.abs(fu - .5) + Math.abs(fv - .5) < sp.dots / P) c = 1;
      const e = Math.min(y, KH - 1 - y);
      if (sp.bands && ((e >= 3 && e < 3 + t * 1.6) || (e >= 7 && e < 7 + t * 1.6))) c = 1;
      g[y * KW + x] = c;
    }
  }
  function patAzilal(G, sp, R) {
    const { KW, KH } = G, n = sp.colors.length, M = Math.round(KW * .07), pick = () => 1 + Math.floor(R() * (n - 1));
    [.28, .72].forEach((fx) => zig(G, KW * fx, M + R() * KH * .1, KH - M - R() * KH * .1, 2 + R() * 3, 7 + R() * 6, 1.1, pick()));
    for (let i = 0; i < 22; i++) {
      const t = R(), cx = M + R() * (KW - 2 * M), cy = M + R() * (KH - 2 * M), c = pick();
      if (t < .32) { const rx = 4 + R() * 9; diamond(G, cx, cy, rx, rx * (1.3 + R() * .6), c, { th: 1.1 }); if (R() < .6) diamond(G, cx, cy, rx * .35, rx * .5, pick(), { fill: true }); }
      else if (t < .5) { const rx = 2 + R() * 3.5; diamond(G, cx, cy, rx, rx * 1.4, c, { fill: true }); }
      else if (t < .66) zig(G, cx, cy, Math.min(KH - M, cy + KH * (.1 + R() * .2)), 1.5 + R() * 3, 5 + R() * 5, 1, c);
      else if (t < .82) { const w = 6 + R() * 20; rect(G, cx - w / 2, cy, cx + w / 2, cy + (R() < .4 ? 1 : 0), c); }
      else { const rx = 5 + R() * 7; diamond(G, cx, cy, rx, rx * 1.5, c, { rings: [pick(), 0, pick(), 0, pick()] }); }
    }
  }
  function patBoujad(G, sp, R) {
    const { KW, KH } = G, n = sp.colors.length, pick = () => 1 + Math.floor(R() * (n - 1));
    const N = 3 + (R() < .5 ? 1 : 0), ry = KH / (2 * N) * .92, rx = KW * .3;
    for (let i = 0; i < N; i++) {
      const cy = KH * (i + .5) / N + (R() - .5) * 3, cx = KW / 2 + (R() - .5) * 4;
      diamond(G, cx, cy, rx, ry, 0, { rings: [pick(), pick(), 0, pick(), pick()] });
      diamond(G, cx, cy, rx, ry, pick(), { th: 1.4 });
    }
    for (let i = 0; i <= N; i++) [0, KW].forEach((cx) => diamond(G, cx, KH * i / N, KW * .16, ry * .8, pick(), { th: 1.3 }));
    for (let i = 0; i < 14; i++) { const r = 1.5 + R() * 2.5; diamond(G, R() * KW, R() * KH, r, r * 1.4, pick(), { fill: true }); }
  }
  function patTaznakht(G, sp, R) {
    const { KW, KH, g } = G, b = Math.max(6, Math.round(KW * .07));
    for (let y = 0; y < KH; y++) for (let x = 0; x < KW; x++) {
      const e = Math.min(x, y, KW - 1 - x, KH - 1 - y); let c = 0;
      if (e < 2) c = 4;
      else if (e < 2 + b) {
        const across = e - 2, horiz = Math.min(y, KH - 1 - y) < Math.min(x, KW - 1 - x), a = horiz ? x : y;
        c = across < Math.abs(mod(a, 2 * b) - b) ? 2 : 3;
      } else if (e < 4 + b) c = 4;
      g[y * KW + x] = c;
    }
    const inner = 4 + b, FW = KW - 2 * inner, FH = KH - 2 * inner, N = 3, ry = FH / (2 * N), rx = FW * .42;
    for (let i = 0; i < N; i++) {
      const cy = inner + ry * (2 * i + 1);
      diamond(G, KW / 2, cy, rx, ry, 0, { rings: [4, 2, 1, 3, 4, 2, 0] });
      diamond(G, KW / 2, cy, rx, ry, 4, { th: .9 });
    }
    for (let y = inner + 4; y < KH - inner - 3; y += 8) { diamond(G, inner + 4, y, 2, 3, 1, { fill: true }); diamond(G, KW - inner - 5, y, 2, 3, 1, { fill: true }); }
  }
  function patHanbel(G, sp, R) {
    const { KW, KH, g } = G, n = sp.colors.length, half = Math.ceil(KH / 2), pick = () => 1 + Math.floor(R() * (n - 1));
    const bands = [{ y0: 0, y1: Math.round(KH * .035), type: "solid", a: 0, b: 0 }];
    let y = bands[0].y1;
    const types = ["solid", "teeth", "teeth", "check", "dots", "lines"];
    while (y < half) {
      const h = 2 + Math.floor(R() * 10), a = pick(); let b = pick(); if (b === a) b = 0;
      bands.push({ y0: y, y1: y + h, type: types[Math.floor(R() * types.length)], a, b }); y += h;
    }
    const at = new Int16Array(half + 1);
    bands.forEach((bd, i) => { for (let yy = bd.y0; yy < Math.min(bd.y1, half + 1); yy++) at[yy] = i; });
    for (let yy = 0; yy < KH; yy++) {
      const ym = yy < half ? yy : KH - 1 - yy, bd = bands[at[Math.min(ym, half)]], hh = bd.y1 - bd.y0, ly = ym - bd.y0;
      for (let x = 0; x < KW; x++) {
        let c = bd.a;
        if (bd.type === "teeth") c = ly < Math.abs(mod(x, 2 * hh) - hh) ? bd.a : bd.b;
        else if (bd.type === "check") c = ((Math.floor(x / 3) + Math.floor(ly / 2)) & 1) ? bd.a : bd.b;
        else if (bd.type === "dots") c = Math.abs(mod(x, 10) - 5) + Math.abs(ly - hh / 2) * 1.4 < hh / 2 ? bd.a : bd.b;
        else if (bd.type === "lines") c = (ly & 1) ? bd.a : bd.b;
        g[yy * KW + x] = c;
      }
    }
  }

  const STYLE = {
    beni:     { pat: patLattice, pile: true, shag: .9, ab: .05, sp: { period: 22, thick: 1.3, stretch: 1.5, breaks: true, bands: true } },
    mrirt:    { pat: patLattice, pile: true, shag: .4, ab: .04, sp: { period: 14, thick: .9, stretch: 1.25, double: true, checker: true } },
    azilal:   { pat: patAzilal, pile: true, shag: .6, ab: .06 },
    boujad:   { pat: patBoujad, pile: true, shag: .55, ab: .14 },
    taznakht: { pat: patTaznakht, pile: true, shag: .3, ab: .05 },
    hanbel:   { pat: patHanbel, pile: false, shag: 0, ab: .05 }
  };

  /* ---------- Rendu ---------- */
  function draw(canvas, spec, maxW, maxH) {
    const st = STYLE[spec.style] || STYLE.beni, seed = spec.seed | 0;
    const dens = st.pile ? .5 : .62;
    const KW = Math.max(30, Math.round(spec.w * dens)), KH = Math.max(40, Math.round(spec.l * dens));
    const G = { KW, KH, g: new Uint8Array(KW * KH) };
    st.pat(G, Object.assign({ seed, colors: spec.colors }, st.sp || {}), rng(seed));

    const fringeR = .07, padR = .025;
    // ajuster à la boîte : largeur totale = rugW*(1+2pad), hauteur = rugH + 2*(fringe+pad)*rugW
    const ratio = KH / KW;
    let rugW = maxW / (1 + 2 * padR);
    if (rugW * (ratio + 2 * fringeR + 2 * padR) > maxH) rugW = maxH / (ratio + 2 * fringeR + 2 * padR);
    rugW = Math.floor(rugW);
    const kp = rugW / KW, rugH = Math.round(KH * kp), pad = Math.max(2, Math.round(rugW * padR)), fr = Math.round(rugW * fringeR);
    const W = rugW + 2 * pad, H = rugH + 2 * (fr + pad);
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    const cols = spec.colors.map((n) => PAL[n] || [200, 200, 200]);

    const ks = new Float32Array(KW * KH);
    for (let y = 0; y < KH; y++) {
      const ab = (vn(.5, y * .07, seed + 9) - .5) * st.ab * 2;
      for (let x = 0; x < KW; x++) ks[y * KW + x] = (h2(x, y, seed) - .5) * .09 + ab + (vn(x * .03, y * .03, seed + 13) - .5) * .08;
    }
    const L = new Float32Array(rugH + 2 * pad), Rr = new Float32Array(rugH + 2 * pad), T = new Float32Array(rugW + 2 * pad), B = new Float32Array(rugW + 2 * pad);
    for (let i = 0; i < L.length; i++) { L[i] = (vn(i * .01, 1, seed + 21) - .5) * pad * 1.3; Rr[i] = (vn(i * .01, 7, seed + 22) - .5) * pad * 1.3; }
    for (let i = 0; i < T.length; i++) { T[i] = (vn(i * .01, 3, seed + 23) - .5) * pad * .8; B[i] = (vn(i * .01, 5, seed + 24) - .5) * pad * .8; }

    const img = ctx.createImageData(W, H), d = img.data, oy = fr + pad;
    const fuzz = st.shag;
    for (let py = -pad; py < rugH + pad; py++) {
      const li = py + pad, warp = (vn(0, py * .006, seed + 2) - .5) * kp * 1.5;
      for (let px = -pad; px < rugW + pad; px++) {
        const ci = px + pad, lo = L[li], ro = Rr[li], to = T[ci], bo = B[ci];
        if (px < lo || px >= rugW + ro || py < to || py >= rugH + bo) continue;
        const jx = st.pile ? (h2(px, py, seed + 1) - .5) * kp * fuzz : 0, jy = st.pile ? (h2(px, py, seed + 4) - .5) * kp * fuzz : 0;
        const sx = (px + warp + jx) / kp, sy = (py + jy) / kp;
        const kx = Math.min(KW - 1, Math.max(0, Math.floor(sx))), ky = Math.min(KH - 1, Math.max(0, Math.floor(sy)));
        const k = ky * KW + kx, c = cols[G.g[k]] || cols[0];
        const fx = sx - Math.floor(sx), fy = sy - Math.floor(sy);
        let sh = ks[k] + (h2(px, py, seed + 3) - .5) * (st.pile ? .1 : .06);
        if (st.pile) sh -= ((fx - .5) * (fx - .5) + (fy - .5) * (fy - .5)) * .18;
        else sh -= Math.abs(fy - .5) * .16 + ((Math.floor(sx * 2) & 1) ? .02 : 0);
        const de = Math.min(px - lo, rugW + ro - px);
        if (de < kp * .8) sh -= .12;
        const f = 1 + sh, o = ((py + oy) * W + ci) * 4;
        d[o] = Math.min(255, c[0] * f); d[o + 1] = Math.min(255, c[1] * f); d[o + 2] = Math.min(255, c[2] * f);
        d[o + 3] = de < 1 ? 255 * Math.max(0, de) : 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // franges
    const R = rng(seed + 99), step = Math.max(2, kp * .7);
    ctx.lineCap = "round"; ctx.lineWidth = Math.max(1, kp * .35);
    for (let x = 0; x < rugW; x += step) {
      const ci = Math.min(T.length - 1, Math.round(x + pad));
      [[oy + T[ci] + 1, -1], [oy + rugH + B[ci] - 1, 1]].forEach(([y0, dir]) => {
        const len = fr * (.72 + R() * .26), bend = (R() - .5) * fr * .35, v = 225 + R() * 20;
        ctx.strokeStyle = `rgba(${v},${v - 10},${v - 30},.95)`;
        ctx.beginPath(); ctx.moveTo(pad + x, y0);
        ctx.quadraticCurveTo(pad + x + bend * .3, y0 + dir * len * .5, pad + x + bend, y0 + dir * len); ctx.stroke();
      });
    }
    return { W, H };
  }

  window.Rugs = { draw, PAL, css };
})();
