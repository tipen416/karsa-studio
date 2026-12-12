/* =====================================================================
   KARSA UMKM TEMPLATE: SEMUA ISI WEBSITE ADA DI FILE INI
   Untuk klien baru: cukup ganti isi file ini (nama, warna, menu, harga,
   foto, nomor WA). Tidak perlu menyentuh index.html / app.js.
   Teks dua bahasa: { id: "...", en: "..." }
   ===================================================================== */
window.SITE = {
  business: {
    name: "Kopi Senja",
    tagline: { id: "Diseduh pelan, dinikmati sepenuh hati.", en: "Slow brewed, wholeheartedly enjoyed." },
    city: "Balikpapan",
    whatsapp: "6281234567890",           // nomor WA pemilik usaha (format 62...)
    email: "halo@kopisenja.id",
    address: "Jl. Jenderal Sudirman No. 21, Balikpapan, Kalimantan Timur",
    mapsEmbed: "https://www.google.com/maps?q=Balikpapan&output=embed",
    instagram: "https://instagram.com/",
    hours: [
      { day: { id: "Senin – Jumat", en: "Mon – Fri" }, time: "07.00 – 22.00" },
      { day: { id: "Sabtu – Minggu", en: "Sat – Sun" }, time: "08.00 – 23.00" }
    ],
    currency: "IDR"
  },

  /* Warna brand: ganti 3 nilai ini dan seluruh website ikut berubah */
  theme: { primary: "#2b1a12", accent: "#e8742c", cream: "#f6eee3" },

  /* Produk unggulan untuk animasi scroll 3D (3–5 item) */
  showcase: [
    { word: "SENJA",  name: { id: "Es Kopi Susu Senja", en: "Senja Iced Latte" }, desc: { id: "Espresso, susu segar, dan gula aren khas Kalimantan.", en: "Espresso, fresh milk and Borneo palm sugar." }, cup: "#e8742c", label: "#2b1a12", price: 25000 },
    { word: "HITAM",  name: { id: "Kopi Hitam Tubruk", en: "Tubruk Black Coffee" }, desc: { id: "Robusta pilihan, diseduh tradisional. Pekat dan jujur.", en: "Hand-picked robusta, traditionally brewed. Bold and honest." }, cup: "#1c1c1c", label: "#e8742c", price: 15000 },
    { word: "PANDAN", name: { id: "Pandan Latte", en: "Pandan Latte" }, desc: { id: "Latte lembut dengan aroma pandan asli. Favorit sore hari.", en: "Silky latte with real pandan aroma. An afternoon favourite." }, cup: "#5f8d4e", label: "#f6eee3", price: 28000 },
    { word: "COKLAT", name: { id: "Coklat Borneo", en: "Borneo Chocolate" }, desc: { id: "Coklat pekat dengan sentuhan kayu manis.", en: "Rich chocolate with a hint of cinnamon." }, cup: "#7a4a2e", label: "#f6eee3", price: 27000 }
  ],

  categories: [
    { key: "coffee", label: { id: "Kopi", en: "Coffee" } },
    { key: "noncoffee", label: { id: "Non-Kopi", en: "Non-Coffee" } },
    { key: "food", label: { id: "Makanan", en: "Food" } }
  ],

  /* Menu lengkap. img: isi dengan path foto (mis. "img/latte.jpg") atau biarkan kosong */
  products: [
    { id: 1, cat: "coffee", name: { id: "Es Kopi Susu Senja", en: "Senja Iced Latte" }, price: 25000, img: "", best: true },
    { id: 2, cat: "coffee", name: { id: "Kopi Hitam Tubruk", en: "Tubruk Black Coffee" }, price: 15000, img: "" },
    { id: 3, cat: "coffee", name: { id: "Cappuccino", en: "Cappuccino" }, price: 27000, img: "" },
    { id: 4, cat: "coffee", name: { id: "Americano", en: "Americano" }, price: 22000, img: "" },
    { id: 5, cat: "noncoffee", name: { id: "Pandan Latte", en: "Pandan Latte" }, price: 28000, img: "", best: true },
    { id: 6, cat: "noncoffee", name: { id: "Coklat Borneo", en: "Borneo Chocolate" }, price: 27000, img: "" },
    { id: 7, cat: "noncoffee", name: { id: "Teh Tarik", en: "Pulled Milk Tea" }, price: 20000, img: "" },
    { id: 8, cat: "food", name: { id: "Pisang Goreng Keju", en: "Cheese Banana Fritters" }, price: 18000, img: "" },
    { id: 9, cat: "food", name: { id: "Roti Bakar Srikaya", en: "Kaya Toast" }, price: 20000, img: "" },
    { id: 10, cat: "food", name: { id: "Nasi Goreng Senja", en: "Senja Fried Rice" }, price: 32000, img: "", best: true }
  ],

  testimonials: [
    { name: "Rina, Balikpapan Baru", text: { id: "Es kopi susunya juara, tempatnya nyaman buat kerja.", en: "Best iced latte in town, and a cozy place to work." } },
    { name: "Daniel, Klandasan", text: { id: "Pesan lewat WA cepat banget, tinggal ambil.", en: "Ordering via WhatsApp is super quick, just pick it up." } },
    { name: "Sarah, expat", text: { id: "Pandan latte-nya unik, wajib coba!", en: "The pandan latte is unique, a must try!" } }
  ],

  /* Pengaturan kasir (kasir.html) & layar pelanggan (display.html) */
  pos: {
    tax: 0.10,            // pajak/PB1 10% (isi 0 kalau tidak ada)
    service: 0,           // service charge, mis. 0.05
    pin: "1234",          // PIN untuk membuka rekap & reset (ganti per klien)
    qrisImage: "",        // path gambar QRIS toko, mis. "img/qris.png"
    promo: { id: "Beli 2 Es Kopi Susu Senja, gratis Pisang Goreng Keju ☕", en: "Buy 2 Senja Iced Lattes, get free Cheese Banana Fritters ☕" },
    receiptFooter: { id: "Terima kasih! Sampai jumpa lagi 🙏", en: "Thank you! See you again 🙏" },
    wifi: "KopiSenja / senja2026"
  },

  /* Kredit pembuat website (promosi gratis untuk Karsa Studio) */
  credit: { name: "Karsa Studio", url: "https://wa.me/6281915767512?text=Halo%20Karsa%20Studio%2C%20saya%20lihat%20website%20Kopi%20Senja%20dan%20tertarik%20membuat%20website" }
};
