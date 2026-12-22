// Data: simpan dan hitung. Semuanya hanya di HP ini (localStorage). Tidak menyentuh tampilan; app.js mendaftar lewat Data.saatBerubah.
//
// Bentuk simpanan:
//   rumah/data       { siap, nama, pola:'harian'|'bulanan' (kosong = harian), batasHari, awal, batas, anggota{id:{nama}}, dompet{id:{nama,jenis,awal}}, anggaran{kat:jumlah},
//                      tagihan{id:{nama,jumlah,hari,tiap,mulai,kat,dompet,dibuat,lunas{YYYY-MM:txId}}},
//                      tabungan{id:{nama,target,awal,tenggat,ikon}}, kategori{id:{nama,jenis,ikon}} }
//   bulan/YYYY-MM    { items{ id: {jenis,jumlah,kat,tgl,dibuat,catatan,dompet,ke,oleh,tagihan} | null } }
// null berarti dihapus. Semua tulisan berupa tambalan (merge).

const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const keTgl = s => { const [a, b, c = 1] = s.split('-'); return new Date(+a, b - 1, +c); };
const hariIni = () => iso(new Date());
const geser = (s, n) => { const d = keTgl(s); d.setDate(d.getDate() + n); return iso(d); };
const selisih = (a, b) => Math.round((keTgl(b) - keTgl(a)) / 864e5);
const idBaru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const jml = (a, f) => a.reduce((s, x) => s + f(x), 0);

const KAT = {
  dapur: { nama: 'Belanja dapur', ikon: 'shopping-basket', warna: '#2f8f62', kata: 'beras sayur sayuran telur minyak gula garam bumbu ayam daging ikan tahu tempe indomaret alfamart alfamidi superindo pasar warung belanja galon gas lpg susu sabun deterjen sembako buah bawang cabai cabe tepung tisu' },
  makan: { nama: 'Makan & jajan', ikon: 'utensils', warna: '#dd6a1f', kata: 'makan bakso mie mi nasi kopi ngopi jajan gofood grabfood shopeefood resto restoran sarapan sate martabak gorengan boba roti pizza kfc mcd padang seblak cemilan camilan geprek soto pecel dimsum es' },
  transport: { nama: 'Transport', ikon: 'car', warna: '#2b7fd4', kata: 'bensin pertalite pertamax parkir tol etoll ojek ojol gojek grab maxim bus kereta krl mrt lrt taksi servis oli ban motor mobil angkot' },
  utilitas: { nama: 'Listrik, air, internet', ikon: 'zap', warna: '#c08a00', kata: 'listrik token pln pdam air wifi internet indihome biznet pulsa kuota' },
  rumah: { nama: 'Rumah', ikon: 'sofa', warna: '#17828f', kata: 'kontrakan kontrak kos sewa perabot lampu tukang renovasi cat sapu ember kasur furnitur iuran keamanan sampah rt art' },
  anak: { nama: 'Anak & sekolah', ikon: 'graduation-cap', warna: '#cf4f8b', kata: 'anak sekolah spp buku les popok pampers mainan seragam daycare tk sd smp' },
  sehat: { nama: 'Kesehatan', ikon: 'heart-pulse', warna: '#d63f4c', kata: 'obat dokter bidan rs klinik apotek apotik vitamin bpjs puskesmas gigi berobat' },
  cicilan: { nama: 'Cicilan', ikon: 'credit-card', warna: '#55707b', kata: 'cicilan kredit kpr paylater pinjaman angsuran utang hutang leasing' },
  hiburan: { nama: 'Hiburan', ikon: 'clapperboard', warna: '#7a5bd0', kata: 'nonton bioskop netflix spotify game liburan hotel wisata youtube konser' },
  pakaian: { nama: 'Pakaian & diri', ikon: 'shirt', warna: '#a4563c', kata: 'baju celana sepatu sandal laundry potong salon skincare makeup hijab kerudung tas cukur' },
  sosial: { nama: 'Sedekah & hadiah', ikon: 'hand-heart', warna: '#3f7f4c', kata: 'sedekah zakat infak infaq kondangan sumbangan hadiah kado arisan ortu mertua' },
  lain: { nama: 'Lainnya', ikon: 'ellipsis', warna: '#7b8489', kata: '' },
  gaji: { nama: 'Upah & gaji', ikon: 'banknote', warna: '#0e8f86', masuk: 1, kata: 'gaji gajian upah upahan honor harian lembur borongan bayaran narik penghasilan pendapatan' },
  bonus: { nama: 'Bonus & THR', ikon: 'gift', warna: '#b8772a', masuk: 1, kata: 'bonus thr insentif' },
  usaha: { nama: 'Usaha', ikon: 'store', warna: '#2b7fd4', masuk: 1, kata: 'jualan hasil omzet omset laba dagang usaha orderan setoran' },
  lainmasuk: { nama: 'Pemasukan lain', ikon: 'hand-coins', warna: '#7b8489', masuk: 1, kata: 'dapat dapet terima refund cashback dikasih masuk' },
};
const WARNA_BARU = ['#2b7fd4', '#cf4f8b', '#17828f', '#a4563c', '#7a5bd0', '#3f7f4c'];
const JENIS_DOMPET = { tunai: ['Tunai', 'wallet', '#3f7f4c'], bank: ['Bank', 'landmark', '#2b7fd4'], ewallet: ['E-wallet', 'smartphone', '#7a5bd0'] };

const Data = (() => {
  const objek = v => v && typeof v === 'object' && !Array.isArray(v);
  const gabung = (a, b) => { const h = { ...a }; for (const k in b) h[k] = objek(h[k]) && objek(b[k]) ? gabung(h[k], b[k]) : b[k]; return h; };
  const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

  let dasar = baca('kasrumah.dasar', {}), contoh = null;
  const D = {
    R: {}, T: [], gagal: false, luring: false, saatBerubah() {},
    get contoh() { return !!contoh; },
    get cadangan() { return baca('kasrumah.cadangan', null); },
  };

  const susun = () => {
    const lihat = contoh || dasar;
    const bersih = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v != null));
    const r = lihat['rumah/data'] || {};
    D.R = { ...r, ...Object.fromEntries(['anggota', 'dompet', 'anggaran', 'tagihan', 'tabungan', 'kategori'].map(k => [k, bersih(r[k])])) };
    if (!Object.keys(D.R.dompet).length) D.R.dompet = { tunai: { nama: 'Tunai', jenis: 'tunai', awal: 0 } };
    D.T = [];
    for (const p in lihat) if (p.startsWith('bulan/')) for (const [id, t] of Object.entries(lihat[p].items || {})) if (t && t.tgl) D.T.push({ ...t, id, jumlah: +t.jumlah || 0 });
    D.T.sort((a, b) => a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : (b.dibuat || 0) - (a.dibuat || 0));
  };
  const berubah = () => { susun(); D.saatBerubah(); };

  // Satu pintu tulis: tambal({ 'rumah/data': {...}, 'bulan/2026-12': {...} })
  D.tambal = o => {
    const h = { ...(contoh || dasar) };
    for (const p in o) h[p] = gabung(h[p] || {}, o[p]);
    if (contoh) contoh = h; else { dasar = h; D.gagal = !tulis('kasrumah.dasar', dasar); }
    berubah();
  };
  D.rumah = o => D.tambal({ 'rumah/data': o });
  D.mulai = () => { navigator.storage?.persist?.().catch(() => {}); berubah(); };

  /* ---------- Cadangan ---------- */
  D.buatCadangan = () => JSON.stringify({ app: 'kas-rumah', versi: 1, dibuat: new Date().toISOString(), isi: dasar });
  D.tandaiCadangan = () => tulis('kasrumah.cadangan', { tgl: hariIni() });
  // Hasil: { isi, tgl, jumlah, nama } atau null kalau berkasnya bukan cadangan Kas Rumah.
  D.bacaCadangan = teks => {
    let c; try { c = JSON.parse(teks); } catch { return null; }
    if (c?.app !== 'kas-rumah' || !objek(c.isi) || !objek(c.isi['rumah/data'])) return null;
    if (!Object.entries(c.isi).every(([p, v]) => objek(v) && (p === 'rumah/data' || (/^bulan\/\d{4}-\d{2}$/.test(p) && objek(v.items))))) return null;
    const T = Object.entries(c.isi).filter(([p]) => p !== 'rumah/data').flatMap(([, v]) => Object.values(v.items)).filter(Boolean);
    if (!T.every(t => /^\d{4}-\d{2}-\d{2}$/.test(t.tgl))) return null;
    const d = new Date(c.dibuat); return { isi: c.isi, tgl: isNaN(d) ? null : iso(d), jumlah: T.length, nama: String(c.isi['rumah/data'].nama || '') };
  };
  // Mengganti semua catatan di HP ini. Mengembalikan fungsi untuk membatalkan.
  D.pulihkan = isi => { const lama = dasar; const pasang = x => { contoh = null; dasar = x; D.gagal = !tulis('kasrumah.dasar', x); berubah(); }; pasang(isi); return () => pasang(lama); };

  /* ---------- Transaksi ---------- */
  const KOSONG = { jenis: 'keluar', jumlah: 0, kat: null, tgl: null, dibuat: 0, catatan: '', dompet: null, ke: null, oleh: null, tagihan: null };
  const pasangTagihan = (o, t, nilai) => {
    if (!t.tagihan) return; const [b, ym] = t.tagihan.split('@');
    if (D.R.tagihan[b]) o['rumah/data'] = gabung(o['rumah/data'] || {}, { tagihan: { [b]: { lunas: { [ym]: nilai } } } });
  };
  D.simpanTx = (t, lama) => {
    const id = lama?.id || idBaru(), isi = {}, o = {};
    for (const k in KOSONG) isi[k] = t[k] ?? KOSONG[k];
    isi.tgl ||= hariIni(); isi.dibuat ||= Date.now();
    if (lama && lama.tgl.slice(0, 7) !== isi.tgl.slice(0, 7)) o['bulan/' + lama.tgl.slice(0, 7)] = { items: { [id]: null } };
    o['bulan/' + isi.tgl.slice(0, 7)] = { items: { [id]: isi } };
    pasangTagihan(o, isi, id);
    D.tambal(o); return { ...isi, id };
  };
  D.hapusTx = t => { const o = { ['bulan/' + t.tgl.slice(0, 7)]: { items: { [t.id]: null } } }; pasangTagihan(o, t, null); D.tambal(o); };

  /* ---------- Hitungan ---------- */
  D.harian = () => D.R.pola !== 'bulanan';
  // Penghasilan harian tidak punya tanggal gajian: laporan ikut bulan kalender.
  D.awal = () => D.harian() ? 1 : Math.min(28, Math.max(1, +D.R.awal || 1));
  // Periode disimpan sebagai indeks bulan mulainya. Awal tanggal 15 ke atas dinamai bulan berikutnya (gajian tgl 25 Nov = "Desember").
  D.periodeKini = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth() - (d.getDate() < D.awal() ? 1 : 0); };
  D.periode = i => {
    const y = Math.floor(i / 12), m = i % 12, a = new Date(y, m, D.awal()), b = new Date(y, m + 1, D.awal()), n = D.awal() >= 15 ? b : a;
    return { i, a: iso(a), b: iso(b), hari: Math.round((b - a) / 864e5), n, nama: n.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }), pendek: n.toLocaleDateString('id-ID', { month: 'short' }), bulan: n.toLocaleDateString('id-ID', { month: 'long' }) };
  };
  D.dalam = (a, b) => D.T.filter(t => t.tgl >= a && t.tgl < b);
  D.rekap = i => {
    const p = D.periode(i), t = D.dalam(p.a, p.b), ambil = j => t.filter(x => x.jenis === j), k = ambil('keluar'), kat = {};
    for (const x of k) kat[x.kat || 'lain'] = (kat[x.kat || 'lain'] || 0) + x.jumlah;
    return { p, t, kat, daftarKeluar: k, masuk: jml(ambil('masuk'), x => x.jumlah), keluar: jml(k, x => x.jumlah), nabung: jml(ambil('nabung'), x => x.jumlah) };
  };
  D.batas = () => (!D.harian() && +D.R.batas) || jml(Object.values(D.R.anggaran), n => +n || 0);

  // Jatuh tempo pertama yang belum lunas.
  D.jatuh = b => {
    let [y, m] = (b.mulai || hariIni().slice(0, 7)).split('-').map(Number); m--;
    for (let n = 0; n < 400; n++, m += +b.tiap || 1) {
      const d = new Date(y, m, 1), ym = iso(d).slice(0, 7);
      if (!b.lunas?.[ym]) return { ym, tgl: ym + '-' + String(Math.min(+b.hari || 1, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())).padStart(2, '0') };
    }
  };
  D.tagihan = () => Object.entries(D.R.tagihan).map(([id, b]) => { const j = D.jatuh(b); return { ...b, id, ...j, sisa: selisih(hariIni(), j.tgl) }; }).sort((a, b) => a.sisa - b.sisa);

  // Sisihan harian. Tiap tagihan dibagi rata dari jatuh tempo sebelumnya (atau sejak dicatat) sampai jatuh tempo berikutnya.
  D.sisihan = () => {
    const h = hariIni(), daftar = [];
    for (const b of D.tagihan()) {
      const j = +b.jumlah || 0, t = keTgl(b.tgl), m = new Date(t.getFullYear(), t.getMonth() - (+b.tiap || 1), 1), akhir = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      m.setDate(Math.min(+b.hari || 1, akhir)); let dari = iso(m); if (b.dibuat && b.dibuat > dari) dari = b.dibuat;
      const lama = Math.max(1, selisih(dari, b.tgl)), jalan = Math.min(lama, Math.max(0, selisih(dari, h) + 1));
      daftar.push({ jenis: 'tagihan', id: b.id, nama: b.nama, kat: b.kat, jumlah: j, sisa: b.sisa, sehari: b.sisa > 0 && jalan > 0 ? Math.min(j, Math.ceil(j / lama / 500) * 500) : 0, harus: b.sisa <= 0 ? j : j * jalan / lama });
    }
    for (const [id, g] of Object.entries(D.R.tabungan)) {
      if (!g.tenggat) continue;
      const kini = jml(D.T.filter(t => t.jenis === 'nabung' && t.ke === id && t.tgl === h), t => t.jumlah), kurang = +g.target - D.terkumpul(id) + kini, hari = selisih(h, g.tenggat + '-01');
      if (kurang > 0 && hari > 0) daftar.push({ jenis: 'tabungan', id, nama: g.nama, ikon: g.ikon, sehari: Math.ceil(kurang / hari / 500) * 500, kini });
    }
    return { daftar, tagihan: jml(daftar.filter(x => x.jenis === 'tagihan'), x => x.sehari), tabungan: jml(daftar.filter(x => x.jenis === 'tabungan'), x => x.sehari), harus: jml(daftar, x => x.harus || 0) };
  };
  // Rata-rata masuk per hari dari 14 hari terakhir, hari libur ikut dihitung. Hari ini baru dihitung kalau sudah ada uang masuk.
  D.rataMasuk = () => {
    const h = hariIni(), m = D.T.filter(t => t.jenis === 'masuk' && t.tgl <= h), kini = jml(m.filter(t => t.tgl === h), t => t.jumlah);
    if (!m.length) return { kini, rata: 0, hari: 0 };
    const pertama = m[m.length - 1].tgl, batas = geser(h, kini ? -13 : -14), dari = pertama > batas ? pertama : batas, hari = Math.max(1, selisih(dari, h) + (kini ? 1 : 0));
    return { kini, hari, rata: jml(m.filter(t => t.tgl >= dari), t => t.jumlah) / hari };
  };
  const jatahHarian = () => {
    const k = D.rekap(D.periodeKini()), h = hariIni(), r = D.rataMasuk(), s = D.sisihan(), patok = +D.R.batasHari || 0;
    const kini = jml(k.daftarKeluar.filter(x => x.tgl === h && !x.tagihan), x => x.jumlah), keluarKini = jml(k.daftarKeluar.filter(x => x.tgl === h), x => x.jumlah);
    const mentah = patok || r.rata - s.tagihan - s.tabungan, saldo = jml(Object.keys(D.R.dompet), D.saldo);
    // Jatah tidak boleh melebihi uang yang ada, tapi hanya kalau saldo dompetnya pernah diisi.
    const adaSaldo = Object.values(D.R.dompet).some(d => +d.awal), uang = Math.max(0, saldo + kini), jatah = Math.max(0, adaSaldo ? Math.min(mentah, uang) : mentah);
    return { harian: true, ada: !!(patok || r.rata), kini, keluarKini, masukKini: r.kini, rata: r.rata, rataHari: r.hari, sisihan: s, patok, mentah, jatah, sisa: jatah - kini, dibatasi: adaSaldo && mentah > uang, saldo, rekap: k };
  };

  // Jatah hari ini (gaji bulanan) = (batas - terpakai sebelum hari ini - tagihan yang belum dibayar) / sisa hari - belanja hari ini.
  D.jatah = () => {
    if (D.harian()) return jatahHarian();
    const k = D.rekap(D.periodeKini()), h = hariIni(), batas = D.batas(), kolam = batas || k.masuk;
    const kini = jml(k.daftarKeluar.filter(x => x.tgl === h && !x.tagihan), x => x.jumlah);
    if (!kolam) return { kini, kolam: 0, rekap: k };
    const belum = jml(D.tagihan().filter(b => b.tgl < k.p.b), b => +b.jumlah || 0), hari = selisih(h, k.p.b);
    const lalu = jml(k.daftarKeluar.filter(x => x.tgl <= h), x => x.jumlah) - kini;
    const tersisa = kolam - (batas ? 0 : k.nabung) - lalu - belum, jatah = Math.max(0, tersisa / hari);
    return { kini, kolam, belum, hari, jatah, sisa: jatah - kini, tersisa: tersisa - kini, dariGaji: !batas, rekap: k };
  };
  D.saldo = id => (+D.R.dompet[id]?.awal || 0) + jml(D.T, t => {
    let n = 0;
    if (t.dompet === id) n += t.jenis === 'masuk' ? t.jumlah : -t.jumlah;
    if (t.jenis === 'pindah' && t.ke === id) n += t.jumlah;
    return n;
  });
  // Dompet bawaan: yang terakhir dipakai belanja, lalu yang terakhir dipakai apa pun, lalu tunai.
  D.dompetUtama = () => {
    const W = D.R.dompet, t = D.T.find(t => t.jenis === 'keluar' && W[t.dompet]) || D.T.find(t => W[t.dompet]);
    return t ? t.dompet : Object.keys(W).find(k => W[k].jenis === 'tunai') || Object.keys(W)[0];
  };
  D.terkumpul = id => (+D.R.tabungan[id]?.awal || 0) + jml(D.T.filter(t => t.jenis === 'nabung' && t.ke === id), t => t.jumlah);
  D.kategori = id => KAT[id] || (D.R.kategori[id] && { warna: WARNA_BARU[Object.keys(D.R.kategori).indexOf(id) % 6], ...D.R.kategori[id], masuk: D.R.kategori[id].jenis === 'masuk' }) || KAT.lain;
  D.daftarKat = jenis => [...Object.keys(KAT), ...Object.keys(D.R.kategori)].filter(k => !!D.kategori(k).masuk === (jenis === 'masuk'));

  /* ---------- Ketik cepat: "kemarin bakso 25rb pakai gopay" ---------- */
  D.tebak = teks => {
    let s = ' ' + teks.trim() + ' ', pilih = null;
    for (const m of s.matchAll(/(?:rp\.?\s*)?(\d[\d.,]*)\s*(ribu|rebu|rb|k|juta|jt)?(?![\p{L}\d])/giu)) {
      const sat = (m[2] || '').toLowerCase(), kali = /^(j)/.test(sat) ? 1e6 : sat ? 1e3 : 1;
      const mentah = m[1].replace(/[.,]+$/, '');
      let n = sat && !/^\d{1,3}([.,]\d{3})+$/.test(mentah) ? parseFloat(mentah.replace(',', '.')) * kali : +mentah.replace(/[.,]/g, '') * kali;
      if (!sat && n < 1000) n *= 1000;
      if (n > 0 && (!pilih || (sat && !pilih.sat) || (!!sat === !!pilih.sat && n > pilih.n))) pilih = { n: Math.round(n), sat, m };
    }
    if (!pilih || pilih.n > 1e12) return null;
    s = s.slice(0, pilih.m.index) + ' ' + s.slice(pilih.m.index + pilih.m[0].length);
    let tgl = null;
    s = s.replace(/\s(kemarin|kemaren)(?=\s)/i, () => (tgl = geser(hariIni(), -1), ' ')).replace(/\s(tadi|hari ini|barusan)(?=\s)/i, ' ');
    let dompet = null;
    for (const [id, d] of Object.entries(D.R.dompet)) {
      const nama = d.nama.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!nama) continue;
      s = s.replace(new RegExp(`\\s(?:pakai|pake|via|dari|ke|lewat)\\s+${nama}(?=\\s)`, 'i'), () => (dompet = id, ' '));
    }
    const catatan = s.replace(/\s+/g, ' ').trim(), kecil = catatan.toLowerCase(), kata = kecil.split(/[^\p{L}\d]+/u).filter(Boolean);
    let kat = kecil && D.T.find(t => t.kat && (t.catatan || '').toLowerCase() === kecil)?.kat;
    if (!kat) {
      let nilai = 0;
      for (const id of [...Object.keys(D.R.kategori), ...Object.keys(KAT)]) {
        const k = D.kategori(id), set = new Set((k.kata ?? k.nama.toLowerCase()).split(' ')), kena = kata.filter(w => set.has(w));
        const n = kena.length ? kena.length + (KAT[id]?.masuk ? .5 : 0) + 1 / (2 + kata.indexOf(kena[0])) : 0;
        if (n > nilai) nilai = n, kat = id;
      }
    }
    kat ||= 'lain';
    return { jenis: D.kategori(kat).masuk ? 'masuk' : 'keluar', jumlah: pilih.n, kat, tgl, dompet, catatan: catatan.charAt(0).toUpperCase() + catatan.slice(1) };
  };

  /* ---------- Data contoh: hanya di memori, tidak pernah disimpan ---------- */
  D.mulaiContoh = () => {
    let b = 7; const acak = (a, z) => { b = (b * 16807) % 2147483647; return a + b % (z - a + 1); };
    const h = hariIni(), T = {}, taruh = (tgl, o) => { if (tgl > h) return; const id = 'c' + Object.keys(T).length; T[id] = { jenis: 'keluar', catatan: '', dompet: 'tunai', oleh: acak(0, 1) ? 'a' : 'b', dibuat: Object.keys(T).length, ...o, tgl }; return id; };
    const kini = new Date(), lunas = { a: {}, b: {}, c: {}, d: {} };
    for (let n = 5; n >= 0; n--) {
      const y = kini.getFullYear(), m = kini.getMonth() - n, d = x => iso(new Date(y, m, x)), ym = d(1).slice(0, 7);
      const bayar = (k, x, jumlah, kat, catatan) => { const id = taruh(d(x), { jumlah, kat, catatan, tagihan: k + '@' + ym }); if (id) lunas[k][ym] = id; };
      bayar('a', 5, 900000, 'rumah', 'Kontrakan'); bayar('b', 10, 650000, 'cicilan', 'Cicilan motor'); bayar('c', 7, 150000, 'anak', 'SPP Kakak'); if (n) bayar('d', 28, acak(17, 23) * 10000, 'utilitas', 'Listrik');
      for (let x = 1; x <= 31; x++) {
        const t = d(x), libur = new Date(y, m, x).getDay() === 0; if (t.slice(0, 7) !== ym) break;
        if (!libur || t === h) taruh(t, { jenis: 'masuk', jumlah: acak(38, 58) * 5000, kat: 'gaji', catatan: 'Upah harian', oleh: 'a' });
        if (x % 3 === 0) taruh(t, { jenis: 'masuk', jumlah: acak(16, 32) * 5000, kat: 'usaha', catatan: 'Jualan kue', dompet: 'gopay', oleh: 'b' });
        if (x % 7 === 1) taruh(t, { jenis: 'nabung', jumlah: 100000, ke: x % 2 ? 'g1' : 'g2' });
        if (x % 2 && t !== h) taruh(t, { jumlah: acak(80, 170) * 1000, kat: 'dapur', catatan: ['Pasar pagi', 'Sayur dan telur', 'Beras 5 kg', 'Belanja warung'][acak(0, 3)] });
        if (x % 2 === 0 || t === h) taruh(t, { jumlah: acak(20, t === h ? 35 : 70) * 1000, kat: 'makan', catatan: ['Kopi dan roti', 'Bakso Pak Min', 'Makan siang', 'Jajan anak'][acak(0, 3)] });
        if (x % 3 === 1 || t === h) taruh(t, { jumlah: acak(15, 30) * 1000, kat: 'transport', catatan: 'Bensin' });
        if (x % 11 === 4 && t !== h) taruh(t, { jumlah: acak(40, 120) * 1000, kat: ['hiburan', 'pakaian', 'sehat', 'sosial'][acak(0, 3)] });
      }
    }
    const depan = iso(new Date(kini.getFullYear(), kini.getMonth() + 9, 1)).slice(0, 7), mulai = iso(new Date(kini.getFullYear(), kini.getMonth() - 5, 1)).slice(0, 7);
    const tg = (nama, jumlah, hari, kat, l) => ({ nama, jumlah, hari, tiap: 1, mulai, kat, dompet: 'tunai', lunas: l });
    contoh = { 'rumah/data': {
      siap: true, pola: 'harian', nama: 'Rumah Melati', anggota: { a: { nama: 'Ayah' }, b: { nama: 'Bunda' } },
      dompet: { tunai: { nama: 'Tunai', jenis: 'tunai', awal: 600000 }, gopay: { nama: 'GoPay', jenis: 'ewallet', awal: 150000 } },
      anggaran: { dapur: 2000000, makan: 800000, transport: 350000, hiburan: 200000 },
      tagihan: { a: tg('Kontrakan', 900000, 5, 'rumah', lunas.a), b: tg('Cicilan motor', 650000, 10, 'cicilan', lunas.b), c: tg('SPP Kakak', 150000, 7, 'anak', lunas.c), d: tg('Listrik', 200000, 28, 'utilitas', lunas.d) },
      tabungan: { g1: { nama: 'Dana darurat', target: 5000000, awal: 800000, tenggat: '', ikon: 'shield' }, g2: { nama: 'Mudik Lebaran', target: 6000000, awal: 1200000, tenggat: depan, ikon: 'plane' } },
    } };
    for (const id in T) { const p = 'bulan/' + T[id].tgl.slice(0, 7); (contoh[p] ||= { items: {} }).items[id] = T[id]; }
    berubah();
  };
  D.akhiriContoh = () => { contoh = null; berubah(); };
  D.berubah = berubah;
  susun();
  return D;
})();
