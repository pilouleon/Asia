/* Carnet de route — rendu de la page à partir de data.js et images.js */
(() => {
  const T = window.TRIP;
  const IMAGES = window.IMAGES || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DAY = 864e5;
  const d = (iso) => new Date(iso + "T12:00:00");
  const fmt = (iso, opt = { day: "numeric", month: "short" }) => d(iso).toLocaleDateString("fr-FR", opt).replace(".", "");
  const eur = (n) => n.toLocaleString("fr-FR").replace(/ /g, " ") + " €";
  const days = (a, b) => Math.round((d(b) - d(a)) / DAY);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const tripStart = d(T.start), tripEnd = d(T.end);
  const tripDays = days(T.start, T.end);
  const today = new Date();
  const C = T.countries;
  const countryOf = (id) => C.find((c) => c.id === id);

  /* ---------- images ---------- */
  const IMG = (k) => IMAGES[k] || [];
  // 2 photos max par lieu en round-robin, puis on complète
  function pickImgs(keys = [], max = 6) {
    const lists = keys.map((k) => IMG(k).map((i) => ({ ...i, key: k })));
    const out = [], seen = new Set();
    for (let round = 0; out.length < max && round < 4; round++) {
      for (const l of lists) {
        const i = l[round];
        if (i && !seen.has(i.src) && out.length < max && (round < 2 || out.length < 3)) { seen.add(i.src); out.push(i); }
      }
    }
    return out;
  }
  const prettyTitle = (t = "") =>
    t.replace(/[_]/g, " ").replace(/\s*\(\d{5,}\)\s*$/, "").replace(/\b(DxO|asv\d{4}-\d{2}|img\d+|IMG[_ ]?\d+)\b/gi, "").replace(/\s{2,}/g, " ").trim();

  function slideHTML(img, { eager = false, caption = true, cls = "" } = {}) {
    if (!img) return `<div class="embla__slide"><div class="shot empty">Photo à venir</div></div>`;
    const credit = [img.author, img.license].filter(Boolean).join(" · ");
    return `<div class="embla__slide ${cls}">
      <button class="shot" type="button" data-lb data-src="${esc(img.src)}" data-title="${esc(prettyTitle(img.title))}" data-credit="${esc(credit)}" data-page="${esc(img.page || "")}" aria-label="Agrandir : ${esc(prettyTitle(img.title))}">
        <img src="${esc(img.src)}" alt="${esc(prettyTitle(img.title))}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onload="this.classList.add('is-loaded')" onerror="this.closest('.embla__slide').remove()" />
        ${caption ? `<span class="shot-cap"><span>${esc(prettyTitle(img.title))}</span><small>${esc(img.author || "")}</small></span>` : ""}
      </button>
    </div>`;
  }

  function galleryHTML(imgs) {
    if (!imgs.length) return "";
    return `<div class="embla gallery ${imgs.length === 1 ? "single" : ""}" data-gallery>
      <div class="embla__viewport"><div class="embla__container">${imgs.map((i) => slideHTML(i)).join("")}</div></div>
      ${imgs.length > 1 ? `<div class="embla-ui"><div class="dots"></div><span class="counter"></span><div class="arrows">
        <button class="arrow" data-prev aria-label="Photo précédente"><i data-lucide="chevron-left"></i></button>
        <button class="arrow" data-next aria-label="Photo suivante"><i data-lucide="chevron-right"></i></button></div></div>` : ""}
    </div>`;
  }

  /* ---------- carrousels (Embla, comme shadcn/ui Carousel) ---------- */
  function initEmbla(root, { autoplay = 0, fade = false, dots, counter } = {}) {
    if (!window.EmblaCarousel || root._embla) return root._embla;
    const viewport = $(".embla__viewport", root);
    const plugins = [];
    if (autoplay && !reduced && window.EmblaCarouselAutoplay) plugins.push(EmblaCarouselAutoplay({ delay: autoplay, stopOnInteraction: false, stopOnMouseEnter: true }));
    if (fade && window.EmblaCarouselFade) plugins.push(EmblaCarouselFade());
    const api = EmblaCarousel(viewport, { loop: autoplay > 0, align: "start", containScroll: "trimSnaps", duration: fade ? 40 : 24 }, plugins);
    dots = dots || $(".dots", root);
    counter = counter || $(".counter", root);
    const prev = $("[data-prev]", root), next = $("[data-next]", root);
    prev && prev.addEventListener("click", () => api.scrollPrev());
    next && next.addEventListener("click", () => api.scrollNext());
    const build = () => {
      if (!dots) return;
      dots.innerHTML = api.scrollSnapList().map((_, i) => `<button class="dot" aria-label="Photo ${i + 1}"></button>`).join("");
      $$(".dot", dots).forEach((b, i) => b.addEventListener("click", () => api.scrollTo(i)));
    };
    const sync = () => {
      const i = api.selectedScrollSnap(), n = api.scrollSnapList().length;
      dots && $$(".dot", dots).forEach((b, j) => b.classList.toggle("is-active", j === i));
      counter && (counter.textContent = n > 1 ? `${i + 1} / ${n}` : "");
      prev && (prev.disabled = !api.canScrollPrev());
      next && (next.disabled = !api.canScrollNext());
      api.slideNodes().forEach((s, j) => s.classList.toggle("is-snapped", j === i));
      root.dispatchEvent(new CustomEvent("slide", { detail: i }));
    };
    api.on("init", () => { build(); sync(); }).on("reInit", () => { build(); sync(); }).on("select", sync);
    build(); sync();
    root._embla = api;
    return api;
  }
  // n'initialise les carrousels qu'à l'approche de l'écran
  const lazyEmbla = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { initEmbla(e.target, JSON.parse(e.target.dataset.opts || "{}")); lazyEmbla.unobserve(e.target); } });
  }, { rootMargin: "400px 0px" });

  /* ---------- HERO ---------- */
  const heroImgs = C.map((c) => ({ img: IMG(c.hero)[0], c })).filter((x) => x.img);
  $("#heroSlides").innerHTML = heroImgs.map(({ img }, i) => slideHTML(img, { eager: i === 0, caption: false })).join("");
  $("#heroRoute").innerHTML = C.map((c) => `<span>${c.flag} ${esc(c.name)}</span>`).join('<span class="sep">→</span>');
  $("#heroStats").innerHTML = [
    [C.length, "pays"], [tripDays, "jours"], ["~15,7 k€", "budget"], [T.travelers, "voyageurs"]
  ].map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join("");

  const current = C.find((c) => today >= d(c.start) && today < d(c.end));
  const cd = $("#countdown");
  if (today < tripStart) {
    const n = Math.ceil((tripStart - today) / DAY);
    cd.textContent = `Départ dans ${n} jour${n > 1 ? "s" : ""} · ${fmt(T.start, { day: "numeric", month: "long", year: "numeric" })}`;
  } else if (current) {
    cd.textContent = `Jour ${Math.floor((today - tripStart) / DAY) + 1} / ${tripDays} · en ce moment : ${current.name}`;
  } else {
    cd.textContent = `Du ${fmt(T.start)} au ${fmt(T.end)}`;
  }

  /* ---------- Marquee ---------- */
  const places = C.flatMap((c) => c.steps.filter((s) => !s.move && !s.optional).map((s) => s.title.split(/[,:]| puis | et | → /)[0].trim()));
  const mq = places.map((p) => `<span>${esc(p)}</span>`).join("");
  $("#marquee").innerHTML = mq + mq;

  /* ---------- Frise + bento ---------- */
  $("#frise").innerHTML = C.map((c) => {
    const n = days(c.start, c.end);
    return `<a href="#${c.id}" style="--d:${n};--c:${c.accent}" title="${esc(c.name)} · ${n} jours"><span>${c.code}</span><small>${n}j</small></a>`;
  }).join("") + (today >= tripStart && today <= tripEnd ? `<span class="today" style="left:${((today - tripStart) / (tripEnd - tripStart)) * 100}%"></span>` : "");
  const months = [];
  for (let m = new Date(tripStart.getFullYear(), tripStart.getMonth() + 1, 1); m < tripEnd; m.setMonth(m.getMonth() + 1)) {
    months.push(`<span style="left:${((m - tripStart) / (tripEnd - tripStart)) * 100}%">${m.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "")}</span>`);
  }
  $("#friseMonths").innerHTML = months.join("");

  $("#bento").innerHTML = C.map((c, i) => {
    const img = IMG(c.hero)[0];
    return `<li class="reveal"><a href="#${c.id}" style="--c:${c.accent}">
      ${img ? `<img src="${esc(img.src)}" alt="" loading="lazy" decoding="async" />` : ""}
      <div class="b-top"><span class="b-num">0${i + 1}</span><span class="b-dur">${esc(c.duration)}</span></div>
      ${current === c ? '<span class="badge b-now">En ce moment</span>' : ""}
      <div class="b-body">
        <div class="b-name">${c.flag} ${esc(c.name)}</div>
        <div class="b-dates">${fmt(c.start)} → ${fmt(c.end)}</div>
        <div class="b-pitch">${esc(c.pitch)}</div>
      </div></a></li>`;
  }).join("");
  $("#changes").textContent = T.changes;

  /* ---------- Saisons ---------- */
  const icons = { plane: "plane", bus: "bus", footprints: "footprints", ship: "ship" };
  $("#routeChain").innerHTML = T.route.map((r) => `<span class="hop"><i data-lucide="${icons[r.how] || "arrow-right"}"></i>${esc(r.from)} → ${esc(r.to)}</span>`).join("");
  $("#seasons").innerHTML = T.seasons.map((s) => {
    const c = countryOf(s.id);
    return `<article class="season reveal" style="--c:${c.accent}">
      <div class="season-top"><span class="season-ico"><i data-lucide="${s.icon}"></i></span><span class="season-month">${esc(s.month)}</span></div>
      <h3>${c.flag} ${esc(c.name)}</h3><p>${esc(s.text)}</p></article>`;
  }).join("");

  /* ---------- Pays ---------- */
  const stepIcon = (s) => s.icon || (s.move ? "route" : null);
  function compareHTML(id) {
    const h = T.hagiang;
    const panel = (k, o, hidden) => `<div class="tab-panel" role="tabpanel" id="${id}-${k}" ${hidden ? "hidden" : ""}>
      <div class="price"><b>${esc(o.price)}</b><span>${esc(o.per)}</span></div>
      <ul class="checks">${o.points.map((p) => `<li><i data-lucide="check"></i>${esc(p)}</li>`).join("")}</ul></div>`;
    return `<div class="compare card">
      <div class="tabs" role="tablist">
        <button class="tab" role="tab" aria-selected="true" aria-controls="${id}-rider">${esc(h.rider.label)}</button>
        <button class="tab" role="tab" aria-selected="false" aria-controls="${id}-self">${esc(h.self.label)}</button>
      </div>${panel("rider", h.rider, false)}${panel("self", h.self, true)}
      <p class="fineprint">Sans permis moto, prenez un easy rider : votre assurance ne vous couvrirait pas, et les contrôles de police sont fréquents.</p></div>`;
  }

  function factsHTML(c, cls = "") {
    const total = c.budget.days * c.budget.perDay;
    return `<div class="facts ${cls}">
      <div class="fact"><span class="k"><i data-lucide="calendar-days"></i>Dates</span><span class="v">${fmt(c.start)} → ${fmt(c.end)}</span></div>
      <div class="fact"><span class="k"><i data-lucide="hourglass"></i>Durée</span><span class="v">${days(c.start, c.end)} jours · ${esc(c.duration)}</span></div>
      <div class="fact"><span class="k"><i data-lucide="wallet"></i>Budget à deux</span><span class="v">${eur(total)} <span class="mono" style="color:var(--muted);font-size:12px">(${c.budget.perDay} €/j)</span></span></div>
      <div class="fact"><span class="k"><i data-lucide="stamp"></i>Visa</span><span class="v">${esc(c.visa)}</span></div>
      <div class="fact wide"><span class="k"><i data-lucide="cloud-sun"></i>Pourquoi maintenant</span><span class="v">${esc(c.season)}</span></div>
    </div>`;
  }

  $("#countries").innerHTML = C.map((c, ci) => {
    const heroSet = pickImgs([c.hero, ...c.steps.filter((s) => s.imgs).map((s) => s.imgs[0])], 6).filter((v, i, a) => a.findIndex((x) => x.src === v.src) === i);
    let n = 0;
    const steps = c.steps.map((s, si) => {
      const id = `${c.id}-${si}`;
      if (s.move) {
        return `<li class="step move" id="${id}"><span class="step-dot"><i data-lucide="${stepIcon(s)}" style="width:12px;height:12px"></i></span>
          <span class="move-pill"><i data-lucide="${stepIcon(s)}"></i>${esc(s.title)}</span></li>`;
      }
      n++;
      return `<li class="step reveal ${s.optional ? "optional" : ""}" id="${id}">
        <span class="step-dot">${n}</span>
        <div class="step-head">
          <span class="step-days">${esc(s.days)}</span>
          ${s.tag ? `<span class="badge"><i data-lucide="sparkles"></i>${esc(s.tag)}</span>` : ""}
          ${s.icon && s.icon !== "plane" ? `<span class="badge ghost"><i data-lucide="${s.icon}"></i>${s.icon === "bike" ? "Moto / scooter" : "Bateau"}</span>` : ""}
        </div>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.text)}</p>
        ${s.note ? `<p class="note"><i data-lucide="info"></i><span>${esc(s.note)}</span></p>` : ""}
        ${s.warn ? `<div class="warn"><i data-lucide="triangle-alert"></i><span>${esc(s.warn)}</span></div>` : ""}
        ${galleryHTML(pickImgs(s.imgs))}
        ${s.hagiang ? compareHTML(id + "-cmp") : ""}
      </li>`;
    }).join("");

    return `<section class="country" id="${c.id}" data-spy="${c.id}" data-label="${esc(c.name)}" data-flag="${c.flag}" style="--accent:${c.accent}">
      <div class="country-hero">
        <div class="embla" data-hero>
          <div class="embla__viewport"><div class="embla__container">${heroSet.map((i) => slideHTML(i, { caption: false })).join("")}</div></div>
        </div>
        <div class="hero-dots"></div>
        <div class="country-head">
          <div class="country-num">0${ci + 3} · Étape ${ci + 1} sur ${C.length}</div>
          <h2 class="country-name">${esc(c.name)}</h2>
          <div class="country-dates"><span>${fmt(c.start, { day: "numeric", month: "long" })} → ${fmt(c.end, { day: "numeric", month: "long" })}</span><span>${esc(c.duration)}</span></div>
          <p class="country-pitch">${esc(c.pitch)}</p>
        </div>
      </div>
      ${factsHTML(c, "facts-mobile")}
      <div class="wrap">
        <div class="country-body">
          <aside class="country-aside">${factsHTML(c)}</aside>
          <ol class="timeline" style="list-style:none;margin-bottom:0"><span class="beam" aria-hidden="true"></span>${steps}</ol>
        </div>
      </div>
    </section>`;
  }).join("");

  // les facts "mobile" sont cachés sur desktop via .country > .facts-mobile
  /* ---------- Budget ---------- */
  const perCountry = C.map((c) => ({ c, v: c.budget.days * c.budget.perDay }));
  const extrasTotal = T.extras.reduce((a, e) => a + e.amount, 0);
  const sumLocal = perCountry.reduce((a, x) => a + x.v, 0);
  const total = sumLocal + extrasTotal;
  const max = Math.max(...perCountry.map((x) => x.v));
  $("#bars").innerHTML = perCountry.map(({ c, v }) => `<li><a class="bar-row" href="#${c.id}" style="--c:${c.accent}">
    <span class="n">${c.flag} ${esc(c.name)}<small>${c.budget.days} j × ${c.budget.perDay} €</small></span><span class="a">${eur(v)}</span>
    <span class="bar"><span style="--w:${(v / max) * 100}%"></span></span></a></li>`).join("");
  $("#extras").innerHTML = T.extras.map((e) => `<li><span class="ico"><i data-lucide="${e.icon}"></i></span>
    <span class="t">${esc(e.label)}<span class="h">${esc(e.hint)}</span></span><span class="a">~${eur(e.amount)}</span></li>`).join("");
  const gaugeParts = [...perCountry.map(({ c, v }) => ({ label: c.name, v, color: c.accent })), { label: "Hors pays (vols, assurance, visas, activités)", v: extrasTotal, color: "#8A8170" }];
  $("#gauge").innerHTML = gaugeParts.map((p, i) => `<span style="--v:${p.v};--c:${p.color};transition-delay:${i * 80}ms" title="${esc(p.label)} · ${eur(p.v)}"></span>`).join("") +
    `<i class="cap" style="left:${(T.budgetCap / total) * 100}%"></i>`;
  $("#gaugeLegend").innerHTML = gaugeParts.map((p) => `<span><i style="--c:${p.color}"></i>${esc(p.label.split(" (")[0])}</span>`).join("");
  $("#gaugeDelta").textContent = `${eur(total)} · +${eur(total - T.budgetCap)} vs 15 000 €`;

  /* ---------- Philippines ---------- */
  const P = T.philippines;
  $("#phWindow").textContent = P.window;
  $("#phRule").textContent = P.rule;
  $("#phCost").textContent = P.cost;
  $("#phHow").innerHTML = P.how.map((h) => `<li>${esc(h)}</li>`).join("");
  $("#phTabs").innerHTML = P.regions.map((r, i) => `<button class="tab" role="tab" aria-selected="${i === 0}" aria-controls="ph-${i}">${esc(r.name)}</button>`).join("");
  $("#phPanels").innerHTML = P.regions.map((r, i) => `<div class="tab-panel" role="tabpanel" id="ph-${i}" ${i ? "hidden" : ""}>
    <p>${esc(r.places)}</p>${galleryHTML(pickImgs(r.imgs)) || '<div class="shot empty">Photos à venir</div>'}</div>`).join("");

  /* ---------- Visas (accordion) ---------- */
  $("#visaList").innerHTML = T.visas.map((v, i) => `<div class="acc-item">
    <button class="acc-trigger" aria-expanded="false" aria-controls="visa-${i}">
      <span class="f">${v.flag}</span><span class="n">${esc(v.name)}${v.alert ? `<span class="acc-alert">${esc(v.alert)}</span>` : ""}</span>
      <span class="p">${esc(v.length.split(",")[0])}</span><i data-lucide="chevron-down" class="chev"></i></button>
    <div class="acc-panel" id="visa-${i}" role="region"><div><div class="acc-body"><dl>
      <dt>Formalité</dt><dd>${esc(v.form)}</dd><dt>Durée</dt><dd>${esc(v.length)}</dd>
      <dt>Prix</dt><dd>${esc(v.price)}</dd><dt>À faire</dt><dd><strong>${esc(v.todo)}</strong></dd></dl></div></div></div></div>`).join("");
  $$(".acc-trigger").forEach((b) => b.addEventListener("click", () => {
    const item = b.closest(".acc-item"), open = !item.classList.contains("is-open");
    item.classList.toggle("is-open", open);
    b.setAttribute("aria-expanded", open);
  }));

  /* ---------- Tabs (shadcn) ---------- */
  $$(".tabs").forEach((tl) => {
    const tabs = $$(".tab", tl);
    tabs.forEach((t) => t.addEventListener("click", () => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute("aria-selected", on);
        const p = document.getElementById(x.getAttribute("aria-controls"));
        p.hidden = !on;
        if (on) { const g = $("[data-gallery]", p); if (g) { initEmbla(g); g._embla && g._embla.reInit(); } }
      });
    }));
  });

  /* ---------- Navigation : dock, rail, menu ---------- */
  const navItems = [
    { id: "apercu", label: "En bref", n: "01" },
    { id: "saisons", label: "Pourquoi cet ordre", n: "02" },
    ...C.map((c, i) => ({ id: c.id, label: c.name, flag: c.flag, accent: c.accent, n: "0" + (i + 3), c })),
    { id: "budget", label: "Budget", n: "09", icon: "wallet" },
    { id: "philippines", label: "Option Philippines", n: "10", flag: "🇵🇭" },
    { id: "visas", label: "Visas", n: "11", icon: "stamp" },
  ];
  $("#dock").innerHTML =
    `<a href="#apercu" data-nav="apercu" data-nav-group="apercu saisons" aria-label="En bref"><span class="f"><i data-lucide="compass" style="width:18px;height:18px"></i></span><span class="l">Plan</span></a>` +
    C.map((c) => `<a href="#${c.id}" data-nav="${c.id}" style="--c:${c.accent}" aria-label="${esc(c.name)}"><span class="f">${c.flag}</span><span class="l">${esc(c.name)}</span></a>`).join("") +
    `<a href="#budget" data-nav="budget" data-nav-group="budget philippines visas" aria-label="Budget et visas"><span class="f"><i data-lucide="wallet" style="width:18px;height:18px"></i></span><span class="l">Budget</span></a>`;
  $("#rail").innerHTML =
    `<a href="#apercu" data-nav="apercu" data-nav-group="apercu saisons"><span class="f"><i data-lucide="compass" style="width:16px;height:16px"></i></span><span class="l">En bref</span></a><hr />` +
    C.map((c) => `<a href="#${c.id}" data-nav="${c.id}" style="--c:${c.accent}"><span class="f">${c.flag}</span><span class="l">${esc(c.name)}</span></a>`).join("") +
    `<hr /><a href="#budget" data-nav="budget"><span class="f"><i data-lucide="wallet" style="width:16px;height:16px"></i></span><span class="l">Budget</span></a>` +
    `<a href="#philippines" data-nav="philippines" style="--c:#D49A1A"><span class="f">🇵🇭</span><span class="l">Philippines</span></a>` +
    `<a href="#visas" data-nav="visas"><span class="f"><i data-lucide="stamp" style="width:16px;height:16px"></i></span><span class="l">Visas</span></a>`;
  $("#sheetList").innerHTML = navItems.map((it) => `<li>
    <a class="sheet-link" href="#${it.id}" data-nav="${it.id}" ${it.accent ? `style="--accent:${it.accent}"` : ""}>
      <span class="n">${it.n}</span><span class="t">${it.flag ? it.flag + " " : ""}${esc(it.label)}</span>
      <span class="d">${it.c ? `${fmt(it.c.start)} → ${fmt(it.c.end)}` : ""}</span></a>
    ${it.c ? `<ul class="sheet-sub">${it.c.steps.map((s, si) => s.move ? "" : `<li><a href="#${it.c.id}-${si}">${esc(s.title.split(/[,:]| puis | → /)[0].trim())}</a></li>`).join("")}</ul>` : ""}
  </li>`).join("");

  const sheet = $("#sheet"), menuBtn = $("#menuOpen");
  const openSheet = (open) => {
    sheet.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open);
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) { const a = $(".sheet-link.is-active", sheet); a && a.scrollIntoView({ block: "center" }); }
  };
  menuBtn.addEventListener("click", () => openSheet(true));
  sheet.addEventListener("click", (e) => { if (e.target.closest("[data-close]") || e.target.closest("a")) openSheet(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) openSheet(false); });

  /* ---------- Lightbox ---------- */
  const lb = $("#lightbox");
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lb]");
    if (!b) return;
    // ne pas ouvrir si l'utilisateur vient de glisser le carrousel
    const emb = b.closest(".embla");
    if (emb && emb._dragged) return;
    $("#lbImg").src = b.dataset.src;
    $("#lbImg").alt = b.dataset.title;
    $("#lbTitle").textContent = b.dataset.title;
    const cr = $("#lbCredit");
    cr.textContent = (b.dataset.credit ? "© " + b.dataset.credit + " · " : "") + "Wikimedia Commons ↗";
    cr.href = b.dataset.page || "https://commons.wikimedia.org";
    lb.showModal();
  });
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.closest("[data-lb-close]")) lb.close(); });

  /* ---------- Icônes ---------- */
  window.lucide && lucide.createIcons();

  /* ---------- Carrousels ---------- */
  const heroRoot = $(".hero-embla");
  initEmbla(heroRoot, { autoplay: 5500, fade: true, dots: $("#heroDots") });
  $$(".country-hero").forEach((h) => {
    const e = $("[data-hero]", h);
    e.dataset.opts = JSON.stringify({ autoplay: 4500, fade: true });
    lazyEmbla.observe(e);
    // les points du hero pays
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting && e._embla) { buildDots(); io.disconnect(); } });
    const buildDots = () => {
      const api = e._embla, dots = $(".hero-dots", h);
      dots.innerHTML = api.scrollSnapList().map(() => '<button class="dot" aria-hidden="true" tabindex="-1"></button>').join("");
      $$(".dot", dots).forEach((b, i) => b.addEventListener("click", () => api.scrollTo(i)));
      const s = () => $$(".dot", dots).forEach((b, i) => b.classList.toggle("is-active", i === api.selectedScrollSnap()));
      api.on("select", s); s();
    };
    io.observe(h);
  });
  $$("[data-gallery]").forEach((g) => { if (!g.closest("[hidden]")) lazyEmbla.observe(g); });
  // éviter d'ouvrir la visionneuse après un glisser
  document.addEventListener("pointerdown", (e) => { const em = e.target.closest(".embla"); if (em) { em._dragged = false; em._x = e.clientX; } });
  document.addEventListener("pointermove", (e) => { const em = e.target.closest(".embla"); if (em && em._x != null && Math.abs(e.clientX - em._x) > 8) em._dragged = true; });

  /* ---------- Reveal + ticker ---------- */
  const revealIO = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); revealIO.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal, .budget-grid").forEach((el) => revealIO.observe(el));
  $$(".ticker").forEach((el) => {
    const to = +el.dataset.to;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (reduced) return;
      const t0 = performance.now(), dur = 1400;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 3)) / 100) * 100;
        el.textContent = v.toLocaleString("fr-FR").replace(/ /g, " ");
        p < 1 && requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(el);
  });

  /* ---------- Scroll : progression, scrollspy, faisceau timeline ---------- */
  const topbar = $("#topbar"), bar = $("#progressBar"), dock = $("#dock"), rail = $("#rail");
  const spies = $$("[data-spy]");
  const timelines = $$(".timeline");
  let active = null, ticking = false;

  function setActive(sec) {
    if (sec === active) return;
    active = sec;
    const id = sec ? sec.dataset.spy : null;
    const c = id && countryOf(id);
    $("#nowLabel").textContent = sec ? sec.dataset.label : "Carnet de route";
    $("#nowFlag").textContent = c ? c.flag : id === "philippines" ? "🇵🇭" : "🧭";
    topbar.style.setProperty("--accent", c ? c.accent : "var(--ink)");
    $$("[data-nav]").forEach((a) => {
      const on = a.dataset.nav === id || (a.dataset.navGroup || "").split(" ").includes(id);
      a.classList.toggle("is-active", !!on);
      if (on && a.parentElement === dock) {
        const r = a.getBoundingClientRect(), dr = dock.getBoundingClientRect();
        dock.scrollTo({ left: dock.scrollLeft + r.left - dr.left - dr.width / 2 + r.width / 2, behavior: reduced ? "auto" : "smooth" });
      }
    });
  }

  function onScroll() {
    ticking = false;
    const y = scrollY, vh = innerHeight, H = document.documentElement.scrollHeight - vh;
    bar.style.transform = `scaleX(${H > 0 ? y / H : 0})`;
    const onHero = y < vh - 80;
    topbar.classList.toggle("on-hero", onHero);
    rail.classList.toggle("is-hidden", onHero);
    let cur = null;
    for (const s of spies) if (s.getBoundingClientRect().top <= vh * 0.4) cur = s;
    setActive(onHero ? null : cur);
    for (const tl of timelines) {
      const r = tl.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      const p = Math.max(0, Math.min(1, (vh * 0.6 - r.top) / r.height));
      tl.firstElementChild.style.transform = `scaleY(${p})`;
      $$(".step", tl).forEach((st) => st.classList.toggle("is-seen", st.getBoundingClientRect().top < vh * 0.6));
    }
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();
  // le contenu est généré en JS : on rejoue l'ancre de l'URL une fois la page construite
  if (location.hash.length > 1) {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    t && requestAnimationFrame(() => t.scrollIntoView({ behavior: "auto" }));
  }
})();
