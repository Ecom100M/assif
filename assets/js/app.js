/* =========================================================
   ASSIF — Application (v2)
   Routeur, studio packshot, collections, panier, commande,
   atelier sur mesure.
   ========================================================= */
(function () {
  "use strict";

  const D = window.ASSIF;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const byId = Object.fromEntries(D.rugs.map((r) => [r.id, r]));
  const colById = Object.fromEntries(D.collections.map((c) => [c.id, c]));
  const eur = (n) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
  const nf = (n) => new Intl.NumberFormat("fr-FR").format(n);
  const pad2 = (n) => String(n).padStart(2, "0");
  const pad3 = (n) => String(n).padStart(3, "0");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const first = (w) => D.weavers[w].short;
  const P = D.photos;
  const inCol = (cid) => D.rugs.filter((r) => r.col === cid);

  /* ---------- Identité légale de l'éditeur ---------- */
  const LEGAL = {
    brand: "ASSIF",
    owner: "Ayman Bennabi, entrepreneur individuel (EI)",
    ownerShort: "Ayman Bennabi EI",
    address: "113 cours Gambetta, 69003 Lyon, France",
    rcs: "RCS Lyon 132 801 283",
    siren: "132 801 283",
    siret: "132 801 283 00012",
    vat: "TVA non applicable, art. 293 B du CGI",
    email: "contact@tapis-assif.com",
    phone: "07 87 54 28 21",
    tel: "+33787542821",
    host: "GitHub, Inc. (service GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis · Téléphone : +1 877 448 4820 · github.com",
    updated: "7 décembre 2026"
  };

  /* ---------- Stockage sûr ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* navigation privée */ } }
  };

  /* ---------- Images ---------- */
  const U = (id, w, ar, extra) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${ar ? `&h=${Math.round(w * ar)}` : ""}&q=78${extra || ""}`;
  const ZOOM = (z) => `&crop=focalpoint&fp-x=.5&fp-y=.5&fp-z=${z}`;
  function img(id, alt, o) {
    o = o || {};
    const ws = o.ws || [480, 800, 1200, 1800];
    const srcset = ws.map((w) => `${U(id, w, o.ar, o.extra)} ${w}w`).join(", ");
    return `<img src="${U(id, ws[1] || ws[0], o.ar, o.extra)}" srcset="${srcset}" sizes="${o.sizes || "100vw"}" alt="${esc(alt || "")}" ${o.eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  }
  const ph = (id, alt, o) => `<div class="ph ${(o && o.cls) || ""}">${img(id, alt, o)}</div>`;

  /* ---------- Icônes & emblèmes ---------- */
  const I = {
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 12h15M14 6l6 6-6 6"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6"/><path d="M4 4v4.6h4.6"/></svg>',
    cert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M12 2 21 12 12 22 3 12Z"/><path d="M12 7l5 5-5 5-5-5Z"/></svg>',
    hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v7c0 4.5-2.5 8-7 8-3 0-4.6-1.7-6-4l-1.8-3a1.5 1.5 0 0 1 2.5-1.6L8 15"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'
  };
  const MARK = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" aria-hidden="true"><path d="M20 3 37 20 20 37 3 20Z" stroke-width="1.3"/><path d="M20 12.5 27.5 20 20 27.5 12.5 20Z" stroke-width="1.1"/><path d="M8.5 20c2.4-2.2 4.6-2.2 7 0s4.6 2.2 7 0 4.6-2.2 7 0" stroke-width="1.1"/></svg>';
  const SEAL = (() => {
    let d = "";
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * Math.PI * 2, r = 54 + Math.sin(i * 2.7) * 2.2 + Math.cos(i * 5.1) * 1.6;
      d += (i ? "L" : "M") + (60 + Math.cos(a) * r).toFixed(1) + " " + (60 + Math.sin(a) * r).toFixed(1);
    }
    return `<svg class="seal" viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="sealg" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#B95C3E"/><stop offset=".55" stop-color="#8C3721"/><stop offset="1" stop-color="#5A1F12"/></radialGradient><path id="sealc" d="M60 60m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0"/></defs>
      <path d="${d}Z" fill="url(#sealg)"/><circle cx="60" cy="60" r="44" fill="none" stroke="rgba(40,10,4,.35)" stroke-width="2"/><circle cx="60" cy="60" r="44" fill="none" stroke="rgba(255,210,180,.18)" stroke-width=".8" transform="translate(-.6 -.6)"/>
      <text><textPath href="#sealc">MAISON ASSIF · HAUT ATLAS · MMXIX ·</textPath></text>
      <g transform="translate(43 43) scale(.85)" fill="none" stroke="rgba(255,226,205,.85)"><path d="M20 3 37 20 20 37 3 20Z" stroke-width="1.6"/><path d="M20 12.5 27.5 20 20 27.5 12.5 20Z" stroke-width="1.3"/><path d="M8.5 20c2.4-2.2 4.6-2.2 7 0s4.6 2.2 7 0 4.6-2.2 7 0" stroke-width="1.3"/></g></svg>`;
  })();
  const seal = (px) => SEAL.replace('class="seal"', `class="seal" style="width:${px}px;height:${px}px;flex:none"`);

  /* ---------- Studio ASSIF : packshot de marque ---------- */
  function shot(r, o) {
    o = o || {};
    const c = colById[r.col], ar = r.w / r.l;
    const wPct = Math.min(74, (o.h || .68) * (o.box || 1.25) * ar * 100);
    return `<div class="shot ${o.lg ? "shot--lg" : ""}" style="--bd:${c.tint}">
      ${o.mark ? `<span class="shot__mark">${MARK}ASSIF</span>` : ""}
      <div class="shot__stage"><div class="rugshot" style="--w:${wPct.toFixed(1)}%;--ar:${r.w}/${r.l}">
        <i class="fr fr--t"></i>
        <div class="rugshot__face">${img(r.img, o.alt || "", { ws: o.ws || [400, 700, 1000], ar: r.l / r.w, sizes: o.sizes || "30vw", eager: o.eager, extra: r.crop || "" })}</div>
        <i class="fr fr--b"></i>
        <span class="ltag" aria-hidden="true"><b>ASSIF</b><i>N° ${pad2(r.n)}</i></span>
      </div></div>
      ${o.cap !== false ? `<span class="shot__cap"><span>${esc(c.name)}</span><span>${r.w} × ${r.l}</span></span>` : ""}
    </div>`;
  }
  function linen(r, cls) {
    return `<span class="tag ${cls || "tag--br"}" aria-hidden="true"><span class="tag__brand">ASSIF</span><span class="tag__no">Pièce N° ${pad3(r.n)}</span><span class="tag__who">${esc(first(r.weaver))} · ${r.months} mois</span></span>`;
  }

  /* ---------- Calculs métier ---------- */
  const area = (r) => (r.w * r.l) / 10000;
  const hours = (r) => Math.round(r.months * 142 / 10) * 10;
  const knots = (r) => { const k = D.styles[r.style].kpm2; return k ? Math.round(area(r) * k / 1000) * 1000 : 0; };
  const dueNow = (r) => (r.status === "metier" ? Math.round(r.price * 0.3) : r.price);
  const EU = ["France", "Belgique", "Suisse", "Luxembourg", "Allemagne", "Pays-Bas", "Italie", "Espagne", "Portugal", "Autriche", "Irlande", "Danemark", "Suède", "Monaco"];
  const COUNTRIES = EU.concat(["Royaume-Uni", "États-Unis", "Canada", "Maroc", "Émirats arabes unis", "Autre pays"]);

  /* ---------- État ---------- */
  const state = {
    cart: Array.from(new Set((store.get("assif-cart", []) || []).filter((id) => typeof id === "string" && byId[id]))),
    filt: {},
    cfg: { style: "beni", pal: 0, w: 200, l: 300, seed: 7 },
    slide: 0, slideTimer: 0
  };
  const saveCart = () => store.set("assif-cart", state.cart);

  /* =========================================================
     Chrome
     ========================================================= */
  function renderChrome() {
    $("#header").innerHTML = `
      <div class="wrap header__in">
        <nav class="nav" aria-label="Navigation principale">
          <button class="nav__btn" type="button" data-action="mega" aria-expanded="false" aria-controls="mega">Collections</button>
          <a href="#/histoire">La Maison</a><a href="#/savoir-faire">Savoir-faire</a>
        </nav>
        <button class="icon-btn burger" type="button" data-action="menu" aria-label="Ouvrir le menu">${I.menu}</button>
        <a class="logo" href="#/" aria-label="ASSIF — accueil">${MARK}<span>ASSIF</span></a>
        <div class="header__tools">
          <nav class="nav" aria-label="Navigation secondaire"><a href="#/sur-mesure">Sur mesure</a><a href="#/pieces">Toutes les pièces</a></nav>
          <button class="icon-btn" type="button" data-action="cart" aria-label="Ouvrir le panier">${I.bag}<span class="badge" id="badge"></span></button>
        </div>
      </div>
      <div class="mega" id="mega"><div class="wrap mega__in">
        <div class="mega__intro"><p class="eyebrow eyebrow--accent">Hiver 2026</p><h3>Cinq collections, <em>dix-neuf pièces.</em></h3><p>Chaque collection réunit des pièces d'une même tradition de nouage.</p><a class="link" href="#/pieces">Toutes les pièces ${I.arrow}</a></div>
        ${D.collections.map((c) => `<a class="mtile" href="#/collections/${c.id}">${ph(c.hero, c.name, { ar: 1.33, ws: [300, 500], sizes: "200px" })}<em>${c.no}</em><b>${esc(c.name)}</b><small>${inCol(c.id).length} pièces · ${esc(c.kicker)}</small></a>`).join("")}
      </div></div>`;

    $("#menu-drawer").innerHTML = `
      <div class="drawer__head"><a class="logo" href="#/" style="justify-self:start">${MARK}<span>ASSIF</span></a><button class="icon-btn" type="button" data-action="close" aria-label="Fermer le menu">${I.close}</button></div>
      <div class="drawer__body" style="display:flex;flex-direction:column;min-height:0">
        <nav class="mobile-nav" aria-label="Menu mobile">
          <a href="#/">Accueil</a><a href="#/collections">Collections</a>
          <div style="display:grid;gap:.2rem;padding:.2rem 0 .8rem 1rem">${D.collections.map((c) => `<a href="#/collections/${c.id}" style="font-size:1.3rem;font-style:italic">${c.no} — ${esc(c.name)}</a>`).join("")}</div>
          <a href="#/pieces">Toutes les pièces</a><a href="#/savoir-faire">Savoir-faire</a><a href="#/histoire">La Maison</a><a href="#/sur-mesure">Sur mesure</a>
        </nav>
        <div class="mobile-nav__foot"><a href="mailto:${LEGAL.email}">${LEGAL.email}</a><a href="tel:${LEGAL.tel}">${LEGAL.phone}</a></div>
      </div>`;

    $("#footer").innerHTML = `<div class="wrap">
      <div class="footer-motto"><p class="footer-motto-big">Le temps, noué à la main.</p><p class="footer-motto-sub">Chaque tapis garde la trace des mains qui l'ont noué.</p></div>
      <div class="footer-top">
        <div class="footer-brand"><a class="logo" href="#/" aria-label="ASSIF, accueil">${MARK}<span class="logo-text">ASSIF<small>MAISON DE TAPIS</small></span></a><p>Tapis berbères d'exception, noués à la main dans l'Atlas marocain. Chaque pièce est unique.</p></div>
        <div><h4>Les collections</h4><ul>${D.collections.map((c) => `<li><a href="#/collections/${c.id}">${esc(c.name)}</a></li>`).join("")}<li><a href="#/pieces">Toutes les pièces</a></li><li><a href="#/sur-mesure">Sur mesure</a></li></ul></div>
        <div><h4>Informations</h4><ul><li><a href="#/histoire">La Maison</a></li><li><a href="#/savoir-faire">Savoir-faire</a></li><li><a href="#/mentions-legales">Mentions légales</a></li><li><a href="#/cgv">Conditions générales de vente</a></li><li><a href="#/confidentialite">Confidentialité et cookies</a></li></ul></div>
        <div><h4>Service client</h4><ul><li><a href="#/livraison">Livraison</a></li><li><a href="#/retours">Retours et échanges</a></li><li><a href="#/retractation">Formulaire de rétractation</a></li><li><a href="#/faq">Questions fréquentes</a></li><li><a href="mailto:${LEGAL.email}">${LEGAL.email}</a></li><li><a href="tel:${LEGAL.tel}">${LEGAL.phone}</a></li></ul></div>
      </div>
      <div class="footer-bottom">
        <div class="footer-legal"><span>© ${new Date().getFullYear()} ASSIF, maison de tapis du Haut Atlas</span><span>${LEGAL.owner} · ${LEGAL.address}</span><span>SIRET ${LEGAL.siret} · ${LEGAL.rcs} · ${LEGAL.vat}</span></div>
        <ul class="pay-chips" aria-label="Moyens de paiement acceptés"><li>Visa</li><li>Mastercard</li><li>CB</li><li>Virement</li></ul>
      </div>
    </div>`;
    updateBadge();
  }

  function updateBadge(bump) {
    const b = $("#badge"); if (!b) return;
    const n = state.cart.length;
    b.textContent = n; b.classList.toggle("on", n > 0);
    const btn = b.closest("button"); if (btn) btn.setAttribute("aria-label", n ? `Ouvrir le panier (${n} pièce${n > 1 ? "s" : ""})` : "Ouvrir le panier");
    if (bump && n) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
  }

  /* ---------- Méga-menu ---------- */
  function setMega(on) {
    const h = $("#header"), b = $('[data-action="mega"]');
    if (!h || !b) return;
    h.classList.toggle("mega-on", on); b.setAttribute("aria-expanded", String(on));
    if (on) h.classList.remove("is-hidden");
  }

  /* ---------- Panier ---------- */
  function totals(country) {
    const sub = state.cart.reduce((s, id) => s + dueNow(byId[id]), 0);
    const ship = !state.cart.length || !country || EU.includes(country) ? 0 : 240;
    return { sub, ship, total: sub + ship };
  }
  function lineHTML(r, removable) {
    const loom = r.status === "metier";
    return `<div class="line">
      <a href="#/tapis/${r.id}" aria-label="${esc(r.name)}" class="line__shot">${shot(r, { cap: false, ws: [200, 300], sizes: "80px", eager: true, h: .7 })}</a>
      <div><h4>${esc(r.name)}</h4><p>${esc(colById[r.col].name)} · ${r.w} × ${r.l} cm</p><p>${loom ? "Réservation — acompte 30 %" : "Pièce unique N° " + pad3(r.n)}</p></div>
      <div class="line__price num">${eur(dueNow(r))}${removable ? `<button class="line__rm" type="button" data-action="remove" data-id="${r.id}">Retirer</button>` : ""}</div>
    </div>`;
  }
  function renderDrawer() {
    const el = $("#cart-drawer"), n = state.cart.length, t = totals("France");
    el.innerHTML = `
      <div class="drawer__head"><h2 id="cart-title">Votre sélection</h2><button class="icon-btn" type="button" data-action="close" aria-label="Fermer le panier">${I.close}</button></div>
      <div class="drawer__body">${n ? state.cart.map((id) => lineHTML(byId[id], true)).join("") : `
        <div class="drawer__empty"><p class="eyebrow">Votre sélection est vide</p><h3>Chaque pièce n'existe qu'une fois.</h3><p>Prenez le temps de les regarder : elles en ont demandé beaucoup.</p><a class="btn" href="#/collections">Découvrir les collections</a></div>`}
      </div>
      ${n ? `<div class="drawer__foot">
        <div class="totals"><div><span>Sous-total</span><span class="num">${eur(t.sub)}</span></div><div class="muted"><span>Livraison en Europe</span><span>Offerte</span></div></div>
        <a class="btn btn--block" href="#/commande">Passer commande ${I.arrow}</a>
        <p style="font-size:12px;color:var(--muted);text-align:center">Paiement sécurisé · Retours 30 jours · Certificat d'authenticité</p>
      </div>` : ""}`;
    markLoaded(el);
  }
  function addToCart(id) {
    const r = byId[id]; if (!r) return;
    if (!state.cart.includes(id)) { state.cart.push(id); saveCart(); updateBadge(true); }
    if (location.hash.startsWith("#/tapis/")) refreshBuy(r);
    openOverlay($("#cart-drawer"));
  }
  function removeFromCart(id) {
    const r = byId[id];
    state.cart = state.cart.filter((x) => x !== id); saveCart(); updateBadge();
    renderDrawer();
    if (location.hash.startsWith("#/commande")) route();
    if (r && location.hash === "#/tapis/" + id) refreshBuy(r);
    toast(`${r ? r.name : "Pièce"} retiré de votre sélection`, "Annuler", () => {
      if (state.cart.includes(id)) return;
      state.cart.push(id); saveCart(); updateBadge(true); renderDrawer();
      if (location.hash.startsWith("#/commande")) route(); else if (r && location.hash === "#/tapis/" + id) refreshBuy(r);
    });
  }

  /* ---------- Overlays ---------- */
  let lastFocus = null;
  function openOverlay(el) {
    closeOverlays(true); setMega(false);
    lastFocus = document.activeElement;
    if (el.id === "cart-drawer") renderDrawer();
    el.classList.add("on"); el.setAttribute("aria-hidden", "false");
    $("#scrim").classList.add("on");
    document.documentElement.classList.add("locked");
    $("#header").classList.remove("is-hidden");
    setTimeout(() => { const f = el.querySelector("button, a, input"); if (f) f.focus({ preventScroll: true }); }, 60);
  }
  function closeOverlays(keepFocus) {
    let was = false;
    $$(".drawer.on").forEach((d) => { d.classList.remove("on"); d.setAttribute("aria-hidden", "true"); was = true; });
    $("#scrim").classList.remove("on");
    document.documentElement.classList.remove("locked");
    if (was && !keepFocus && lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  function trap(e) {
    const el = $(".drawer.on"); if (!el || e.key !== "Tab") return;
    const f = $$("a[href], button:not([disabled]), input, select, textarea", el).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }

  /* ---------- Toasts ---------- */
  function toast(msg, label, fn) {
    const z = $("#toasts"), t = document.createElement("div");
    t.className = "toast"; t.innerHTML = `<span>${esc(msg)}</span>${label ? `<button type="button">${esc(label)}</button>` : ""}`;
    if (label) t.querySelector("button").addEventListener("click", () => { fn && fn(); kill(); });
    z.appendChild(t);
    while (z.children.length > 3) z.firstChild.remove();
    const tm = setTimeout(kill, 4800);
    function kill() { clearTimeout(tm); t.classList.add("out"); setTimeout(() => t.remove(), 360); }
  }

  /* =========================================================
     Composants
     ========================================================= */
  function card(r, i) {
    const s = D.styles[r.style], c = colById[r.col], loom = r.status === "metier";
    const flag = r.edition ? `<span class="card__flag card__flag--ed">Édition Héritage · 1/1</span>` : `<span class="card__flag">Pièce unique</span>`;
    return `<article class="card reveal" style="--d:${(i % 3) * 0.08}s">
      <a class="card__media" href="#/tapis/${r.id}" data-cursor aria-label="${esc(r.name)} — ${esc(c.name)}, ${r.w} × ${r.l} cm">
        ${shot(r, { alt: `Tapis ${r.name}, ${s.label}`, sizes: "(max-width:600px) 90vw, (max-width:1100px) 45vw, 30vw" })}
        <div class="alt">${ph(r.img, "", { ar: 1.25, extra: ZOOM(1.8), sizes: "(max-width:600px) 100vw, (max-width:1100px) 50vw, 33vw" })}${linen(r)}</div>
        ${flag}
      </a>
      <div class="card__body">
        <div><p class="card__col">${c.no} · ${esc(c.name)}</p><h3 style="margin-top:.2rem"><a href="#/tapis/${r.id}">${esc(r.name)}</a></h3><p class="card__meta">${s.label} · ${r.w} × ${r.l} cm · ${r.months} mois de métier</p></div>
        <p class="card__price num">${eur(r.price)}<small>Sur mesure : sur devis</small></p>
      </div>
    </article>`;
  }

  function colTile(c, i) {
    return `<a class="coltile reveal" style="--d:${(i % 3) * 0.08}s" href="#/collections/${c.id}" data-cursor>
      ${ph(c.hero, c.name, { sizes: i < 2 ? "(max-width:1100px) 100vw, 50vw" : "(max-width:1100px) 50vw, 33vw" })}
      <span class="coltile__count">${inCol(c.id).length} pièces</span>
      <div class="coltile__in"><span class="coltile__no">COLLECTION ${c.no}</span><h3>${esc(c.name)}</h3><p>${esc(c.line)}</p><span class="coltile__cta">Découvrir ${I.arrow}</span></div>
    </a>`;
  }

  function faqHTML() {
    return `<div class="faq">${D.faq.map((f) => `<details class="reveal"><summary>${esc(f.q)}<i aria-hidden="true"></i></summary><p>${esc(f.a)}</p></details>`).join("")}</div>`;
  }

  function promisesHTML() {
    const list = [
      [I.cert, "Pièce unique certifiée", "Chaque tapis est livré avec un certificat d'authenticité numéroté. Il n'existe qu'en un seul exemplaire."],
      [I.truck, "Livraison offerte en Europe", "Livraison à domicile suivie, le tapis roulé dans sa housse de coton, jamais plié."],
      [I.back, "30 jours pour changer d'avis", "Un délai porté au-delà des 14 jours légaux, pour prendre le temps de le vivre chez vous."],
      [I.hand, "Paiement sécurisé", "Carte bancaire ou virement, traités par un prestataire de paiement certifié. Nous ne voyons jamais vos données bancaires."]
    ];
    return `<div class="promises">${list.map(([ic, h, p], i) => `<div class="promise reveal" style="--d:${i * 0.08}s">${ic}<h3>${h}</h3><p>${p}</p></div>`).join("")}</div>`;
  }

  function ecrinHTML() {
    return `<div class="ecrin">
      <div class="ecrin__visual reveal">
        ${ph(P.rolled, "Tapis roulés prêts à partir", { ar: 1, sizes: "(max-width:860px) 80vw, 40vw" })}
        <div class="ecrin__card"><small>Maison ASSIF</small><div style="display:grid;gap:.5rem;justify-items:center"><h4>Certificat<br><em>d'authenticité</em></h4><small>Pièce unique · Numérotée</small></div>${SEAL}</div>
      </div>
      <div>
        <p class="eyebrow eyebrow--accent reveal">L'écrin ASSIF</p>
        <h2 class="reveal" style="margin-top:1rem">Il arrive comme <em>il est parti.</em></h2>
        <p class="lead reveal" style="margin-top:1.2rem">Roulé, jamais plié, dans une housse de coton écru, scellée à la cire aux couleurs de la maison.</p>
        <ul class="ecrin__list">
          ${[["La housse", "Coton écru, marquée du numéro de la pièce. Elle sert ensuite à ranger le tapis."], ["Le sceau", "Cire garance frappée du losange de la maison : il garantit que le tapis n'a pas été ouvert depuis son expédition."], ["Le certificat", "Numéroté, il indique le style, l'origine et les dimensions de la pièce, et l'accompagne s'il change un jour de mains."]].map(([h, t], i) => `<li class="reveal" style="--d:${i * 0.06}s"><b>${["I", "II", "III"][i]}</b><div><strong>${h}</strong><span>${t}</span></div></li>`).join("")}
        </ul>
      </div>
    </div>`;
  }

  const STEPS = [
    ["La tonte", "Au printemps", "La laine provient des moutons des hauts plateaux de l'Atlas. Celle du dos et des flancs est la plus longue et la plus brillante.", P.sheep],
    ["Le lavage", "Quelques jours", "Traditionnellement, la laine est lavée à l'eau froide de la rivière, l'assif, puis séchée au soleil. Elle garde une partie de son suint, ce qui la rend douce et résistante.", P.woolRaw],
    ["Cardage & filage", "Plusieurs semaines", "La laine est cardée puis filée. Un grand tapis demande plusieurs dizaines de kilos de fil.", P.wool],
    ["La teinture", "Quelques semaines", "Garance, henné, écorce de grenade, safran, indigo. Chaque bain donne une nuance légèrement différente : c'est l'abrash, la signature des teintures faites à la main.", P.indigoYarn],
    ["Le nouage", "Plusieurs mois", "Sur un métier vertical, nœud après nœud, rang après rang. C'est l'étape la plus longue : plusieurs mois pour un grand tapis.", P.weaving],
    ["La finition", "Quelques semaines", "Le velours est égalisé aux ciseaux, le tapis lavé une dernière fois et les franges nouées. Il est alors prêt à rejoindre la maison.", P.loomDetail]
  ];

  /* =========================================================
     Vues
     ========================================================= */
  const SLIDES = [
    [P.hero[0], "Une maison de la médina, Marrakech"],
    [P.hero[1], "Collection I — Atlas Blanc"],
    [P.hero[2], "Tinmel, Haut Atlas — l'inspiration de Garance"]
  ];

  function viewHome() {
    const featured = ["adrar", "itri", "tifawt", "amalu", "tasa", "azal"].map((id) => byId[id]);
    const words = "Un tapis ASSIF, ce sont des mois de travail noués à la main. Pas de machine, pas de copie : une laine, un métier, une pièce unique.".split(" ");
    const hi = new Set(["mois", "main.", "unique."]);
    return `
    <section class="hero" data-hero>
      <div class="hero__media">${SLIDES.map(([id, alt], i) => ph(id, alt, { eager: i === 0, cls: "ph--grain" + (i === 0 ? " on" : ""), ws: [800, 1400, 2000, 2600] })).join("")}</div>
      <div class="wrap hero__in">
        <div class="hero__grid">
          <h1><span class="ln"><span>Le temps,</span></span><span class="ln"><span><em>noué à la main.</em></span></span></h1>
          <div class="hero__side">
            <p>Maison de tapis berbères d'exception. Chaque pièce est nouée à la main dans l'Atlas marocain, au prix de plusieurs mois de travail, et n'existe qu'une fois.</p>
            <div class="hero__cta"><a class="btn btn--light" href="#/collections">Les collections</a><a class="btn btn--line-light" href="#/histoire">La Maison</a></div>
          </div>
        </div>
        <div class="hero__meta"><span class="hero__cap" id="hero-cap">${SLIDES[0][1]}</span><div class="hero__dots" role="group" aria-label="Choisir une image">${SLIDES.map((_, i) => `<button type="button" data-slide="${i}" class="${i === 0 ? "on" : ""}" aria-label="Image ${i + 1}"></button>`).join("")}</div><span>Hiver 2026 · 19 pièces</span></div>
      </div>
    </section>

    <div class="marquee" aria-hidden="true"><div class="marquee__track">${Array(2).fill(["Noué main au Maroc", "Laine de l'Atlas", "Pièces uniques", "Certificat d'authenticité", "Livraison offerte en Europe", "Retours 30 jours"].map((t) => `<span>${t}</span>`).join("")).join("")}</div></div>

    <section class="section manifesto wrap" id="manifeste">
      <p class="eyebrow eyebrow--accent reveal">Manifeste</p>
      <p class="display" data-words>${words.map((w) => `<span class="w">${hi.has(w) ? `<em>${w}</em>` : w}</span>`).join(" ")}</p>
      <div class="sig reveal"><b>Ayman Bennabi</b><small>Fondateur & dirigeant</small></div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head"><div><p class="eyebrow eyebrow--accent reveal">Les collections · Hiver 2026</p><h2 class="reveal">Cinq paysages, <em>cinq écoles de nouage.</em></h2></div><a class="link reveal" href="#/collections">Toutes les collections ${I.arrow}</a></div>
        <div class="cols">${D.collections.map(colTile).join("")}</div>
      </div>
    </section>

    <section class="section surface">
      <div class="wrap">
        <div class="section-head"><div><p class="eyebrow eyebrow--accent reveal">Pièces signature</p><h2 class="reveal">Photographiées <em>dans notre studio.</em></h2></div><p class="lead reveal">Chaque pièce est présentée à plat, franges visibles, pour juger de ses proportions. Survolez-la pour voir le velours de près.</p></div>
        <div class="grid">${featured.map(card).join("")}</div>
        <div style="margin-top:3.5rem;display:flex;justify-content:center" class="reveal"><a class="btn btn--ghost" href="#/pieces">Voir les 19 pièces</a></div>
      </div>
    </section>

    <section class="band" data-parallax>
      ${ph(P.atlas, "Village de l'Atlas au pied des sommets enneigés", { cls: "ph--grain" })}
      <div class="wrap band__in">
        <p class="eyebrow reveal">Assif — « la rivière » en tamazight</p>
        <h2 class="reveal">Tout commence au bord <em>d'une rivière.</em></h2>
        <p class="reveal">Dans les vallées de l'Atlas, la laine est traditionnellement lavée à l'eau froide des rivières avant d'être filée, teinte et nouée. C'est de là que vient notre nom.</p>
        <div class="reveal"><a class="btn btn--light" href="#/histoire">Lire notre histoire</a></div>
      </div>
    </section>

    <section class="dark section">
      <div class="wrap">
        <div class="section-head"><div><p class="eyebrow reveal">Du mouton au métier</p><h2 class="reveal">Six gestes, <em>aucun raccourci.</em></h2></div><a class="link reveal" href="#/savoir-faire" style="color:var(--paper)">Le savoir-faire ${I.arrow}</a></div>
        <div class="process">
          <div class="process__visual">${STEPS.map((s, i) => ph(s[3], s[0], { cls: "ph--grain" + (i === 0 ? " on" : ""), sizes: "50vw", ar: 1.2 })).join("")}<div class="process__count num" id="pcount">01<small> / 06</small></div></div>
          <div class="steps">${STEPS.map((s, i) => `<div class="step${i === 0 ? " on" : ""}" data-step="${i}">${ph(s[3], s[0], { cls: "step__img", ar: .625, sizes: "100vw" })}<p class="eyebrow">${pad2(i + 1)} — ${s[0]}</p><h3 style="font-size:clamp(2rem,3.4vw,3rem)">${s[0]}</h3><p>${s[2]}</p><p class="step__dur">Durée · ${s[1]}</p></div>`).join("")}</div>
        </div>
      </div>
    </section>

    <section class="section"><div class="wrap">${ecrinHTML()}</div></section>

    <section class="section surface">
      <div class="wrap split">
        <div class="split__media reveal">${ph(P.weaving2, "Tisseuse au métier", { ar: 1.25, sizes: "(max-width:860px) 100vw, 50vw" })}${ph(P.cones, "", { cls: "ph--sm", ar: 1.33, sizes: "25vw" })}</div>
        <div class="split__text">
          <p class="eyebrow eyebrow--accent reveal">Sur mesure</p>
          <h2 class="reveal">Le vôtre <em>n'existe pas encore.</em></h2>
          <p class="reveal">Choisissez un style, des dimensions, une palette : notre atelier de composition vous montre un premier aperçu en direct, puis nous vous adressons un devis.</p>
          <div class="reveal" style="display:flex;gap:.7rem;flex-wrap:wrap"><a class="btn" href="#/sur-mesure">Composer mon tapis ${I.arrow}</a><a class="btn btn--ghost" href="#/pieces">Voir les pièces</a></div>
        </div>
      </div>
    </section>

    <section class="section"><div class="wrap">${promisesHTML()}</div></section>

    <section class="section--tight paper newsband">
      <div class="wrap newsband__in">
        <div class="news">
          <div style="display:flex;align-items:center;gap:1.2rem">${seal(64)}<p class="eyebrow eyebrow--accent">La lettre de l'Atlas</p></div>
          <h3>Une lettre par saison, <em>jamais plus.</em></h3>
          <p>Les nouvelles pièces, avant tout le monde. Les collections, les teintures, les coulisses du nouage.</p>
        </div>
        <form class="news__form" data-form="news" novalidate><label class="sr-only" for="news-email">Votre adresse e-mail</label><input id="news-email" type="email" placeholder="Votre e-mail" autocomplete="email" required><button type="submit">S'inscrire</button><p class="news__legal">Désinscription en un clic. Voir notre <a href="#/confidentialite">politique de confidentialité</a>.</p></form>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head" style="justify-content:center;text-align:center"><div style="justify-items:center"><p class="eyebrow eyebrow--accent reveal">Questions</p><h2 class="reveal">Ce que l'on nous <em>demande souvent.</em></h2></div></div>
        ${faqHTML()}
      </div>
    </section>`;
  }

  /* ---------- Collections ---------- */
  function viewCollections() {
    return `
    <section class="page-head wrap">
      <nav class="crumbs" aria-label="Fil d'Ariane"><a href="#/">Accueil</a><span aria-hidden="true">/</span><span>Collections</span></nav>
      <h1 class="reveal">Les collections <em>Hiver 2026</em></h1>
      <p class="lead reveal">Cinq collections, cinq paysages du Maroc. Chacune réunit des pièces uniques d'une même tradition de nouage, qui ne seront jamais rééditées.</p>
    </section>
    <section class="wrap" style="padding-bottom:clamp(4rem,8vw,7rem)"><div class="cols">${D.collections.map(colTile).join("")}</div></section>`;
  }

  function viewCollection(c) {
    const list = inCol(c.id), others = D.collections.filter((x) => x.id !== c.id);
    const avg = Math.round(list.reduce((s, r) => s + r.months, 0) / list.length);
    const styles = Array.from(new Set(list.map((r) => D.styles[r.style].label)));
    const origins = Array.from(new Set(list.map((r) => D.weavers[r.weaver].name)));
    return `
    <section class="colhero" data-hero>
      ${ph(c.hero, c.name, { eager: true, cls: "ph--grain", ws: [800, 1400, 2000, 2600] })}
      <div class="wrap colhero__in">
        <span class="colhero__no" aria-hidden="true">${c.no}</span>
        <p class="eyebrow" style="color:rgba(251,248,242,.7)">Collection ${c.no} · ${esc(c.kicker)}</p>
        <h1>${esc(c.name)}</h1>
        <p class="colhero__line">${esc(c.line)}</p>
      </div>
    </section>
    <section class="section wrap">
      <div class="colintro">
        <div style="display:grid;gap:1.2rem"><p class="eyebrow eyebrow--accent reveal">La collection</p><h2 class="reveal" style="font-size:clamp(2rem,3.6vw,3.2rem)">${list.length} pièces, <em>${list.length} exemplaires uniques.</em></h2></div>
        <div style="display:grid;gap:1.6rem">
          <p class="reveal">${esc(c.desc)}</p>
          <dl class="specs reveal" style="max-width:520px"><dt>Origine${origins.length > 1 ? "s" : ""}</dt><dd>${origins.map(esc).join(" · ")}</dd><dt>Styles</dt><dd>${styles.join(", ")}</dd><dt>Temps de métier estimé</dt><dd class="num">≈ ${avg} mois par pièce</dd><dt>Prix</dt><dd class="num">de ${eur(Math.min(...list.map((r) => r.price)))} à ${eur(Math.max(...list.map((r) => r.price)))}</dd></dl>
        </div>
      </div>
    </section>
    <section class="wrap" style="padding-bottom:clamp(4rem,8vw,7rem)"><div class="grid">${list.map(card).join("")}</div></section>
    <section class="band" data-parallax style="min-height:70svh">
      ${ph(c.room, "Mise en situation", { cls: "ph--grain" })}
      <div class="wrap band__in"><p class="eyebrow reveal">Sur mesure</p><h2 class="reveal">Une pièce ${esc(c.name)}, <em>à vos dimensions.</em></h2><p class="reveal">Choisissez le style, la palette et le format : nous vous adressons un devis pour une pièce unique.</p><div class="reveal"><a class="btn btn--light" href="#/sur-mesure">Composer mon tapis</a></div></div>
    </section>
    <section class="section--tight wrap">
      <p class="eyebrow" style="margin-bottom:1.2rem">Les autres collections</p>
      <nav class="colnav" aria-label="Autres collections">${others.map((o) => `<a href="#/collections/${o.id}"><small>Collection ${o.no}</small><b>${esc(o.name)}</b><small style="letter-spacing:.04em;text-transform:none">${inCol(o.id).length} pièces</small></a>`).join("")}</nav>
    </section>`;
  }

  /* ---------- Toutes les pièces ---------- */
  function filtered() {
    const f = state.filt;
    let list = D.rugs.filter((r) =>
      (f.col === "all" || r.col === f.col) &&
      (f.style === "all" || r.style === f.style) &&
      (f.tone === "all" || r.tone === f.tone) &&
      (f.size === "all" || (f.size === "m" ? area(r) < 4.5 : area(r) >= 4.5)) &&
      (!f.weaver || r.weaver === f.weaver));
    if (f.sort === "asc") list = list.slice().sort((a, b) => a.price - b.price);
    else if (f.sort === "desc") list = list.slice().sort((a, b) => b.price - a.price);
    else if (f.sort === "months") list = list.slice().sort((a, b) => b.months - a.months);
    return list;
  }
  function renderResults() {
    const el = $("#results"); if (!el) return;
    const list = filtered();
    $("#count").textContent = `${list.length} pièce${list.length > 1 ? "s" : ""}`;
    el.innerHTML = list.length ? `<div class="grid">${list.map(card).join("")}</div>`
      : `<div class="empty"><h3>Aucune pièce ne correspond.</h3><p>Nous pouvons la faire réaliser sur mesure.</p><div style="display:flex;gap:.6rem;flex-wrap:wrap;justify-content:center"><button class="btn btn--ghost" type="button" data-action="reset">Réinitialiser</button><a class="btn" href="#/sur-mesure">Sur mesure</a></div></div>`;
    hydrate(el);
  }
  function viewPieces(q) {
    state.filt = { col: colById[q.c] ? q.c : "all", style: D.styles[q.style] ? q.style : "all", tone: "all", size: "all", sort: "featured", weaver: null };
    const f = state.filt;
    return `
    <section class="page-head wrap">
      <nav class="crumbs" aria-label="Fil d'Ariane"><a href="#/">Accueil</a><span aria-hidden="true">/</span><a href="#/collections">Collections</a><span aria-hidden="true">/</span><span>Toutes les pièces</span></nav>
      <h1 class="reveal">Toutes <em>les pièces</em></h1>
      <p class="lead reveal">Dix-neuf pièces uniques, signées, photographiées dans notre studio. Quand une pièce est partie, elle est partie.</p>
    </section>
    <div class="filters"><div class="wrap filters__in">
      <div class="chips" role="group" aria-label="Filtrer par collection">
        <button class="chip" type="button" data-col="all" aria-pressed="${f.col === "all"}">Toutes</button>
        ${D.collections.map((c) => `<button class="chip" type="button" data-col="${c.id}" aria-pressed="${f.col === c.id}">${esc(c.name)}</button>`).join("")}
      </div>
      <div class="filters__right">
        <div class="select"><label class="sr-only" for="f-style">Style</label><select id="f-style" data-filter="style"><option value="all">Tous les styles</option>${Object.entries(D.styles).map(([k, s]) => `<option value="${k}">${s.label}</option>`).join("")}</select></div>
        <div class="select"><label class="sr-only" for="f-tone">Couleurs</label><select id="f-tone" data-filter="tone"><option value="all">Toutes les couleurs</option>${Object.entries(D.tones).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
        <div class="select"><label class="sr-only" for="f-size">Taille</label><select id="f-size" data-filter="size"><option value="all">Toutes tailles</option><option value="m">Moins de 4,5 m²</option><option value="l">4,5 m² et plus</option></select></div>
        <div class="select"><label class="sr-only" for="f-sort">Trier</label><select id="f-sort" data-filter="sort"><option value="featured">Sélection</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option><option value="months">Temps de métier</option></select></div>
        <span class="count" id="count" aria-live="polite"></span>
      </div>
    </div></div>
    <section class="section--tight wrap" id="results"></section>`;
  }

  /* ---------- Fiche produit ---------- */
  function buyHTML(r) {
    const inCart = state.cart.includes(r.id), loom = r.status === "metier";
    if (inCart) return `<a class="btn btn--block" href="#/commande">Dans votre sélection — commander ${I.arrow}</a><button class="btn btn--ghost btn--block" type="button" data-action="cart">Voir ma sélection</button>`;
    const add = `<button class="btn btn--block" type="button" data-action="add" data-id="${r.id}">${loom ? `Réserver — acompte ${eur(dueNow(r))}` : "Ajouter à ma sélection"}</button>`;
    return add;
  }
  function refreshBuy(r) { const el = $("#buy-actions"), v = $('input[name="variant"]:checked'); if (el && (!v || v.value === "piece")) el.innerHTML = buyHTML(r); }
  const PRICE_PIECE = (r) => `<b class="num">${eur(r.price)}</b><span>TVA non applicable, art. 293 B du CGI</span>`;
  const PRICE_CUSTOM = `<b>Sur devis</b><span>Prix établi selon vos dimensions et vos couleurs</span>`;
  const STATUS_PIECE = `<span class="status"><i></i>Pièce unique disponible</span>`;
  const STATUS_CUSTOM = `<span class="status status--custom"><i></i>Réalisé sur commande · délai précisé dans le devis</span>`;
  function quoteHTML(r) {
    return `<form class="quote" data-form="quote" data-id="${r.id}" novalidate>
      <p class="flabel">Votre pièce sur mesure, d'après ${esc(r.name)}</p>
      <div class="form-grid">
        <div class="field"><label for="q-w">Largeur (cm)</label><input id="q-w" name="qw" type="number" inputmode="numeric" min="60" max="400" step="10" value="${r.w}" required><span class="msg"></span></div>
        <div class="field"><label for="q-l">Longueur (cm)</label><input id="q-l" name="ql" type="number" inputmode="numeric" min="60" max="600" step="10" value="${r.l}" required><span class="msg"></span></div>
        <div class="field full"><label for="q-pal">Couleurs</label><select id="q-pal" name="qpal"><option>Comme cette pièce</option><option>Plus claires</option><option>Plus soutenues</option><option>À définir ensemble</option></select></div>
        <div class="field full"><label for="q-msg">Précisions (facultatif)</label><textarea id="q-msg" name="qmsg" placeholder="La pièce où il vivra, une forme particulière, un délai souhaité…"></textarea></div>
        <div class="field"><label for="q-name">Nom</label><input id="q-name" name="name" autocomplete="name" required><span class="msg"></span></div>
        <div class="field"><label for="q-email">E-mail</label><input id="q-email" name="email" type="email" autocomplete="email" required><span class="msg"></span></div>
        <div class="field full"><label for="q-phone">Téléphone (facultatif)</label><input id="q-phone" name="phone" type="tel" autocomplete="tel"></div>
      </div>
      <label class="check"><input type="checkbox" name="ok" required><span>J'accepte d'être recontacté au sujet de ma demande. Devis gratuit et sans engagement ; un acompte de 30 % n'est demandé qu'après validation du devis.</span></label>
      <button class="btn btn--block" type="submit">Demander un devis gratuit</button>
      <p class="quote__note">Une pièce sur mesure est réalisée selon vos spécifications : elle ne peut pas faire l'objet d'un droit de rétractation (article L221-28, 3° du Code de la consommation).</p>
    </form>`;
  }
  function setVariant(r, v) {
    const pl = $("#price-line"), st = $("#status-line"), ba = $("#buy-actions"); if (!pl || !ba) return;
    pl.innerHTML = v === "custom" ? PRICE_CUSTOM : PRICE_PIECE(r);
    st.innerHTML = v === "custom" ? STATUS_CUSTOM : STATUS_PIECE;
    ba.innerHTML = v === "custom" ? quoteHTML(r) : buyHTML(r);
  }

  function viewProduct(r) {
    const s = D.styles[r.style], c = colById[r.col], w = D.weavers[r.weaver];
    const k = knots(r);
    const related = inCol(r.col).concat(D.rugs).filter((x, i, a) => x.id !== r.id && a.indexOf(x) === i).slice(0, 3);
    const views = [["Studio", "studio"], ["Velours", "detail"], ["En situation", "room"], ["Certificat", "cert"]];
    const thumbFor = (v) => v === "studio" ? `<div style="position:absolute;inset:0">${shot(r, { cap: false, ws: [240, 360], sizes: "120px", h: .8, box: 1 })}</div>`
      : v === "detail" ? ph(r.img, "", { ar: 1, ws: [200, 320], sizes: "120px", extra: ZOOM(2.2) })
      : v === "room" ? ph(c.room, "", { ar: 1, ws: [200, 320], sizes: "120px" })
      : `<span style="font-family:var(--f-display);font-size:1.1rem;letter-spacing:.3em;color:var(--accent)">ASSIF</span>`;
    return `
    <section class="pdp wrap">
      <nav class="crumbs" aria-label="Fil d'Ariane"><a href="#/">Accueil</a><span aria-hidden="true">/</span><a href="#/collections">Collections</a><span aria-hidden="true">/</span><a href="#/collections/${c.id}">${esc(c.name)}</a><span aria-hidden="true">/</span><span>${esc(r.name)}</span></nav>
      <div class="pdp__grid">
        <div class="gallery">
          <div class="gallery__main" id="gmain" role="tabpanel" aria-label="Visuels du tapis">
            <div class="ph on gview">${shot(r, { lg: true, mark: true, eager: true, alt: `Tapis ${r.name}, ${s.label}, ${r.w} × ${r.l} cm, photographié en studio`, ws: [700, 1100, 1600], sizes: "(max-width:860px) 80vw, 40vw", h: .7 })}</div>
            <div class="ph gview" data-zoom>${img(r.img, `Velours du tapis ${r.name}, vu de près`, { ar: 1.25, extra: ZOOM(2.2), sizes: "(max-width:860px) 100vw, 56vw", ws: [700, 1100, 1600, 2200] })}${linen(r)}</div>
            <div class="ph gview" data-zoom>${img(c.room, `Intérieur inspiré de la collection ${c.name}`, { ar: 1.25, sizes: "(max-width:860px) 100vw, 56vw", ws: [700, 1100, 1600, 2200] })}<span class="room-tag">Inspiration · collection ${esc(c.name)}</span></div>
            <div class="ph gview cert" aria-label="Certificat d'authenticité">
              <span class="tag__brand" style="font-size:22px">ASSIF</span>
              <p class="eyebrow" style="color:#7a6656">Certificat d'authenticité</p>
              <h4>${esc(r.name)} <em>— N° ${pad3(r.n)}</em></h4>
              <dl><dt>Collection</dt><dd>${esc(c.name)}</dd><dt>Style</dt><dd>${s.label}</dd><dt>Origine</dt><dd>${esc(w.name)}</dd><dt>Matière</dt><dd>Laine, nouée main</dd><dt>Dimensions</dt><dd>${r.w} × ${r.l} cm</dd></dl>
              <div style="display:flex;align-items:center;gap:1.4rem;margin-top:.4rem"><span class="sign">Maison ASSIF</span>${seal(70)}</div>
            </div>
          </div>
          <div class="gallery__thumbs" role="tablist" aria-label="Choisir un visuel">
            ${views.map(([l, v], i) => `<button class="thumb ${v === "cert" ? "thumb--cert" : ""}" type="button" role="tab" data-view="${i}" aria-selected="${i === 0}" aria-label="${l}">${thumbFor(v)}<span class="thumb__label" ${v === "cert" ? 'style="color:var(--ink);background:none"' : ""}>${l}</span></button>`).join("")}
          </div>
        </div>

        <div class="buy">
          <div style="display:grid;gap:.9rem">
            ${r.edition ? `<span class="edition">Édition Héritage · Pièce 1/1</span>` : ""}
            <p class="buy__col">Collection ${c.no} · <a href="#/collections/${c.id}">${esc(c.name)}</a></p>
            <h1>${esc(r.name)}</h1>
            <p class="buy__meaning">« ${esc(r.meaning)} »</p>
          </div>
          <div class="buy__price" id="price-line">${PRICE_PIECE(r)}</div>
          <div id="status-line">${STATUS_PIECE}</div>
          <fieldset class="variant"><legend class="flabel">Version</legend><div class="variant__opts">
            <label class="vopt"><input type="radio" name="variant" value="piece" checked><span><b>Cette pièce</b><small>${r.w} × ${r.l} cm · prête à expédier</small><em class="num">${eur(r.price)}</em></span></label>
            <label class="vopt"><input type="radio" name="variant" value="custom"><span><b>Sur mesure</b><small>Vos dimensions, vos couleurs</small><em>Sur devis</em></span></label>
          </div></fieldset>
          <div class="buy__actions" id="buy-actions">${buyHTML(r)}</div>
          <p style="color:var(--muted)">${esc(r.story)}</p>
          <dl class="specs">
            <dt>Dimensions</dt><dd class="num">${r.w} × ${r.l} cm · ${area(r).toFixed(1).replace(".", ",")} m²</dd>
            <dt>Style</dt><dd>${s.label} · ${esc(s.region)}</dd>
            <dt>Origine</dt><dd>${esc(w.name)}</dd>
            <dt>Matière</dt><dd>Laine, nouée main</dd>
            <dt>${s.kpm2 ? "Nœuds" : "Tissage"}</dt><dd class="num">${k ? "≈ " + nf(k) + " noués main" : "Plat, réversible"}</dd>
            <dt>Palette</dt><dd><span class="swatches">${r.colors.map((x) => `<i style="background:${window.Rugs.css(x)}"></i>`).join("")}</span></dd>
          </dl>
          <div class="timebar" id="timebar">
            <div class="timebar__top"><span>Temps de métier estimé</span><b class="num">≈ ${r.months} mois · ≈ ${nf(hours(r))} heures</b></div>
            <div class="timebar__months">${Array.from({ length: r.months }, (_, i) => `<i style="transition-delay:${i * 0.07}s"></i>`).join("")}</div>
            <small>Estimation du temps de nouage pour une pièce de ce style et de ce format. Un segment = un mois.</small>
          </div>
          <ul class="reassure">
            <li>${I.truck}Livraison offerte en Europe</li>
            <li>${I.back}30 jours pour changer d'avis</li>
            <li>${I.cert}Certificat d'authenticité numéroté</li>
          </ul>
          <div class="acc">
            <details><summary>Le style ${s.label}</summary><div><p>${esc(s.desc)}</p></div></details>
            <details><summary>L'écrin ASSIF</summary><div><p>Roulé, jamais plié, dans une housse de coton écru marquée du numéro de la pièce et scellée à la cire garance, avec son certificat d'authenticité.</p></div></details>
            <details><summary>Entretien</summary><div><p>Aspirez sans brosse rotative, dans le sens du velours. Retournez-le une fois par an. Pour un lavage complet, confiez-le à un professionnel du tapis.</p></div></details>
            <details><summary>Livraison & retours</summary><div><p>Europe : livraison à domicile offerte, avec suivi. Reste du monde : 240 € forfaitaires. Vous disposez de 30 jours pour changer d'avis : voir <a href="#/livraison">Livraison</a> et <a href="#/retours">Retours et échanges</a>.</p></div></details>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head"><div><p class="eyebrow eyebrow--accent reveal">Dans la même collection</p><h2 class="reveal">${esc(c.name)}, <em>suite.</em></h2></div><a class="link reveal" href="#/collections/${c.id}">Toute la collection ${I.arrow}</a></div>
        <div class="grid">${related.map(card).join("")}</div>
      </div>
    </section>`;
  }

  /* ---------- Histoire ---------- */
  function viewStory() {
    const ch = [
      ["I", "Le nom", "Assif, la rivière", "Assif signifie « la rivière » en tamazight, la langue amazighe. Dans les vallées de l'Atlas, c'est au bord des rivières que la laine est traditionnellement lavée avant d'être filée, teinte et nouée. Nous avons choisi ce nom parce que tout tapis commence là : par une eau froide, une laine et des mains.", P.valley, "Une vallée du Haut Atlas"],
      ["II", "La maison", "Une sélection, pas un catalogue", "ASSIF a été fondée par Ayman Bennabi, à Lyon, avec une idée simple : proposer des tapis berbères noués main, choisis un par un, présentés honnêtement et livrés avec soin. Chaque pièce que nous proposons n'existe qu'une fois ; quand elle est vendue, elle disparaît du site.", P.weaving3, "Le nouage, rang après rang"],
      ["III", "Notre façon de faire", "Dire ce que l'on vend", "Sur chaque fiche, nous indiquons le style, la région d'origine, les dimensions, la matière et une estimation du temps de nouage. Les variations de couleur et de format propres au travail à la main sont décrites, pas cachées. Et si la pièce ne trouve pas sa place chez vous, vous avez 30 jours pour changer d'avis.", P.loomBw, "Un métier à tisser vertical"]
    ];
    return `
    <section class="band" style="min-height:100svh" data-parallax data-hero>
      ${ph(P.arch, "Arche marocaine traditionnelle et textiles tissés", { eager: true, cls: "ph--grain" })}
      <div class="wrap band__in" style="padding-top:calc(var(--header-h) + 4rem)">
        <p class="eyebrow">La Maison</p>
        <h1 style="font-size:clamp(3.2rem,8vw,7.6rem)">Le temps, <em>noué à la main.</em></h1>
        <p>Une maison de tapis berbères fondée à Lyon par Ayman Bennabi.</p>
      </div>
    </section>
    <div class="wrap">
      ${ch.map(([n, when, t, txt, im, cap]) => `<article class="chapter">
        <figure class="chapter__media reveal reveal-img" style="margin:0">${ph(im, cap, { ar: 1.25, sizes: "(max-width:860px) 100vw, 45vw" })}<figcaption>${cap}</figcaption></figure>
        <div class="chapter__text"><span class="chapter__num reveal">${n}</span><p class="eyebrow eyebrow--accent reveal">${when}</p><h2 class="reveal">${t}</h2><p class="reveal">${txt}</p></div>
      </article>`).join("")}
    </div>
    <section class="section">
      <div class="wrap">
        <div class="section-head"><div><p class="eyebrow eyebrow--accent reveal">Nos engagements</p><h2 class="reveal">Trois principes, <em>non négociables.</em></h2></div></div>
        <div class="pillars">
          <div class="pillar reveal"><b>I. — L'unique</b><h3>Une pièce, un exemplaire</h3><p>Aucun tapis n'est reproduit. Chaque pièce est numérotée et livrée avec son certificat d'authenticité.</p></div>
          <div class="pillar reveal" style="--d:.08s"><b>II. — La transparence</b><h3>Tout est écrit</h3><p>Style, origine, dimensions, matière et temps de nouage estimé figurent sur chaque fiche, avec les variations propres au fait main.</p></div>
          <div class="pillar reveal" style="--d:.16s"><b>III. — Le soin</b><h3>Jusque chez vous</h3><p>Roulé, jamais plié, scellé à la cire, livré avec suivi. Et 30 jours pour changer d'avis.</p></div>
        </div>
      </div>
    </section>
    <section class="section surface"><div class="wrap">${ecrinHTML()}</div></section>
    <section class="section--tight wrap" style="display:flex;gap:.8rem;flex-wrap:wrap;justify-content:center"><a class="btn" href="#/collections">Découvrir les collections</a><a class="btn btn--ghost" href="#/savoir-faire">Le savoir-faire</a></section>`;
  }

  /* ---------- Savoir-faire ---------- */
  function viewCraft() {
    const sample = (st) => D.rugs.find((r) => r.style === st);
    return `
    <section class="page-head wrap">
      <nav class="crumbs" aria-label="Fil d'Ariane"><a href="#/">Accueil</a><span aria-hidden="true">/</span><span>Savoir-faire</span></nav>
      <h1 class="reveal">Six gestes, <em>des mois de travail.</em></h1>
      <p class="lead reveal">Entre la toison et le tapis, il y a six étapes, toutes faites à la main. Voici comment naît un tapis berbère noué.</p>
    </section>
    <section class="wrap">
      ${STEPS.map((s, i) => `<article class="chapter" style="padding-block:clamp(2.5rem,6vw,5rem)">
        <figure class="chapter__media reveal reveal-img" style="margin:0">${ph(s[3], s[0], { ar: 1, sizes: "(max-width:860px) 100vw, 45vw" })}</figure>
        <div class="chapter__text"><span class="chapter__num reveal">${pad2(i + 1)}</span><p class="eyebrow eyebrow--accent reveal">Durée · ${s[1]}</p><h2 class="reveal">${s[0]}</h2><p class="reveal">${s[2]}</p></div>
      </article>`).join("")}
    </section>
    <section class="section surface">
      <div class="wrap">
        <div class="section-head"><div><p class="eyebrow eyebrow--accent reveal">Les styles</p><h2 class="reveal">Six écoles, <em>six paysages.</em></h2></div><p class="lead reveal">Chaque région du Maroc a sa manière de nouer. Nos collections en réunissent six.</p></div>
        <div class="styles">${Object.entries(D.styles).map(([k, s], i) => { const r = sample(k); return `<a class="style-card reveal" style="--d:${(i % 3) * 0.08}s" href="#/pieces?style=${k}" data-cursor>${shot(r, { cap: false, sizes: "(max-width:600px) 90vw, 30vw", box: .8, h: .74 })}<p class="eyebrow">${esc(s.region)}</p><h3>${s.label}</h3><p>${esc(s.desc)}</p></a>`; }).join("")}</div>
      </div>
    </section>`;
  }

  /* ---------- Sur mesure ---------- */
  function cfgEstimate() {
    const c = state.cfg, s = D.styles[c.style], a = (c.w * c.l) / 10000;
    return { a, price: Math.max(1900, Math.round(a * s.rate / 10) * 10), months: Math.max(3, Math.round(a * s.mpm2)), knots: s.kpm2 ? Math.round(a * s.kpm2 / 1000) * 1000 : 0 };
  }
  function viewBespoke() {
    const c = state.cfg;
    return `
    <section class="page-head wrap">
      <nav class="crumbs" aria-label="Fil d'Ariane"><a href="#/">Accueil</a><span aria-hidden="true">/</span><span>Sur mesure</span></nav>
      <h1 class="reveal">Composez <em>votre pièce.</em></h1>
      <p class="lead reveal">Choisissez un style, une palette et vos dimensions : l'aperçu se compose en direct. Il sert de base à notre échange : nous vous adressons ensuite un devis pour une pièce unique.</p>
    </section>
    <section class="wrap studio" style="padding-bottom:clamp(4rem,8vw,7rem)">
      <div class="studio__preview" id="preview">
        <span class="studio__note">Atelier de composition ASSIF</span>
        <canvas id="cfg-canvas" role="img" aria-label="Aperçu du tapis composé"></canvas>
        <span class="studio__dims num" id="cfg-dims"></span>
        <span class="tag tag--br" aria-hidden="true"><span class="tag__brand">ASSIF</span><span class="tag__no">Sur mesure</span><span class="tag__who">Pièce à venir</span></span>
      </div>
      <div class="studio__form">
        <fieldset class="field-group"><legend class="flabel">1 · Le style</legend><div class="opts">${Object.entries(D.styles).map(([k, s]) => `<label class="opt"><input type="radio" name="cfg-style" value="${k}" ${c.style === k ? "checked" : ""}><span>${s.label}</span></label>`).join("")}</div><p style="font-size:14px;color:var(--muted)" id="cfg-desc"></p></fieldset>
        <fieldset class="field-group"><legend class="flabel">2 · La palette</legend><div class="opts" id="cfg-pal"></div></fieldset>
        <div class="field-group"><span class="flabel">3 · Les dimensions</span>
          <div class="range"><div class="range__top"><label for="cfg-w">Largeur</label><output id="o-w" class="num"></output></div><input id="cfg-w" type="range" min="120" max="300" step="10" value="${c.w}"></div>
          <div class="range"><div class="range__top"><label for="cfg-l">Longueur</label><output id="o-l" class="num"></output></div><input id="cfg-l" type="range" min="170" max="420" step="10" value="${c.l}"></div>
        </div>
        <div style="display:flex;gap:.6rem;flex-wrap:wrap"><button class="btn btn--ghost" type="button" data-action="reseed">Autre composition</button></div>
        <div class="estimate" aria-live="polite"><div><small>Estimation</small><b class="num" id="e-price"></b></div><div><small>Temps de métier</small><b class="num" id="e-months"></b></div><div><small>Nœuds</small><b class="num" id="e-knots"></b></div></div>
        <form class="field-group" data-form="bespoke" novalidate id="bespoke-form">
          <span class="flabel">4 · Parlons-en</span>
          <div class="form-grid">
            <div class="field"><label for="b-name">Nom</label><input id="b-name" name="name" autocomplete="name" required><span class="msg"></span></div>
            <div class="field"><label for="b-email">E-mail</label><input id="b-email" name="email" type="email" autocomplete="email" required><span class="msg"></span></div>
            <div class="field full"><label for="b-msg">Votre pièce, votre intérieur (facultatif)</label><textarea id="b-msg" name="msg" placeholder="La pièce où il vivra, la lumière, les couleurs autour…"></textarea></div>
          </div>
          <label class="check"><input type="checkbox" name="ok" required><span>J'accepte d'être recontacté par l'atelier au sujet de ma demande. Aucun engagement : un acompte de 30 % ne sera demandé qu'après validation du dessin.</span></label>
          <button class="btn" type="submit">Envoyer ma demande ${I.arrow}</button>
        </form>
      </div>
    </section>`;
  }
  let cfgRAF = 0;
  function drawCfg() {
    cancelAnimationFrame(cfgRAF);
    cfgRAF = requestAnimationFrame(() => {
      const cv = $("#cfg-canvas"), box = $("#preview"); if (!cv || !box) return;
      const c = state.cfg, pal = D.palettes[c.style][c.pal] || D.palettes[c.style][0];
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const bw = box.clientWidth * .84, bh = box.clientHeight * .84;
      const { W, H } = window.Rugs.draw(cv, { style: c.style, w: c.w, l: c.l, seed: c.seed, colors: pal.c }, Math.min(900, bw * dpr), Math.min(1100, bh * dpr));
      cv.style.width = W / dpr + "px"; cv.style.height = H / dpr + "px";
      const e = cfgEstimate();
      $("#cfg-dims").textContent = `${c.w} × ${c.l} cm · ${e.a.toFixed(1).replace(".", ",")} m²`;
      $("#e-price").textContent = "≈ " + eur(e.price);
      $("#e-months").textContent = e.months + " mois";
      $("#e-knots").textContent = e.knots ? nf(e.knots) : "Tissage plat";
      $("#o-w").textContent = c.w + " cm"; $("#o-l").textContent = c.l + " cm";
      ["w", "l"].forEach((k) => { const r = $("#cfg-" + k); r.style.setProperty("--fill", ((r.value - r.min) / (r.max - r.min)) * 100 + "%"); });
    });
  }
  function renderPalettes() {
    const c = state.cfg, el = $("#cfg-pal"); if (!el) return;
    el.innerHTML = D.palettes[c.style].map((p, i) => `<label class="opt"><input type="radio" name="cfg-pal" value="${i}" ${c.pal === i ? "checked" : ""}><span><span class="swatches">${p.c.slice(0, 4).map((n) => `<i style="background:${window.Rugs.css(n)}"></i>`).join("")}</span>${p.n}</span></label>`).join("");
    $("#cfg-desc").textContent = D.styles[c.style].desc;
  }

  /* ---------- Commande ---------- */
  function viewCheckout() {
    if (!state.cart.length) return `<section class="confirm wrap"><div><p class="eyebrow eyebrow--accent">Votre sélection</p><h1 style="font-size:clamp(2.6rem,5vw,4.4rem)">Votre sélection <em>est vide.</em></h1><p class="lead">Chaque pièce n'existe qu'une fois. Prenez le temps de les regarder.</p><a class="btn" href="#/collections">Découvrir les collections</a></div></section>`;
    return `
    <section class="page-head wrap" style="padding-bottom:2rem">
      <nav class="crumbs" aria-label="Fil d'Ariane"><a href="#/">Accueil</a><span aria-hidden="true">/</span><span>Commande</span></nav>
      <h1 style="font-size:clamp(2.6rem,5vw,4.6rem)">Finaliser <em>votre commande</em></h1>
    </section>
    <section class="wrap checkout">
      <form data-form="checkout" novalidate>
        <div><h2>Vos coordonnées</h2><div class="form-grid">
          <div class="field full"><label for="c-email">E-mail</label><input id="c-email" name="email" type="email" autocomplete="email" required><span class="msg"></span></div>
          <div class="field"><label for="c-first">Prénom</label><input id="c-first" name="first" autocomplete="given-name" required><span class="msg"></span></div>
          <div class="field"><label for="c-last">Nom</label><input id="c-last" name="last" autocomplete="family-name" required><span class="msg"></span></div>
          <div class="field full"><label for="c-phone">Téléphone (pour le suivi de livraison)</label><input id="c-phone" name="phone" type="tel" autocomplete="tel" required><span class="msg"></span></div>
        </div></div>
        <div><h2>Livraison</h2><div class="form-grid">
          <div class="field full"><label for="c-addr">Adresse</label><input id="c-addr" name="addr" autocomplete="street-address" required><span class="msg"></span></div>
          <div class="field"><label for="c-zip">Code postal</label><input id="c-zip" name="zip" autocomplete="postal-code" required><span class="msg"></span></div>
          <div class="field"><label for="c-city">Ville</label><input id="c-city" name="city" autocomplete="address-level2" required><span class="msg"></span></div>
          <div class="field full"><label for="c-country">Pays</label><select id="c-country" name="country" autocomplete="country-name">${COUNTRIES.map((x) => `<option ${x === "France" ? "selected" : ""}>${x}</option>`).join("")}</select></div>
        </div>
        <div style="display:grid;gap:.6rem;margin-top:1.2rem">
          <label class="radio-card"><input type="radio" name="ship" value="home" checked><div><b>Livraison à domicile</b><small>Suivie et assurée · roulé dans sa housse, jamais plié</small></div><em id="ship-price">Offerte</em></label>
        </div></div>
        <div><h2>Paiement</h2><div style="display:grid;gap:.6rem">
          <label class="radio-card"><input type="radio" name="pay" value="card" checked><div><b>Carte bancaire</b><small>Paiement sécurisé chez notre prestataire</small></div></label>
          
          <label class="radio-card"><input type="radio" name="pay" value="wire"><div><b>Virement bancaire</b><small>Pièce réservée 7 jours à réception de la commande</small></div></label>
        </div></div>
        <label class="check"><input type="checkbox" name="cgv" required><span>J'accepte les <a href="#/cgv" target="_blank" rel="noopener">conditions générales de vente</a> et j'ai pris connaissance du délai de rétractation de 30 jours.</span></label>
                <button class="btn btn--block" type="submit">Confirmer la commande — <span id="pay-total" class="num"></span></button>
      </form>
      <aside class="summary" aria-label="Récapitulatif">
        <p class="eyebrow">Récapitulatif</p>
        ${state.cart.map((id) => lineHTML(byId[id], true)).join("")}
        <div class="totals" id="totals"></div>
        <p style="font-size:12.5px;color:var(--muted);display:flex;gap:.8rem;align-items:center">${seal(40)} Livré roulé dans sa housse ASSIF, scellée à la cire, avec son certificat d'authenticité.</p>
      </aside>
    </section>`;
  }
  function updateTotals() {
    const form = $('form[data-form="checkout"]'); if (!form) return;
    const country = form.country.value;
    const t = totals(country);
    $("#ship-price").textContent = t.ship ? eur(t.ship) : "Offerte";
    $("#totals").innerHTML = `<div><span>Sous-total</span><span class="num">${eur(t.sub)}</span></div><div class="muted"><span>Livraison</span><span>${t.ship ? eur(t.ship) : "Offerte"}</span></div><div class="grand"><span>Total</span><span class="num">${eur(t.total)}</span></div>`;
    $("#pay-total").textContent = eur(t.total);
  }

  function viewThanks() {
    const o = store.get("assif-last-order", null);
    if (!o) return `<section class="confirm wrap"><div><h1 style="font-size:clamp(2.6rem,5vw,4.4rem)">Aucune commande <em>récente.</em></h1><a class="btn" href="#/collections">Découvrir les collections</a></div></section>`;
    const many = o.names.length > 1;
    return `<section class="confirm wrap"><div>
      ${seal(110)}
      <p class="eyebrow eyebrow--accent">Commande ${esc(o.no)} confirmée</p>
      <h1 style="font-size:clamp(2.8rem,6vw,5.2rem)">Merci, ${esc(o.first)}. <em>Il arrive.</em></h1>
      <p class="lead">${o.names.map(esc).join(", ")} ${many ? "sont préparés" : "est préparé"} pour l'expédition, roulé${many ? "s" : ""} dans ${many ? "leurs housses" : "sa housse"} scellée${many ? "s" : ""} à la cire. Un e-mail de confirmation a été envoyé à ${esc(o.email)} ; vous recevrez le numéro de suivi dès l'expédition.</p>
      <p style="color:var(--muted)">Total réglé : <b class="num" style="color:var(--ink)">${eur(o.total)}</b></p>
      <div style="display:flex;gap:.7rem;flex-wrap:wrap;justify-content:center"><a class="btn" href="#/histoire">Lire notre histoire</a><a class="btn btn--ghost" href="#/">Retour à l'accueil</a></div>
    </div></section>`;
  }
  /* ---------- Pages juridiques ---------- */
  const LEGAL_PAGES = [["mentions-legales", "Mentions légales"], ["cgv", "Conditions générales de vente"], ["confidentialite", "Confidentialité et cookies"], ["livraison", "Livraison"], ["retours", "Retours et échanges"], ["retractation", "Formulaire de rétractation"]];
  function legalPage(title, key, intro, body) {
    return `<div class="wrap legal-page"><header class="page-head">
        <nav class="crumbs" aria-label="Fil d'Ariane"><a href="#/">Accueil</a><span aria-hidden="true">/</span><span>${esc(title)}</span></nav>
        <p class="eyebrow eyebrow--accent" style="margin-top:1.6rem">Informations</p><h1>${esc(title)}</h1>${intro ? `<p class="lead">${intro}</p>` : ""}<p class="legal-date">Dernière mise à jour : ${LEGAL.updated}</p></header>
      <div class="legal-layout">
        <nav class="legal-nav" aria-label="Pages légales"><ul>${LEGAL_PAGES.map((l) => `<li><a href="#/${l[0]}"${l[0] === key ? ' aria-current="page"' : ""}>${l[1]}</a></li>`).join("")}</ul></nav>
        <div class="prose legal">${body}</div>
      </div></div>`;
  }
  const SELLER_BLOCK = () => `<dl class="legal-id">
      <div><dt>Nom commercial</dt><dd>${LEGAL.brand}</dd></div>
      <div><dt>Exploitant</dt><dd>${LEGAL.owner}, micro-entreprise</dd></div>
      <div><dt>Siège</dt><dd>${LEGAL.address}</dd></div>
      <div><dt>Immatriculation</dt><dd>${LEGAL.rcs}</dd></div>
      <div><dt>SIREN</dt><dd>${LEGAL.siren}</dd></div>
      <div><dt>SIRET</dt><dd>${LEGAL.siret}</dd></div>
      <div><dt>TVA</dt><dd>${LEGAL.vat}</dd></div>
      <div><dt>E-mail</dt><dd><a href="mailto:${LEGAL.email}">${LEGAL.email}</a></dd></div>
      <div><dt>Téléphone</dt><dd><a href="tel:${LEGAL.tel}">${LEGAL.phone}</a></dd></div>
    </dl>`;
  const mail = () => `<a href="mailto:${LEGAL.email}">${LEGAL.email}</a>`;

  function viewMentions() {
    return legalPage("Mentions légales", "mentions-legales", "", `
      <h2>Éditeur du site</h2>
      <p>Le site est édité par :</p>
      ${SELLER_BLOCK()}
      <p>Fondateur, dirigeant et directeur de la publication : Ayman Bennabi.</p>
      <h2>Hébergement</h2>
      <p>${LEGAL.host}</p>
      <h2>Propriété intellectuelle</h2>
      <p>La marque ${LEGAL.brand}, son logo, son sceau, les textes, les mises en scène des pièces et la mise en page du site sont la propriété de ${LEGAL.ownerShort}. Toute reproduction, totale ou partielle, sans autorisation écrite préalable est interdite. Certaines photographies proviennent de la banque d'images Unsplash et sont utilisées conformément à sa licence.</p>
      <h2>Responsabilité</h2>
      <p>Nous veillons à l'exactitude des informations publiées, sans pouvoir garantir l'absence d'erreur. Chaque tapis étant noué à la main, de légères variations de couleur et de dimensions (± 3 %) sont normales. Les liens vers des sites tiers n'engagent pas notre responsabilité quant à leur contenu.</p>
      <h2>Données personnelles et cookies</h2>
      <p>Le traitement de vos données est décrit dans notre <a href="#/confidentialite">politique de confidentialité</a>.</p>
      <h2>Contact</h2>
      <p>Pour toute question : ${mail()} ou au ${LEGAL.phone}.</p>`);
  }

  function viewCgv() {
    return legalPage("Conditions générales de vente", "cgv", "Applicables à toute commande passée sur le site ASSIF par un consommateur.", `
      <h2>1. Vendeur</h2>
      ${SELLER_BLOCK()}
      <h2>2. Objet</h2>
      <p>Les présentes conditions régissent la vente à distance de tapis noués main, pièces uniques, proposés sur le site, ainsi que la réservation de pièces en cours de tissage et les commandes sur mesure. Toute commande vaut acceptation des conditions en vigueur au jour de la commande, que vous reconnaissez avoir lues avant de valider.</p>
      <h2>3. Produits</h2>
      <p>Chaque tapis est une pièce unique. Ses caractéristiques essentielles (style, origine, dimensions, matière, temps de nouage estimé) figurent sur sa fiche. Les photographies et mises en scène sont aussi fidèles que possible ; s'agissant d'un travail entièrement manuel, les couleurs (abrash) et les dimensions peuvent varier légèrement (± 3 %), ce qui ne constitue pas un défaut. Chaque pièce n'étant disponible qu'en un seul exemplaire, la commande est validée dans l'ordre de réception des paiements.</p>
      <h2>4. Prix</h2>
      <p>Les prix sont indiqués en euros. ${LEGAL.vat} : les prix affichés sont des prix nets, sans TVA. La livraison à domicile est offerte en Europe ; pour le reste du monde, un forfait de 240 € est indiqué avant la validation de la commande. Le prix facturé est celui affiché au moment de la commande.</p>
      <h2>5. Commande</h2>
      <p>Vous sélectionnez vos pièces, vérifiez votre sélection, indiquez vos coordonnées et votre mode de livraison, puis acceptez les présentes conditions avant de cliquer sur « Confirmer la commande ». Un e-mail de confirmation récapitulant la commande vous est ensuite adressé. Le contrat est archivé par nos soins et vous est communiqué sur simple demande.</p>
      <h2>6. Paiement</h2>
      <p>Le paiement est exigible à la commande, par carte bancaire (CB, Visa, Mastercard) via un prestataire de paiement sécurisé, ou par virement bancaire. En cas de virement, la pièce est réservée 7 jours à compter de la commande ; passé ce délai sans réception des fonds, la commande est annulée. Nous n'avons jamais accès à vos données bancaires.</p>
      <h2>7. Commandes sur mesure</h2>
      <p>Pour une commande sur mesure, un devis précisant le dessin, les dimensions, le prix et le délai estimatif vous est adressé. Un acompte de 30 % est demandé après votre validation écrite du devis ; le solde est exigible avant l'expédition. L'acompte d'une commande sur mesure n'est pas remboursable une fois la réalisation engagée, sauf manquement de notre part.</p>
      <h2>8. Livraison</h2>
      <p>Les zones, modes, délais et tarifs sont détaillés sur la page <a href="#/livraison">Livraison</a>. Sauf délai indiqué, la livraison d'une pièce disponible intervient au plus tard 30 jours après la commande. En cas de retard, vous pouvez nous enjoindre de livrer dans un délai supplémentaire raisonnable puis, à défaut, résoudre le contrat (articles L216-6 et suivants du Code de la consommation). Les risques vous sont transférés lors de la prise de possession physique du tapis.</p>
      <h2>9. Droit de rétractation</h2>
      <p>Vous disposez d'un délai de 14 jours à compter de la réception du tapis pour exercer votre droit de rétractation, sans motif ni pénalité, en nous adressant le <a href="#/retractation">formulaire de rétractation</a> ou toute déclaration dénuée d'ambiguïté. Au-delà de cette obligation légale, nous portons ce délai à 30 jours. Nous remboursons toutes les sommes versées, y compris les frais de livraison, dans les 14 jours suivant la notification, avec le même moyen de paiement ; ce remboursement peut être différé jusqu'à la réception du tapis ou de la preuve de son expédition. Le tapis doit être rendu dans son état d'origine, avec son certificat ; votre responsabilité peut être engagée en cas de dépréciation résultant de manipulations autres que celles nécessaires pour établir sa nature et ses caractéristiques.</p>
      <p>Conformément à l'article L221-28, 3° du Code de la consommation, le droit de rétractation ne peut être exercé pour les tapis confectionnés sur mesure selon vos spécifications.</p>
      <h2>10. Garanties légales</h2>
      <p>Tous nos tapis bénéficient de la garantie légale de conformité (articles L217-3 à L217-20 du Code de la consommation) et de la garantie des vices cachés (articles 1641 à 1649 du Code civil).</p>
      <div class="notice"><p>Le consommateur dispose d'un délai de deux ans à compter de la délivrance du bien pour obtenir la mise en œuvre de la garantie légale de conformité en cas d'apparition d'un défaut de conformité. Durant ce délai, le consommateur n'est tenu d'établir que l'existence du défaut de conformité et non la date d'apparition de celui-ci. La garantie légale de conformité donne au consommateur droit à la réparation ou au remplacement du bien dans un délai de trente jours suivant sa demande, sans frais et sans inconvénient majeur pour lui. Si le bien est réparé dans le cadre de la garantie légale de conformité, le consommateur bénéficie d'une extension de six mois de la garantie initiale. Le consommateur peut obtenir une réduction du prix d'achat en conservant le bien ou mettre fin au contrat en se faisant rembourser intégralement contre restitution du bien, si le vendeur refuse de réparer ou de remplacer le bien, si la réparation ou le remplacement n'intervient pas dans un délai de trente jours, s'ils occasionnent un inconvénient majeur, ou si le défaut de conformité persiste ou est si grave qu'il justifie une réduction de prix ou la résolution immédiate du contrat. Le consommateur n'est alors pas tenu de restituer le bien avant d'avoir été remboursé. Le consommateur peut suspendre le paiement de tout ou partie du prix jusqu'à ce que le vendeur ait satisfait aux obligations qui lui incombent au titre de la garantie légale de conformité. Le vendeur qui fait obstacle de mauvaise foi à la mise en œuvre de la garantie légale de conformité encourt une amende civile d'un montant maximal de 300 000 euros, qui peut être porté jusqu'à 10 % du chiffre d'affaires moyen annuel (article L241-5 du Code de la consommation). Le consommateur bénéficie également de la garantie légale des vices cachés en application des articles 1641 à 1649 du Code civil, pendant une durée de deux ans à compter de la découverte du défaut. Cette garantie donne droit à une réduction de prix si le bien est conservé ou à un remboursement intégral contre restitution du bien.</p></div>
      <h2>11. Service client et réclamations</h2>
      <p>Pour toute question ou réclamation : ${mail()}, ${LEGAL.phone}, ou par courrier à ${LEGAL.address}. Nous répondons sous 24 heures ouvrées.</p>
      <h2>12. Médiation de la consommation</h2>
      <p>En cas de litige non résolu après réclamation écrite auprès de notre service client, vous pouvez recourir gratuitement à un médiateur de la consommation, conformément aux articles L611-1 et suivants du Code de la consommation. Ses coordonnées vous sont communiquées sur simple demande à ${mail()}.</p>
      <h2>13. Données personnelles</h2>
      <p>Vos données sont traitées conformément à notre <a href="#/confidentialite">politique de confidentialité</a>.</p>
      <h2>14. Droit applicable</h2>
      <p>Les présentes conditions sont soumises au droit français. À défaut de solution amiable, le litige est porté devant la juridiction compétente selon les règles de droit commun. Si vous résidez dans un autre pays de l'Union européenne, vous conservez la protection des dispositions impératives de la loi de votre pays de résidence.</p>`);
  }

  function viewConfidentialite() {
    return legalPage("Confidentialité et cookies", "confidentialite", "Nous collectons le strict nécessaire, nous ne vendons jamais vos données.", `
      <h2>Responsable du traitement</h2>
      <p>${LEGAL.owner}, exploitant de ${LEGAL.brand}, ${LEGAL.address}. Contact : ${mail()}.</p>
      <h2>Données collectées et finalités</h2>
      <table class="spec"><thead><tr><th>Finalité</th><td><strong>Données · Base légale · Durée</strong></td></tr></thead><tbody>
        <tr><th scope="row">Traitement des commandes et du sur mesure</th><td>Identité, adresses, e-mail, téléphone, contenu de la commande · Exécution du contrat · 3 ans après le dernier achat, puis archivage</td></tr>
        <tr><th scope="row">Facturation et comptabilité</th><td>Factures et pièces comptables · Obligation légale · 10 ans</td></tr>
        <tr><th scope="row">La lettre de l'Atlas</th><td>E-mail · Consentement · Jusqu'au désabonnement, ou 3 ans sans interaction</td></tr>
        <tr><th scope="row">Prévention de la fraude au paiement</th><td>Données de transaction, traitées par le prestataire de paiement · Intérêt légitime · Durée fixée par le prestataire</td></tr>
      </tbody></table>
      <h2>Destinataires</h2>
      <p>Vos données ne sont communiquées qu'aux prestataires strictement nécessaires : transporteurs, prestataire de paiement, hébergeur du site (GitHub, Inc., États-Unis) et outil d'envoi d'e-mails. Ils agissent sur nos instructions et sont tenus à la confidentialité. Tout transfert hors de l'Union européenne est encadré par les garanties prévues par le RGPD. Aucune donnée n'est vendue ni louée.</p>
      <h2>Vos droits</h2>
      <p>Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, d'opposition et de portabilité, ainsi que du droit de retirer votre consentement à tout moment et de définir des directives sur le sort de vos données après votre décès. Pour les exercer, écrivez à ${mail()} ; nous répondons sous un mois. Vous pouvez également introduire une réclamation auprès de la CNIL (cnil.fr). Pour ne plus être démarché par téléphone, vous pouvez vous inscrire gratuitement sur la liste Bloctel (bloctel.gouv.fr).</p>
      <h2>Sécurité</h2>
      <p>Le site est servi en HTTPS. Les paiements sont traités par un prestataire certifié PCI-DSS : nous ne voyons ni ne conservons vos données de carte.</p>
      <h2>Cookies et stockage local</h2>
      <p>Le site n'utilise aucun cookie publicitaire ni de mesure d'audience. Il conserve uniquement dans votre navigateur le contenu de votre sélection, ce qui est strictement nécessaire au service que vous demandez et ne requiert donc pas de consentement. Les polices de caractères sont chargées depuis les serveurs de Google Fonts et les photographies depuis ceux d'Unsplash, qui reçoivent à cette occasion votre adresse IP.</p>
      <p>Si nous ajoutons un jour des outils de mesure d'audience ou de publicité, un bandeau vous permettra de les accepter ou de les refuser, aussi simplement l'un que l'autre.</p>`);
  }

  function viewLivraison() {
    return legalPage("Livraison", "livraison", "Votre tapis voyage roulé, jamais plié, dans sa housse scellée à la cire.", `
      <h2>Tarifs et délais</h2>
      <table class="spec"><thead><tr><th>Destination</th><td><strong>Délai · Tarif</strong></td></tr></thead><tbody>
        <tr><th scope="row">France métropolitaine</th><td>5 à 8 jours ouvrés · Offerte</td></tr>
        <tr><th scope="row">Union européenne, Suisse, Royaume-Uni</th><td>6 à 10 jours ouvrés · Offerte</td></tr>
        <tr><th scope="row">Reste du monde</th><td>8 à 15 jours ouvrés · 240 €</td></tr>
      </tbody></table>
      <p>Pour les livraisons hors Union européenne, d'éventuels droits et taxes d'importation peuvent rester à la charge du destinataire.</p>
      <h2>Préparation</h2>
      <p>Chaque pièce est contrôlée, roulée dans sa housse de coton et scellée à la cire avant son expédition. Un e-mail avec le numéro de suivi vous est envoyé dès le départ du colis.</p>
      <h2>Commandes sur mesure</h2>
      <p>Pour une commande sur mesure, le délai de réalisation indiqué dans le devis est estimatif. Nous vous tenons informé de son avancement et de sa date d'expédition.</p>
      <h2>Retard ou colis endommagé</h2>
      <p>Les délais sont indicatifs ; pour une pièce disponible, la livraison intervient au plus tard 30 jours après la commande. Si le colis arrive abîmé ou si le sceau est rompu, notez vos réserves auprès du transporteur et écrivez-nous sous 3 jours à ${mail()} avec une photo. Les tapis voyagent à nos risques jusqu'à leur remise entre vos mains.</p>
      <p>Pour un retour, consultez la page <a href="#/retours">Retours et échanges</a>.</p>`);
  }

  function viewRetours() {
    return legalPage("Retours et échanges", "retours", "Un tapis doit trouver sa place. S'il ne la trouve pas, vous avez 30 jours pour nous le renvoyer.", `
      <h2>30 jours pour changer d'avis</h2>
      <p>La loi vous accorde 14 jours à compter de la réception pour vous rétracter, sans avoir à vous justifier. Nous portons ce délai à 30 jours. Informez-nous par e-mail à ${mail()} ou à l'aide du <a href="#/retractation">formulaire de rétractation</a>, puis renvoyez le tapis dans les 14 jours suivants.</p>
      <h2>Conditions</h2>
      <ul>
        <li><strong>Pièces de la collection</strong> : dans leur état d'origine, propres, roulées et accompagnées de leur certificat.</li>
      </ul>
      <h2>Ce qui ne peut pas être retourné</h2>
      <ul>
        <li>Les tapis réalisés sur mesure selon vos spécifications de dimensions, de palette ou de dessin (article L221-28, 3° du Code de la consommation).</li>
      </ul>
      <h2>Frais et remboursement</h2>
      <p>Les frais de retour sont à votre charge, sauf défaut ou erreur de notre part. Nous vous remboursons la totalité des sommes versées, frais de livraison inclus, dans les 14 jours suivant votre demande, avec le moyen de paiement utilisé lors de l'achat. Nous pouvons différer le remboursement jusqu'à la réception du tapis.</p>
      <h2>Échange</h2>
      <p>Chaque pièce étant unique, il n'existe pas d'échange à l'identique. Vous pouvez en revanche choisir une autre pièce : nous déduisons alors le montant du tapis rendu de votre nouvel achat.</p>
      <h2>Adresse de retour</h2>
      <p>${LEGAL.brand}, service retours, ${LEGAL.address}.</p>`);
  }

  function viewRetractation() {
    return legalPage("Formulaire de rétractation", "retractation", "Complétez et renvoyez ce formulaire uniquement si vous souhaitez vous rétracter de votre commande.", `
      <div class="legal-form">
        <p>À l'attention de ${LEGAL.owner}, ${LEGAL.brand}, ${LEGAL.address}, ${mail()} :</p>
        <p>Je vous notifie par la présente ma rétractation du contrat portant sur la vente du bien ci-dessous :</p>
        <p class="fline">Commandé le : </p>
        <p class="fline">Reçu le : </p>
        <p class="fline">Numéro de commande (AS-XXXXXX) : </p>
        <p class="fline">Pièce(s) concernée(s) (nom et numéro) : </p>
        <p class="fline">Nom du consommateur : </p>
        <p class="fline">Adresse du consommateur : </p>
        <p class="fline">Signature du consommateur (uniquement en cas de notification sur papier) : </p>
        <p class="fline">Date : </p>
      </div>
      <div class="legal-ctas"><a class="btn" href="mailto:${LEGAL.email}?subject=${encodeURIComponent("Rétractation de commande")}">Envoyer par e-mail</a><button class="btn btn--ghost" type="button" data-action="print">Imprimer le formulaire</button></div>
      <p>Vous pouvez aussi nous adresser toute déclaration dénuée d'ambiguïté exprimant votre volonté de vous rétracter. Les conditions sont détaillées dans nos <a href="#/cgv">conditions générales de vente</a> et sur la page <a href="#/retours">Retours et échanges</a>.</p>`);
  }

  function viewFaq() {
    return `<section class="page-head wrap"><nav class="crumbs" aria-label="Fil d'Ariane"><a href="#/">Accueil</a><span aria-hidden="true">/</span><span>Questions fréquentes</span></nav><h1 class="reveal">Questions <em>fréquentes</em></h1><p class="lead reveal">Une autre question ? Écrivez-nous à ${mail()} ou appelez le ${LEGAL.phone}.</p></section>
      <section class="wrap" style="padding-bottom:clamp(4rem,8vw,7rem)">${faqHTML()}<div style="display:flex;justify-content:center;margin-top:3rem"><a class="btn" href="#/pieces">Voir les pièces</a></div></section>`;
  }

  function view404() {
    return `<section class="confirm wrap"><div><p class="eyebrow eyebrow--accent">Page introuvable</p><h1 style="font-size:clamp(2.6rem,5vw,4.4rem)">Ce fil <em>s'est perdu.</em></h1><a class="btn" href="#/">Retour à l'accueil</a></div></section>`;
  }

  /* =========================================================
     Validation
     ========================================================= */
  function validate(form) {
    let firstBad = null;
    $$("input[required], select[required], textarea[required]", form).forEach((el) => {
      const f = el.closest(".field"), v = el.type === "checkbox" ? el.checked : el.value.trim();
      let msg = "";
      if (!v) msg = el.type === "checkbox" ? "" : "Ce champ est requis.";
      else if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim())) msg = "Adresse e-mail invalide.";
      else if (el.type === "tel" && el.value.replace(/\D/g, "").length < 8) msg = "Numéro de téléphone invalide.";
      else if (el.type === "date" && el.min && el.value < el.min) msg = "Choisissez une date à partir de demain.";
      else if (el.type === "number" && (isNaN(+el.value) || +el.value < +el.min || +el.value > +el.max)) msg = `Entre ${el.min} et ${el.max} cm.`;
      const bad = el.type === "checkbox" ? !el.checked : !!msg;
      if (f) { f.classList.toggle("err", bad); const m = f.querySelector(".msg"); if (m) m.textContent = msg; }
      el.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad && !firstBad) firstBad = el;
    });
    if (firstBad) {
      firstBad.focus({ preventScroll: true });
      firstBad.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "center" });
      if (firstBad.type === "checkbox") toast("Merci de cocher la case de consentement.");
    }
    return !firstBad;
  }

  /* =========================================================
     Hydratation & effets
     ========================================================= */
  function markLoaded(root) { $$("img", root).forEach((im) => { if (im.complete) im.classList.add("ok"); }); }
  let io = null;
  function hydrate(root) {
    markLoaded(root);
    const els = $$(".reveal:not(.in), .reveal-img:not(.in), [data-count], .timebar", root);
    if (!("IntersectionObserver" in window) || RM) { els.forEach((e) => { e.classList.add("in"); if (e.dataset.count) countUp(e, true); }); return; }
    if (!io) io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      if (en.target.dataset.count) countUp(en.target);
      io.unobserve(en.target);
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0 });
    els.forEach((e) => io.observe(e));
  }
  function countUp(el, instant) {
    const to = +el.dataset.count;
    if (instant || to <= 1) { el.textContent = nf(to); return; }
    const t0 = performance.now(), dur = 1800;
    el.textContent = "0";
    (function tick(t) { const p = Math.min(1, Math.max(0, (t - t0) / dur)), e = 1 - Math.pow(1 - p, 4); el.textContent = nf(Math.round(to * e)); if (p < 1) requestAnimationFrame(tick); })(t0);
  }

  /* ---------- Diaporama du hero ---------- */
  function goSlide(i) {
    const slides = $$(".hero__media .ph"); if (!slides.length) return;
    state.slide = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("on", k === state.slide));
    $$(".hero__dots button").forEach((b, k) => { b.classList.remove("on"); if (k === state.slide) { void b.offsetWidth; b.classList.add("on"); } });
    const cap = $("#hero-cap"); if (cap) cap.textContent = SLIDES[state.slide][1];
    clearTimeout(state.slideTimer);
    if (!RM) state.slideTimer = setTimeout(() => goSlide(state.slide + 1), 7000);
  }

  /* ---------- Défilement ---------- */
  let lastY = 0, ticking = false;
  function onScroll() {
    const cur = $("#cursor"); if (cur) cur.classList.remove("on");
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = window.scrollY, h = $("#header"), hero = $("[data-hero]");
      const overHero = hero && y < hero.offsetHeight - 90;
      h.classList.toggle("is-over", !!overHero);
      h.classList.toggle("is-solid", !overHero && y > 10);
      const busy = !!$(".drawer.on") || h.classList.contains("mega-on");
      if (!busy) h.classList.toggle("is-hidden", y > 500 && y > lastY + 4 ? true : (y < lastY - 4 ? false : h.classList.contains("is-hidden")));
      if (y < 100) h.classList.remove("is-hidden");
      lastY = y;

      const words = $("[data-words]");
      if (words) {
        const r = words.getBoundingClientRect(), vh = window.innerHeight;
        const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
        const ws = words.children, n = Math.round(p * ws.length);
        for (let i = 0; i < ws.length; i++) ws[i].classList.toggle("on", i < n);
      }
      if (!RM) $$("[data-parallax] > .ph img, .colhero > .ph img").forEach((im) => {
        const box = im.closest("[data-parallax], .colhero"), r = box.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        im.style.transform = `translate3d(0, ${(p * -8).toFixed(2)}%, 0)`;
      });
      const steps = $$("[data-step]");
      if (steps.length && window.innerWidth > 860) {
        let cur = 0; const mid = window.innerHeight * .5;
        steps.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) cur = i; });
        steps.forEach((s, i) => s.classList.toggle("on", i === cur));
        $$(".process__visual .ph").forEach((p, i) => p.classList.toggle("on", i === cur));
        const pc = $("#pcount"); if (pc) pc.innerHTML = `${pad2(cur + 1)}<small> / ${pad2(steps.length)}</small>`;
      }
    });
  }

  /* =========================================================
     Routeur
     ========================================================= */
  function parse() {
    const raw = location.hash.replace(/^#/, "") || "/";
    const [path, qs] = raw.split("?");
    return { parts: path.split("/").filter(Boolean), q: Object.fromEntries(new URLSearchParams(qs || "")) };
  }

  function route() {
    const { parts, q } = parse(), main = $("#main"), p0 = parts[0] || "";
    closeOverlays(true); setMega(false); clearTimeout(state.slideTimer);
    let html, title = null;
    if (!p0) html = viewHome();
    else if (p0 === "collections" && !parts[1]) { html = viewCollections(); title = "Collections"; }
    else if (p0 === "collections" && colById[parts[1]]) { const c = colById[parts[1]]; html = viewCollection(c); title = `Collection ${c.name}`; }
    else if (p0 === "pieces" || p0 === "collection") { html = viewPieces(q); title = "Toutes les pièces"; }
    else if (p0 === "tapis" && byId[parts[1]]) { const r = byId[parts[1]]; html = viewProduct(r); title = `${r.name} — ${colById[r.col].name}`; }
    else if (p0 === "histoire") { html = viewStory(); title = "La Maison"; }
    else if (p0 === "savoir-faire") { html = viewCraft(); title = "Savoir-faire"; }
    else if (p0 === "sur-mesure") { html = viewBespoke(); title = "Sur mesure"; }
    else if (p0 === "commande") { html = viewCheckout(); title = "Commande"; }
    else if (p0 === "merci") { html = viewThanks(); title = "Merci"; }
    else if (p0 === "mentions-legales") { html = viewMentions(); title = "Mentions légales"; }
    else if (p0 === "cgv") { html = viewCgv(); title = "Conditions générales de vente"; }
    else if (p0 === "confidentialite") { html = viewConfidentialite(); title = "Confidentialité et cookies"; }
    else if (p0 === "livraison") { html = viewLivraison(); title = "Livraison"; }
    else if (p0 === "retours") { html = viewRetours(); title = "Retours et échanges"; }
    else if (p0 === "retractation") { html = viewRetractation(); title = "Formulaire de rétractation"; }
    else if (p0 === "faq") { html = viewFaq(); title = "Questions fréquentes"; }
    else { html = view404(); title = "Page introuvable"; }
    document.title = title ? `${title} — ASSIF` : "ASSIF — Maison de tapis du Haut Atlas";

    main.innerHTML = html;
    main.classList.remove("route-enter"); void main.offsetWidth; main.classList.add("route-enter");
    window.scrollTo(0, 0);
    const key = p0 === "collection" ? "pieces" : p0;
    $$(".nav a").forEach((a) => { if (a.getAttribute("href") === "#/" + key) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });

    if (p0 === "pieces" || p0 === "collection") {
      ["style", "tone", "size", "sort"].forEach((k) => { const s = $(`[data-filter="${k}"]`); if (s) s.value = state.filt[k]; });
      renderResults();
    }
    if (p0 === "sur-mesure") { renderPalettes(); drawCfg(); }
    if (p0 === "commande") updateTotals();
    if (!p0) goSlide(0);
    hydrate(main);
    $("#header").classList.remove("is-hidden");
    lastY = 0; onScroll();
    if (route.started) main.focus({ preventScroll: true });
    route.started = true;
  }

  /* =========================================================
     Événements
     ========================================================= */
  document.addEventListener("load", (e) => { if (e.target.tagName === "IMG") e.target.classList.add("ok"); }, true);
  document.addEventListener("error", (e) => { if (e.target.tagName === "IMG") e.target.classList.add("ok"); }, true);

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-action], [data-col], [data-view], [data-slide], [data-scroll], a[href^='#/']");
    if (!t) { if (!e.target.closest(".mega")) setMega(false); return; }
    if (t.dataset.action) e.preventDefault();
    else if (t.matches("a[href^='#/']")) {
      setMega(false);
      if (t.getAttribute("href") === location.hash || (t.getAttribute("href") === "#/" && !location.hash)) { e.preventDefault(); closeOverlays(true); window.scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }); }
      return;
    }
    if (t.dataset.slide !== undefined) { goSlide(+t.dataset.slide); return; }
    if (t.dataset.scroll) { const el = document.getElementById(t.dataset.scroll); if (el) el.scrollIntoView({ behavior: RM ? "auto" : "smooth" }); return; }
    if (t.dataset.col !== undefined && t.classList.contains("chip")) {
      state.filt.col = t.dataset.col;
      $$(".chip[data-col]").forEach((c) => c.setAttribute("aria-pressed", String(c === t)));
      renderResults(); return;
    }
    if (t.dataset.view !== undefined && t.classList.contains("thumb")) {
      const i = +t.dataset.view, main = $("#gmain");
      $$(".thumb").forEach((b) => b.setAttribute("aria-selected", String(b === t)));
      $$(":scope > .gview", main).forEach((p, k) => p.classList.toggle("on", k === i));
      main.classList.remove("zoom");
      return;
    }
    const a = t.dataset.action;
    if (a === "mega") setMega(!$("#header").classList.contains("mega-on"));
    else if (a === "cart") openOverlay($("#cart-drawer"));
    else if (a === "menu") openOverlay($("#menu-drawer"));
    else if (a === "close") closeOverlays();
    else if (a === "variant-piece") { const i = $('input[name="variant"][value="piece"]'); if (i) { i.checked = true; i.dispatchEvent(new Event("change", { bubbles: true })); } }
    else if (a === "add") addToCart(t.dataset.id);
    else if (a === "remove") removeFromCart(t.dataset.id);
    else if (a === "skip") $("#main").focus();
    else if (a === "print") window.print();
    else if (a === "reset") {
      state.filt = { col: "all", style: "all", tone: "all", size: "all", sort: "featured", weaver: null };
      $$(".chip[data-col]").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.col === "all")));
      ["style", "tone", "size", "sort"].forEach((k) => { const s = $(`[data-filter="${k}"]`); if (s) s.value = state.filt[k]; });
      renderResults();
    } else if (a === "reseed") { state.cfg.seed = (state.cfg.seed * 7 + 13) % 9973; drawCfg(); }
  });

  // méga-menu au survol (souris uniquement)
  let megaT = 0;
  document.addEventListener("mouseover", (e) => {
    if (!FINE || !e.target.closest) return;
    const h = $("#header");
    if (e.target.closest('[data-action="mega"]') || e.target.closest(".mega")) { clearTimeout(megaT); setMega(true); }
    else if (h.classList.contains("mega-on") && !e.target.closest("#header")) { clearTimeout(megaT); megaT = setTimeout(() => setMega(false), 200); }
  });

  // zoom des photos de la galerie
  document.addEventListener("click", (e) => {
    const m = e.target.closest("#gmain"); if (!m) return;
    const on = m.querySelector(":scope > .gview.on"); if (!on || !on.hasAttribute("data-zoom")) return;
    m.classList.toggle("zoom"); setOrigin(m, e);
  });
  document.addEventListener("pointermove", (e) => {
    const m = e.target.closest && e.target.closest("#gmain.zoom"); if (m) setOrigin(m, e);
    if (FINE) {
      const c = $("#cursor"), over = e.target.closest && e.target.closest("[data-cursor]");
      c.style.setProperty("--x", e.clientX + "px"); c.style.setProperty("--y", e.clientY + "px");
      c.classList.toggle("on", !!over);
    }
  }, { passive: true });
  function setOrigin(m, e) {
    const r = m.getBoundingClientRect(), im = m.querySelector(":scope > .gview.on > img");
    if (im) im.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  }
  document.documentElement.addEventListener("mouseleave", () => $("#cursor").classList.remove("on"));

  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.filter) { state.filt[t.dataset.filter] = t.value; renderResults(); }
    else if (t.name === "variant") { const id = (location.hash.match(/^#\/tapis\/([\w-]+)/) || [])[1]; if (byId[id]) setVariant(byId[id], t.value); }
    else if (t.name === "cfg-style") { state.cfg.style = t.value; state.cfg.pal = 0; renderPalettes(); drawCfg(); }
    else if (t.name === "cfg-pal") { state.cfg.pal = +t.value; drawCfg(); }
    else if (t.closest('form[data-form="checkout"]') && (t.name === "country" || t.name === "ship")) updateTotals();
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "cfg-w" || t.id === "cfg-l") { state.cfg[t.id.slice(-1)] = +t.value; drawCfg(); }
    const f = t.closest(".field.err"); if (f) { f.classList.remove("err"); const m = f.querySelector(".msg"); if (m) m.textContent = ""; }
  });

  document.addEventListener("submit", (e) => {
    const f = e.target, kind = f.dataset.form; if (!kind) return;
    e.preventDefault();
    if (kind === "news") {
      const inp = f.querySelector("input");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim())) { toast("Merci d'indiquer une adresse e-mail valide."); inp.focus(); return; }
      inp.value = ""; toast("Bienvenue. Prochaine lettre : au changement de saison."); return;
    }
    if (!validate(f)) return;
    if (kind === "quote") {
      const r = byId[f.dataset.id], name = f.name.value.trim().split(" ")[0];
      const done = document.createElement("div");
      done.className = "appt-done";
      done.innerHTML = `${seal(72)}<p class="eyebrow eyebrow--accent">Demande de devis envoyée</p><h3>Merci ${esc(name)}.</h3><p style="color:var(--muted);font-size:14.5px">Sur mesure d'après ${esc(r.name)} (${D.styles[r.style].label}), ${esc(f.qw.value)} × ${esc(f.ql.value)} cm, couleurs : ${esc(f.qpal.value.toLowerCase())}. Votre devis gratuit vous sera adressé sous 48 h à ${esc(f.email.value.trim())}.</p><button class="btn btn--ghost btn--block" type="button" data-action="variant-piece">Revenir à la pièce disponible</button>`;
      f.replaceWith(done);
      toast("Demande de devis envoyée"); return;
    }
    if (kind === "bespoke") {
      const c = state.cfg, e2 = cfgEstimate(), name = f.name.value.trim().split(" ")[0];
      f.innerHTML = `<div style="display:grid;gap:1rem;padding:1.8rem;background:var(--paper);border:1px solid var(--line)"><p class="eyebrow eyebrow--accent">Demande envoyée</p><h3>Merci ${esc(name)}, l'atelier vous écrit sous 48 h.</h3><p style="color:var(--muted);font-size:14.5px">${D.styles[c.style].label}, palette « ${esc(D.palettes[c.style][c.pal].n)} », ${c.w} × ${c.l} cm. Estimation ≈ ${eur(e2.price)}, environ ${e2.months} mois de métier. Nous vous adressons un devis détaillé.</p></div>`;
      toast("Demande envoyée à l'atelier"); return;
    }
    if (kind === "checkout") {
      const t = totals(f.country.value);
      store.set("assif-last-order", { no: "AS-" + Date.now().toString(36).toUpperCase().slice(-6), first: f.first.value.trim(), email: f.email.value.trim(), total: t.total, names: state.cart.map((id) => byId[id].name) });
      state.cart = []; saveCart(); updateBadge();
      location.hash = "#/merci";
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeOverlays(); setMega(false); const m = $("#gmain.zoom"); if (m) m.classList.remove("zoom"); }
    trap(e);
  });
  $("#scrim").addEventListener("click", () => closeOverlays());
  window.addEventListener("scroll", onScroll, { passive: true });
  let rz = 0;
  window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if ($("#cfg-canvas")) drawCfg(); onScroll(); }, 150); });
  window.addEventListener("hashchange", route);
  window.addEventListener("storage", (e) => { if (e.key === "assif-cart") { state.cart = (store.get("assif-cart", []) || []).filter((id) => byId[id]); updateBadge(); } });

  /* ---------- Intro (une fois par session) ---------- */
  function intro() {
    let seen = false;
    try { seen = sessionStorage.getItem("assif-intro") === "1"; sessionStorage.setItem("assif-intro", "1"); } catch (e) { seen = true; }
    if (seen || RM) return;
    const el = document.createElement("div");
    el.className = "intro"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<div class="intro__in">${MARK}<span>ASSIF</span><small>Maison de tapis · Haut Atlas</small></div>`;
    document.body.appendChild(el);
    setTimeout(() => el.classList.add("out"), 1700);
    setTimeout(() => el.remove(), 2900);
  }

  renderChrome();
  intro();
  route();
})();
