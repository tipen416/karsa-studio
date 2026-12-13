/* Karsa POS: halaman kasir */
(function () {
  const { S, L, rupiah, publish, getTx, saveTx, clearTx, totals, today } = POS;
  const $ = (id) => document.getElementById(id);
  let lang = POS.lang();
  let lines = [];                 // { id, name, price, qty }
  let discount = { type: "pct", value: 0 };
  let orderType = "dinein", method = "cash", cat = "all", stage = "idle";

  const T = {
    id: { pos: "Kasir", open_display: "🖥 Layar Pelanggan", recap: "📊 Rekap Hari Ini", search: "Cari menu…", all: "Semua",
      dinein: "Makan di sini", takeaway: "Bawa pulang", online: "Online/WA", label_dinein: "No. meja / nama", label_other: "Nama pelanggan",
      empty: "Belum ada pesanan. Ketuk menu di kiri untuk menambah.", discount: "Diskon", subtotal: "Subtotal", service: "Service", tax: "Pajak",
      total: "Total", clear: "Kosongkan", pay: "Bayar", payment: "Pembayaran", cash: "Tunai", received: "Uang diterima", change: "Kembalian",
      exact: "Uang pas", noncash_hint: "Minta pelanggan scan / transfer sesuai total, lalu tekan Konfirmasi setelah pembayaran masuk.",
      print: "Cetak struk", cancel: "Batal", confirm: "Konfirmasi", close: "Tutup", top_items: "Menu terlaris", history: "Riwayat transaksi",
      reset: "Tutup hari (reset)", export: "Unduh CSV", orders: "Transaksi", revenue: "Pendapatan", avg: "Rata-rata", not_enough: "Uang diterima kurang",
      paid: "Pembayaran berhasil", pin: "Masukkan PIN", wrong_pin: "PIN salah", confirm_reset: "Hapus semua transaksi hari ini? Unduh CSV dulu jika perlu.",
      order_no: "No", cashier_receipt: "STRUK", methods: { cash: "Tunai", qris: "QRIS", transfer: "Transfer", ewallet: "E-wallet" } },
    en: { pos: "Cashier", open_display: "🖥 Customer Display", recap: "📊 Today's Report", search: "Search menu…", all: "All",
      dinein: "Dine in", takeaway: "Takeaway", online: "Online/WA", label_dinein: "Table no. / name", label_other: "Customer name",
      empty: "No items yet. Tap a menu item to add it.", discount: "Discount", subtotal: "Subtotal", service: "Service", tax: "Tax",
      total: "Total", clear: "Clear", pay: "Pay", payment: "Payment", cash: "Cash", received: "Cash received", change: "Change",
      exact: "Exact", noncash_hint: "Ask the customer to scan / transfer the total, then press Confirm once payment arrives.",
      print: "Print receipt", cancel: "Cancel", confirm: "Confirm", close: "Close", top_items: "Best sellers", history: "Transactions",
      reset: "Close day (reset)", export: "Download CSV", orders: "Orders", revenue: "Revenue", avg: "Average", not_enough: "Cash received is not enough",
      paid: "Payment successful", pin: "Enter PIN", wrong_pin: "Wrong PIN", confirm_reset: "Delete all of today's transactions? Download the CSV first if needed.",
      order_no: "No", cashier_receipt: "RECEIPT", methods: { cash: "Cash", qris: "QRIS", transfer: "Transfer", ewallet: "E-wallet" } }
  };
  const t = (k) => T[lang][k] ?? k;

  /* ---------- Teks & tampilan ---------- */
  function applyText() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = t(el.dataset.t)));
    $("search").placeholder = t("search");
    $("custLabel").placeholder = orderType === "dinein" ? t("label_dinein") : t("label_other");
    $("langBtn").textContent = lang === "id" ? "EN" : "ID";
    $("bizName").textContent = S.business.name;
    $("taxLabel").textContent = `${t("tax")} ${Math.round((S.pos.tax || 0) * 100)}%`;
    renderCats(); renderGrid(); renderLines();
  }
  setInterval(() => ($("clock").textContent = new Date().toLocaleString(lang === "id" ? "id-ID" : "en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })), 1000);

  function renderCats() {
    const cats = [{ key: "all", label: { id: t("all"), en: t("all") } }, ...S.categories];
    $("cats").innerHTML = cats.map((c) => `<button data-cat="${c.key}" class="${c.key === cat ? "active" : ""}">${L(c.label)}</button>`).join("");
  }
  function renderGrid() {
    const q = $("search").value.toLowerCase();
    const list = S.products.filter((p) => (cat === "all" || p.cat === cat) && L(p.name).toLowerCase().includes(q));
    $("grid").innerHTML = list.map((p) => {
      const inCart = lines.find((l) => l.id === p.id);
      return `<button class="pos-item ${inCart ? "in" : ""}" data-id="${p.id}">
        ${inCart ? `<span class="pos-qty">${inCart.qty}</span>` : ""}
        <span class="pos-ini">${p.img ? `<img src="${p.img}" alt="">` : L(p.name).split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
        <b>${L(p.name)}</b><span>${rupiah(p.price)}</span></button>`;
    }).join("");
  }
  function renderLines() {
    if (!lines.length) $("lines").innerHTML = `<p class="empty">${t("empty")}</p>`;
    else $("lines").innerHTML = lines.map((l) => `<div class="line">
        <div class="ln"><b>${L(l.name)}</b><small>${rupiah(l.price)}</small></div>
        <div class="qty"><button data-dec="${l.id}">−</button><b>${l.qty}</b><button data-inc="${l.id}">+</button></div>
        <div class="lt">${rupiah(l.price * l.qty)}</div></div>`).join("");
    const tt = totals(lines, discount);
    $("sSub").textContent = rupiah(tt.sub);
    $("sDisc").textContent = "− " + rupiah(tt.disc); $("rDisc").hidden = !tt.disc;
    $("sService").textContent = rupiah(tt.service); $("rService").hidden = !S.pos.service;
    $("sTax").textContent = rupiah(tt.tax); $("rTax").hidden = !S.pos.tax;
    $("sTotal").textContent = rupiah(tt.total);
    $("payBtn").disabled = !lines.length;
    sync();
  }

  /* ---------- Sinkron ke layar pelanggan ---------- */
  function sync(extra) {
    publish({ stage: lines.length ? stage : (extra && extra.stage) || "idle", lang, lines: lines.map((l) => ({ name: l.name, price: l.price, qty: l.qty })),
      totals: totals(lines, discount), method, ...extra });
  }

  /* ---------- Interaksi ---------- */
  function add(id) {
    const p = S.products.find((x) => x.id === id);
    const l = lines.find((x) => x.id === id);
    l ? l.qty++ : lines.push({ id, name: p.name, price: p.price, qty: 1 });
    stage = "order"; renderLines(); renderGrid();
  }
  $("grid").addEventListener("click", (e) => { const b = e.target.closest(".pos-item"); if (b) add(+b.dataset.id); });
  $("cats").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; cat = b.dataset.cat; renderCats(); renderGrid(); });
  $("search").addEventListener("input", renderGrid);
  $("lines").addEventListener("click", (e) => {
    const inc = e.target.dataset.inc, dec = e.target.dataset.dec;
    if (inc) lines.find((l) => l.id === +inc).qty++;
    if (dec) { const l = lines.find((x) => x.id === +dec); if (--l.qty <= 0) lines = lines.filter((x) => x !== l); }
    if (inc || dec) { renderLines(); renderGrid(); }
  });
  $("orderType").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    orderType = b.dataset.type;
    [...$("orderType").children].forEach((x) => x.classList.toggle("active", x === b));
    $("custLabel").placeholder = orderType === "dinein" ? t("label_dinein") : t("label_other");
  });
  ["discVal", "discType"].forEach((id) => $(id).addEventListener("input", () => {
    discount = { type: $("discType").value, value: +$("discVal").value || 0 }; renderLines();
  }));
  $("clearBtn").addEventListener("click", resetOrder);
  function resetOrder() {
    lines = []; discount = { type: "pct", value: 0 }; $("discVal").value = ""; $("custLabel").value = ""; stage = "idle";
    renderLines(); renderGrid();
  }

  /* ---------- Pembayaran ---------- */
  const open = (id) => $(id).classList.add("show");
  const close = (id) => $(id).classList.remove("show");
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => {
    close(b.closest(".modal").id);
    if (b.closest("#payModal")) { stage = "order"; sync(); }
  }));

  $("payBtn").addEventListener("click", () => {
    const tt = totals(lines, discount);
    $("payTotal").textContent = rupiah(tt.total);
    $("cashIn").value = "";
    const notes = [tt.total, ...[20000, 50000, 100000, 150000, 200000].filter((n) => n > tt.total)].slice(0, 4);
    $("quick").innerHTML = notes.map((n, i) => `<button data-v="${n}">${i === 0 ? t("exact") : rupiah(n)}</button>`).join("");
    updateChange(); setMethod("cash"); stage = "pay"; sync(); open("payModal");
    setTimeout(() => $("cashIn").focus(), 50);
  });
  function setMethod(m) {
    method = m;
    [...$("methods").children].forEach((b) => b.classList.toggle("active", b.dataset.m === m));
    $("cashBox").hidden = m !== "cash"; $("nonCashHint").hidden = m === "cash";
    sync();
  }
  $("methods").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setMethod(b.dataset.m); });
  $("quick").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { $("cashIn").value = b.dataset.v; updateChange(); } });
  $("cashIn").addEventListener("input", updateChange);
  function updateChange() {
    const ch = (+$("cashIn").value || 0) - totals(lines, discount).total;
    $("changeOut").textContent = rupiah(Math.max(ch, 0));
    $("changeOut").classList.toggle("neg", ch < 0);
  }

  $("confirmPay").addEventListener("click", () => {
    const tt = totals(lines, discount);
    const cash = method === "cash" ? +$("cashIn").value || 0 : tt.total;
    if (cash < tt.total) return toast(t("not_enough"));
    const no = getTx().length + 1;
    const tx = { no, time: new Date().toISOString(), type: orderType, label: $("custLabel").value.trim(), method,
      lines: lines.map((l) => ({ name: L(l.name), price: l.price, qty: l.qty })), ...tt, cash, change: cash - tt.total };
    saveTx(tx);
    close("payModal");
    if ($("printChk").checked) printReceipt(tx);
    const change = tx.change;
    lines = []; stage = "idle";
    sync({ stage: "done", change, paidTotal: tt.total });
    toast(`${t("paid")} · #${no}`);
    resetOrder();
    publish({ stage: "done", lang, lines: [], totals: tt, change, method, paidTotal: tt.total });
  });

  /* ---------- Struk (printer thermal 58/80 mm) ---------- */
  function printReceipt(tx) {
    const d = new Date(tx.time);
    const pad = (a, b) => `<div class="r-row"><span>${a}</span><span>${b}</span></div>`;
    $("receipt").innerHTML = `
      <div class="r-c"><b>${S.business.name}</b><br>${S.business.address}<br>WA ${S.business.whatsapp}</div><hr>
      ${pad(`${t("order_no")} #${tx.no}`, d.toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" }))}
      ${pad(t(tx.type), tx.label || "-")}<hr>
      ${tx.lines.map((l) => `<div>${l.name}</div>${pad(`  ${l.qty} x ${l.price.toLocaleString("id-ID")}`, (l.qty * l.price).toLocaleString("id-ID"))}`).join("")}<hr>
      ${pad(t("subtotal"), rupiah(tx.sub))}
      ${tx.disc ? pad(t("discount"), "-" + rupiah(tx.disc)) : ""}
      ${tx.service ? pad(t("service"), rupiah(tx.service)) : ""}
      ${tx.tax ? pad(`${t("tax")} ${Math.round(S.pos.tax * 100)}%`, rupiah(tx.tax)) : ""}
      <div class="r-row r-big"><span>${t("total")}</span><span>${rupiah(tx.total)}</span></div>
      ${pad(T[lang].methods[tx.method], rupiah(tx.cash))}
      ${tx.method === "cash" ? pad(t("change"), rupiah(tx.change)) : ""}<hr>
      <div class="r-c">${L(S.pos.receiptFooter)}${S.pos.wifi ? `<br>WiFi: ${S.pos.wifi}` : ""}<br><small>POS by ${S.credit.name}</small></div>`;
    setTimeout(() => window.print(), 100);
  }

  /* ---------- Rekap harian ---------- */
  function askPin() {
    const p = prompt(t("pin"));
    if (p === null) return false;
    if (p !== S.pos.pin) { toast(t("wrong_pin")); return false; }
    return true;
  }
  $("openRecap").addEventListener("click", () => { if (askPin()) { renderRecap(); open("recapModal"); } });
  function renderRecap() {
    const tx = getTx();
    const rev = tx.reduce((a, x) => a + x.total, 0);
    $("recapDate").textContent = new Date().toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "long" });
    const byM = {};
    tx.forEach((x) => (byM[x.method] = (byM[x.method] || 0) + x.total));
    $("recapCards").innerHTML = [
      [t("revenue"), rupiah(rev)], [t("orders"), tx.length], [t("avg"), rupiah(tx.length ? rev / tx.length : 0)],
      ...Object.entries(byM).map(([m, v]) => [T[lang].methods[m], rupiah(v)])
    ].map(([a, b]) => `<div class="rc"><span>${a}</span><b>${b}</b></div>`).join("");
    const items = {};
    tx.forEach((x) => x.lines.forEach((l) => (items[l.name] = (items[l.name] || 0) + l.qty)));
    const top = Object.entries(items).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const max = top[0] ? top[0][1] : 1;
    $("topItems").innerHTML = top.length ? top.map(([n, q]) => `<div class="bar"><span>${n}</span><i style="width:${(q / max) * 100}%"></i><b>${q}</b></div>`).join("") : "–";
    $("history").innerHTML = tx.slice().reverse().map((x) => `<div class="h-row"><span>#${x.no} · ${new Date(x.time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</span><span>${x.label || t(x.type)}</span><span>${T[lang].methods[x.method]}</span><b>${rupiah(x.total)}</b></div>`).join("") || "–";
  }
  $("exportCsv").addEventListener("click", () => {
    const rows = [["no", "waktu", "tipe", "pelanggan", "metode", "item", "subtotal", "diskon", "service", "pajak", "total"]];
    getTx().forEach((x) => rows.push([x.no, x.time, x.type, x.label, x.method, x.lines.map((l) => `${l.qty}x ${l.name}`).join("; "), x.sub, x.disc, x.service, x.tax, x.total]));
    const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" }));
    a.download = `penjualan-${S.business.name.replace(/\s+/g, "-").toLowerCase()}-${today()}.csv`;
    a.click();
  });
  $("resetDay").addEventListener("click", () => { if (confirm(t("confirm_reset"))) { clearTx(); renderRecap(); } });

  $("openDisplay").addEventListener("click", () => window.open("display.html", "karsa_display", "width=1024,height=700"));
  $("langBtn").addEventListener("click", () => { lang = lang === "id" ? "en" : "id"; localStorage.setItem("pos_lang", lang); applyText(); });

  let tTimer;
  function toast(m) { const el = $("toast"); el.textContent = m; el.classList.add("show"); clearTimeout(tTimer); tTimer = setTimeout(() => el.classList.remove("show"), 2200); }

  /* Pintasan keyboard: / cari, F2 bayar, Esc tutup */
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement.tagName !== "INPUT") { e.preventDefault(); $("search").focus(); }
    if (e.key === "F2" && lines.length) { e.preventDefault(); $("payBtn").click(); }
    if (e.key === "Escape") document.querySelectorAll(".modal.show [data-close]").forEach((b) => b.click());
    if (e.key === "Enter" && $("payModal").classList.contains("show")) $("confirmPay").click();
  });

  applyText();
})();
