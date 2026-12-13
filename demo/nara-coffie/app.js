/* Karsa UMKM Engine v2: satu mesin untuk kafe, resto, bakery, salon, klinik.
   Semua isi ada di data.js. mode "order" = keranjang → WhatsApp, mode "booking" = pilih layanan → jadwal → WhatsApp. */
(function () {
  const S = window.SITE;
  const $ = (id) => document.getElementById(id);
  const MODE = S.mode || "order";
  const qs = new URLSearchParams(location.search);
  const tzId = /^Asia\/(Jakarta|Pontianak|Makassar|Jayapura)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || "");
  let lang = qs.get("lang") || localStorage.getItem("lang") || ((tzId || (navigator.language || "").startsWith("id")) ? "id" : "en");
  if (!["id", "en"].includes(lang)) lang = "id";
  const KEY = "cart_" + S.business.name;
  let cart = JSON.parse(localStorage.getItem(KEY) || "[]").filter((l) => S.products.some((p) => p.id === l.id));
  let orderType = "pickup";

  /* ---------- Teks antarmuka (bisa ditimpa lewat S.text) ---------- */
  const BASE = {
    id: {
      nav_story: "Signature", nav_menu: "Menu", nav_about: "Tentang", nav_visit: "Lokasi",
      cta_menu: "Lihat Menu", cta_wa: "Pesan via WhatsApp", scroll: "Gulir",
      add: "+ Keranjang", menu_eyebrow: "Menu kami", menu_title: "Pilih favoritmu", all: "Semua",
      about_eyebrow: "Cerita kami", about_title: "Tentang kami", about_text: "",
      testi_eyebrow: "Kata pelanggan", testi_title: "Dipercaya warga Balikpapan",
      reviews_from: "dari {n} ulasan Google", read_reviews: "Baca ulasan di Google Maps",
      visit_eyebrow: "Mampir yuk", visit_title: "Jam buka & lokasi", open_maps: "Buka di Maps",
      cart_title: "Keranjang", empty: "Keranjang masih kosong", f_name: "Nama", f_addr: "Alamat antar", f_note: "Catatan (opsional)",
      f_date: "Tanggal", f_time: "Jam", pickup: "Ambil sendiri", delivery: "Diantar", total: "Total", checkout: "Kirim pesanan via WhatsApp",
      added: "ditambahkan", need_name: "Isi nama dulu ya", need_addr: "Isi alamat antar dulu ya", need_date: "Pilih tanggal & jam dulu ya",
      wa_hello: "Halo", wa_order: "saya mau pesan:", wa_book: "saya mau booking:", wa_name: "Nama", wa_type: "Pesanan", wa_addr: "Alamat", wa_note: "Catatan",
      wa_date: "Jadwal", wa_general: "saya mau tanya.", credit: "Website oleh", rights: "Hak cipta dilindungi.",
      from: "mulai", ask: "Tanya harga", menu_note: "",
      demo_pill: "DEMO · bukan website resmi", demo_note: "Ini demo konsep buatan Karsa Studio untuk {b}, bukan website resmi. Menu, harga, dan jam buka hanya contoh. Tombol WhatsApp di demo ini terhubung ke Karsa Studio.",
      demo_tag: "[DEMO {b}]"
    },
    en: {
      nav_story: "Signature", nav_menu: "Menu", nav_about: "About", nav_visit: "Visit",
      cta_menu: "See the Menu", cta_wa: "Order on WhatsApp", scroll: "Scroll",
      add: "+ Add to cart", menu_eyebrow: "Our menu", menu_title: "Pick your favourite", all: "All",
      about_eyebrow: "Our story", about_title: "About us", about_text: "",
      testi_eyebrow: "Reviews", testi_title: "Trusted by Balikpapan locals",
      reviews_from: "from {n} Google reviews", read_reviews: "Read reviews on Google Maps",
      visit_eyebrow: "Come by", visit_title: "Hours & location", open_maps: "Open in Maps",
      cart_title: "Your cart", empty: "Your cart is empty", f_name: "Name", f_addr: "Delivery address", f_note: "Note (optional)",
      f_date: "Date", f_time: "Time", pickup: "Pick up", delivery: "Delivery", total: "Total", checkout: "Send order via WhatsApp",
      added: "added", need_name: "Please enter your name", need_addr: "Please enter a delivery address", need_date: "Please pick a date & time",
      wa_hello: "Hello", wa_order: "I'd like to order:", wa_book: "I'd like to book:", wa_name: "Name", wa_type: "Order type", wa_addr: "Address", wa_note: "Note",
      wa_date: "Schedule", wa_general: "I have a question.", credit: "Website by", rights: "All rights reserved.",
      from: "from", ask: "Ask for price", menu_note: "",
      demo_pill: "DEMO · not the official site", demo_note: "This is a concept demo by Karsa Studio for {b}, not the official website. Menu, prices and hours are examples only. WhatsApp buttons in this demo go to Karsa Studio.",
      demo_tag: "[DEMO {b}]"
    }
  };
  const BOOKING = {
    id: { cta_menu: "Lihat Layanan", cta_wa: "Booking via WhatsApp", add: "+ Pilih", menu_eyebrow: "Layanan", menu_title: "Pilih perawatanmu",
      cart_title: "Booking", empty: "Belum ada layanan dipilih", checkout: "Kirim booking via WhatsApp", total: "Estimasi", nav_menu: "Layanan" },
    en: { cta_menu: "See Services", cta_wa: "Book on WhatsApp", add: "+ Select", menu_eyebrow: "Services", menu_title: "Choose your treatment",
      cart_title: "Booking", empty: "No service selected yet", checkout: "Send booking via WhatsApp", total: "Estimate", nav_menu: "Services" }
  };
  const T = {};
  ["id", "en"].forEach((l) => (T[l] = Object.assign({}, BASE[l], MODE === "booking" ? BOOKING[l] : {}, (S.text || {})[l] || {})));
  const t = (k, vars) => { let s = T[lang][k] ?? T.id[k] ?? k; if (vars) for (const v in vars) s = s.replace("{" + v + "}", vars[v]); return s; };
  const L = (o) => (o && typeof o === "object" ? o[lang] || o.id : o || "");
  const rupiah = (n) => "Rp " + Number(n).toLocaleString("id-ID");
  const DEMO = !!S.demo;
  const waNumber = DEMO && S.demo.whatsapp ? S.demo.whatsapp : S.business.whatsapp;
  const wa = (text) => `https://wa.me/${waNumber}?text=${encodeURIComponent((DEMO ? t("demo_tag", { b: S.business.name }) + "\n" : "") + text)}`;
  const priceLabel = (p) => (!p.price ? t("ask") : (p.from ? t("from") + " " : "") + rupiah(p.price));

  /* ---------- Tema ---------- */
  const r = document.documentElement.style;
  r.setProperty("--primary", S.theme.primary);
  r.setProperty("--accent", S.theme.accent);
  r.setProperty("--cream", S.theme.cream);
  if (S.theme.ink) r.setProperty("--ink", S.theme.ink);
  document.body.classList.add("mode-" + MODE, "icon-" + (S.icon || "cup"));
  $("storyStage").classList.add("decor-" + (S.decor || "bean"));
  $("cartIcon").innerHTML = MODE === "booking"
    ? '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'
    : '<path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>';

  /* ---------- Ilustrasi SVG per jenis usaha ---------- */
  const brandLabel = (S.business.label || S.business.name.split(" ").pop()).toUpperCase();
  function txt(x, y, fill, text, max) {
    const fs = Math.min(22, Math.floor((max || 118) / (text.length * 0.78)));
    return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="${fs}" fill="${fill}">${text}</text>`;
  }
  function shade(id) {
    return `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".35" stop-color="#fff" stop-opacity=".2"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient></defs>`;
  }
  const ICONS = {
    donut: (c, l, s, g) => `
      <circle cx="100" cy="128" r="88" fill="#d99a5b"/>
      <path d="M100 48 q20 -2 34 10 q16 -4 24 14 q16 10 10 28 q10 18 -4 32 q2 20 -18 26 q-8 18 -30 14 q-16 12 -32 0 q-22 4 -30 -14 q-20 -6 -18 -26 q-14 -14 -4 -32 q-6 -18 10 -28 q8 -18 24 -14 q14 -12 34 -10 z" fill="${c}"/>
      <circle cx="100" cy="128" r="27" fill="#f6efe6"/><circle cx="100" cy="128" r="27" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="6"/>
      <g stroke-width="6" stroke-linecap="round"><path d="M62 86 l8 6" stroke="#fff"/><path d="M128 76 l-4 9" stroke="${l}"/><path d="M148 120 l-9 3" stroke="#5bc0be"/><path d="M60 150 l9 -2" stroke="#fde74c"/><path d="M84 182 l6 -7" stroke="#fff"/><path d="M134 170 l-7 -6" stroke="#fde74c"/><path d="M90 78 l9 2" stroke="#5bc0be"/></g>
      <circle cx="100" cy="128" r="88" fill="url(#${g})" opacity=".7"/>
      <rect x="38" y="228" width="124" height="40" rx="12" fill="${l}"/>${txt(100, 256, c, s, 108)}`,
    cup: (c, l, s, g) => `
      <path d="M40 70 L160 70 L146 262 Q145 272 134 272 L66 272 Q55 272 54 262 Z" fill="${c}"/>
      <path d="M44 120 L156 120 L150 205 L50 205 Z" fill="${l}"/>${txt(100, 158, c, s, 104)}
      <path d="M78 178 q6 -10 0 -18 M100 182 q6 -12 0 -22 M122 178 q6 -10 0 -18" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M40 70 L160 70 L146 262 Q145 272 134 272 L66 272 Q55 272 54 262 Z" fill="url(#${g})"/>
      <rect x="30" y="50" width="140" height="24" rx="8" fill="#f4ede4"/><path d="M48 50 Q50 30 70 28 L130 28 Q150 30 152 50 Z" fill="#ece2d6"/>`,
    bowl: (c, l, s, g) => `
      <path d="M70 92 q8 -16 0 -30 M100 86 q8 -18 0 -36 M130 92 q8 -16 0 -30" stroke="${c}" stroke-opacity=".45" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M30 150 Q100 64 170 150 Z" fill="#f6efe2"/>
      <circle cx="78" cy="128" r="9" fill="${l}"/><circle cx="116" cy="116" r="11" fill="#d94a2b"/><circle cx="136" cy="136" r="7" fill="#5f8d4e"/><circle cx="96" cy="140" r="6" fill="#5f8d4e"/>
      <path d="M18 146 L182 146 Q178 236 100 246 Q22 236 18 146 Z" fill="${c}"/>
      <path d="M30 168 L170 168 Q164 200 152 212 L48 212 Q36 200 30 168 Z" fill="${l}"/>${txt(100, 198, c, s, 116)}
      <path d="M18 146 L182 146 Q178 236 100 246 Q22 236 18 146 Z" fill="url(#${g})"/>
      <rect x="66" y="242" width="68" height="16" rx="6" fill="${c}"/><ellipse cx="100" cy="146" rx="82" ry="7" fill="#fff" fill-opacity=".25"/>`,
    cake: (c, l, s, g) => `
      <ellipse cx="100" cy="258" rx="92" ry="13" fill="#efe6da"/>
      <rect x="26" y="168" width="148" height="86" rx="14" fill="${c}"/>
      <rect x="26" y="192" width="148" height="34" fill="${l}"/>${txt(100, 216, c, s, 132)}
      <rect x="54" y="104" width="92" height="68" rx="14" fill="${c}"/>
      <path d="M54 118 Q54 104 68 104 L132 104 Q146 104 146 118 L146 128 q-8 14 -16 0 q-8 14 -16 0 q-8 14 -16 0 q-8 14 -16 0 q-8 14 -16 0 q-8 14 -12 2 Z" fill="#fff8ee"/>
      <path d="M26 182 Q26 168 40 168 L160 168 Q174 168 174 182 L174 186 q-10 14 -20 0 q-10 14 -20 0 q-10 14 -20 0 q-10 14 -20 0 q-10 14 -20 0 q-10 14 -20 0 q-10 14 -14 2 Z" fill="#fff8ee"/>
      <rect x="26" y="168" width="148" height="86" rx="14" fill="url(#${g})"/>
      <path d="M100 92 q4 -14 16 -18" stroke="#3d6b35" stroke-width="3" fill="none"/><circle cx="100" cy="94" r="12" fill="#d6283b"/><circle cx="96" cy="90" r="3" fill="#fff" fill-opacity=".6"/>`,
    beauty: (c, l, s, g) => `
      <rect x="86" y="22" width="28" height="32" rx="4" fill="${l}"/><rect x="112" y="26" width="34" height="9" rx="3" fill="${l}"/>
      <rect x="76" y="50" width="48" height="24" rx="5" fill="#2a2a2a"/>
      <rect x="44" y="72" width="112" height="196" rx="30" fill="${c}"/>
      <rect x="58" y="122" width="84" height="98" rx="12" fill="${l}"/>${txt(100, 176, c, s, 76)}
      <path d="M100 136 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4 z" fill="${c}"/><path d="M100 196 h-22 M100 196 h22" stroke="${c}" stroke-width="2"/>
      <rect x="44" y="72" width="112" height="196" rx="30" fill="url(#${g})"/>`,
    clinic: (c, l, s, g) => `
      <rect x="52" y="36" width="96" height="40" rx="9" fill="${l}"/>
      <path d="M64 42 v28 M76 42 v28 M88 42 v28 M100 42 v28 M112 42 v28 M124 42 v28 M136 42 v28" stroke="#000" stroke-opacity=".12" stroke-width="3"/>
      <rect x="42" y="72" width="116" height="196" rx="24" fill="${c}"/>
      <rect x="54" y="112" width="92" height="118" rx="12" fill="#fff"/>
      <path d="M90 128 h20 v18 h18 v20 h-18 v18 h-20 v-18 h-18 v-20 h18 z" fill="${c}"/>${txt(100, 216, c, s, 80)}
      <rect x="42" y="72" width="116" height="196" rx="24" fill="url(#${g})"/>`
  };
  function art(c, l, kind) {
    const g = "g" + Math.random().toString(36).slice(2, 8);
    return `<svg viewBox="0 0 200 280" aria-hidden="true">${shade(g)}${(ICONS[kind || S.icon] || ICONS.cup)(c, l, brandLabel, g)}</svg>`;
  }

  /* ---------- Render ---------- */
  function renderStatic() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    $("langBtn").textContent = lang === "id" ? "EN" : "ID";
    const logoTxt = S.business.short || S.business.name;
    const parts = logoTxt.split(" ");
    $("logo").innerHTML = parts.length > 1 ? `${parts.slice(0, -1).join(" ")} <span>${parts.at(-1)}</span>` : `<span>${logoTxt}</span>`;
    $("heroWord").textContent = S.business.bgWord || logoTxt;
    $("heroCity").textContent = L(S.business.eyebrow) || `${S.business.name} · ${S.business.city}`;
    const tag = L(S.business.tagline).split(",");
    $("heroTagline").innerHTML = tag.length > 1 ? `${tag[0]},<br><em>${tag.slice(1).join(",").trim()}</em>` : L(S.business.tagline);
    $("heroSub").textContent = L(S.business.sub);
    const rv = S.reviews;
    $("heroRating").innerHTML = rv ? `<b>★ ${rv.rating}</b> <span>${t("reviews_from", { n: rv.count.toLocaleString("id-ID") })}</span>` : "";
    const general = `${t("wa_hello")} ${S.business.name}, ${t("wa_general")}`;
    ["heroWa", "visitWa", "waFloat"].forEach((id) => ($(id).href = wa(general)));
    $("visitIg").hidden = !S.business.instagram;
    $("visitIg").textContent = S.business.socialLabel || "Instagram";
    $("visitIg").href = S.business.instagram || "#";
    $("visitMaps").href = S.business.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(S.business.name + " " + S.business.city)}`;
    $("address").textContent = S.business.address;
    $("hours").innerHTML = S.business.hours.map((h) => `<li><span>${L(h.day)}</span><span>${h.time}</span></li>`).join("");
    if (!$("map").src) $("map").src = `https://www.google.com/maps?q=${encodeURIComponent(S.business.mapsQuery || S.business.name + ", " + S.business.address)}&output=embed`;
    $("copyright").textContent = `© ${new Date().getFullYear()} ${S.business.name}. ${t("rights")}`;
    $("credit").href = S.credit.url;
    $("credit").innerHTML = `${t("credit")} <b>${S.credit.name}</b>`;
    $("stats").innerHTML = (S.stats || []).map((s) => `<div><b>${s.v}</b><span>${L(s.l)}</span></div>`).join("");
    $("reviewScore").innerHTML = rv ? `<div class="big">${rv.rating}</div><div class="stars">★★★★★</div><p>${t("reviews_from", { n: rv.count.toLocaleString("id-ID") })}</p><a class="btn btn-accent" target="_blank" rel="noopener" href="${S.business.mapsUrl || $("visitMaps").href}">${t("read_reviews")}</a>` : "";
    $("highlights").innerHTML = (S.highlights || []).map((h) => `<div class="testi-card"><div class="hl-ico">${h.icon || "✦"}</div><h4>${L(h.t)}</h4><p>${L(h.d)}</p></div>`).join("");
    $("menuNote").textContent = t("menu_note");
    const a = S.showcase[0], b = S.showcase[1 % S.showcase.length];
    $("heroCup").innerHTML = art(a.color, a.label, a.icon);
    $("aboutCup").innerHTML = art(b.color, b.label, b.icon);
    if (DEMO) {
      $("demoPill").hidden = false; $("demoPill").textContent = t("demo_pill");
      $("demoNote").hidden = false; $("demoNote").textContent = t("demo_note", { b: S.business.name });
    }
    $("bookWrap").hidden = MODE !== "booking";
    $("orderType").hidden = MODE === "booking" || S.delivery === false;
    renderFilters(); renderProducts(); renderStory(true); renderCart();
  }

  let activeCat = "all";
  function renderFilters() {
    const cats = [{ key: "all", label: t("all") }, ...S.categories];
    $("filters").innerHTML = cats.map((c) => `<button data-cat="${c.key}" class="${c.key === activeCat ? "active" : ""}">${L(c.label)}</button>`).join("");
  }
  function renderProducts() {
    const list = S.products.filter((p) => activeCat === "all" || p.cat === activeCat);
    $("productGrid").innerHTML = list.map((p, i) => {
      const own = S.showcase.find((s) => s.product === p.id);
      const sc = own || S.showcase[i % S.showcase.length];
      const visual = p.img ? `<img src="${p.img}" alt="${L(p.name)}" loading="lazy">` : art(sc.color, sc.label, own ? own.icon : S.icon);
      return `<div class="card">${p.best ? `<span class="badge-best">${lang === "id" ? "FAVORIT" : "BEST"}</span>` : ""}
        <div class="card-img">${visual}</div>
        <h4>${L(p.name)}</h4>${p.desc ? `<p class="card-desc">${L(p.desc)}</p>` : ""}<div class="price">${priceLabel(p)}</div>
        <button class="add" data-id="${p.id}">${t("add")}</button></div>`;
    }).join("");
  }
  $("filters").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; activeCat = b.dataset.cat; renderFilters(); renderProducts(); });
  $("productGrid").addEventListener("click", (e) => { const b = e.target.closest(".add"); if (b) addToCart(+b.dataset.id); });

  /* ---------- Story 3D scroll ---------- */
  let storyIdx = -1;
  $("story").style.height = (S.showcase.length * 100 + 20) + "vh";
  function renderStory(force) {
    const story = $("story");
    const rect = story.getBoundingClientRect();
    const total = Math.max(story.offsetHeight - window.innerHeight, 1);
    const p = Math.min(Math.max(-rect.top / total, 0), 0.9999);
    const n = S.showcase.length;
    const pos = p * n, idx = Math.floor(pos), local = pos - idx;
    const spin = Math.sin(local * Math.PI * 2) * 38, tilt = Math.sin(local * Math.PI) * 14;
    const lift = Math.sin(local * Math.PI * 2) * 18, scale = 1 - Math.sin(local * Math.PI) * 0.08;
    $("storyCup").style.transform = `translateY(${lift}px) rotateY(${spin}deg) rotateZ(${tilt}deg) scale(${scale})`;
    document.querySelectorAll(".bean").forEach((b, i) => {
      b.style.transform = `translate(${Math.sin(p * 9 + i) * 30}px, ${Math.cos(p * 7 + i) * 40}px) rotate(${p * 720 * (i % 2 ? 1 : -1)}deg)`;
    });
    if (idx !== storyIdx || force) {
      storyIdx = idx;
      const s = S.showcase[idx];
      $("storyCup").innerHTML = art(s.color, s.label, s.icon);
      $("storyWord").textContent = s.word;
      $("storyWord").style.color = s.color;
      $("storyIndex").textContent = `0${idx + 1} / 0${n}`;
      ["storyName", "storyDesc"].forEach((id) => { const el = $(id); el.classList.remove("fade"); void el.offsetWidth; el.classList.add("fade"); });
      $("storyName").textContent = L(s.name);
      $("storyDesc").textContent = L(s.desc);
      const prod = S.products.find((x) => x.id === s.product);
      $("storyPrice").textContent = prod ? priceLabel(prod) : "";
      $("storyDots").innerHTML = S.showcase.map((_, i) => `<i class="${i === idx ? "on" : ""}"></i>`).join("");
    }
  }
  $("storyAdd").addEventListener("click", () => { const s = S.showcase[Math.max(storyIdx, 0)]; addToCart(s.product || S.products[0].id); });

  /* ---------- Keranjang / booking ---------- */
  const save = () => localStorage.setItem(KEY, JSON.stringify(cart));
  const find = (id) => S.products.find((x) => x.id === id);
  function addToCart(id) {
    const line = cart.find((l) => l.id === id);
    if (MODE === "booking") { if (!line) cart.push({ id, qty: 1 }); } else line ? line.qty++ : cart.push({ id, qty: 1 });
    save(); renderCart();
    toast(`${L(find(id).name)} ${t("added")}`);
    $("cartBtn").classList.remove("bump"); void $("cartBtn").offsetWidth; $("cartBtn").classList.add("bump");
  }
  const total = () => cart.reduce((a, l) => a + (find(l.id).price || 0) * l.qty, 0);
  function renderCart() {
    $("cartCount").textContent = cart.reduce((a, l) => a + l.qty, 0);
    $("totalRow").hidden = !cart.length || total() === 0;
    if (!cart.length) { $("cartItems").innerHTML = `<p class="empty">${t("empty")}</p>`; return; }
    $("cartItems").innerHTML = cart.map((l) => {
      const p = find(l.id);
      const ctl = MODE === "booking" ? `<button class="rm" data-rm="${l.id}" aria-label="Hapus">✕</button>`
        : `<div class="qty"><button data-dec="${l.id}" aria-label="Kurangi">−</button><b>${l.qty}</b><button data-inc="${l.id}" aria-label="Tambah">+</button></div>`;
      return `<div class="line"><div class="n">${L(p.name)}<small>${priceLabel(p)}</small></div>${ctl}</div>`;
    }).join("");
    $("cartTotal").textContent = (MODE === "booking" && cart.some((l) => find(l.id).from) ? "± " : "") + rupiah(total());
  }
  $("cartItems").addEventListener("click", (e) => {
    const { inc, dec, rm } = e.target.dataset;
    if (inc) cart.find((l) => l.id === +inc).qty++;
    if (dec) { const l = cart.find((x) => x.id === +dec); l.qty--; if (l.qty <= 0) cart = cart.filter((x) => x !== l); }
    if (rm) cart = cart.filter((x) => x.id !== +rm);
    if (inc || dec || rm) { save(); renderCart(); }
  });
  $("orderType").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    orderType = b.dataset.type;
    [...$("orderType").children].forEach((x) => x.classList.toggle("active", x === b));
    $("addrWrap").hidden = orderType !== "delivery";
  });
  $("bookDate").min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  $("checkout").addEventListener("click", () => {
    if (!cart.length) return toast(t("empty"));
    const name = $("custName").value.trim(), addr = $("custAddr").value.trim(), note = $("custNote").value.trim();
    const date = $("bookDate").value, time = $("bookTime").value;
    if (!name) return toast(t("need_name"));
    if (MODE === "order" && orderType === "delivery" && !addr) return toast(t("need_addr"));
    if (MODE === "booking" && (!date || !time)) return toast(t("need_date"));
    const lines = cart.map((l) => { const p = find(l.id); return MODE === "booking" ? `• ${L(p.name)} (${priceLabel(p)})` : `• ${l.qty}x ${L(p.name)} (${rupiah(p.price * l.qty)})`; });
    const when = date && new Date(date + "T00:00").toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { weekday: "long", day: "numeric", month: "long" });
    const msg = [`${t("wa_hello")} ${S.business.name}, ${t(MODE === "booking" ? "wa_book" : "wa_order")}`, "", ...lines, "",
      total() ? `*${t("total")}: ${$("cartTotal").textContent}*` : "", "",
      `${t("wa_name")}: ${name}`,
      MODE === "booking" ? `${t("wa_date")}: ${when}, ${time}` : `${t("wa_type")}: ${t(orderType)}`,
      MODE === "order" && orderType === "delivery" ? `${t("wa_addr")}: ${addr}` : "", note ? `${t("wa_note")}: ${note}` : ""]
      .filter((x, i, a) => x !== "" || (a[i - 1] !== "" && i > 0)).join("\n");
    window.open(wa(msg.trim()), "_blank", "noopener");
  });
  const openCart = (o) => { $("drawer").classList.toggle("open", o); $("overlay").classList.toggle("show", o); document.body.classList.toggle("lock", o); };
  $("cartBtn").addEventListener("click", () => openCart(true));
  $("closeCart").addEventListener("click", () => openCart(false));
  $("overlay").addEventListener("click", () => { openCart(false); setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { openCart(false); setMenu(false); } });

  /* ---------- Menu HP/tablet ---------- */
  function setMenu(o) { $("nav").classList.toggle("menu-open", o); $("menuBtn").setAttribute("aria-expanded", o); }
  $("menuBtn").addEventListener("click", () => setMenu(!$("nav").classList.contains("menu-open")));
  $("navLinks").addEventListener("click", (e) => e.target.closest("a") && setMenu(false));

  /* ---------- Lain-lain ---------- */
  let toastTimer;
  function toast(msg) { const el = $("toast"); el.textContent = msg; el.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2200); }
  $("demoPill").addEventListener("click", () => toast(t("demo_note", { b: S.business.name })));
  $("langBtn").addEventListener("click", () => { lang = lang === "id" ? "en" : "id"; localStorage.setItem("lang", lang); renderStatic(); });
  let ticking = false;
  const onScroll = () => {
    $("nav").classList.toggle("solid", window.scrollY > 40);
    if (!ticking) { requestAnimationFrame(() => { renderStory(false); ticking = false; }); ticking = true; }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => renderStory(true));

  renderStatic();
})();
