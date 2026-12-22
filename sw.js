// Menyimpan seluruh app di HP supaya bisa dibuka tanpa internet.
// VERSI dihitung dari isi berkas oleh alat/versi.js. Jalankan itu tiap kali ada berkas yang berubah.
const VERSI = '5f5416bad7';
const AWALAN = 'kas-rumah-', NAMA = AWALAN + VERSI;
const BERKAS = ['./', 'tema.js', 'gaya.css', 'ikon.js', 'adegan.js', 'data.js', 'app.js', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png'];

// Semua berkas harus terunduh. Kalau satu saja gagal, versi lama tetap dipakai.
self.addEventListener('install', e => e.waitUntil(
  caches.open(NAMA).then(c => c.addAll(BERKAS.map(b => new Request(b, { cache: 'reload' })))).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith(AWALAN) && n !== NAMA).map(n => caches.delete(n)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAMA)
    .then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }))
    .then(r => r || fetch(e.request)));
});
