/* Karsa POS: fungsi bersama untuk kasir.html & display.html
   Kasir dan layar pelanggan tersinkron otomatis di perangkat yang sama
   (mis. laptop kasir + monitor kedua / tablet yang dibuka dari laptop yang sama). */
window.POS = (function () {
  const S = window.SITE;
  const KEY = "karsa_pos_" + S.business.name.replace(/\s+/g, "_").toLowerCase();
  const chan = "BroadcastChannel" in window ? new BroadcastChannel(KEY) : null;
  const lang = () => localStorage.getItem("pos_lang") || "id";
  const L = (o) => (o && typeof o === "object" ? o[lang()] || o.id : o);
  const rupiah = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
  const today = () => new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD

  /* Kirim keadaan kasir ke layar pelanggan */
  function publish(state) {
    const msg = { ...state, t: Date.now() };
    localStorage.setItem(KEY + "_live", JSON.stringify(msg));
    if (chan) chan.postMessage(msg);
  }
  function subscribe(fn) {
    if (chan) chan.onmessage = (e) => fn(e.data);
    window.addEventListener("storage", (e) => { if (e.key === KEY + "_live" && e.newValue) fn(JSON.parse(e.newValue)); });
    const last = localStorage.getItem(KEY + "_live");
    if (last) fn(JSON.parse(last));
  }

  /* Transaksi harian disimpan di perangkat kasir */
  const txKey = (d) => KEY + "_tx_" + (d || today());
  const getTx = (d) => JSON.parse(localStorage.getItem(txKey(d)) || "[]");
  function saveTx(tx) { const all = getTx(); all.push(tx); localStorage.setItem(txKey(), JSON.stringify(all)); }
  function clearTx() { localStorage.removeItem(txKey()); }

  function totals(lines, discount) {
    const sub = lines.reduce((a, l) => a + l.price * l.qty, 0);
    const disc = Math.min(discount.type === "pct" ? sub * (discount.value || 0) / 100 : (discount.value || 0), sub);
    const base = sub - disc;
    const service = base * (S.pos.service || 0);
    const tax = (base + service) * (S.pos.tax || 0);
    return { sub, disc, service, tax, total: Math.round(base + service + tax) };
  }

  return { S, KEY, lang, L, rupiah, today, publish, subscribe, getTx, saveTx, clearTx, totals };
})();
