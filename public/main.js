/* RacketHeads Kochi — shared script for index.html and gallery.html.
   Every block checks its elements exist, so each page only runs what it has. */
(() => {
  const S = window.SITE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuttle = '<svg aria-hidden="true"><use href="#shuttle"/></svg>';
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lenis = null;
  const lockScroll = (on) => { document.body.style.overflow = on ? "hidden" : ""; if (lenis) on ? lenis.stop() : lenis.start(); };

  /* ---------- Links from content.js ---------- */
  $$("[data-link]").forEach((a) => { const url = S.links[a.dataset.link]; if (url) a.href = url; });
  /* ---------- Booking status (Book Now page + home card tag) ---------- */
  const bk = S.booking || { open: false };
  const fb = S.feedback || { open: false };
  const homeTag = $("#join .book__tag");
  function applyBooking(open, ev) {
    $$(".booking__state").forEach((el) => { el.hidden = (el.dataset.state === "open") !== !!open; });
    if (homeTag) homeTag.textContent = open ? "Registration open" : "Next slots open mid-week";
    const info = $("#eventInfo");
    if (info && ev) {
      const when = ev.date ? new Date(ev.date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "";
      const left = Math.max(0, (ev.maxSlots || 0) - (ev.count || 0));
      info.textContent = [ev.name, [when, ev.time].filter(Boolean).join(", "), ev.venue,
        ev.requiresPayment === false ? "Free" : (ev.amount ? "\u20B9" + ev.amount : ""),
        ev.isFull ? "Full: waitlist open" : (ev.maxSlots ? `${left} spots left` : "")].filter(Boolean).join(" \u00B7 ");
      info.hidden = false;
    }
  }
  function applyFeedback(open) { $$("[data-fb]").forEach((el) => { el.hidden = (el.dataset.fb === "open") !== !!open; }); }
  applyBooking(!!bk.open); applyFeedback(!!fb.open);
  const reg = $("#registerLink"); if (reg && bk.registerUrl) reg.href = bk.registerUrl;
  const fbl = $("#feedbackLink"); if (fbl && fb.formUrl) fbl.href = fb.formUrl;
  // Live data from the club's own server (Next.js app). On the static preview these calls simply fail and the defaults stay.
  const getJSON = (u, ms = 6000) => {
    const ac = "AbortController" in window ? new AbortController() : null;
    const t = ac && setTimeout(() => ac.abort(), ms);
    return fetch(u, { cache: "no-store", signal: ac && ac.signal }).then((r) => (r.ok ? r.json() : null)).catch(() => null).finally(() => clearTimeout(t));
  };
  if ($(".booking__state") || homeTag) getJSON("/api/registration-status").then((d) => {
    if (d && d.success && Array.isArray(d.events)) applyBooking(d.events.length > 0, d.events[0]);
  });
  if ($("[data-fb]")) getJSON("/api/events").then((d) => {
    if (d && d.success && Array.isArray(d.events)) applyFeedback(d.events.some((e) => e.isFeedbackOpen));
  });
  // The app's own React pages (inside .rh-shell) are counted by its Tracker component already
  if (!$("[data-rh-page]")) fetch("/api/track", { method: "POST" }).catch(() => {});
  const yearEl = $("#year"); if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Home page content ---------- */
  const aboutText = $("#aboutText");
  if (aboutText) aboutText.innerHTML =
    S.about.paragraphs.map((p, i) => `<p class="reveal" style="--d:${i * 0.1}s">${esc(p)}</p>`).join("");

  const statsEl = null; // stats row removed
  if (statsEl) statsEl.innerHTML = S.stats
    .map((s, i) => `<div class="stat reveal" style="--d:${i * 0.08}s"><b data-count="${s.value}" data-suffix="${esc(s.suffix)}">0${esc(s.suffix)}</b><span>${esc(s.label)}</span></div>`)
    .join("");

  const timelineEl = $("#timeline");
  if (timelineEl) timelineEl.innerHTML = S.journey
    .map((j) => `<li class="timeline__item reveal"><span class="timeline__dot"></span>${j.date ? `<span class="timeline__date">${esc(j.date)}</span>` : ""}<h3>${esc(j.title)}</h3><p>${esc(j.text)}</p></li>`)
    .join("");

  const stepsEl = $("#steps");
  if (stepsEl) stepsEl.innerHTML = S.session
    .map((s, i) => `<article class="step reveal" style="--d:${(i % 3) * 0.08}s"><span class="step__num">0${i + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></article>`)
    .join("");
  const incEl = $("#inclusions");
  if (incEl) incEl.innerHTML = S.inclusions.map((x) => `<li>${esc(x)}</li>`).join("");

  /* ---------- Likes: shared count online (/api/likes on Vercel), your like remembered here ---------- */
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.6-9.2C.9 7.9 3 4.5 6.4 4.5c2.1 0 3.6 1.2 4.4 2.5h2.4c.8-1.3 2.3-2.5 4.4-2.5 3.4 0 5.5 3.4 4 6.8-2.1 4.6-9.6 9.2-9.6 9.2z"/></svg>';
  const likeId = (it) => (it.id || String(it.src || "").split("/").pop().replace(/\.[^.]+$/, "")).toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 40);
  const likeCounts = {};
  let liked = new Set();
  try { liked = new Set(JSON.parse(localStorage.getItem("rh-liked") || "[]")); } catch (e) {}
  const saveLiked = () => { try { localStorage.setItem("rh-liked", JSON.stringify([...liked])); } catch (e) {} };
  let likesOnline = true;
  const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k" : String(n));
  function paintLike(id) {
    const on = liked.has(id), n = Math.max(likeCounts[id] || 0, on ? 1 : 0);
    $$(`[data-like="${id}"]`).forEach((b) => {
      b.classList.toggle("is-liked", on); b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", (on ? "Unlike" : "Like") + ` (${n} likes)`);
      $(".like__n", b).textContent = fmt(n);
    });
  }
  async function loadLikes(ids) {
    ids.forEach((id) => paintLike(id));
    try {
      const r = await fetch("/api/likes?ids=" + encodeURIComponent(ids.join(",")), { cache: "no-store" });
      if (!r.ok) throw 0;
      Object.assign(likeCounts, await r.json());
    } catch (e) { likesOnline = false; }
    ids.forEach((id) => paintLike(id));
  }
  async function toggleLike(id) {
    if (!id) return;
    const on = !liked.has(id);
    on ? liked.add(id) : liked.delete(id); saveLiked();
    likeCounts[id] = Math.max(0, (likeCounts[id] || 0) + (on ? 1 : -1));
    paintLike(id);
    $$(`[data-like="${id}"]`).forEach((b) => { b.classList.remove("pop"); void b.offsetWidth; if (on) b.classList.add("pop"); });
    if (!likesOnline) return;
    try {
      const r = await fetch("/api/likes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, action: on ? "like" : "unlike" }) });
      if (r.ok) { const d = await r.json(); if (typeof d.count === "number") { likeCounts[id] = d.count; paintLike(id); } }
    } catch (e) {}
  }

  /* ---------- Preview window (Mac Quick Look style) ---------- */
  const lb = $("#lightbox"), stage = $("#lbStage");
  let items = [], cur = 0, visible = () => [];
  let vol = 1, muted = false;
  const volBox = $("#lbVol"), volRange = $("#lbVolume"), muteBtn = $("#lbMute");
  const applyVol = () => {
    const v = $("video", stage);
    if (v) { v.volume = vol; v.muted = muted || vol === 0; }
    if (muteBtn) muteBtn.classList.toggle("is-muted", muted || vol === 0);
    if (volRange) volRange.style.setProperty("--fill", (muted ? 0 : vol) * 100 + "%");
  };
  function show(i) {
    if (items[i] && items[i].link) { window.open(items[i].link, "_blank", "noopener"); return; }
    cur = i; const it = items[i];
    const v = visible(), k = v.indexOf(i);
    stage.innerHTML = it.type === "video"
      ? `<video src="${esc(it.src)}" ${it.poster ? `poster="${esc(it.poster)}"` : ""} controls autoplay playsinline></video>`
      : `<img src="${esc(it.src)}" alt="${esc(it.caption || "")}" />`;
    $("#lbTitle").textContent = it.caption || (it.type === "video" ? "Video" : "Photo");
    const lbLike = $("#lbLike"); if (lbLike) { lbLike.dataset.like = likeId(it); paintLike(lbLike.dataset.like); }
    $("#lbCount").textContent = k >= 0 ? `${k + 1} of ${v.length}` : "";
    if (volBox) volBox.hidden = it.type !== "video";
    applyVol();
    const vid = $("video", stage);
    if (vid) vid.addEventListener("volumechange", () => {
      vol = vid.volume; muted = vid.muted;
      if (volRange) volRange.value = vid.muted ? 0 : vid.volume;
      if (muteBtn) muteBtn.classList.toggle("is-muted", vid.muted || vid.volume === 0);
      if (volRange) volRange.style.setProperty("--fill", (vid.muted ? 0 : vid.volume) * 100 + "%");
    });
    lb.hidden = false; lockScroll(true);
  }
  function close() {
    const v = $("video", stage); if (v) { v.pause(); v.removeAttribute("src"); v.load(); }
    lb.hidden = true; stage.innerHTML = ""; lockScroll(false);
  }
  function step(d) { const v = visible(); if (!v.length) return; const k = v.indexOf(cur); show(v[(k + d + v.length) % v.length]); }
  if (lb) {
    $("#lbClose").onclick = close; $("#lbPrev").onclick = () => step(-1); $("#lbNext").onclick = () => step(1);
    const lbLikeBtn = $("#lbLike"); if (lbLikeBtn) lbLikeBtn.addEventListener("click", () => toggleLike(lbLikeBtn.dataset.like));
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    if (volRange) volRange.addEventListener("input", () => { vol = +volRange.value; muted = vol === 0; applyVol(); });
    if (muteBtn) muteBtn.addEventListener("click", () => { muted = !muted; if (!muted && vol === 0) { vol = .6; volRange.value = vol; } applyVol(); });
    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") close(); if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1);
    });
  }

  /* ---------- Gallery page ---------- */
  const grid = $("#grid");
  const igIdOf = (u) => { const m = String(u).match(/(?:instagram\.com|instagr\.am)\/(?:reel|reels|p|tv)\/([a-zA-Z0-9_-]+)/i); return m ? m[1] : null; };
  const ytIdOf = (u) => { const m = String(u).match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/i); return m ? m[1] : null; };
  function fromDashboard(x) {
    const url = String(x.url || ""); if (!url) return null;
    const caption = x.alt && x.alt !== "Gallery Media" ? x.alt : "";
    const id = String(x.id || url.split("/").pop());
    const ig = igIdOf(url), yt = ytIdOf(url);
    if (ig) return { id, type: "video", src: `/api/gallery/ig-thumb?id=${ig}`, link: url, ratio: 1.7778, caption };
    if (yt) return { id, type: "video", src: `https://img.youtube.com/vi/${yt}/hqdefault.jpg`, link: url, ratio: 0.5625, caption };
    return { id, type: x.type === "video" ? "video" : "photo", src: url, caption };
  }
  if (grid) {
    getJSON("/api/gallery").then((d) => {
      const live = d && d.success && Array.isArray(d.items) ? d.items.map(fromDashboard).filter(Boolean) : [];
      buildGallery(live.length ? live : S.gallery);
    });
  }
  function buildGallery(list) {
    const isPlaceholder = !list.length;
    items = isPlaceholder
      ? [260, 340, 220, 300, 380, 240].map((h, i) => ({ type: i % 3 === 1 ? "video" : "photo", ph: true, h, caption: "Coming soon" }))
      : list;
    grid.innerHTML = items.map((it, i) => {
      const badge = "";
      const cap = it.caption ? `<span class="tile__cap">${esc(it.caption)}</span>` : "";
      if (it.ph) return `<div class="tile tile--ph reveal" data-type="${it.type}" style="height:${it.h}px"><div>${shuttle}<p>${esc(it.caption)}</p></div>${badge}</div>`;
      const media = it.type === "video" && !it.link
        ? `<video src="${esc(it.src)}" ${it.poster ? `poster="${esc(it.poster)}"` : ""} muted loop playsinline preload="none"></video>`
        : `<img src="${esc(it.thumb || it.src)}" alt="${esc(it.caption || "RacketHeads Kochi moment")}" loading="lazy" decoding="async" />`;
      const id = likeId(it);
      return `<div class="tile reveal" role="button" tabindex="0" data-type="${it.type}" data-i="${i}"${it.link ? ' data-link="1"' : ""} data-id="${id}" data-ratio="${it.ratio || ""}" aria-label="Open ${esc(it.caption || it.type)}">${media}${badge}${cap}<button class="like" type="button" data-like="${id}" aria-pressed="false" aria-label="Like">${HEART}<span class="like__n">0</span></button></div>`;
    }).join("");

    const countEl = $("#galleryCount");
    if (countEl && !isPlaceholder) {
      const v = items.filter((x) => x.type === "video").length;
      countEl.textContent = `${items.length - v} photos · ${v} videos`;
    }

    $$(".tile video", grid).forEach((v) => {
      const t = v.closest(".tile");
      t.addEventListener("mouseenter", () => v.play().catch(() => {}));
      t.addEventListener("mouseleave", () => { v.pause(); v.currentTime = 0; });
    });
    const PAGE = 24;
    let filter = "all", shown = PAGE;
    const moreBtn = $("#moreBtn");
    const applyView = () => {
      let n = 0;
      $$(".tile", grid).forEach((t) => {
        const match = filter === "all" || t.dataset.type === filter;
        if (match) n++;
        t.classList.toggle("is-hidden", !match || n > shown);
      });
      if (moreBtn) moreBtn.hidden = n <= shown;
      layoutGrid();
    };
    /* Row-first layout: 3 across on computers, 2 on phones. Each next item goes into the
       shortest column, so upright and landscape photos/videos stack neatly with no gaps. */
    const allTiles = $$(".tile", grid).sort((a, b) => a.dataset.i - b.dataset.i);
    const ratioOf = (t) => {
      const r = parseFloat(t.dataset.ratio);
      if (r > 0) return r;
      const m = t.querySelector("img, video");
      const w = m && (m.naturalWidth || m.videoWidth), h = m && (m.naturalHeight || m.videoHeight);
      return w && h ? h / w : 1;
    };
    let lastCols = 0;
    function layoutGrid() {
      const cols = innerWidth >= 1024 ? 3 : innerWidth > 330 ? 2 : 1;
      lastCols = cols;
      const colEls = Array.from({ length: cols }, () => { const d = document.createElement("div"); d.className = "gcol"; return d; });
      const heights = new Array(cols).fill(0);
      const hold = document.createDocumentFragment();
      allTiles.forEach((t) => {
        if (t.classList.contains("is-hidden")) { hold.appendChild(t); return; }
        const k = heights.indexOf(Math.min(...heights));
        colEls[k].appendChild(t); heights[k] += ratioOf(t);
      });
      grid.replaceChildren(...colEls, hold);
    }
    let gt; addEventListener("resize", () => { clearTimeout(gt); gt = setTimeout(() => { const c = innerWidth >= 1024 ? 3 : innerWidth > 330 ? 2 : 1; if (c !== lastCols) layoutGrid(); }, 150); });
    // items without a recorded shape: re-arrange once their real size is known
    allTiles.filter((t) => !(parseFloat(t.dataset.ratio) > 0)).forEach((t) => {
      const m = t.querySelector("img, video"); if (!m) return;
      m.addEventListener(m.tagName === "IMG" ? "load" : "loadedmetadata", () => layoutGrid(), { once: true });
      if (m.tagName === "VIDEO") m.preload = "metadata";
    });
    $$(".filter").forEach((btn) => btn.addEventListener("click", () => {
      $$(".filter").forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-selected", b === btn); });
      filter = btn.dataset.filter; shown = PAGE; applyView();
    }));
    if (moreBtn) moreBtn.addEventListener("click", () => { shown += PAGE; applyView(); });
    applyView();
    visible = () => $$(".tile:not(.is-hidden):not(.tile--ph):not([data-link])", grid).map((t) => +t.dataset.i).sort((a, b) => a - b);
    if (!isPlaceholder && lb) {
      grid.addEventListener("click", (e) => {
        const lk = e.target.closest(".like");
        if (lk) { e.stopPropagation(); toggleLike(lk.dataset.like); return; }
        const t = e.target.closest(".tile"); if (t) show(+t.dataset.i);
      });
      grid.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("tile")) { e.preventDefault(); show(+e.target.dataset.i); }
      });
      loadLikes(items.map(likeId));
    }
    // tiles arrive after the page's fade-in watcher started, so register them with it
    $$(".reveal", grid).forEach((el) => (typeof io !== "undefined" ? io.observe(el) : el.classList.add("is-in")));
  }

  /* ---------- Hero background video ---------- */
  const hv = $("#heroVideo");
  if (hv) {
    const saveData = navigator.connection && navigator.connection.saveData;
    if (!(reduce || saveData)) {
      hv.src = matchMedia("(max-width: 760px)").matches ? hv.dataset.srcMobile : hv.dataset.srcDesktop;
      hv.addEventListener("canplay", () => hv.classList.add("is-ready"), { once: true });
      hv.play().catch(() => {});
    }
  }

  /* ---------- Share ---------- */
  const toast = $("#toast"), shareBtn = $("#shareBtn");
  if (shareBtn) shareBtn.addEventListener("click", async () => {
    const data = { title: "RacketHeads Kochi", text: "A Badminton Community — Play, Compete, Connect.", url: location.href.split("#")[0] };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(data.url);
      toast.textContent = "Link copied!";
    } catch (e) { if (e && e.name === "AbortError") return; toast.textContent = "Copy the link from the address bar"; }
    toast.classList.add("is-on"); setTimeout(() => toast.classList.toggle("is-on", false), 1800);
  });

  /* ---------- Scroll reveal + counters ---------- */
  function count(el) {
    const end = +el.dataset.count, suf = el.dataset.suffix, t0 = performance.now(), dur = 1400;
    const tick = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(end * e) + suf; if (p < 1) requestAnimationFrame(tick); };
    reduce ? (el.textContent = end + suf) : requestAnimationFrame(tick);
  }
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("is-in");
    const c = en.target.querySelector("[data-count]"); if (c) count(c);
    io.unobserve(en.target);
  }), { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- Smooth vertical scrolling (Lenis) ---------- */
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const nav = $("#nav");
  // the bar only covers content when it is pinned (fixed); now it scrolls away, so no offset
  const navH = () => (getComputedStyle(nav).position === "fixed" ? nav.offsetHeight : 0);
  const smoothTo = (target, instant) => {
    const off = target === 0 ? 0 : -navH() + 1;
    if (lenis) lenis.scrollTo(target, { offset: off, duration: instant ? 0 : 1.4, immediate: !!instant });
    else window.scrollTo({ top: target === 0 ? 0 : target.getBoundingClientRect().top + scrollY + off, behavior: reduce || instant ? "auto" : "smooth" });
  };
  // Links to this same page (e.g. "index.html#about" while on index.html) glide instead of reloading
  const pageKey = (path) => path.replace(/index\.html$/, "");
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || a.target === "_blank") return;
    const url = new URL(a.getAttribute("href"), location.href);
    if (url.origin !== location.origin || pageKey(url.pathname) !== pageKey(location.pathname)) return;
    const target = !url.hash || url.hash === "#top" ? 0 : document.querySelector(url.hash);
    if (target === null) return;
    e.preventDefault();
    smoothTo(target);
    // keep the address clean (no #section), so a refresh starts at the top
  });
  // A refresh always starts at the top of the page (no jumping back to where you were)
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const cleanUrl = () => history.replaceState(null, "", location.pathname + location.search);
  // Arriving from the other page with a #section (e.g. Gallery → Itinerary): land there once,
  // then drop the #section from the address so refreshing doesn't jump back to it
  const arrival = location.hash && location.hash.length > 1 ? document.querySelector(location.hash) : null;
  if (arrival) {
    const land = () => {
      const top = Math.max(0, arrival.getBoundingClientRect().top + scrollY - navH() + 1);
      window.scrollTo({ top, behavior: "instant" });
      if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
    };
    requestAnimationFrame(land);
    addEventListener("load", () => setTimeout(() => { land(); cleanUrl(); }, 80));
  } else {
    if (location.hash) cleanUrl();
    window.scrollTo(0, 0);
  }

  /* ---------- Nav: glass after the hero ---------- */
  const heroEl = $("#hero");
  const navState = () => nav.classList.toggle("is-scrolled", scrollY > (heroEl ? heroEl.offsetHeight - nav.offsetHeight - 10 : 10));
  addEventListener("scroll", navState, { passive: true }); navState();

  /* ---------- Nav: highlight where you are ---------- */
  const navLinks = $$(".nav__links a");
  const norm = (h) => { try { const u = new URL(h, location.href); return u.pathname.replace(/index\.html$/, "").replace(/\.html$/, "") + u.hash; } catch (e) { return ""; } };
  const setCurrent = (href) => navLinks.forEach((a) => {
    const on = !!href && norm(a.getAttribute("href")) === norm(href);
    a.classList.toggle("is-current", on);
    if (on) a.setAttribute("aria-current", "page"); else a.toggleAttribute("aria-current", false);
  });
  // page type: <body data-page> on the static pages, or a [data-rh-page] wrapper inside the club app
  const pageType = document.body.dataset.page || ($("[data-rh-page]") || { dataset: {} }).dataset.rhPage || "";
  if (pageType === "feedback") setCurrent("feedback.html");
  else if (pageType === "legal" || pageType === "book") setCurrent("");
  else if ($("#grid")) setCurrent("gallery.html");
  else {
    const watch = [["#session", "index.html#session"], ["#join", "index.html#join"]]
      .map(([sel, href]) => [$(sel), href]).filter(([el]) => el);
    const pickCurrent = () => {
      const line = navH() + innerHeight * 0.35;
      let href = "index.html";
      watch.forEach(([el, h]) => { const r = el.getBoundingClientRect(); if (r.top <= line && r.bottom > line) href = h; });
      setCurrent(href);
    };
    addEventListener("scroll", pickCurrent, { passive: true }); pickCurrent();
  }

  /* ---------- Footer: description ends level with the email card ---------- */
  const fBrand = $(".footer__brand"), fConnect = $(".footer__connect");
  if (fBrand && fConnect) {
    const paras = $$(":scope > p", fBrand);
    const fit = () => {
      paras.forEach((p) => { p.style.fontSize = ""; });
      // only when the footer shows columns side by side
      if (getComputedStyle($(".footer__inner")).gridTemplateColumns.split(" ").length < 3) return;
      const target = $$(".fcard", fConnect).pop().getBoundingClientRect().bottom;
      const bottom = () => paras[paras.length - 1].getBoundingClientRect().bottom;
      let lo = 12, hi = 19; // px range for the text size
      for (let i = 0; i < 12; i++) {
        const mid = (lo + hi) / 2;
        paras.forEach((p) => { p.style.fontSize = mid + "px"; });
        if (bottom() > target) hi = mid; else lo = mid;
      }
      paras.forEach((p) => { p.style.fontSize = lo + "px"; });
    };
    let ft; addEventListener("resize", () => { clearTimeout(ft); ft = setTimeout(fit, 120); });
    if (document.fonts) document.fonts.ready.then(fit);
    addEventListener("load", fit);
    fit();
  }

  /* ---------- Session phases: swipe / arrow carousel ---------- */
  const hs = $("#hscroll");
  if (hs) {
    const hview = $("#hview"), hbar = $("#hbar"), prev = $("#hPrev"), next = $("#hNext");
    const stepW = () => { const c = $(".step", hview); return c ? c.getBoundingClientRect().width + 18 : 300; };
    const update = () => {
      hs.style.setProperty("--vw", document.documentElement.clientWidth + "px");
      const max = hview.scrollWidth - hview.clientWidth;
      hs.classList.toggle("is-static", max <= 2);
      hbar.style.transform = `scaleX(${max > 0 ? Math.min(1, hview.scrollLeft / max) : 1})`;
      prev.disabled = hview.scrollLeft <= 2;
      next.disabled = hview.scrollLeft >= max - 2;
    };
    prev.addEventListener("click", () => hview.scrollBy({ left: -stepW(), behavior: reduce ? "auto" : "smooth" }));
    next.addEventListener("click", () => hview.scrollBy({ left: stepW(), behavior: reduce ? "auto" : "smooth" }));
    hview.addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
    if (document.fonts) document.fonts.ready.then(update);
    addEventListener("load", update);
  }
})();
