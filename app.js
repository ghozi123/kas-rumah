// Tampilan Kas rumah. Semua teks buatan pengguna lewat esc() sebelum masuk HTML.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ik = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IKON[n] || IKON.tag}</svg>`;
  const ingat = (k, v) => { try { if (v === undefined) return localStorage.getItem('kasrumah.' + k); localStorage.setItem('kasrumah.' + k, v); } catch { return null; } };
  const warna = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#7b8489';
  const ubin = (i, c) => `<span class="ubin" style="--c:${warna(c)}">${ik(i)}</span>`;

  let samar = ingat('samar') === '1', tab = 'beranda', ruas = 'anggaran', P = Data.periodeKini(), saring = 'semua', cari = '', batasBaris = 120, pilihHari = null, pilihBulan = null;
  let saya = ingat('saya'), D = null, buka = null;

  const angka = n => Math.round(n).toLocaleString('id-ID');
  const rp = n => samar ? 'Rp\u00a0••••' : (n < 0 ? '−' : '') + 'Rp\u00a0' + angka(Math.abs(n));
  const des = n => n.toLocaleString('id-ID', { maximumFractionDigits: n < 10 ? 1 : 0 });
  const singkat = n => { if (samar) return 'Rp\u00a0••••'; const a = Math.abs(n), s = n < 0 ? '−' : ''; return s + 'Rp\u00a0' + (a >= 1e9 ? des(a / 1e9) + '\u00a0M' : a >= 1e6 ? (a / 1e6).toLocaleString('id-ID', { maximumFractionDigits: a < 1e8 ? 2 : 0 }) + '\u00a0jt' : a >= 1e4 ? des(a / 1e3) + '\u00a0rb' : angka(a)); };
  const sumbu = n => samar ? '••' : n >= 1e6 ? des(n / 1e6) + ' jt' : n >= 1e3 ? des(n / 1e3) + ' rb' : angka(n);
  const tglPendek = s => keTgl(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  const sebut = s => { const n = selisih(hariIni(), s), d = keTgl(s); return n === 0 ? 'Hari ini' : n === -1 ? 'Kemarin' : n === 1 ? 'Besok' : d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', ...(d.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) }); };
  const sebutKecil = s => sebut(s).replace(/^(Hari ini|Kemarin|Besok)/, x => x.toLowerCase());
  const persen = (a, b) => b > 0 ? Math.min(100, Math.max(0, a / b * 100)) : 0;
  const dompetNama = id => Data.R.dompet[id]?.nama || 'Dompet terhapus';

  const info = t => t.jenis === 'pindah' ? { nama: 'Pindah uang', ikon: 'arrow-left-right', warna: '#55707b' }
    : t.jenis === 'nabung' ? { nama: Data.R.tabungan[t.ke]?.nama || 'Tabungan', ikon: Data.R.tabungan[t.ke]?.ikon || 'piggy-bank', warna: '#17828f' }
    : Data.kategori(t.kat);
  const barisTx = (t, pakaiTgl) => {
    const k = info(t), judul = t.catatan || (t.jenis === 'nabung' ? 'Nabung: ' + k.nama : k.nama);
    const org = Object.keys(Data.R.anggota).length > 1 && Data.R.anggota[t.oleh]?.nama;
    const sub = (t.jenis === 'pindah' ? [`${dompetNama(t.dompet)} ke ${dompetNama(t.ke)}`] : [t.catatan ? k.nama : dompetNama(t.dompet), org || (t.catatan && dompetNama(t.dompet))]).filter(Boolean).join(' · ');
    return `<button class="baris" data-buka="tx" data-arg="${esc(t.id)}">${ubin(k.ikon, k.warna)}<span class="teks"><b>${esc(judul)}</b><small>${esc(sub)}</small></span><span class="nilai ${t.jenis === 'masuk' ? 'masuk' : ''}">${t.jenis === 'masuk' ? '+' : t.jenis === 'keluar' ? '−' : ''}${rp(t.jumlah)}${pakaiTgl ? `<small>${esc(sebut(t.tgl).replace(/^\S+, (\d+ \S{3})\S*.*/, '$1'))}</small>` : ''}</span></button>`;
  };
  const tempo = n => n < 0 ? `<span class="awas">Telat ${-n} hari</span>` : n === 0 ? '<span class="awas">Hari ini</span>' : n === 1 ? 'Besok' : `${n} hari lagi`;
  const barisTagihan = b => { const k = Data.kategori(b.kat); return `<div class="baris"><button class="teks" data-buka="tagihan" data-arg="${esc(b.id)}" style="display:flex;gap:12px;align-items:center">${ubin(k.ikon, k.warna)}<span class="teks"><b>${esc(b.nama)}</b><small>${singkat(+b.jumlah || 0)} · ${tempo(b.sisa)}</small></span></button><button class="pil" data-aksi="bayar" data-arg="${esc(b.id)}">Bayar</button></div>`; };
  const kartuKosong = (i, c, h, p, tombol = '') => `<div class="kartu kaca kosong">${ubin(i, c)}<h2>${h}</h2><p>${p}</p>${tombol && `<div class="aksi">${tombol}</div>`}</div>`;

  /* ---------- Beranda ---------- */
  const isiBeranda = () => {
    const R = Data.R, jam = new Date().getHours();
    $('#b-salam').textContent = 'Selamat ' + (jam < 4 ? 'malam' : jam < 11 ? 'pagi' : jam < 15 ? 'siang' : jam < 18 ? 'sore' : 'malam');
    $('#b-nama').textContent = R.nama || 'Kas rumah';
    $('#b-intip').innerHTML = ik(samar ? 'eye-off' : 'eye'); $('#b-intip').setAttribute('aria-label', samar ? 'Tampilkan nominal' : 'Sembunyikan nominal');
    const hero = $('#b-hero'), kosong = $('#b-kosong'), pakai = R.siap || Data.T.length;
    $('#b-isi').hidden = !pakai; kosong.hidden = !!pakai;
    if (!pakai) {
      hero.innerHTML = '<div class="besar" style="font-size:38px;white-space:normal;letter-spacing:-.03em">Uang rumah,<br>jelas tiap hari</div>';
      kosong.innerHTML = belumDipasang ? `<div class="kartu kaca kosong pasang"><h2>Pasang dulu di iPhone</h2><ol>
          <li>Tekan tombol Bagikan ${ik('share')}<small>Kalau tidak kelihatan, tekan tombol titik tiga dulu. Bukanya harus di Safari.</small></li>
          <li>Pilih Tambah ke Layar Utama<small>Dalam bahasa Inggris: Add to Home Screen</small></li>
          <li>Buka Kas Rumah dari ikonnya<small>Sekali saja selagi ada internet. Setelah itu bisa dipakai tanpa internet.</small></li></ol>
          <p class="kecil">Isi catatannya nanti dari ikon itu, bukan dari halaman ini. Penyimpanannya terpisah.</p>
          <div class="aksi"><button class="kedua" data-aksi="contoh">Lihat contoh terisi</button></div></div>`
        : `<div class="kartu kaca kosong"><h2>Siapkan rumah dulu</h2><p>Isi cara kamu dapat uang dan isi dompet sekarang. Setelah itu tinggal catat, app yang menghitung jatah aman tiap hari.</p><p class="kecil">${keteranganLuring()}</p><div class="aksi"><button class="utama" data-buka="siapkan">Mulai</button><button class="kedua" data-aksi="contoh">Lihat contoh terisi</button><button class="tautan" style="min-height:44px" data-aksi="pulihkan">Pulihkan dari cadangan</button></div></div>`;
      return;
    }

    const j = Data.jatah(), k = j.rekap, bulat = n => Math.abs(n) < 1000 ? Math.round(Math.abs(n)) : Math.floor(Math.abs(n) / 1000) * 1000;
    if (j.harian) {
      if (!j.ada) hero.innerHTML = `<p>Keluar hari ini</p>${besar(j.kini)}<p class="ket"><span>Catat penghasilan hari ini,</span><span>nanti jatah belanja dihitung.</span></p>`;
      else if (j.mentah <= 0) hero.innerHTML = `<p>Kurang per hari</p>${besar(bulat(j.mentah))}<p class="ket"><span>Rata-rata masuk ${singkat(j.rata)} sehari,</span><span>perlu disisihkan ${singkat(j.sisihan.tagihan + j.sisihan.tabungan)}</span></p>`;
      else hero.innerHTML = `<p>${j.sisa >= 0 ? 'Aman dibelanjakan hari ini' : 'Lewat dari jatah hari ini'}</p>${besar(bulat(j.sisa))}<p class="ket"><span>Terpakai ${singkat(j.kini)} dari ${singkat(j.jatah)}</span><span>${j.dibatasi ? 'Dibatasi uang di dompet' : j.masukKini ? `Hari ini dapat ${singkat(j.masukKini)}` : 'Hari ini belum ada uang masuk'}</span></p>`;
    }
    else if (!j.kolam) hero.innerHTML = `<p>Keluar hari ini</p>${besar(j.kini)}<p class="ket">Isi batas belanja sebulan supaya jatah harian bisa dihitung.<br><button data-buka="batas">Atur batas belanja</button></p>`;
    else if (j.jatah <= 0) hero.innerHTML = `<p>${j.dariGaji ? 'Pemasukan' : 'Batas belanja'} periode ini lewat</p>${besar(Math.max(0, -j.tersisa))}<p class="ket">${j.belum ? `Sudah termasuk ${singkat(j.belum)} tagihan yang belum dibayar. ` : ''}Masih ${j.hari} hari sampai periode baru.</p>`;
    else hero.innerHTML = `<p>${j.sisa >= 0 ? 'Aman dibelanjakan hari ini' : 'Lewat dari jatah hari ini'}</p>${besar(Math.abs(j.sisa) < 1000 ? Math.abs(j.sisa) : Math.floor(Math.abs(j.sisa) / 1000) * 1000)}<p class="ket"><span>Terpakai ${singkat(j.kini)} dari ${singkat(j.jatah)}</span><span>Sisa ${singkat(j.tersisa)} untuk ${j.hari} hari</span></p>`;

    const pita = Data.contoh ? `<div class="pita kaca" style="margin-bottom:14px"><span>Ini data contoh, tidak disimpan.</span><button class="pil" data-aksi="akhiri-contoh">Selesai</button></div>`
      : Data.gagal ? '<div class="pita kaca" style="margin-bottom:14px"><span class="awas">HP ini tidak bisa menyimpan catatan baru. Cadangkan sekarang.</span><button class="pil" data-aksi="cadangkan">Cadangkan</button></div>'
      : perluCadangan() ? '<div class="pita kaca" style="margin-bottom:14px"><span>Catatan cuma ada di HP ini. Simpan cadangannya.</span><button class="pil" data-aksi="cadangkan">Cadangkan</button></div>' : '';
    const arus = (m, n, s) => `<div class="arus"><div><small><i class="titik" style="--c:var(--masuk)"></i>Masuk</small><b>${singkat(m)}</b></div><div><small><i class="titik" style="--c:var(--keluar)"></i>Keluar</small><b>${singkat(n)}</b></div><div><small>${s < 0 ? 'Kurang' : 'Sisa'}</small><b>${singkat(Math.abs(s))}</b></div></div>`;
    const upah = Data.T.find(t => t.jenis === 'masuk');
    if (j.harian) $('#b-ringkas').innerHTML = pita + `<div class="kartu kaca"><header><h2>Hari ini</h2><span class="kecil">${esc(new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }))}</span></header>${arus(j.masukKini, j.keluarKini, j.masukKini - j.keluarKini)}
      ${j.masukKini ? '' : `<div class="aksi" style="margin-top:14px"><button class="utama" data-aksi="catat-masuk">Catat penghasilan</button>${upah && upah.tgl < hariIni() ? `<button class="kedua" data-aksi="masuk-sama">Sama, ${singkat(upah.jumlah)}</button>` : ''}</div>`}
      <p class="kecil" style="margin-top:12px">${esc(k.p.bulan)}: masuk ${singkat(k.masuk)}, keluar ${singkat(k.keluar)}</p></div>`;
    else $('#b-ringkas').innerHTML = pita + `<div class="kartu kaca"><header><h2>${esc(k.p.nama)}</h2><span class="kecil">${tglPendek(k.p.a)} sampai ${tglPendek(geser(k.p.b, -1))}</span></header>
      <div class="arus"><div><small><i class="titik" style="--c:var(--masuk)"></i>Masuk</small><b>${singkat(k.masuk)}</b></div><div><small><i class="titik" style="--c:var(--keluar)"></i>Keluar</small><b>${singkat(k.keluar)}</b></div><div><small>${k.masuk - k.keluar - k.nabung < 0 ? 'Kurang' : 'Sisa'}</small><b>${singkat(Math.abs(k.masuk - k.keluar - k.nabung))}</b></div></div></div>`;

    const sh = j.harian && j.sisihan, isiSisih = sh ? sh.daftar.filter(x => x.sehari > 0) : [];
    $('#b-sisih').innerHTML = !sh ? '' : isiSisih.length ? `<div class="kartu kaca"><header><h2>Sisihkan hari ini</h2><b>${rp(sh.tagihan + sh.tabungan)}</b></header>${isiSisih.slice(0, 5).map(x => {
        const c = x.jenis === 'tagihan' ? Data.kategori(x.kat) : { ikon: x.ikon, warna: '#17828f' };
        return `<div class="baris">${ubin(c.ikon, c.warna)}<span class="teks"><b>${esc(x.nama)}</b><small>${x.jenis === 'tagihan' ? `Harusnya sudah ${singkat(x.harus)}` : x.kini >= x.sehari ? 'Hari ini sudah diisi' : 'Tabungan'}</small></span>${x.jenis === 'tabungan' && x.kini < x.sehari ? `<button class="pil" data-aksi="nabung" data-arg="${esc(x.id)}" data-jumlah="${x.sehari}">Isi ${angka(x.sehari)}</button>` : `<span class="nilai">${rp(x.sehari)}</span>`}</div>`;
      }).join('')}</div>`
      : !Object.keys(R.tagihan).length ? `<div class="kartu kaca"><h2>Ada tagihan bulanan?</h2><p class="kecil" style="margin:4px 0 12px">Masukkan kontrakan, listrik, atau cicilan. App membaginya jadi sisihan kecil tiap hari, jadi pas jatuh tempo uangnya sudah siap.</p><button class="kedua" style="width:100%" data-buka="tagihan">Tambah tagihan</button></div>` : '';

    const tg = Data.tagihan().filter(b => b.sisa <= (j.harian ? 3 : 10)).slice(0, 3);
    $('#b-tagihan').innerHTML = tg.length ? `<div class="kartu kaca"><header><h2>Tagihan terdekat</h2><button data-aksi="ke-tagihan">Semua</button></header>${tg.map(barisTagihan).join('')}</div>` : '';

    const h = hariIni(), hari = Array.from({ length: 7 }, (_, i) => geser(h, i - 6)), per = jns => hari.map(x => jml(Data.T.filter(t => t.tgl === x && t.jenis === jns), t => t.jumlah));
    const nilai = per('keluar'), masuk = j.harian ? per('masuk') : [], maks = Math.max(...nilai, ...masuk, 1), p = hari.includes(pilihHari) ? hari.indexOf(pilihHari) : 6;
    const awalCatat = Data.T.reduce((a, t) => t.tgl < a ? t.tgl : a, h), hariPakai = Math.min(7, selisih(awalCatat, h) + 1);
    const label = x => `<small>${keTgl(x).toLocaleDateString('id-ID', { weekday: 'short' })}</small>`;
    $('#b-minggu').innerHTML = !nilai.some(Boolean) && !masuk.some(Boolean) ? '' : j.harian
      ? `<div class="kartu kaca"><header style="margin:0"><h2>7 hari terakhir</h2><span class="kecil">${esc(sebut(hari[p]))}</span></header><p class="kunci"><span><i class="titik" style="--c:var(--masuk)"></i>Masuk <b>${singkat(masuk[p])}</b></span><span><i class="titik" style="--c:var(--keluar)"></i>Keluar <b>${singkat(nilai[p])}</b></span></p>
        <div class="batang dua" role="group" aria-label="Masuk dan keluar per hari">${hari.map((x, i) => `<button data-aksi="hari" data-arg="${x}" aria-pressed="${i === p}" aria-label="${sebut(x)}, masuk ${rp(masuk[i])}, keluar ${rp(nilai[i])}"><span><i style="--c:var(--masuk);--t:${masuk[i] / maks * 100}%"></i><i style="--c:var(--keluar);--t:${nilai[i] / maks * 100}%"></i></span>${label(x)}</button>`).join('')}</div>
        ${hariPakai > 1 ? `<p class="kecil" style="margin-top:8px">Rata-rata: masuk ${singkat(jml(masuk, x => x) / hariPakai)}, keluar ${singkat(jml(nilai, x => x) / hariPakai)}</p>` : ''}</div>`
      : `<div class="kartu kaca"><h2>Keluar 7 hari terakhir</h2><p class="baca" style="margin-top:8px">${rp(nilai[p])}</p><p class="kecil">${sebut(hari[p])}, rata-rata ${singkat(jml(nilai, x => x) / 7)} sehari</p>
        <div class="batang" role="group" aria-label="Pengeluaran per hari">${hari.map((x, i) => `<button data-aksi="hari" data-arg="${x}" aria-pressed="${i === p}" aria-label="${sebut(x)} ${rp(nilai[i])}"><span><i style="--c:var(--keluar);--t:${nilai[i] / maks * 100}%"></i></span>${label(x)}</button>`).join('')}</div></div>`;

    const dp = Object.entries(R.dompet);
    $('#b-dompet').innerHTML = `<div class="judul"><h2>Dompet <span style="font-weight:500">${rp(jml(dp, ([id]) => Data.saldo(id)))}</span></h2><button class="tautan" data-buka="dompet">Tambah</button></div><div class="rel">${dp.map(([id, d]) => { const [, i, c] = JENIS_DOMPET[d.jenis] || JENIS_DOMPET.tunai; return `<button class="dompet kaca" data-buka="dompet" data-arg="${esc(id)}">${ubin(i, c)}<span><span class="nama" style="display:block">${esc(d.nama)}</span><b>${singkat(Data.saldo(id))}</b></span></button>`; }).join('')}</div>`;

    const akhir = Data.T.slice(0, 6);
    $('#b-akhir').innerHTML = akhir.length ? `<div class="kartu kaca"><header><h2>Terakhir dicatat</h2><button data-aksi="ke-riwayat">Semua</button></header>${akhir.map(t => barisTx(t, true)).join('')}</div>` : kartuKosong('receipt-text', '#17828f', 'Belum ada catatan', 'Ketik di atas, misalnya "beras 5 kg 75rb", atau tekan tombol tambah.');
  };
  // Di iPhone, Safari dan app di layar utama punya penyimpanan terpisah, dan Safari bisa menghapus isinya. Jadi harus dipasang dulu.
  const belumDipasang = navigator.standalone === false;
  const keteranganLuring = () => Data.luring ? 'Siap dipakai tanpa internet.' : 'Mode tanpa internet belum siap. Biarkan terbuka sebentar selagi ada internet.';
  const perluCadangan = () => { const c = Data.cadangan; return Data.T.length >= 10 && (!c || selisih(c.tgl, hariIni()) >= 14); };
  const besar = n => { const s = samar ? '•••••' : angka(n); return `<div class="besar ${s.length > 8 ? 'panjang' : ''}"><small>Rp</small>${s}</div>`; };

  const lihatCepat = () => {
    const g = Data.tebak($('#cepat').value), b = $('#cepat-lihat');
    $('#cepat-ok').disabled = !g; b.hidden = !g;
    if (g) { const k = Data.kategori(g.kat); b.innerHTML = `${ubin(k.ikon, k.warna)}<span>${esc(k.nama)}<br><span class="kecil">${sebut(g.tgl || hariIni())}${g.dompet ? ', ' + esc(dompetNama(g.dompet)) : ''}</span></span><b>${g.jenis === 'masuk' ? '+' : '−'}Rp\u00a0${angka(g.jumlah)}</b>${ik('chevron-right')}`; b.setAttribute('aria-label', `Ubah rincian: ${k.nama}, Rp ${angka(g.jumlah)}`); }
    return g;
  };

  /* ---------- Riwayat ---------- */
  const isiPeriode = () => $$('[data-periode]').forEach(e => { const p = Data.periode(P); e.innerHTML = `<button data-aksi="mundur" aria-label="Periode sebelumnya">${ik('chevron-left')}</button><span>${esc(p.n.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }))}</span><button data-aksi="maju" aria-label="Periode berikutnya" ${P >= Data.periodeKini() ? 'disabled' : ''}>${ik('chevron-right')}</button>`; });
  const cocok = () => {
    const p = Data.periode(P), q = cari.trim().toLowerCase();
    return Data.T.filter(t => (q || (t.tgl >= p.a && t.tgl < p.b) || (P >= Data.periodeKini() && t.tgl >= p.b)) && (saring === 'semua' || t.jenis === saring || t.kat === saring)
      && (!q || [t.catatan, info(t).nama, dompetNama(t.dompet), Data.R.anggota[t.oleh]?.nama, t.jumlah].join(' ').toLowerCase().includes(q)));
  };
  const isiRiwayat = () => {
    const pakai = new Set(Data.T.map(t => t.kat).filter(Boolean)), tombol = [['semua', 'Semua'], ['keluar', 'Keluar'], ['masuk', 'Masuk'], ['pindah', 'Pindah'], ['nabung', 'Nabung'], ...[...Data.daftarKat('keluar'), ...Data.daftarKat('masuk')].filter(k => pakai.has(k)).map(k => [k, Data.kategori(k).nama])];
    const geserX = $('#r-saring').scrollLeft;
    $('#r-saring').innerHTML = tombol.map(([k, n]) => `<button data-aksi="saring" data-arg="${esc(k)}" aria-pressed="${k === saring}">${esc(n)}</button>`).join(''); $('#r-saring').scrollLeft = geserX;
    const semua = cocok(), t = semua.slice(0, batasBaris), hari = Map.groupBy ? Map.groupBy(t, x => x.tgl) : t.reduce((m, x) => m.set(x.tgl, [...(m.get(x.tgl) || []), x]), new Map());
    const total = jml(semua, x => x.jenis === 'keluar' ? x.jumlah : 0), masuk = jml(semua, x => x.jenis === 'masuk' ? x.jumlah : 0);
    $('#r-daftar').innerHTML = !semua.length
      ? kartuKosong(cari || saring !== 'semua' ? 'search' : 'receipt-text', '#17828f', cari || saring !== 'semua' ? 'Tidak ketemu' : 'Belum ada catatan', cari ? 'Coba kata lain. Pencarian mencakup semua bulan.' : 'Periode ini masih kosong.', cari || saring !== 'semua' ? '<button class="kedua" data-aksi="reset-cari">Hapus saringan</button>' : '<button class="utama" data-buka="tx">Catat transaksi</button>')
      : `<div class="kartu kaca"><div class="arus" style="grid-template-columns:1fr 1fr"><div><small><i class="titik" style="--c:var(--keluar)"></i>Keluar</small><b>${rp(total)}</b></div><div><small><i class="titik" style="--c:var(--masuk)"></i>Masuk</small><b>${rp(masuk)}</b></div></div></div>`
        + [...hari].map(([d, x]) => `<div class="kartu kaca hari"><header><h2>${esc(sebut(d))}</h2><span>${rp(jml(x, y => y.jenis === 'keluar' ? y.jumlah : 0))}</span></header>${x.map(y => barisTx(y)).join('')}</div>`).join('')
        + (semua.length > t.length ? `<button class="kedua kaca" data-aksi="lagi">Tampilkan ${Math.min(120, semua.length - t.length)} lagi</button>` : '');
  };

  /* ---------- Rencana ---------- */
  const isiRencana = () => {
    $$('#n-ruas button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.ruas === ruas); b.dataset.aksi = 'ruas'; b.dataset.arg = b.dataset.ruas; });
    $('#n-isi').innerHTML = { anggaran: isiAnggaran, tagihan: isiTagihan, tabungan: isiTabungan }[ruas]();
  };
  const isiAnggaran = () => {
    const k = Data.rekap(Data.periodeKini()), batas = Data.batas(), lalu = selisih(k.p.a, hariIni()) + 1, titik = lalu / k.p.hari * 100, A = Data.R.anggaran;
    const semua = Data.daftarKat('keluar'), ada = semua.filter(x => +A[x] > 0), belum = semua.filter(x => !(+A[x] > 0)).sort((a, b) => (k.kat[b] || 0) - (k.kat[a] || 0));
    const warnaBar = (n, m) => n > m ? 'var(--keluar)' : n > m * .85 ? 'var(--kuning)' : 'var(--masuk)';
    const sisa = batas - k.keluar, laju = k.keluar / lalu * k.p.hari;
    const j = Data.jatah(), hr = j.harian;
    return (hr ? `<div class="kartu kaca"><p class="kecil">${j.patok ? 'Batas belanja sehari' : 'Jatah belanja sehari, dihitung otomatis'}</p><p class="baca">${j.ada ? rp(Math.max(0, j.patok || j.mentah)) : 'Belum bisa dihitung'}</p>${j.ada ? `<div class="meter" style="--p:${persen(j.kini, j.jatah)}%;--c:${warnaBar(j.kini, j.jatah)}"><i></i></div>` : ''}
        <p class="kecil" style="margin-top:10px">${!j.ada ? 'Catat penghasilan dulu, atau patok sendiri batasnya.' : j.patok ? `Hari ini terpakai ${singkat(j.kini)}.` : `Rata-rata masuk ${singkat(j.rata)} sehari (${j.rataHari} hari terakhir), dikurangi sisihan ${singkat(j.sisihan.tagihan + j.sisihan.tabungan)}. Hari ini terpakai ${singkat(j.kini)}.`}</p>
        <div class="aksi" style="margin-top:12px"><button class="kedua" data-buka="batas">${j.patok ? 'Ubah batas sehari' : 'Patok sendiri'}</button></div></div>`
      : batas ? `<div class="kartu kaca"><p class="kecil">${sisa >= 0 ? 'Sisa batas belanja' : 'Lewat batas belanja'}, ${esc(k.p.bulan)}</p><p class="baca">${rp(Math.abs(sisa))}</p><div class="meter" style="--p:${persen(k.keluar, batas)}%;--h:${titik}%;--c:${warnaBar(k.keluar, batas)}"><i></i><u></u></div>
        <p class="kecil" style="margin-top:10px">Terpakai ${singkat(k.keluar)} dari ${singkat(batas)}. Garis tegak menandai hari ke-${lalu} dari ${k.p.hari}.${lalu >= 5 && laju > batas * 1.05 && sisa > 0 ? ` <span class="awas">Kalau begini terus, akhir periode bisa sampai ${singkat(laju)}.</span>` : ''}</p>
        <div class="aksi" style="margin-top:12px"><button class="kedua" data-buka="batas">Ubah batas total</button></div></div>`
      : kartuKosong('target', '#ee5430', 'Belum ada batas belanja', 'Tentukan batas total sebulan, lalu bagi per kategori kalau mau lebih rapi.', '<button class="utama" data-buka="batas">Atur batas total</button>'))
      + (ada.length ? `<div class="kartu kaca"><h2 style="margin-bottom:4px">Per kategori sebulan</h2>${ada.map(x => { const c = Data.kategori(x), n = k.kat[x] || 0, m = +A[x]; return `<button class="anggar" data-buka="anggaran" data-arg="${esc(x)}"><span class="baris">${ubin(c.ikon, c.warna)}<span class="teks"><b>${esc(c.nama)}</b><small>${singkat(n)} dari ${singkat(m)}</small></span><span class="nilai ${n > m ? 'awas' : ''}">${singkat(Math.abs(m - n))}<small>${n > m ? 'lewat' : 'sisa'}</small></span></span><span class="meter" style="display:block;--p:${persen(n, m)}%;--h:${titik}%;--c:${warnaBar(n, m)}"><i></i><u></u></span></button>`; }).join('')}</div>` : '')
      + `<div class="kartu kaca"><h2>Belum dibatasi</h2>${belum.map(x => { const c = Data.kategori(x); return `<button class="baris" data-buka="anggaran" data-arg="${esc(x)}">${ubin(c.ikon, c.warna)}<span class="teks"><b>${esc(c.nama)}</b><small>Terpakai ${singkat(k.kat[x] || 0)}</small></span><span class="pil" style="display:grid;place-items:center">Atur</span></button>`; }).join('')}</div>`;
  };
  const isiTagihan = () => {
    const semua = Data.tagihan(), p = Data.periode(Data.periodeKini()), perlu = semua.filter(b => b.tgl < p.b), nanti = semua.filter(b => b.tgl >= p.b);
    if (!semua.length) return kartuKosong('calendar-days', '#c08a00', 'Belum ada tagihan rutin', 'Masukkan listrik, internet, SPP, atau cicilan. Tagihan dibagi jadi sisihan harian dan otomatis dipotong dari jatah belanja.', '<button class="utama" data-buka="tagihan">Tambah tagihan</button>');
    return `<div class="kartu kaca"><p class="kecil">${perlu.length ? `${perlu.length} tagihan belum dibayar di periode ini` : 'Periode ini'}</p><p class="baca">${perlu.length ? rp(jml(perlu, b => +b.jumlah || 0)) : 'Semua sudah lunas'}</p>${Data.harian() ? (s => `<p class="kecil" style="margin-top:4px">Sisihkan ${singkat(s.tagihan)} sehari. Sampai hari ini harusnya sudah terkumpul ${singkat(s.harus)}.</p>`)(Data.sisihan()) : ''}<div class="aksi" style="margin-top:12px"><button class="kedua" data-buka="tagihan">Tambah tagihan</button></div></div>`
      + (perlu.length ? `<div class="kartu kaca"><h2>Perlu dibayar</h2>${perlu.map(barisTagihan).join('')}</div>` : '')
      + (nanti.length ? `<div class="kartu kaca"><h2>Berikutnya</h2>${nanti.map(b => { const k = Data.kategori(b.kat); return `<button class="baris" data-buka="tagihan" data-arg="${esc(b.id)}">${ubin(k.ikon, k.warna)}<span class="teks"><b>${esc(b.nama)}</b><small>Jatuh tempo ${tglPendek(b.tgl)}</small></span><span class="nilai">${singkat(+b.jumlah || 0)}</span></button>`; }).join('')}</div>` : '');
  };
  const cincin = p => `<svg class="cincin" viewBox="0 0 76 76" role="img" aria-label="${Math.floor(p)} persen"><circle cx="38" cy="38" r="32" fill="none" stroke="var(--isi)" stroke-width="8"/>${p > 0 ? `<circle cx="38" cy="38" r="32" fill="none" stroke="var(--masuk)" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="${p} 100" transform="rotate(-90 38 38)"/>` : ''}<text x="38" y="44" text-anchor="middle">${Math.floor(p)}%</text></svg>`;
  const isiTabungan = () => {
    const semua = Object.entries(Data.R.tabungan);
    if (!semua.length) return kartuKosong('piggy-bank', '#17828f', 'Mau nabung buat apa?', 'Dana darurat, mudik, uang pangkal sekolah. Tentukan target, app menghitung berapa yang perlu disisihkan.', '<button class="utama" data-buka="tabungan">Buat tujuan</button>');
    return `<div class="kartu kaca"><p class="kecil">Total terkumpul</p><p class="baca">${rp(jml(semua, ([id]) => Data.terkumpul(id)))}</p><div class="aksi" style="margin-top:12px"><button class="kedua" data-buka="tabungan">Tujuan baru</button></div></div>`
      + semua.map(([id, g]) => {
        const n = Data.terkumpul(id), kurang = Math.max(0, g.target - n), h = hariIni(), bln = g.tenggat ? (+g.tenggat.slice(0, 4) - +h.slice(0, 4)) * 12 + (+g.tenggat.slice(5, 7) - +h.slice(5, 7)) : 0;
        return `<div class="kartu kaca"><div class="tujuan">${cincin(persen(n, g.target))}<div class="teks"><b style="font-size:18px">${esc(g.nama)}</b><p class="kecil">${singkat(n)} dari ${singkat(+g.target)}</p><p class="kecil" style="margin-top:3px">${!kurang ? 'Target tercapai' : bln > 0 ? `Sisihkan ${Data.harian() ? singkat(Math.ceil(kurang / Math.max(1, selisih(h, g.tenggat + '-01')) / 500) * 500) + ' per hari' : singkat(Math.ceil(kurang / bln / 1000) * 1000) + ' per bulan'} sampai ${keTgl(g.tenggat + '-01').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}` : `Kurang ${singkat(kurang)} lagi`}</p></div></div><div class="aksi"><button class="kedua" data-aksi="nabung" data-arg="${esc(id)}">Isi tabungan</button><button class="kedua" data-buka="tabungan" data-arg="${esc(id)}">Ubah</button></div></div>`;
      }).join('');
  };

  /* ---------- Laporan ---------- */
  const banding = () => {
    const k = Data.rekap(P), s = Data.rekap(P - 1), kini = P === Data.periodeKini(), n = kini ? selisih(k.p.a, hariIni()) + 1 : 99;
    const kum = (r, m) => { const a = Array(Math.min(r.p.hari, m)).fill(0); for (const t of r.daftarKeluar) { const i = selisih(r.p.a, t.tgl); if (i < a.length) a[i] += t.jumlah; } for (let i = 1; i < a.length; i++) a[i] += a[i - 1]; return a; };
    const A = kum(k, n), B = kum(s, 99), sama = kini ? B[Math.min(A.length, B.length) - 1] : s.keluar;
    return { k, s, kini, A, B, sama, beda: A[A.length - 1] - sama };
  };
  const kalimat = ({ k, s, kini, sama, beda }) => {
    if (!k.t.length) return 'Belum ada catatan di periode ini';
    const teratas = Object.entries(k.kat).sort((a, b) => b[1] - a[1])[0];
    if (!s.daftarKeluar.length || !sama) return teratas ? `${esc(Data.kategori(teratas[0]).nama)} paling besar, ${singkat(teratas[1])}` : `Pemasukan ${singkat(k.masuk)}, belum ada pengeluaran`;
    if (Math.abs(beda) < sama * .02) return `Belanja hampir sama dengan ${s.p.bulan}`;
    return beda < 0 ? `Lebih hemat ${singkat(-beda)} dari ${s.p.bulan}${kini ? ' di hari yang sama' : ''}` : `Belanja naik ${singkat(beda)} dari ${s.p.bulan}${kini ? ' di hari yang sama' : ''}`;
  };
  const kartuUpah = k => {
    if (!Data.harian() || !k.masuk) return '';
    const h = hariIni(), per = {}; for (const t of k.t) if (t.jenis === 'masuk') per[t.tgl] = (per[t.tgl] || 0) + t.jumlah;
    const lewat = P === Data.periodeKini() ? selisih(k.p.a, h) + 1 : k.p.hari, [top, n] = Object.entries(per).sort((a, b) => b[1] - a[1])[0], kerja = Object.keys(per).length;
    return `<div class="kartu kaca"><h2>Penghasilan harian</h2><p class="baca" style="margin-top:6px">${rp(k.masuk / kerja)}</p><p class="kecil">rata-rata tiap hari ada uang masuk</p>
      <p class="kecil" style="margin-top:10px">Ada uang masuk di ${kerja} dari ${lewat} hari. Paling besar ${singkat(n)} pada ${esc(sebut(top).toLowerCase().includes('hari ini') ? 'hari ini' : tglPendek(top))}.</p></div>`;
  };
  let lebarGaris = 0;
  const isiLaporan = () => {
    const b = banding(), { k, s } = b, kat = Object.entries(k.kat).sort((x, y) => y[1] - x[1]), maks = kat[0]?.[1] || 1;
    const enam = Array.from({ length: 6 }, (_, i) => Data.rekap(P - 5 + i)), atas = Math.max(1, ...enam.flatMap(e => [e.masuk, e.keluar])), pb = pilihBulan ?? 5, e = enam[pb];
    const org = Object.entries(Data.R.anggota), perOrang = org.map(([id, o]) => [o.nama, jml(k.daftarKeluar.filter(t => t.oleh === id), t => t.jumlah)]).sort((x, y) => y[1] - x[1]);
    const lain = k.keluar - jml(perOrang, x => x[1]); if (lain > 0) perOrang.push(['Tanpa nama', lain]);
    $('#l-isi').innerHTML = `<div class="kartu kaca"><p class="temuan">${kalimat(b)}</p><div class="arus"><div><small><i class="titik" style="--c:var(--masuk)"></i>Masuk</small><b>${singkat(k.masuk)}</b></div><div><small><i class="titik" style="--c:var(--keluar)"></i>Keluar</small><b>${singkat(k.keluar)}</b></div><div><small>Ditabung</small><b>${singkat(k.nabung)}</b></div></div></div>`
      + kartuUpah(k)
      + (k.daftarKeluar.length || s.daftarKeluar.length ? `<div class="kartu kaca garis"><h2>Belanja dari hari ke hari</h2><p class="kunci" id="g-baca" aria-live="off"></p><svg id="g-garis" role="img" aria-label="Pengeluaran kumulatif periode ini dibanding periode sebelumnya"></svg></div>` : '')
      + (kat.length ? `<div class="kartu kaca"><h2>Ke mana uangnya</h2>${kat.map(([id, n]) => { const c = Data.kategori(id), l = s.kat[id] || 0; return `<button class="anggar" data-aksi="lihat-kat" data-arg="${esc(id)}"><span class="baris">${ubin(c.ikon, c.warna)}<span class="teks"><b>${esc(c.nama)}</b><small>${l ? `${s.p.pendek} ${singkat(l)}` : `Belum ada di ${s.p.pendek}`}</small></span><span class="nilai">${singkat(n)}<small>${Math.round(n / k.keluar * 100)}%</small></span></span><span class="meter" style="display:block;--p:${n / maks * 100}%;--c:${warna(c.warna)}"><i></i></span></button>`; }).join('')}</div>` : '')
      + `<div class="kartu kaca"><h2>Enam bulan</h2><p class="kunci"><span><i class="titik" style="--c:var(--masuk)"></i>Masuk <b>${singkat(e.masuk)}</b></span><span><i class="titik" style="--c:var(--keluar)"></i>Keluar <b>${singkat(e.keluar)}</b></span></p>
        <div class="batang dua" role="group" aria-label="Masuk dan keluar per bulan">${enam.map((x, i) => `<button data-aksi="bulan" data-arg="${i}" aria-pressed="${i === pb}" aria-label="${esc(x.p.nama)}, masuk ${rp(x.masuk)}, keluar ${rp(x.keluar)}"><span><i style="--c:var(--masuk);--t:${x.masuk / atas * 100}%"></i><i style="--c:var(--keluar);--t:${x.keluar / atas * 100}%"></i></span><small>${esc(x.p.pendek)}</small></button>`).join('')}</div>
        <details><summary>Lihat tabel</summary><table><thead><tr><th>Bulan</th><th>Masuk</th><th>Keluar</th><th>Ditabung</th></tr></thead><tbody>${enam.map(x => `<tr><td>${esc(x.p.pendek)}</td><td>${singkat(x.masuk).replace('Rp\u00a0', '')}</td><td>${singkat(x.keluar).replace('Rp\u00a0', '')}</td><td>${singkat(x.nabung).replace('Rp\u00a0', '')}</td></tr>`).join('')}</tbody></table></details></div>`
      + (org.length > 1 && k.keluar ? `<div class="kartu kaca"><h2>Siapa yang belanja</h2>${perOrang.map(([n, x]) => `<div class="anggar"><div style="display:flex;justify-content:space-between"><b style="font-weight:600">${esc(n)}</b><span class="nilai">${singkat(x)}</span></div><div class="meter" style="--p:${persen(x, k.keluar)}%;--c:var(--keluar)"><i></i></div></div>`).join('')}</div>` : '')
      + `<div class="kartu kaca"><h2>Bagikan</h2><p class="kecil" style="margin:4px 0 12px">Ringkasan ${esc(k.p.nama)} siap ditempel ke WhatsApp. CSV berisi semua transaksi, bisa dibuka di Excel.</p><div class="aksi"><button class="kedua" data-aksi="salin">Salin ringkasan</button><button class="kedua" data-aksi="csv">Simpan CSV</button></div></div>`;
    lebarGaris = 0; gambarGaris();
  };
  const gambarGaris = () => {
    const svg = $('#g-garis'); if (!svg?.clientWidth) return; if (svg.clientWidth === lebarGaris) return;
    const w = lebarGaris = svg.clientWidth, h = 170, { k, s, A, B } = banding(), n = Math.max(k.p.hari, s.p.hari), kiri = 48, x = i => kiri + i / (n - 1) * (w - kiri - 8);
    const mentah = Math.max(...A, ...B, 1), sat = 10 ** Math.floor(Math.log10(mentah)), atas = [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map(m => m * sat).find(v => v >= mentah) || mentah, y = v => h - 26 - v / atas * (h - 40);
    const jalur = a => a.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(''), akhir = A.length - 1;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = [0, .5, 1].map(f => `<path d="M${kiri} ${y(atas * f)}H${w - 8}" stroke="var(--garis)"/><text x="${kiri - 8}" y="${y(atas * f) + 4}" text-anchor="end">${sumbu(atas * f)}</text>`).join('')
      + [0, Math.round((n - 1) / 2), n - 1].map((i, j) => `<text x="${x(i)}" y="${h - 6}" text-anchor="${['start', 'middle', 'end'][j]}">${tglPendek(geser(k.p.a, i))}</text>`).join('')
      + `<path d="${jalur(B)}" fill="none" stroke="var(--ink2)" stroke-width="2" stroke-linejoin="round" opacity=".55"/><path d="${jalur(A)}L${x(akhir)} ${y(0)}L${x(0)} ${y(0)}Z" fill="var(--keluar)" opacity=".12"/><path d="${jalur(A)}" fill="none" stroke="var(--keluar)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
         <path id="g-garisan" stroke="var(--ink2)" d=""/><circle id="g-titik" r="5" fill="var(--keluar)" stroke="var(--kaca1)" stroke-width="2"/>`;
    const tunjuk = i => {
      const a = A[Math.min(i, akhir)], b = B[Math.min(i, B.length - 1)];
      $('#g-baca').innerHTML = `<span>${tglPendek(geser(k.p.a, i))}</span>${i <= akhir ? `<span><i class="titik" style="--c:var(--keluar)"></i>${esc(k.p.pendek)} <b>${singkat(a)}</b></span>` : ''}<span><i class="titik" style="--c:var(--ink2)"></i>${esc(s.p.pendek)} <b>${singkat(b)}</b></span>`;
      $('#g-garisan').setAttribute('d', `M${x(i)} ${y(atas)}V${y(0)}`); const c = $('#g-titik'); c.setAttribute('cx', x(Math.min(i, akhir))); c.setAttribute('cy', y(a));
    };
    tunjuk(akhir);
    svg.onpointermove = svg.onpointerdown = ev => { const r = svg.getBoundingClientRect(); tunjuk(Math.max(0, Math.min(n - 1, Math.round((ev.clientX - r.left - kiri) / (w - kiri - 8) * (n - 1))))); };
    svg.onpointerleave = () => tunjuk(akhir);
  };

  /* ---------- Lembar (panel bawah) ---------- */
  const dlg = $('#lembar'), badan = $('#lembar-isi');
  const kepala = (judul, kanan = '<span></span>') => `<header class="kepala"><button class="bulat" data-aksi="tutup" aria-label="Tutup">${ik('x')}</button><h2 id="judul-lembar">${judul}</h2>${kanan}</header>`;
  const tutup = () => { if (!dlg.open) return; buka = D = null; dlg.classList.add('tutup'); setTimeout(() => { dlg.close(); dlg.classList.remove('tutup'); dlg.style.transform = ''; if (nanti) segarkan(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220); };
  const bukaLembar = (nama, arg, isi) => {
    if (belumDipasang && !Data.contoh && !Data.R.siap && !Data.T.length) return kabar('Pasang dulu ke layar utama');
    D = null; buka = { nama, arg }; LEMBAR[nama](arg, isi); if (!dlg.open) dlg.showModal(); const b = $('.badan', badan); if (b) b.scrollTop = 0; document.activeElement?.blur?.(); };
  dlg.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) tutup(); });
  { let y0 = null, t0 = 0;
    badan.addEventListener('pointerdown', e => { if (e.target.closest('.kepala') && !e.target.closest('button,select,input')) { y0 = e.clientY; t0 = Date.now(); e.target.setPointerCapture(e.pointerId); } });
    badan.addEventListener('pointermove', e => { if (y0 !== null) dlg.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
    const lepas = e => { if (y0 === null) return; const d = e.clientY - y0; y0 = null; if (d > 110 || (d > 40 && Date.now() - t0 < 220)) { dlg.style.transform = ''; tutup(); } else dlg.style.transform = ''; };
    badan.addEventListener('pointerup', lepas); badan.addEventListener('pointercancel', lepas); }

  const uang = (id, n, ph = '0') => `<input id="${id}" class="uang" inputmode="numeric" placeholder="${ph}" autocomplete="off" value="${+n ? angka(+n) : ''}">`;
  const nilaiUang = id => +($('#' + id)?.value || '').replace(/\D/g, '');
  const medan = (l, i) => `<label class="medan"><span>${l}</span>${i}</label>`;
  const pilihan = (o, v) => o.map(([k, n]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('');
  const pilihKat = (v, j = 'keluar') => pilihan(Data.daftarKat(j).map(k => [k, Data.kategori(k).nama]), v);
  const pilihDompet = v => pilihan(Object.entries(Data.R.dompet).map(([id, d]) => [id, d.nama]), v);
  const kaki = (simpan, hapus) => `<p class="salah" id="salah" role="alert"></p><button class="utama" data-simpan="${simpan}">Simpan</button>${hapus ? `<button class="hapus" data-hapus="${simpan}">${hapus}</button>` : ''}`;
  const salah = s => { const e = $('#salah'); if (e) e.textContent = s; return false; };
  const IKON_PILIH = ['tag', 'house', 'car', 'bike', 'plane', 'graduation-cap', 'baby', 'shield', 'gift', 'heart-pulse', 'dog', 'wrench', 'smartphone', 'leaf', 'coffee', 'users', 'wifi', 'droplets'];
  const pilihIkon = v => `<div class="pilih-ikon" id="p-ikon" role="group" aria-label="Ikon">${IKON_PILIH.map(i => `<button type="button" data-aksi="ikon" data-arg="${i}" aria-pressed="${i === v}" aria-label="Ikon ${i}">${ubin(i, '#17828f')}</button>`).join('')}</div>`;
  const ikonTerpilih = () => $('#p-ikon [aria-pressed=true]')?.dataset.arg || 'tag';

  const sehari = n => +n ? `Sekitar Rp\u00a0${angka(+n / Data.periode(Data.periodeKini()).hari)} sehari.` : 'Misalnya jajan Rp\u00a020.000 sehari berarti sekitar Rp\u00a0600.000 sebulan.';
  const LEMBAR = {
    tx(id, isi) {
      const lama = Data.T.find(t => t.id === id), terakhir = Data.T.find(t => t.jenis === 'keluar');
      const dompet = Data.dompetUtama();
      D = { jenis: 'keluar', jumlah: 0, kat: null, tgl: null, catatan: '', dompet, ke: null, oleh: Data.R.anggota[saya] ? saya : Object.keys(Data.R.anggota)[0] || null, tagihan: null, ...(lama || {}), ...(isi || {}), lama };
      D.dompet ||= dompet;
      badan.innerHTML = `<header class="kepala"><button class="bulat" data-aksi="tutup" aria-label="Tutup">${ik('x')}</button><h2 id="judul-lembar">${lama ? 'Ubah catatan' : D.tagihan ? 'Bayar tagihan' : D.jenis === 'nabung' ? 'Isi tabungan' : 'Catat'}</h2>${lama ? `<button class="bulat" data-aksi="hapus-tx" aria-label="Hapus transaksi">${ik('trash-2')}</button>` : '<span></span>'}</header>
        <div class="badan" style="flex:1 1 auto">${D.jenis === 'nabung' || D.tagihan ? '' : `<div class="ruas" role="group" aria-label="Jenis transaksi">${[['keluar', 'Keluar'], ['masuk', 'Masuk'], ['pindah', 'Pindah']].map(([k, n]) => `<button data-aksi="jenis" data-arg="${k}">${n}</button>`).join('')}</div>`}
        <div class="jumlah" id="t-jumlah" aria-live="polite"></div><div id="t-kat"></div><div class="opsi" id="t-opsi"></div>
        <input id="t-catatan" class="isian" placeholder="${D.jenis === 'nabung' ? 'Catatan' : 'Catatan, misalnya beras 5 kg'}" aria-label="Catatan" maxlength="120" enterkeyhint="done" value="${esc(D.catatan)}"><p class="salah" id="salah" role="alert" hidden></p></div>
        <div class="tuts">${['1', '2', '3', '⌫', '4', '5', '6', 'OK', '7', '8', '9', '000', '0', '00'].map(t => t === 'OK' ? `<button class="simpan" data-aksi="simpan-tx">${ik('check')}Simpan</button>` : `<button data-tuts="${t}" aria-label="${t === '⌫' ? 'Hapus angka' : t}">${t === '⌫' ? ik('delete') : t}</button>`).join('')}</div>`;
      isiTx();
    },
    siapkan() {
      const R = Data.R;
      badan.innerHTML = kepala('Siapkan rumah') + `<div class="badan">
        <div class="daftar">${medan('Nama rumah', `<input id="s-nama" placeholder="Rumah kita" maxlength="30" value="${esc(R.nama || '')}">`)}${medan('Yang ikut mencatat', '<input id="s-orang" placeholder="Ayah, Bunda" maxlength="80">')}</div><p class="kecil catatan-kaki">Pisahkan nama dengan koma. Catatan bisa dilihat per orang.</p>
        <div class="ruas" id="s-pola" role="group" aria-label="Cara dapat uang">${[['harian', 'Upah harian'], ['bulanan', 'Gaji bulanan']].map(([v, n]) => `<button data-aksi="pola" data-arg="${v}" aria-pressed="${v === 'harian'}">${n}</button>`).join('')}</div>
        <div data-pola="harian"><div class="daftar">${medan('Batas belanja sehari', uang('s-batashari', R.batasHari, 'Otomatis'))}</div><p class="kecil catatan-kaki" style="margin-top:8px">Kosongkan saja kalau mau dihitung dari rata-rata penghasilan, dikurangi sisihan tagihan dan tabungan.</p></div>
        <div data-pola="bulanan" hidden><div class="daftar">${medan('Tanggal gajian', `<select id="s-awal">${pilihan(Array.from({ length: 28 }, (_, i) => [i + 1, 'Tanggal ' + (i + 1)]), Data.awal())}</select>`)}${medan('Batas belanja sebulan', uang('s-batas', R.batas, 'Rp'))}</div><p class="kecil catatan-kaki" style="margin-top:8px">Hitungan bulan dimulai dari tanggal gajian. Batas belanja termasuk tagihan rutin.</p></div>
        <div class="daftar">${medan('Uang tunai sekarang', uang('s-tunai', 0, 'Rp'))}${medan('Saldo bank', uang('s-bank', 0, 'Rp'))}${medan('Saldo e-wallet', uang('s-ewallet', 0, 'Rp'))}</div><p class="kecil catatan-kaki">Boleh dikosongkan. Semuanya bisa diubah nanti.</p>${kaki('siapkan')}</div>`;
    },
    batas() {
      if (Data.harian()) { const j = Data.jatah(), saran = j.rata ? Math.max(0, Math.floor((j.rata - j.sisihan.tagihan - j.sisihan.tabungan) / 1000) * 1000) : 0;
        badan.innerHTML = kepala('Batas belanja') + `<div class="badan"><div class="daftar">${medan('Sehari', uang('a-batashari', Data.R.batasHari, 'Otomatis'))}</div><p class="kecil catatan-kaki">Kosongkan supaya dihitung otomatis dari rata-rata penghasilan${saran ? `, sekarang ${rp(saran)}` : ''}.</p>${kaki('batas')}</div>`; return; }
      const total = jml(Object.values(Data.R.anggaran), n => +n || 0), r = [1, 2, 3].map(i => Data.rekap(Data.periodeKini() - i).keluar).filter(Boolean), rata = r.length ? Math.round(jml(r, x => x) / r.length / 1e4) * 1e4 : 0;
      badan.innerHTML = kepala('Batas belanja') + `<div class="badan"><div class="daftar">${medan('Sebulan', uang('a-batas', Data.R.batas, total ? angka(total) : 'Rp'))}</div><p class="kecil catatan-kaki">${total ? `Kalau kosong, dipakai jumlah batas per kategori: ${rp(total)}.` : 'Termasuk tagihan rutin seperti listrik dan cicilan.'}</p>${rata ? `<button class="kedua" data-aksi="pakai-rata" data-arg="${rata}" data-ke="a-batas">Pakai rata-rata, ${singkat(rata)}</button>` : ''}${kaki('batas')}</div>`;
    },
    anggaran(k) {
      const c = Data.kategori(k), r = [1, 2, 3].map(i => Data.rekap(Data.periodeKini() - i)).filter(x => x.keluar).map(x => x.kat[k] || 0), rata = r.length ? Math.round(jml(r, x => x) / r.length / 1e4) * 1e4 : 0;
      badan.innerHTML = kepala(esc(c.nama)) + `<div class="badan"><div class="daftar">${medan('Batas sebulan', uang('a-kat', Data.R.anggaran[k], 'Rp'))}</div>${Data.harian() ? `<p class="kecil catatan-kaki" id="a-sehari">${sehari(Data.R.anggaran[k])}</p>` : ''}${rata ? `<button class="kedua" data-aksi="pakai-rata" data-arg="${rata}" data-ke="a-kat">Pakai rata-rata, ${singkat(rata)}</button>` : ''}${kaki('anggaran', +Data.R.anggaran[k] ? 'Hapus batas ini' : '')}</div>`;
    },
    tagihan(id) {
      const b = Data.R.tagihan[id] || { hari: new Date().getDate(), tiap: 1, kat: 'utilitas', dompet: Data.dompetUtama() };
      badan.innerHTML = kepala(id ? 'Ubah tagihan' : 'Tagihan baru') + `<div class="badan"><div class="daftar">${medan('Nama', `<input id="g-nama" placeholder="Listrik" maxlength="40" value="${esc(b.nama || '')}">`)}${medan('Perkiraan jumlah', uang('g-jumlah', b.jumlah, 'Rp'))}</div>
        <div class="daftar">${medan('Jatuh tempo', `<select id="g-hari">${pilihan(Array.from({ length: 31 }, (_, i) => [i + 1, 'Tanggal ' + (i + 1)]), b.hari)}</select>`)}${medan('Berulang', `<select id="g-tiap">${pilihan([[1, 'Tiap bulan'], [3, 'Tiap 3 bulan'], [6, 'Tiap 6 bulan'], [12, 'Tiap tahun']], b.tiap)}</select>`)}${medan('Mulai bulan', `<input id="g-mulai" type="month" value="${esc(b.mulai || hariIni().slice(0, 7))}">`)}</div>
        <div class="daftar">${medan('Kategori', `<select id="g-kat">${pilihKat(b.kat)}</select>`)}${medan('Bayar dari', `<select id="g-dompet">${pilihDompet(b.dompet)}</select>`)}</div>${kaki('tagihan', id ? 'Hapus tagihan' : '')}</div>`;
    },
    tabungan(id) {
      const g = Data.R.tabungan[id] || { ikon: 'shield' };
      badan.innerHTML = kepala(id ? 'Ubah tujuan' : 'Tujuan baru') + `<div class="badan"><div class="daftar">${medan('Nama', `<input id="u-nama" placeholder="Dana darurat" maxlength="40" value="${esc(g.nama || '')}">`)}${medan('Target', uang('u-target', g.target, 'Rp'))}${medan('Sudah terkumpul', uang('u-awal', g.awal, 'Rp'))}${medan('Tercapai pada', `<input id="u-tenggat" type="month" value="${esc(g.tenggat || '')}">`)}</div>${id ? '<p class="kecil catatan-kaki">Sudah terkumpul adalah tabungan di luar yang kamu isi lewat app.</p>' : ''}${pilihIkon(g.ikon)}${kaki('tabungan', id ? 'Hapus tujuan' : '')}</div>`;
    },
    dompet(id) {
      const d = Data.R.dompet[id] || { jenis: 'bank' };
      badan.innerHTML = kepala(id ? 'Ubah dompet' : 'Dompet baru') + `<div class="badan"><div class="daftar">${medan('Nama', `<input id="d-nama" placeholder="BCA, GoPay, tunai" maxlength="30" value="${esc(d.nama || '')}">`)}${medan('Jenis', `<select id="d-jenis">${pilihan(Object.entries(JENIS_DOMPET).map(([k, v]) => [k, v[0]]), d.jenis)}</select>`)}${medan('Saldo sekarang', uang('d-saldo', id ? Math.max(0, Data.saldo(id)) : 0, 'Rp'))}</div><p class="kecil catatan-kaki">Kalau saldo di sini beda dengan aslinya, tulis saja angka yang benar.</p>${kaki('dompet', id && Object.keys(Data.R.dompet).length > 1 ? 'Hapus dompet' : '')}</div>`;
    },
    kategori(id, isi) {
      const k = Data.R.kategori[id] || { jenis: isi?.jenis || 'keluar', ikon: 'tag' };
      badan.innerHTML = kepala(id ? 'Ubah kategori' : 'Kategori baru') + `<div class="badan"><div class="daftar">${medan('Nama', `<input id="k-nama" placeholder="Hewan peliharaan" maxlength="24" value="${esc(k.nama || '')}">`)}${medan('Untuk', `<select id="k-jenis">${pilihan([['keluar', 'Pengeluaran'], ['masuk', 'Pemasukan']], k.jenis)}</select>`)}</div>${pilihIkon(k.ikon)}${kaki('kategori', id ? 'Hapus kategori' : '')}</div>`;
    },
    anggota(id) {
      badan.innerHTML = kepala(id ? 'Ubah nama' : 'Anggota baru') + `<div class="badan"><div class="daftar">${medan('Nama', `<input id="o-nama" placeholder="Bunda" maxlength="20" value="${esc(Data.R.anggota[id]?.nama || '')}">`)}</div>${kaki('anggota', id ? 'Hapus anggota' : '')}</div>`;
    },
    pulihkan() {
      const c = calon; badan.innerHTML = kepala('Pulihkan cadangan') + `<div class="badan"><p style="padding:0 16px">Cadangan ${c.nama ? `<b>${esc(c.nama)}</b> ` : ''}${c.tgl ? `dari ${esc(sebutKecil(c.tgl))} ` : ''}berisi ${c.jumlah} catatan.</p><p style="padding:0 16px">${Data.T.length ? `${Data.T.length} catatan yang ada di HP ini akan diganti semuanya.` : 'Isi app di HP ini akan diganti.'}</p><div class="aksi"><button class="kedua" data-aksi="tutup">Batal</button><button class="utama" data-aksi="pasang-cadangan">Ganti</button></div></div>`;
    },
    setelan() {
      const R = Data.R, org = Object.entries(R.anggota), ktg = Object.entries(R.kategori);
      const c = Data.cadangan;
      badan.innerHTML = kepala('Setelan') + `<div class="badan"><div class="daftar">${medan('Nama rumah', `<input id="x-nama" placeholder="Rumah kita" maxlength="30" value="${esc(R.nama || '')}">`)}${medan('Penghasilan', `<select id="x-pola">${pilihan([['harian', 'Harian'], ['bulanan', 'Gaji bulanan']], Data.harian() ? 'harian' : 'bulanan')}</select>`)}${Data.harian() ? '' : medan('Tanggal gajian', `<select id="x-awal">${pilihan(Array.from({ length: 28 }, (_, i) => [i + 1, 'Tanggal ' + (i + 1)]), Data.awal())}</select>`)}</div>
        <div><div class="judul" style="padding:0 16px"><h2>Anggota</h2><button class="tautan" data-buka="anggota">Tambah</button></div><div class="daftar">${org.length ? org.map(([id, o]) => `<button class="medan" style="width:100%" data-buka="anggota" data-arg="${esc(id)}"><span>${esc(o.nama)}</span><span style="margin-left:auto">${ik('chevron-right')}</span></button>`).join('') + (org.length > 1 ? medan('HP ini dipakai', `<select id="x-saya">${pilihan(org.map(([id, o]) => [id, o.nama]), saya)}</select>`) : '') : '<p class="medan kecil">Belum ada nama</p>'}</div></div>
        <div><div class="judul" style="padding:0 16px"><h2>Kategori sendiri</h2><button class="tautan" data-buka="kategori">Tambah</button></div>${ktg.length ? `<div class="daftar">${ktg.map(([id, k]) => `<button class="medan" style="width:100%" data-buka="kategori" data-arg="${esc(id)}"><span>${esc(k.nama)}</span><span style="margin-left:auto">${ik('chevron-right')}</span></button>`).join('')}</div>` : ''}</div>
        <div><div class="judul" style="padding:0 16px"><h2>Cadangan</h2></div><p class="kecil" style="padding:0 16px 10px">Catatan cuma ada di HP ini. Simpan cadangannya ke iCloud Drive lewat pilihan Simpan ke File, supaya aman kalau HP hilang atau app terhapus. ${c ? `Terakhir dicadangkan ${esc(sebutKecil(c.tgl))}.` : 'Belum pernah dicadangkan.'}</p>
          <div class="aksi"><button class="kedua" data-aksi="cadangkan" ${Data.contoh ? 'disabled' : ''}>Cadangkan</button><button class="kedua" data-aksi="pulihkan">Pulihkan</button></div></div>
        <p class="kecil" style="padding:0 16px">${Data.contoh ? 'Mode contoh, tidak disimpan.' : keteranganLuring()}</p></div>`;
    },
  };

  const isiTx = () => {
    const s = angka(D.jumlah), nol = !D.jumlah, e = $('#t-jumlah'); e.className = 'jumlah' + (nol ? ' nol' : '') + (s.length > 11 ? ' m' : ''); e.innerHTML = `<small>Rp</small>${s}`;
    $$('.ruas [data-aksi=jenis]', badan).forEach(b => b.setAttribute('aria-pressed', b.dataset.arg === D.jenis));
    const kunci = D.jenis + '|' + D.kat, kotak = $('#t-kat');
    if (kotak.dataset.k !== kunci) {
      const lama = $('.kats', kotak)?.scrollLeft, jenisSama = kotak.dataset.k?.startsWith(D.jenis + '|'); kotak.dataset.k = kunci;
      kotak.innerHTML = D.jenis === 'pindah' || D.jenis === 'nabung' ? '' : `<div class="kats" role="group" aria-label="Kategori">${Data.daftarKat(D.jenis).map(k => { const c = Data.kategori(k); return `<button data-aksi="kat" data-arg="${esc(k)}" aria-pressed="${k === D.kat}">${ubin(c.ikon, c.warna)}${esc(c.nama)}</button>`; }).join('')}<button data-aksi="kat-baru">${ubin('plus', '#7b8489')}Kategori baru</button></div>`;
      const g = $('.kats', kotak); if (g) { if (jenisSama) g.scrollLeft = lama; else { const a = $('[aria-pressed=true]', g); if (a) g.scrollLeft = a.offsetLeft - g.clientWidth / 2 + 40; } }
      if (!g) kotak.hidden = true; else kotak.hidden = false;
    }
    const org = Object.entries(Data.R.anggota), t = D.tgl || hariIni(), dua = D.jenis === 'pindah';
    $('#t-opsi').innerHTML = `<label>${ik('calendar-days')}<span>${esc(sebut(t).replace(/^\S+, /, ''))}</span><input type="date" id="t-tgl" value="${t}" aria-label="Tanggal"></label>
      <label>${ik('wallet')}<span>${dua ? 'Dari ' : ''}${esc(dompetNama(D.dompet))}</span><select id="t-dompet" aria-label="Dompet">${pilihDompet(D.dompet)}</select></label>
      ${dua ? `<label>${ik('arrow-left-right')}<span>Ke ${esc(D.ke ? dompetNama(D.ke) : '…')}</span><select id="t-ke" aria-label="Dompet tujuan"><option value="">Pilih</option>${pilihan(Object.entries(Data.R.dompet).filter(([id]) => id !== D.dompet).map(([id, d]) => [id, d.nama]), D.ke)}</select></label>` : ''}
      ${org.length > 1 ? `<label>${ik('users')}<span>${esc(Data.R.anggota[D.oleh]?.nama || 'Siapa')}</span><select id="t-oleh" aria-label="Dicatat oleh">${pilihan(org.map(([id, o]) => [id, o.nama]), D.oleh)}</select></label>` : ''}`;
  };
  const tekan = t => { if (!D) return; let s = String(D.jumlah || ''); s = t === '⌫' ? s.slice(0, -1) : s + t; if (s.length > 12) return; D.jumlah = +s || 0; galatTx(''); isiTx(); };
  const galatTx = s => { const e = $('#salah'); if (e) { e.textContent = s; e.hidden = !s; if (s) e.scrollIntoView({ block: 'nearest' }); } };
  const simpanTx = () => {
    if (!D) return; D.catatan = $('#t-catatan').value.trim();
    if (!D.jumlah) return galatTx('Isi jumlahnya dulu');
    if ((D.jenis === 'keluar' || D.jenis === 'masuk') && !D.kat) return galatTx('Pilih kategorinya dulu');
    if (D.jenis === 'pindah' && !D.ke) return galatTx('Pilih dompet tujuannya dulu');
    const { lama, ...t } = D; if (t.jenis === 'keluar' || t.jenis === 'masuk') t.ke = null; else t.kat = null;
    Data.simpanTx(t, lama); if (!lama && t.oleh && !saya) ingat('saya', saya = t.oleh);
    tutup(); kabar(`${lama ? 'Diubah' : 'Tersimpan'}: ${t.catatan || info(t).nama}, ${rp(t.jumlah)}`);
  };

  const SIMPAN = {
    siapkan() {
      if (Data.R.siap) return 'Data rumah sudah ada, langsung dipakai';
      const orang = $('#s-orang').value.split(',').map(s => s.trim()).filter(Boolean).slice(0, 8), ada = Object.values(Data.R.anggota).map(o => o.nama.toLowerCase());
      const o = { siap: true, nama: $('#s-nama').value.trim(), pola: $('#s-pola [aria-pressed=true]').dataset.arg, batasHari: nilaiUang('s-batashari'), awal: +$('#s-awal').value, batas: nilaiUang('s-batas'), dompet: {}, anggota: {} };
      for (const n of orang) if (!ada.includes(n.toLowerCase())) { const id = idBaru(); o.anggota[id] = { nama: n }; if (!saya) ingat('saya', saya = id); }
      for (const [j, nama] of [['tunai', 'Tunai'], ['bank', 'Bank'], ['ewallet', 'E-wallet']]) o.dompet[j] = { nama, jenis: j, awal: nilaiUang('s-' + j) };
      Data.rumah(o); P = Data.periodeKini(); Data.berubah(); return 'Siap dipakai';
    },
    batas() { Data.rumah(Data.harian() ? { batasHari: nilaiUang('a-batashari') } : { batas: nilaiUang('a-batas') }); return 'Batas belanja disimpan'; },
    anggaran(k) { Data.rumah({ anggaran: { [k]: nilaiUang('a-kat') || null } }); return 'Batas kategori disimpan'; },
    tagihan(id) {
      const nama = $('#g-nama').value.trim(), jumlah = nilaiUang('g-jumlah'), hari = +$('#g-hari').value; let mulai = $('#g-mulai').value || hariIni().slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(mulai)) mulai = hariIni().slice(0, 7);
      if (!nama) return salah('Isi nama tagihannya'); if (!jumlah) return salah('Isi perkiraan jumlahnya');
      // Tagihan baru yang tanggalnya sudah lewat bulan ini dianggap mulai bulan depan.
      if (!id && mulai === hariIni().slice(0, 7) && hari < new Date().getDate()) { const d = new Date(); mulai = iso(new Date(d.getFullYear(), d.getMonth() + 1, 1)).slice(0, 7); }
      Data.rumah({ tagihan: { [id || idBaru()]: { nama, jumlah, hari, tiap: +$('#g-tiap').value, mulai, kat: $('#g-kat').value, dompet: $('#g-dompet').value, ...(id ? {} : { dibuat: hariIni() }) } } }); return 'Tagihan disimpan';
    },
    tabungan(id) {
      const nama = $('#u-nama').value.trim(), target = nilaiUang('u-target'), tg = $('#u-tenggat').value; if (!nama) return salah('Isi nama tujuannya'); if (!target) return salah('Isi targetnya');
      Data.rumah({ tabungan: { [id || idBaru()]: { nama, target, awal: nilaiUang('u-awal'), tenggat: /^\d{4}-\d{2}$/.test(tg) ? tg : '', ikon: ikonTerpilih() } } }); return 'Tujuan disimpan';
    },
    dompet(id) {
      const nama = $('#d-nama').value.trim(); if (!nama) return salah('Isi nama dompetnya');
      const isi = nilaiUang('d-saldo'), lama = id ? Data.saldo(id) : 0, semula = Math.max(0, lama), awal = (+Data.R.dompet[id]?.awal || 0) + (isi === semula ? 0 : isi - lama);
      const o = { [id || idBaru()]: { nama, jenis: $('#d-jenis').value, awal } }; if (!Data.R.siap && !id) o.tunai = Data.R.dompet.tunai;
      Data.rumah({ dompet: o }); return 'Dompet disimpan';
    },
    kategori(id) { const nama = $('#k-nama').value.trim(); if (!nama) return salah('Isi nama kategorinya'); Data.rumah({ kategori: { [id || idBaru()]: { nama, jenis: $('#k-jenis').value, ikon: ikonTerpilih() } } }); return 'Kategori disimpan'; },
    anggota(id) { const nama = $('#o-nama').value.trim(); if (!nama) return salah('Isi namanya'); Data.rumah({ anggota: { [id || idBaru()]: { nama } } }); return 'Nama disimpan'; },
  };
  const RUANG = { anggaran: 'anggaran', tagihan: 'tagihan', tabungan: 'tabungan', dompet: 'dompet', kategori: 'kategori', anggota: 'anggota' };

  /* ---------- Kabar singkat dengan urungkan ---------- */
  let jam = 0, urung = null;
  const kabar = (teks, balik) => { clearTimeout(jam); urung = balik; $('#kabar').innerHTML = `<div><span>${esc(teks)}</span>${balik ? '<button data-aksi="urung">Urungkan</button>' : ''}</div>`; jam = setTimeout(() => { $('#kabar').innerHTML = ''; urung = null; }, balik ? 7000 : 2600); };
  const salinTeks = async (s, ok) => { try { await navigator.clipboard.writeText(s); kabar(ok); } catch { kabar('Belum bisa menyalin di sini'); } };

  // Di iPhone lewat lembar Bagikan (Simpan ke File), di tempat lain langsung terunduh. Hasil false kalau dibatalkan.
  const simpanBerkas = async (nama, isi, jenis) => {
    const f = new File([isi], nama, { type: jenis });
    if (navigator.maxTouchPoints && navigator.canShare?.({ files: [f] })) {
      try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return true;
  };
  let calon = null;
  const aksi = {
    tutup, intip() { samar = !samar; ingat('samar', samar ? '1' : '0'); segarkan(); },
    contoh() { Data.mulaiContoh(); P = Data.periodeKini(); segarkan(); }, 'akhiri-contoh'() { Data.akhiriContoh(); P = Data.periodeKini(); segarkan(); },
    hari(x) { pilihHari = x; isiBeranda(); }, bulan(x) { pilihBulan = +x; isiLaporan(); },
    mundur() { P--; pilihBulan = null; batasBaris = 120; segarkan(); }, maju() { if (P < Data.periodeKini()) P++; pilihBulan = null; segarkan(); },
    saring(x) { saring = x; batasBaris = 120; isiRiwayat(); }, lagi() { batasBaris += 120; isiRiwayat(); },
    'reset-cari'() { saring = 'semua'; cari = $('#cari').value = ''; isiRiwayat(); },
    'lihat-kat'(x) { saring = x; cari = $('#cari').value = ''; keTab('riwayat'); $('#r-saring [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); },
    'ke-riwayat'() { saring = 'semua'; P = Data.periodeKini(); keTab('riwayat'); }, 'ke-tagihan'() { ruas = 'tagihan'; keTab('rencana'); },
    ruas(x) { ruas = x; isiRencana(); },
    bayar(id) { const b = Data.tagihan().find(x => x.id === id); if (b) bukaLembar('tx', null, { jenis: 'keluar', jumlah: +b.jumlah || 0, kat: b.kat, catatan: b.nama, tagihan: id + '@' + b.ym, ...(Data.R.dompet[b.dompet] && { dompet: b.dompet }) }); },
    nabung(id, b) { bukaLembar('tx', null, { jenis: 'nabung', ke: id, jumlah: +b?.dataset.jumlah || 0 }); },
    pola(x) { $$('#s-pola button').forEach(b => b.setAttribute('aria-pressed', b.dataset.arg === x)); $$('[data-pola]', badan).forEach(e => { e.hidden = e.dataset.pola !== x; }); },
    'catat-masuk'() { const t = Data.T.find(x => x.jenis === 'masuk'); bukaLembar('tx', null, { jenis: 'masuk', kat: t?.kat || 'gaji', ...(t && Data.R.dompet[t.dompet] && { dompet: t.dompet }) }); },
    'masuk-sama'() { const u = Data.T.find(x => x.jenis === 'masuk'); if (!u) return; const t = Data.simpanTx({ ...u, tgl: null, dibuat: 0, tagihan: null }); kabar(`Tersimpan: ${t.catatan || info(t).nama}, ${rp(t.jumlah)}`, () => Data.hapusTx(t)); },
    'cepat-detail'() { const g = lihatCepat(); if (g) { bukaLembar('tx', null, { ...g, ...(g.dompet ? {} : { dompet: undefined }) }); $('#cepat').value = ''; lihatCepat(); } },
    jenis(x) { D.jenis = x; D.kat = null; D.ke = null; galatTx(''); isiTx(); }, kat(x) { D.kat = x; galatTx(''); isiTx(); },
    'kat-baru'() { bukaLembar('kategori', null, { jenis: D.jenis }); },
    ikon(x) { $$('#p-ikon button').forEach(b => b.setAttribute('aria-pressed', b.dataset.arg === x)); },
    'pakai-rata'(x, b) { $('#' + b.dataset.ke).value = angka(+x); },
    'simpan-tx': simpanTx,
    'hapus-tx'() { const { lama } = D; Data.hapusTx(lama); tutup(); const { id, ...isi } = lama; kabar('Catatan dihapus', () => Data.simpanTx(isi, { id, tgl: isi.tgl })); },
    urung() { const f = urung; $('#kabar').innerHTML = ''; urung = null; f?.(); },
    salin() {
      const b = banding(), k = b.k, kat = Object.entries(k.kat).sort((x, y) => y[1] - x[1]).slice(0, 5), u = n => 'Rp ' + angka(n);
      salinTeks([`*${Data.R.nama || 'Kas rumah'}, ${k.p.nama}*`, `Masuk: ${u(k.masuk)}`, `Keluar: ${u(k.keluar)}`, `Ditabung: ${u(k.nabung)}`, ...(Data.harian() && k.masuk ? [`Rata-rata masuk: ${u(k.masuk / new Set(k.t.filter(t => t.jenis === 'masuk').map(t => t.tgl)).size)} per hari kerja`] : []), '', 'Paling besar:', ...kat.map(([id, n]) => `- ${Data.kategori(id).nama}: ${u(n)}`)].join('\n'), 'Ringkasan disalin');
    },
    async csv() {
      const sel = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
      const isi = [['Tanggal', 'Jenis', 'Kategori', 'Catatan', 'Jumlah', 'Dompet', 'Tujuan', 'Oleh'], ...Data.T.map(t => [t.tgl, t.jenis, t.kat ? Data.kategori(t.kat).nama : '', t.catatan, t.jumlah, dompetNama(t.dompet), t.jenis === 'pindah' ? dompetNama(t.ke) : t.jenis === 'nabung' ? info(t).nama : '', Data.R.anggota[t.oleh]?.nama || ''])].map(r => r.map(sel).join(',')).join('\n');
      await simpanBerkas(`kas-rumah-${hariIni()}.csv`, '\ufeff' + isi, 'text/csv');
    },
    async cadangkan() {
      if (!await simpanBerkas(`cadangan-kas-rumah-${hariIni()}.json`, Data.buatCadangan(), 'application/json')) return kabar('Belum jadi dicadangkan');
      Data.tandaiCadangan(); kabar('Cadangan dibuat'); if (dlg.open) LEMBAR.setelan(); else segarkan();
    },
    pulihkan() { $('#berkas').value = ''; $('#berkas').click(); },
    'pasang-cadangan'() { const batal = Data.pulihkan(calon.isi); tutup(); kabar(`${calon.jumlah} catatan dipulihkan`, batal);
    },
  };

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.tuts) return tekan(d.tuts);
    if (d.tab) return d.tab === tab ? $('#v-' + tab).scrollTo({ top: 0, behavior: 'smooth' }) : keTab(d.tab);
    if (d.simpan) { const teks = SIMPAN[d.simpan](buka?.arg); if (teks) { tutup(); kabar(teks); } return; }
    if (d.hapus) { const k = RUANG[d.hapus], id = buka.arg, lama = Data.R[k][id]; Data.rumah({ [k]: { [id]: null } }); tutup(); return kabar('Sudah dihapus', () => Data.rumah({ [k]: { [id]: lama } })); }
    if (d.buka) return bukaLembar(d.buka, d.arg);
    if (d.aksi) aksi[d.aksi]?.(d.arg, b);
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.classList.contains('uang')) { const n = t.value.replace(/\D/g, '').slice(0, 13); t.value = n ? angka(+n) : ''; }
    if (t.id === 'a-kat' && $('#a-sehari')) $('#a-sehari').textContent = sehari(nilaiUang('a-kat'));
    if (t.id === 'cepat') lihatCepat();
    if (t.id === 'cari') { cari = t.value; batasBaris = 120; isiRiwayat(); }
    if (t.id === 't-catatan' && D) D.catatan = t.value;
  });
  document.addEventListener('change', e => {
    const { id, value: v } = e.target;
    if (D && id === 't-tgl') { D.tgl = v || null; isiTx(); } if (D && id === 't-dompet') { D.dompet = v; if (D.ke === v) D.ke = null; isiTx(); }
    if (D && id === 't-ke') { D.ke = v || null; isiTx(); } if (D && id === 't-oleh') { D.oleh = v; isiTx(); }
    if (id === 'x-nama') Data.rumah({ nama: v.trim() }); if (id === 'x-awal') { Data.rumah({ awal: +v }); P = Data.periodeKini(); } if (id === 'x-pola') { Data.rumah({ pola: v }); P = Data.periodeKini(); LEMBAR.setelan(); } if (id === 'x-saya') ingat('saya', saya = v);
  });
  document.addEventListener('keydown', e => {
    if (!D || !dlg.open) return;
    if (e.target.id === 't-catatan') { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } return; }
    if (e.target.matches('input,select')) return;
    if (/^\d$/.test(e.key)) tekan(e.key); else if (e.key === 'Backspace') tekan('⌫'); else if (e.key === 'Enter' && !e.target.matches('button')) simpanTx();
  });
  $('#f-cepat').addEventListener('submit', e => {
    e.preventDefault(); const g = lihatCepat(); if (!g) return;
    const dompet = g.dompet || Data.dompetUtama();
    const t = Data.simpanTx({ ...g, dompet, oleh: Data.R.anggota[saya] ? saya : Object.keys(Data.R.anggota)[0] || null });
    $('#cepat').value = ''; $('#cepat').blur(); lihatCepat(); kabar(`Tersimpan: ${t.catatan || info(t).nama}, ${rp(t.jumlah)}`, () => Data.hapusTx(t));
  });

  /* ---------- Rangka ---------- */
  const ISI = { beranda: isiBeranda, riwayat: isiRiwayat, rencana: isiRencana, laporan: isiLaporan };
  let nanti = false;
  const segarkan = () => { nanti = false; isiPeriode(); ISI[tab](); };
  const keTab = t => {
    tab = t; ORDER.forEach(x => { $('#v-' + x).hidden = x !== t; const b = $(`[data-tab=${x}]`); x === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
    $('.tanda').style.setProperty('--n', ORDER.indexOf(t)); segarkan(); if (t === 'riwayat' || t === 'laporan') $('#v-' + t).scrollTop = 0;
  };
  const ORDER = ['beranda', 'riwayat', 'rencana', 'laporan'];
  const garisRO = new ResizeObserver(() => gambarGaris()); garisRO.observe($('#v-laporan'));

  // Saat panel terbuka, layar di belakangnya baru digambar ulang setelah panel ditutup.
  Data.saatBerubah = () => { if (dlg.open && !dlg.classList.contains('tutup')) nanti = true; else segarkan(); };
  let hariTerakhir = hariIni();
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (hariIni() !== hariTerakhir) { hariTerakhir = hariIni(); P = Data.periodeKini(); } if (!dlg.open) segarkan(); });

  $('#berkas').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    calon = Data.bacaCadangan(await f.text().catch(() => ''));
    if (!calon) return kabar('Itu bukan berkas cadangan Kas Rumah');
    bukaLembar('pulihkan');
  });
  // iPhone kadang meninggalkan halaman sedikit tergeser setelah papan ketik ditutup.
  document.addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement?.matches('input,select')) scrollTo(0, 0); }, 80));

  $$('[data-ikon]').forEach(e => { e.innerHTML = ik(e.dataset.ikon) + e.innerHTML; });
  Data.mulai(); keTab(tab);

  // Simpan seluruh app di HP. "ready" baru terjadi setelah semua berkas selesai diunduh.
  if ('serviceWorker' in navigator) {
    // Cari versi baru saat dibuka, dan paling sering sejam sekali saat app dimunculkan lagi. Tanpa internet, diam saja.
    let dicek = 0;
    const cekVersi = () => { if (document.hidden || Date.now() - dicek < 36e5) return; dicek = Date.now(); navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {}); };
    cekVersi(); document.addEventListener('visibilitychange', cekVersi);
    navigator.serviceWorker.ready.then(() => { Data.luring = true; if (!localStorage.getItem('kasrumah.luring')) { try { localStorage.setItem('kasrumah.luring', '1'); } catch {} if (!belumDipasang && !$('#kabar').innerHTML) kabar('Siap dipakai tanpa internet'); } if (!dlg.open) segarkan(); });
  }
}
