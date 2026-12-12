/* Karsa UMKM Template: logika website (tidak perlu diubah per klien) */
(function () {
  const S = window.SITE;
  const $ = (id) => document.getElementById(id);
  let lang = localStorage.getItem("lang") || ((/^Asia\/(Jakarta|Pontianak|Makassar|Jayapura)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || "") || (navigator.language || "").startsWith("id")) ? "id" : "en");
  let cart = JSON.parse(localStorage.getItem("cart_" + S.business.name) || "[]");
  let orderType = "pickup";

  /* ---------- Teks antarmuka (dua bahasa) ---------- */
  const T = {
    id: {
      nav_story: "Signature", nav_menu: "Menu", nav_about: "Tentang", nav_visit: "Lokasi",
      cta_menu: "Lihat Menu", cta_wa: "Pesan via WhatsApp", scroll: "Gulir",
      add: "+ Keranjang", menu_eyebrow: "Menu kami", menu_title: "Pilih favoritmu", all: "Semua",
      about_eyebrow: "Cerita kami", about_title: "Dari biji lokal, untuk kota kita",
      about_text: "Kami percaya kopi terbaik datang dari proses yang jujur: biji pilihan petani lokal, diseduh pelan, dan disajikan dengan hati. Tempat nongkrong, kerja, dan pulang setelah hari yang panjang.",
      stat_rating: "Rating pelanggan", stat_cups: "Gelas tersaji", stat_local: "Bahan lokal",
      testi_eyebrow: "Kata mereka", testi_title: "Pelanggan setia",
      visit_eyebrow: "Mampir yuk", visit_title: "Jam buka & lokasi",
      cart_title: "Keranjang", empty: "Keranjang masih kosong ☕", f_name: "Nama", f_addr: "Alamat antar", f_note: "Catatan (opsional)",
      pickup: "Ambil sendiri", delivery: "Diantar", total: "Total", checkout: "Kirim pesanan via WhatsApp",
      added: "ditambahkan ke keranjang", need_name: "Isi nama dulu ya", need_addr: "Isi alamat antar dulu ya",
      wa_hello: "Halo", wa_order: "saya mau pesan:", wa_name: "Nama", wa_type: "Pesanan", wa_addr: "Alamat", wa_note: "Catatan",
      wa_general: "saya mau tanya tentang menu.", credit: "Website oleh", rights: "Hak cipta dilindungi."
    },
    en: {
      nav_story: "Signature", nav_menu: "Menu", nav_about: "About", nav_visit: "Visit",
      cta_menu: "See the Menu", cta_wa: "Order on WhatsApp", scroll: "Scroll",
      add: "+ Add to cart", menu_eyebrow: "Our menu", menu_title: "Pick your favourite", all: "All",
      about_eyebrow: "Our story", about_title: "Local beans, for our city",
      about_text: "We believe great coffee comes from an honest process: beans from local farmers, brewed slowly and served with heart. A place to hang out, work, and unwind after a long day.",
      stat_rating: "Customer rating", stat_cups: "Cups served", stat_local: "Local ingredients",
      testi_eyebrow: "Reviews", testi_title: "Loved by locals",
      visit_eyebrow: "Come by", visit_title: "Hours & location",
      cart_title: "Your cart", empty: "Your cart is empty ☕", f_name: "Name", f_addr: "Delivery address", f_note: "Note (optional)",
      pickup: "Pick up", delivery: "Delivery", total: "Total", checkout: "Send order via WhatsApp",
      added: "added to cart", need_name: "Please enter your name", need_addr: "Please enter a delivery address",
      wa_hello: "Hello", wa_order: "I'd like to order:", wa_name: "Name", wa_type: "Order type", wa_addr: "Address", wa_note: "Note",
      wa_general: "I have a question about the menu.", credit: "Website by", rights: "All rights reserved."
    }
  };
  const t = (k) => T[lang][k] || k;
  const L = (o) => (o && typeof o === "object" ? o[lang] || o.id : o);
  const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");
  const wa = (text) => `https://wa.me/${S.business.whatsapp}?text=${encodeURIComponent(text)}`;

  /* ---------- Tema dari data.js ---------- */
  const r = document.documentElement.style;
  r.setProperty("--primary", S.theme.primary);
  r.setProperty("--accent", S.theme.accent);
  r.setProperty("--cream", S.theme.cream);

  /* ---------- Gelas SVG (dipakai di hero, story, menu) ---------- */
  function cupSVG(cup, label, text) {
    const id = "g" + Math.random().toString(36).slice(2, 8);
    return `<svg viewBox="0 0 200 280" aria-hidden="true">
      <defs>
        <linearGradient id="${id}" x1="0" x2="1">
          <stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".35" stop-color="#fff" stop-opacity=".18"/>
          <stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/>
        </linearGradient>
      </defs>
      <path d="M40 70 L160 70 L146 262 Q145 272 134 272 L66 272 Q55 272 54 262 Z" fill="${cup}"/>
      <path d="M44 120 L156 120 L150 205 L50 205 Z" fill="${label}"/>
      <text x="100" y="158" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="22" fill="${cup}">${text}</text>
      <path d="M78 178 q6 -10 0 -18 M100 182 q6 -12 0 -22 M122 178 q6 -10 0 -18" stroke="${cup}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M40 70 L160 70 L146 262 Q145 272 134 272 L66 272 Q55 272 54 262 Z" fill="url(#${id})"/>
      <rect x="30" y="50" width="140" height="24" rx="8" fill="#f4ede4"/>
      <path d="M48 50 Q50 30 70 28 L130 28 Q150 30 152 50 Z" fill="#ece2d6"/>
      <rect x="30" y="50" width="140" height="24" rx="8" fill="url(#${id})" opacity=".6"/>
    </svg>`;
  }
  const brandShort = S.business.name.split(" ").pop().toUpperCase();

  /* ---------- Render konten ---------- */
  function renderStatic() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    $("langBtn").textContent = lang === "id" ? "EN" : "ID";
    const parts = S.business.name.split(" ");
    $("logo").innerHTML = parts.length > 1 ? `${parts.slice(0, -1).join(" ")} <span>${parts.at(-1)}</span>` : S.business.name;
    $("heroWord").textContent = S.business.name;
    $("heroCity").textContent = `${S.business.name} · ${S.business.city}`;
    const tag = L(S.business.tagline).split(",");
    $("heroTagline").innerHTML = tag.length > 1 ? `${tag[0]},<br><em>${tag.slice(1).join(",").trim()}</em>` : L(S.business.tagline);
    const general = `${t("wa_hello")} ${S.business.name}, ${t("wa_general")}`;
    ["heroWa", "visitWa", "waFloat"].forEach((id) => ($(id).href = wa(general)));
    $("visitIg").href = S.business.instagram;
    $("address").textContent = S.business.address;
    $("hours").innerHTML = S.business.hours.map((h) => `<li><span>${L(h.day)}</span><span>${h.time}</span></li>`).join("");
    if (!$("map").src) $("map").src = S.business.mapsEmbed;
    $("copyright").textContent = `© ${new Date().getFullYear()} ${S.business.name}. ${t("rights")}`;
    $("credit").href = S.credit.url;
    $("credit").innerHTML = `${t("credit")} <b>${S.credit.name}</b>`;
    $("testiGrid").innerHTML = S.testimonials.map((x) => `<div class="testi-card"><div class="stars">★★★★★</div><p>“${L(x.text)}”</p><span>${x.name}</span></div>`).join("");
    const first = S.showcase[0];
    $("heroCup").innerHTML = cupSVG(first.cup, first.label, brandShort);
    $("aboutCup").innerHTML = cupSVG(S.showcase[1 % S.showcase.length].cup, S.showcase[1 % S.showcase.length].label, brandShort);
    renderFilters(); renderProducts(); renderStory(true); renderCart();
  }

  /* ---------- Menu & filter ---------- */
  let activeCat = "all";
  function renderFilters() {
    const cats = [{ key: "all", label: { id: t("all"), en: t("all") } }, ...S.categories];
    $("filters").innerHTML = cats.map((c) => `<button data-cat="${c.key}" class="${c.key === activeCat ? "active" : ""}">${L(c.label)}</button>`).join("");
  }
  function renderProducts() {
    const list = S.products.filter((p) => activeCat === "all" || p.cat === activeCat);
    $("productGrid").innerHTML = list.map((p, i) => {
      const sc = S.showcase[i % S.showcase.length];
      const visual = p.img ? `<img src="${p.img}" alt="${L(p.name)}" loading="lazy">` : cupSVG(sc.cup, sc.label, brandShort);
      return `<div class="card">${p.best ? `<span class="badge-best">BEST</span>` : ""}
        <div class="card-img">${visual}</div>
        <h4>${L(p.name)}</h4><div class="price">${rupiah(p.price)}</div>
        <button class="add" data-id="${p.id}">${t("add")}</button></div>`;
    }).join("");
  }
  $("filters").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    activeCat = b.dataset.cat; renderFilters(); renderProducts();
  });
  $("productGrid").addEventListener("click", (e) => {
    const b = e.target.closest(".add"); if (b) addToCart(+b.dataset.id);
  });

  /* ---------- Story 3D scroll ---------- */
  let storyIdx = -1;
  function renderStory(force) {
    const story = $("story");
    const rect = story.getBoundingClientRect();
    const total = story.offsetHeight - window.innerHeight;
    const p = Math.min(Math.max(-rect.top / total, 0), 0.9999);
    const n = S.showcase.length;
    const pos = p * n;
    const idx = Math.floor(pos);
    const local = pos - idx; // 0..1 di dalam satu produk

    // Animasi 3D gelas: berputar, naik-turun, miring
    const spin = Math.sin(local * Math.PI * 2) * 38; // ayunan 3D, tulisan tidak terbalik
    const tilt = Math.sin(local * Math.PI) * 14;
    const lift = Math.sin(local * Math.PI * 2) * 18;
    const scale = 1 - Math.sin(local * Math.PI) * 0.08;
    $("storyCup").style.transform = `translateY(${lift}px) rotateY(${spin}deg) rotateZ(${tilt}deg) scale(${scale})`;
    document.querySelectorAll(".bean").forEach((b, i) => {
      b.style.transform = `translate(${Math.sin(p * 9 + i) * 30}px, ${Math.cos(p * 7 + i) * 40}px) rotate(${p * 720 * (i % 2 ? 1 : -1)}deg)`;
    });

    if (idx !== storyIdx || force) {
      storyIdx = idx;
      const s = S.showcase[idx];
      $("storyCup").innerHTML = cupSVG(s.cup, s.label, brandShort);
      $("storyWord").textContent = s.word;
      $("storyWord").style.color = s.cup;
      $("storyIndex").textContent = `0${idx + 1} / 0${n}`;
      ["storyName", "storyDesc"].forEach((id) => { const el = $(id); el.classList.remove("fade"); void el.offsetWidth; el.classList.add("fade"); });
      $("storyName").textContent = L(s.name);
      $("storyDesc").textContent = L(s.desc);
      $("storyPrice").textContent = rupiah(s.price);
      $("storyDots").innerHTML = S.showcase.map((_, i) => `<i class="${i === idx ? "on" : ""}"></i>`).join("");
    }
  }
  $("storyAdd").addEventListener("click", () => {
    const s = S.showcase[Math.max(storyIdx, 0)];
    const prod = S.products.find((p) => L(p.name) === L(s.name)) || S.products[0];
    addToCart(prod.id);
  });

  /* ---------- Keranjang ---------- */
  function save() { localStorage.setItem("cart_" + S.business.name, JSON.stringify(cart)); }
  function addToCart(id) {
    const line = cart.find((l) => l.id === id);
    line ? line.qty++ : cart.push({ id, qty: 1 });
    save(); renderCart();
    const p = S.products.find((x) => x.id === id);
    toast(`${L(p.name)} ${t("added")}`);
    $("cartBtn").classList.remove("bump"); void $("cartBtn").offsetWidth; $("cartBtn").classList.add("bump");
  }
  function renderCart() {
    const count = cart.reduce((a, l) => a + l.qty, 0);
    $("cartCount").textContent = count;
    if (!cart.length) { $("cartItems").innerHTML = `<p class="empty">${t("empty")}</p>`; $("cartTotal").textContent = rupiah(0); return; }
    $("cartItems").innerHTML = cart.map((l) => {
      const p = S.products.find((x) => x.id === l.id);
      return `<div class="line"><div class="n">${L(p.name)}<small>${rupiah(p.price)}</small></div>
        <div class="qty"><button data-dec="${l.id}">−</button><b>${l.qty}</b><button data-inc="${l.id}">+</button></div></div>`;
    }).join("");
    $("cartTotal").textContent = rupiah(total());
  }
  const total = () => cart.reduce((a, l) => a + S.products.find((x) => x.id === l.id).price * l.qty, 0);
  $("cartItems").addEventListener("click", (e) => {
    const inc = e.target.dataset.inc, dec = e.target.dataset.dec;
    if (inc) cart.find((l) => l.id === +inc).qty++;
    if (dec) { const l = cart.find((x) => x.id === +dec); l.qty--; if (l.qty <= 0) cart = cart.filter((x) => x !== l); }
    if (inc || dec) { save(); renderCart(); }
  });
  $("orderType").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    orderType = b.dataset.type;
    [...$("orderType").children].forEach((x) => x.classList.toggle("active", x === b));
    $("addrWrap").hidden = orderType !== "delivery";
  });
  $("checkout").addEventListener("click", () => {
    if (!cart.length) return toast(t("empty"));
    const name = $("custName").value.trim(), addr = $("custAddr").value.trim(), note = $("custNote").value.trim();
    if (!name) return toast(t("need_name"));
    if (orderType === "delivery" && !addr) return toast(t("need_addr"));
    const lines = cart.map((l) => { const p = S.products.find((x) => x.id === l.id); return `• ${l.qty}x ${L(p.name)} (${rupiah(p.price * l.qty)})`; });
    const msg = [`${t("wa_hello")} ${S.business.name}, ${t("wa_order")}`, "", ...lines, "", `*${t("total")}: ${rupiah(total())}*`, "",
      `${t("wa_name")}: ${name}`, `${t("wa_type")}: ${t(orderType)}`, orderType === "delivery" ? `${t("wa_addr")}: ${addr}` : "", note ? `${t("wa_note")}: ${note}` : ""].filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
    window.open(wa(msg.trim()), "_blank", "noopener");
  });
  const openCart = (o) => { $("drawer").classList.toggle("open", o); $("overlay").classList.toggle("show", o); };
  $("cartBtn").addEventListener("click", () => openCart(true));
  $("closeCart").addEventListener("click", () => openCart(false));
  $("overlay").addEventListener("click", () => openCart(false));
  document.addEventListener("keydown", (e) => e.key === "Escape" && openCart(false));

  /* ---------- Lain-lain ---------- */
  let toastTimer;
  function toast(msg) { const el = $("toast"); el.textContent = msg; el.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2200); }
  $("langBtn").addEventListener("click", () => { lang = lang === "id" ? "en" : "id"; localStorage.setItem("lang", lang); renderStatic(); });
  let ticking = false;
  window.addEventListener("scroll", () => {
    document.querySelector(".nav").classList.toggle("solid", window.scrollY > 40);
    if (!ticking) { requestAnimationFrame(() => { renderStory(false); ticking = false; }); ticking = true; }
  }, { passive: true });

  renderStatic();
})();
