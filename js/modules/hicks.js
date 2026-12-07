'use strict';
/* Modul 02 — Hick's Law: finding a setting in a flat random grid vs. a categorised (or sorted) menu in real apps. */
(function () {
  const { U } = HCI;
  const esc = U.esc;
  const TRIALS = 3;

  // Large, sticky "what am I looking for" bar so the target word is never forgotten while scanning.
  const targetBar = (name, label, extra) => `<div class="target-bar">
    <div class="tb-text"><span class="tb-label">${esc(label)}</span><b class="tb-name">${esc(name)}</b></div>
    ${extra ? `<span class="tb-extra">${extra}</span>` : ''}</div>`;

  // Alphabetical list (contacts / dictionary style) with a letter header per group.
  function azList(items, btn) {
    let out = '', cur = '';
    items.forEach(it => {
      const L = it.name.charAt(0).toUpperCase();
      if (L !== cur) { cur = L; out += `<div class="az-letter">${esc(L)}</div>`; }
      out += btn(it);
    });
    return `<div class="az-list">${out}</div>`;
  }

  // Each app: 5 categories, 24 items. [name, description]
  const APPS = [
    { name: 'Pengaturan Akun', flatTitle: 'Semua Pengaturan Akun', catTitle: 'Pengaturan Akun Terkategori', cats: {
      'Profil & Identitas': [['Profil Publik', 'Atur nama, foto, dan bio yang terlihat orang lain.'], ['Tautan Akun Eksternal', 'Hubungkan akun Google, GitHub, atau LinkedIn.'], ['Ekspor Arsip Data', 'Unduh salinan seluruh data akun Anda.'], ['Nonaktifkan Akun', 'Hentikan sementara atau hapus akun.']],
      'Keamanan & Privasi': [['Autentikasi Dua Faktor', 'Verifikasi masuk tambahan menggunakan kode OTP atau aplikasi autentikator.'], ['Sesi Login Aktif', 'Pantau dan hentikan akses pada peramban yang sedang masuk.'], ['Perangkat Terhubung', 'Kelola daftar ponsel dan komputer tepercaya.'], ['Kunci API Pribadi', 'Atur token akses untuk layanan eksternal.'], ['Preferensi Cookie', 'Kendalikan penyimpanan pelacakan sesi pada peramban.']],
      'Tampilan & Bahasa': [['Bahasa Antarmuka', 'Pilih bahasa menu dan notifikasi.'], ['Ukuran Huruf Teks', 'Perbesar atau perkecil teks.'], ['Mode Kontras Tinggi', 'Tingkatkan keterbacaan warna.'], ['Format Tanggal', 'Pilih format hari, bulan, dan tahun.'], ['Zona Waktu Lokal', 'Sesuaikan jam dengan lokasi Anda.']],
      'Tagihan & Langganan': [['Riwayat Tagihan', 'Lihat dan unduh faktur sebelumnya.'], ['Metode Pembayaran', 'Kelola kartu dan e-wallet.'], ['Alamat Penagihan', 'Alamat yang tercetak di faktur.'], ['Status Langganan', 'Paket aktif dan tanggal perpanjangan.'], ['Batas Penggunaan Data', 'Kuota dan pemakaian bulan ini.']],
      'Sistem & Integrasi': [['Notifikasi Email', 'Pilih email yang ingin Anda terima.'], ['Integrasi Kalender', 'Sinkronkan jadwal dengan kalender.'], ['Pintasan Keyboard', 'Lihat dan ubah tombol pintas.'], ['Suara Peringatan', 'Bunyi untuk pesan dan pengingat.'], ['Hapus Cache Lokal', 'Bersihkan data sementara aplikasi.']] } },
    { name: 'Aplikasi Mobile Banking', flatTitle: 'Semua Menu Transaksi', catTitle: 'Menu Transaksi Terkategori', cats: {
      'Transfer': [['Transfer Antarbank', 'Kirim uang ke rekening bank lain.'], ['Transfer Sesama Bank', 'Kirim uang ke rekening bank yang sama.'], ['Transfer Terjadwal', 'Atur transfer otomatis berkala.'], ['Daftar Penerima', 'Kelola rekening tujuan tersimpan.'], ['Transfer Valas', 'Kirim uang dalam mata uang asing.']],
      'Pembayaran': [['Bayar Listrik PLN', 'Tagihan listrik pascabayar.'], ['Bayar BPJS Kesehatan', 'Iuran bulanan BPJS.'], ['Bayar Tagihan Air', 'Tagihan PDAM.'], ['Bayar Internet', 'Tagihan internet rumah.'], ['Bayar Pajak Kendaraan', 'Pajak tahunan kendaraan bermotor.']],
      'Isi Ulang': [['Pulsa Prabayar', 'Isi pulsa nomor ponsel.'], ['Paket Data', 'Beli kuota internet.'], ['Top Up E-Wallet', 'Isi saldo dompet digital.'], ['Token Listrik', 'Beli token listrik prabayar.']],
      'Kartu': [['Blokir Kartu Debit', 'Blokir kartu hilang atau dicuri.'], ['Ubah PIN Kartu', 'Ganti PIN kartu debit.'], ['Limit Transaksi', 'Atur batas transaksi harian.'], ['Aktivasi Kartu', 'Aktifkan kartu baru.'], ['Kartu Virtual', 'Kartu untuk belanja daring.']],
      'Rekening': [['Mutasi Rekening', 'Riwayat uang masuk dan keluar.'], ['Unduh E-Statement', 'Rekening koran bulanan.'], ['Ubah Nomor HP', 'Ganti nomor terdaftar.'], ['Rekening Favorit', 'Rekening yang sering dipakai.'], ['Buka Deposito', 'Simpan dana berjangka.']] } },
    { name: 'Portal Akademik (SIAKAD)', flatTitle: 'Semua Layanan Akademik', catTitle: 'Layanan Akademik Terkategori', cats: {
      'Perkuliahan': [['Kartu Rencana Studi', 'Pilih mata kuliah semester ini.'], ['Jadwal Kuliah', 'Jadwal dan ruang kelas mingguan.'], ['Presensi Kehadiran', 'Rekap kehadiran per mata kuliah.'], ['Dosen Pengampu', 'Daftar dosen tiap kelas.'], ['Ruang Kelas', 'Lokasi dan kapasitas ruang.']],
      'Nilai & Studi': [['Kartu Hasil Studi', 'Nilai semester terakhir.'], ['Transkrip Nilai', 'Seluruh nilai sejak semester 1.'], ['Kalkulator IPK', 'Simulasi target IPK.'], ['Evaluasi Dosen', 'Isi kuesioner pengajaran.'], ['Riwayat Studi', 'Status dan masa studi.']],
      'Keuangan': [['Tagihan UKT', 'Uang kuliah tunggal semester ini.'], ['Riwayat Pembayaran', 'Bukti pembayaran sebelumnya.'], ['Keringanan UKT', 'Ajukan penurunan UKT.'], ['Beasiswa', 'Program beasiswa yang dibuka.']],
      'Tugas Akhir': [['Pengajuan Judul Skripsi', 'Usulkan judul dan pembimbing.'], ['Jadwal Bimbingan', 'Atur pertemuan dengan pembimbing.'], ['Pendaftaran Sidang', 'Daftar ujian skripsi.'], ['Unggah Naskah', 'Kirim berkas skripsi final.'], ['Bebas Pustaka', 'Surat bebas pinjaman perpustakaan.']],
      'Layanan Surat': [['Surat Keterangan Aktif', 'Bukti status mahasiswa aktif.'], ['Legalisir Ijazah', 'Pengesahan salinan ijazah.'], ['Cuti Akademik', 'Ajukan cuti satu semester.'], ['Ganti Kata Sandi', 'Ubah kata sandi SIAKAD.'], ['Kartu Tanda Mahasiswa', 'Cetak ulang KTM.']] } },
    { name: 'Aplikasi Belanja Online', flatTitle: 'Semua Menu Akun Saya', catTitle: 'Menu Akun Saya Terkategori', cats: {
      'Pesanan': [['Lacak Paket', 'Posisi kurir secara langsung.'], ['Riwayat Pesanan', 'Semua transaksi sebelumnya.'], ['Ajukan Pengembalian', 'Retur barang rusak atau salah.'], ['Beri Ulasan', 'Nilai produk yang sudah diterima.'], ['Pesanan Dibatalkan', 'Transaksi yang batal.']],
      'Pembayaran': [['Metode Pembayaran', 'Kartu, transfer, dan COD.'], ['Saldo Dompet', 'Saldo dan riwayat top up.'], ['Paylater', 'Limit dan tagihan cicilan.'], ['Kartu Tersimpan', 'Kartu kredit tersimpan.']],
      'Promo': [['Voucher Saya', 'Voucher yang bisa dipakai.'], ['Koin Hadiah', 'Tukar koin dengan diskon.'], ['Flash Sale', 'Diskon terbatas hari ini.'], ['Gratis Ongkir', 'Kupon bebas ongkos kirim.'], ['Undang Teman', 'Dapatkan bonus referal.']],
      'Akun': [['Alamat Pengiriman', 'Kelola alamat tujuan.'], ['Ubah Kata Sandi', 'Ganti kata sandi akun.'], ['Rekening Bank', 'Rekening untuk pengembalian dana.'], ['Verifikasi Identitas', 'Unggah data untuk verifikasi.'], ['Hapus Akun', 'Tutup akun secara permanen.']],
      'Bantuan': [['Pusat Bantuan', 'Jawaban atas pertanyaan umum.'], ['Chat Penjual', 'Tanya langsung ke toko.'], ['Laporkan Masalah', 'Laporkan penjual atau produk.'], ['Status Komplain', 'Pantau komplain berjalan.'], ['Kebijakan Privasi', 'Cara data Anda digunakan.']] } },
    { name: 'Pengaturan Ponsel', flatTitle: 'Semua Pengaturan Ponsel', catTitle: 'Pengaturan Ponsel Terkategori', cats: {
      'Koneksi': [['Wi-Fi', 'Jaringan nirkabel tersimpan.'], ['Bluetooth', 'Perangkat yang dipasangkan.'], ['Data Seluler', 'Kuota dan jaringan operator.'], ['Hotspot Pribadi', 'Bagikan internet ponsel.'], ['Mode Pesawat', 'Matikan semua sinyal.']],
      'Layar': [['Kecerahan', 'Atur terang layar.'], ['Mode Gelap', 'Tema warna gelap.'], ['Ukuran Font', 'Besar kecil teks.'], ['Wallpaper', 'Gambar latar layar.'], ['Waktu Layar Mati', 'Jeda sebelum layar mati.']],
      'Suara': [['Volume Media', 'Keras suara musik dan video.'], ['Nada Dering', 'Bunyi panggilan masuk.'], ['Getaran', 'Pola getar notifikasi.'], ['Jangan Ganggu', 'Senyapkan notifikasi.']],
      'Keamanan': [['Sidik Jari', 'Buka ponsel dengan sidik jari.'], ['Buka dengan Wajah', 'Pengenalan wajah.'], ['Kunci Layar', 'PIN, pola, atau sandi.'], ['Temukan Perangkat', 'Lacak ponsel yang hilang.'], ['Izin Aplikasi', 'Akses kamera, lokasi, kontak.']],
      'Sistem': [['Bahasa & Input', 'Bahasa dan keyboard.'], ['Tanggal & Waktu', 'Jam dan zona waktu.'], ['Pembaruan Sistem', 'Versi perangkat lunak.'], ['Cadangan Data', 'Backup ke cloud.'], ['Reset Pabrik', 'Hapus semua data.']] } },
  ];

  function genApp() {
    const app = U.pick(APPS);
    const catNames = Object.keys(app.cats);
    const all = catNames.flatMap(c => app.cats[c].map(([name, desc]) => ({ name, desc, cat: c })));
    const variant = Math.random() < 0.7 ? 'kategori' : 'urut';
    const targets = U.sample(all, TRIALS * 2);
    const a = targets.slice(0, TRIALS).map(target => ({ target, items: U.shuffle(all), layout: 'flat' }));
    const sorted = all.slice().sort((x, y) => x.name.localeCompare(y.name, 'id'));
    const b = targets.slice(TRIALS).map(target => variant === 'kategori'
      ? { target, layout: 'cat', cats: catNames, app }
      : { target, items: sorted, layout: 'sorted' });
    const n = all.length;
    return {
      name: `${app.name} · ${variant === 'kategori' ? 'datar vs terkategori' : 'acak vs urut A–Z'}`, app, variant, n, G: catNames.length,
      summary: variant === 'kategori'
        ? `Mencari menu di ${app.name.toLowerCase()}: ${n} opsi datar dan acak (Tahap A) vs ${catNames.length} kategori terstruktur (Tahap B).`
        : `Mencari menu di ${app.name.toLowerCase()}: ${n} opsi acak (Tahap A) vs ${n} opsi yang diurutkan A–Z (Tahap B).`,
      instr: {
        title: `${app.name}.`,
        desc: `Pada modul ini Anda diminta menemukan menu spesifik di ${app.name.toLowerCase()} pada dua susunan navigasi dengan ${variant === 'kategori' ? 'pengelompokan' : 'urutan'} opsi yang berbeda.`,
        steps: [
          ['Pindai Daftar Menu', 'Amati opsi yang ditampilkan pada halaman simulasi.'],
          ['Temukan Menu Target', `Cari dan pilih menu yang disebutkan sebagai <b>TARGET</b>. ${variant === 'kategori' ? 'Pada Tahap B, buka kategori yang paling sesuai terlebih dahulu.' : 'Pada Tahap B, menu tersusun menurut abjad.'}`],
          ['Selesaikan Kedua Susunan', `Ada ${TRIALS} target per tahap. Setelah Tahap A, Anda akan melihat layar penanda sebelum masuk ke Tahap B.`],
        ],
      },
      conditions: [
        { key: 'bad', short: `${n} Menu Datar Acak`, label: app.flatTitle, trials: a },
        { key: 'good', short: variant === 'kategori' ? `${catNames.length} Kategori Terstruktur` : `${n} Menu Urut A–Z`, label: app.catTitle, trials: b },
      ],
    };
  }

  function runApp(stage, trial, cond) {
    return new Promise(resolve => {
      const tName = esc(trial.target.name);
      stage.innerHTML = `<div class="cue">
        <div class="cue-label">Target berikutnya</div>
        <div class="target">${tName}</div>
        <p>Siapkan diri Anda. Waktu mulai dihitung saat menu ditampilkan.</p>
        <button class="btn" data-go>Tampilkan Menu <kbd>Spasi</kbd></button></div>`;
      let started = false, finished = false, errors = 0, t0 = 0;
      const off = HCI.onKey([' ', 'Spacebar'], start);
      stage.querySelector('[data-go]').addEventListener('click', start);

      function start() {
        if (started) return;
        started = true; off();
        const head = `${targetBar(trial.target.name, 'Cari menu ini')}<div class="menu-head"><h2>${esc(cond.label)}</h2></div>`;
        if (trial.layout === 'cat') {
          stage.innerHTML = `${head}<div class="cat">
            <div class="cat-list">${trial.cats.map((c, i) => `<button class="cat-btn" data-cat="${i}"><span>${String(i + 1).padStart(2, '0')}. ${esc(c)}</span><small>${trial.app.cats[c].length} OPSI</small></button>`).join('')}</div>
            <div class="cat-body"><div class="cat-empty">Pilih kategori di sebelah kiri untuk melihat opsinya.</div></div></div>`;
        } else if (trial.layout === 'sorted') {
          stage.innerHTML = head + azList(trial.items, it => `<button class="opt az-item" data-name="${esc(it.name)}">${esc(it.name)}</button>`);
        } else {
          stage.innerHTML = `${head}<div class="grid-menu ${trial.layout}">${trial.items.map(it =>
            `<button class="opt" data-name="${esc(it.name)}">${esc(it.name)}</button>`).join('')}</div>`;
        }
        t0 = U.now();
      }

      stage.addEventListener('click', e => {
        if (!started || finished) return;
        const cb = e.target.closest('.cat-btn');
        if (cb) {
          const c = trial.cats[+cb.dataset.cat];
          stage.querySelectorAll('.cat-btn').forEach(x => x.classList.toggle('on', x === cb));
          stage.querySelector('.cat-body').innerHTML = `<div class="cue-label">Kategori terpilih</div>
            <h3>${String(+cb.dataset.cat + 1).padStart(2, '0')}. ${esc(c)}</h3>
            ${trial.app.cats[c].map(([n, d]) => `<button class="cat-item opt" data-name="${esc(n)}"><b>${esc(n)}</b><span>${esc(d)}</span></button>`).join('')}`;
          return;
        }
        const b = e.target.closest('.opt');
        if (!b) return;
        b.blur();
        if (b.dataset.name === trial.target.name) {
          finished = true;
          b.classList.add('right');
          resolve({ time: U.now() - t0, errors, success: true, label: trial.target.name });
        } else {
          errors++;
          b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
        }
      });
    });
  }

  function explainApp(S, sc) {
    const a = S.bad, b = S.good, you = a.avg / b.avg, n = sc.n, G = sc.G, per = n / G;
    let why, rows;
    if (sc.variant === 'kategori') {
      rows = [
        ["Hick's Law murni (opsi sudah dikenal)", `log₂(${n + 1}) ÷ [log₂(${G + 1}) + log₂(${Math.round(per) + 1})]`, U.log2(n + 1) / (U.log2(G + 1) + U.log2(Math.round(per) + 1))],
        ['Model pencarian (kategori, lalu item)', `${((n + 1) / 2).toFixed(1)} ÷ ${((G + 1) / 2 + (per + 1) / 2).toFixed(1)} opsi diperiksa`, ((n + 1) / 2) / ((G + 1) / 2 + (per + 1) / 2)],
      ];
      why = `<p>Jumlah menunya sama, yaitu <b>${n}</b> opsi. Yang berubah adalah <b>strukturnya</b>. Di Tahap A, mata Anda harus memindai daftar datar yang urutannya acak, satu per satu,
        rata-rata separuh daftar sebelum menemukan target. Di Tahap B Anda membuat dua keputusan kecil: pilih 1 dari ${G} kategori, lalu 1 dari sekitar ${Math.round(per)} opsi.
        Sisanya bisa Anda abaikan.</p>
        <p>Secara matematis, Hick's Law menyatakan dua keputusan kecil kira-kira setara dengan satu keputusan besar (lihat tabel). Pengelompokan menang dalam praktik karena
        daftar asing yang datar memaksa <i>pencarian visual linear</i>, sedangkan label kategori membuat Anda bisa melewati ±80% layar. Inilah <b>chunking</b>:
        desainer menerapkan Hick's Law dengan mengelompokkan opsi, bukan hanya membuangnya.</p>`;
    } else {
      rows = [
        ['Urutan acak: periksa satu per satu', `≈ (${n}+1)/2 = ${((n + 1) / 2).toFixed(1)} opsi`, null],
        ['Urut A–Z: lompat seperti kamus', `≈ log₂(${n}+1) = ${U.log2(n + 1).toFixed(1)} lompatan`, null],
      ];
      why = `<p>Opsinya sama persis, hanya <b>urutannya</b> yang berbeda. Pada urutan acak tidak ada jalan pintas: Anda memeriksa opsi satu per satu, sehingga waktu tumbuh
        <i>linear</i> terhadap panjang daftar.</p>
        <p>Saat opsi diurutkan A–Z, Anda bisa <b>membagi masalah menjadi dua</b> berulang kali (“S ada setelah M, berarti di bagian bawah…”). Strategi membagi inilah
        yang dijelaskan oleh hukum logaritmik Hick. Urutan yang dapat diprediksi mengubah pencarian linear menjadi logaritmik.</p>`;
    }
    const table = `<div class="table-wrap"><table class="tbl">
      <thead><tr><th>Model</th><th>Perhitungan</th><th>Prediksi perlambatan A÷B</th></tr></thead>
      <tbody>${rows.map(r => `<tr><td>${r[0]}</td><td class="mono small">${r[1]}</td><td class="mono">${r[2] == null ? '—' : r[2].toFixed(2) + '×'}</td></tr>`).join('')}</tbody>
      <tfoot><tr><td>Anda (terukur)</td><td class="mono small">${U.sec(a.avg)} ÷ ${U.sec(b.avg)}</td><td class="mono">${you.toFixed(2)}×</td></tr></tfoot>
    </table></div>`;
    const twist = you < 0.93 ? '<p class="obs"><b>Tahap A lebih cepat kali ini</b>Sampel kecil itu berisik: satu lirikan beruntung bisa membalik hasil. Itulah sebabnya studi kegunaan memakai banyak peserta dan percobaan.</p>' : '';
    return `
      <div class="sec"><h3>Mengapa ini terjadi?</h3>${why}${twist}</div>
      <div class="sec"><h3>Model teori vs. Anda</h3>
        <div class="formula">T = a + b · log₂(n + 1)</div>
        <p class="small muted">T = waktu keputusan · n = jumlah pilihan yang setara · a, b = konstanta untuk orang dan tugasnya.</p>
        ${table}
        ${a.errors + b.errors ? `<p class="small">Salah klik: <b>${a.errors}</b> di Tahap A dan <b>${b.errors}</b> di Tahap B. Tata letak yang padat juga memicu kekeliruan.</p>` : ''}
      </div>
      <div class="sec two">
        <div><h3>Pelajaran desain</h3><ul>
          <li>Kurangi pilihan pada saat keputusan diambil. Sembunyikan opsi jarang dipakai di balik “Lainnya…”.</li>
          <li>Kelompokkan daftar panjang ke kategori bermakna dengan label yang jelas.</li>
          <li>Gunakan urutan yang dapat diprediksi: abjad, frekuensi, atau waktu.</li>
          <li>Tampilkan rekomendasi atau bawaan agar pengguna bisa melewati keputusan.</li>
          <li>Jangan berlebihan: menu yang terlalu dalam menambah jumlah klik.</li>
        </ul></div>
        <div><h3>Contoh di dunia nyata</h3><ul>
          <li>Menu pengaturan ponsel yang dikelompokkan: Koneksi, Layar, Suara…</li>
          <li>Aplikasi m-banking dengan ikon kategori Transfer, Bayar, Isi Ulang</li>
          <li>Kolom pencarian pada pemilih negara atau kota yang panjang</li>
          <li>Onboarding aplikasi yang hanya menanyakan satu hal per layar</li>
        </ul></div>
      </div>`;
  }

  function debrief(S) {
    const a = S.bad, b = S.good, p = U.pct(b.avg, a.avg);
    return {
      a: { v: U.sec(a.avg), sub: a.short },
      b: { v: U.sec(b.avg), sub: b.short },
      obs: { h: `${p > 0 ? '+' : ''}${p.toFixed(1)}% waktu`, t: p < -5 ? 'Beban kognitif pencarian menurun' : 'Efek belum terlihat, coba ulangi' },
    };
  }

  // =====================================================================
  // Mode "Hanya Konsep" — the first prototype: everyday themes, three variants.
  // =====================================================================
  const K_TRIALS = 5;
  const THEMES = [
    { name: 'Aplikasi pesan-antar makanan', groups: {
      'Pizza': ['Margherita', 'Pepperoni', 'Hawaiian', 'Empat Keju', 'Sayuran Spesial'],
      'Asia': ['Sushi', 'Ramen', 'Pad Thai', 'Dim Sum', 'Pho'],
      'Burger': ['Burger Keju', 'Burger Ayam', 'Burger Sayur', 'Burger Daging Ganda', 'Burger Ikan'],
      'Hidangan Penutup': ['Tiramisu', 'Brownies', 'Kue Keju', 'Es Krim', 'Churros'],
      'Minuman': ['Es Teh Manis', 'Es Jeruk', 'Kopi Susu', 'Jus Alpukat', 'Teh Tarik'],
      'Nusantara': ['Nasi Goreng', 'Sate Ayam', 'Rendang', 'Gado-gado', 'Soto Betawi'] } },
    { name: 'Menu pengaturan ponsel', groups: {
      'Koneksi': ['Wi-Fi', 'Bluetooth', 'Data Seluler', 'Hotspot', 'Mode Pesawat'],
      'Layar': ['Kecerahan', 'Mode Gelap', 'Ukuran Font', 'Wallpaper', 'Waktu Layar Mati'],
      'Suara': ['Volume', 'Nada Dering', 'Getaran', 'Jangan Ganggu', 'Equalizer'],
      'Keamanan': ['Sidik Jari', 'Buka dengan Wajah', 'Kunci Layar', 'Kunci Aplikasi', 'Temukan Perangkat'],
      'Baterai': ['Penghemat Baterai', 'Statistik Pemakaian', 'Baterai Adaptif', 'Batas Pengisian', 'Aplikasi Latar'],
      'Sistem': ['Bahasa', 'Tanggal & Waktu', 'Pembaruan', 'Cadangan', 'Reset'] } },
    { name: 'Pemilih negara', groups: {
      'Asia': ['Indonesia', 'Jepang', 'India', 'Vietnam', 'Thailand'],
      'Eropa': ['Jerman', 'Prancis', 'Spanyol', 'Norwegia', 'Polandia'],
      'Afrika': ['Kenya', 'Nigeria', 'Mesir', 'Ghana', 'Maroko'],
      'Amerika': ['Brasil', 'Kanada', 'Meksiko', 'Peru', 'Chili'],
      'Oseania': ['Australia', 'Selandia Baru', 'Fiji', 'Samoa', 'Tonga'],
      'Timur Tengah': ['Yordania', 'Oman', 'Qatar', 'Kuwait', 'Lebanon'] } },
    { name: 'Kategori toko online', groups: {
      'Elektronik': ['Laptop', 'Headphone', 'Kamera', 'Jam Tangan Pintar', 'Tablet'],
      'Rumah': ['Sofa', 'Lampu', 'Gorden', 'Karpet', 'Rak Buku'],
      'Fesyen': ['Sepatu Kets', 'Jaket', 'Gaun', 'Kacamata Hitam', 'Ransel'],
      'Olahraga': ['Matras Yoga', 'Dumbel', 'Sepeda', 'Raket Tenis', 'Tenda'],
      'Kecantikan': ['Parfum', 'Lipstik', 'Sampo', 'Tabir Surya', 'Masker Wajah'],
      'Mainan': ['Puzzle', 'Permainan Papan', 'Set LEGO', 'Boneka', 'Layang-layang'] } },
    { name: 'Genre musik streaming', groups: {
      'Rock': ['Rock Klasik', 'Punk', 'Grunge', 'Indie Rock', 'Metal'],
      'Elektronik': ['House', 'Techno', 'Dubstep', 'Trance', 'Ambient'],
      'Urban': ['Hip-Hop', 'R&B', 'Trap', 'Soul', 'Funk'],
      'Dunia': ['K-Pop', 'Reggaeton', 'Afrobeats', 'Bossa Nova', 'Dangdut'],
      'Klasik': ['Barok', 'Opera', 'Simfoni', 'Piano Solo', 'Musik Kamar'],
      'Santai': ['Lo-fi', 'Jazz', 'Akustik', 'Blues', 'Folk'] } },
  ];
  const flatOf = th => Object.entries(th.groups).flatMap(([group, items]) => items.map(name => ({ name, cat: group })));
  const alpha = items => items.slice().sort((x, y) => x.name.localeCompare(y.name, 'id'));

  function genKonsep() {
    const theme = U.pick(THEMES);
    const variant = U.pick(['sedikit', 'kelompok', 'urut']);
    const all = flatOf(theme);
    const G = Object.keys(theme.groups).length;
    let a, b, nA, nB, summary, sa, sb, la, lb;
    if (variant === 'sedikit') {
      nA = all.length; nB = U.rand(5, 7);
      const small = U.sample(all, nB);
      a = U.sample(all, K_TRIALS).map(target => ({ target, items: U.shuffle(all), layout: 'k-flat' }));
      b = U.sample(small, K_TRIALS).map(target => ({ target, items: U.shuffle(small), layout: 'k-flat' }));
      sa = `${nA} Pilihan`; sb = `${nB} Pilihan`; la = `Semua ${nA} pilihan sekaligus`; lb = `Hanya ${nB} pilihan`;
      summary = `Memilih item dari ${theme.name.toLowerCase()}: sekali dari ${nA} pilihan, sekali dari ${nB} pilihan saja.`;
    } else if (variant === 'kelompok') {
      nA = nB = all.length;
      const t = U.sample(all, K_TRIALS * 2), groupOrder = U.shuffle(Object.keys(theme.groups));
      a = t.slice(0, K_TRIALS).map(target => ({ target, items: U.shuffle(all), layout: 'k-flat' }));
      b = t.slice(K_TRIALS).map(target => ({ target, items: all, groupOrder, layout: 'k-group' }));
      sa = 'Daftar Datar'; sb = `${G} Kelompok Berlabel`; la = `Satu daftar datar berisi ${nA} item`; lb = `${G} kelompok berlabel`;
      summary = `${nA} item yang sama dari ${theme.name.toLowerCase()}: sekali sebagai daftar campur aduk, sekali dikelompokkan ke ${G} label.`;
    } else {
      const n = U.rand(24, 30); nA = nB = n;
      const items = U.sample(all, n), t = U.sample(items, K_TRIALS * 2);
      a = t.slice(0, K_TRIALS).map(target => ({ target, items: U.shuffle(items), layout: 'k-flat' }));
      b = t.slice(K_TRIALS).map(target => ({ target, items: alpha(items), layout: 'k-sorted' }));
      sa = 'Urutan Acak'; sb = 'Urut A–Z'; la = `${n} item dalam urutan acak`; lb = `${n} item diurutkan A–Z`;
      summary = `${n} item dari ${theme.name.toLowerCase()}: sekali dalam urutan acak, sekali diurutkan A–Z.`;
    }
    const vName = { sedikit: 'jumlah pilihan', kelompok: 'pengelompokan', urut: 'urutan' }[variant];
    return {
      name: `${theme.name} · ${vName}`, mode: 'konsep', variant, theme, nA, nB, G, summary,
      instr: {
        title: 'Temukan Item Secepatnya.',
        desc: `Simulasi konsep murni dari Hick's Law. Anda akan mencari item di ${theme.name.toLowerCase()} pada dua susunan yang berbeda ${vName}-nya, ${K_TRIALS} kali per tahap.`,
        steps: [
          ['Lihat Nama Target', 'Nama item yang harus dicari ditampilkan lebih dulu. Waktu belum berjalan.'],
          ['Tampilkan Pilihan', 'Tekan <b>Spasi</b> atau tombol <b>Tampilkan Pilihan</b>. Pilihan muncul dan waktu mulai dihitung.'],
          ['Klik Item Target', 'Klik item yang benar secepat mungkin. Klik yang salah dicatat.'],
        ],
      },
      conditions: [{ key: 'bad', short: sa, label: la, trials: a }, { key: 'good', short: sb, label: lb, trials: b }],
    };
  }

  function runKonsep(stage, trial) {
    return new Promise(resolve => {
      stage.innerHTML = `<div class="cue">
        <div class="cue-label">Temukan dan klik</div>
        <div class="target">${esc(trial.target.name)}</div>
        <p>Kategori: ${esc(trial.target.cat)}</p>
        <button class="btn" data-go>Tampilkan Pilihan <kbd>Spasi</kbd></button></div>`;
      let started = false, finished = false, errors = 0, t0 = 0;
      const off = HCI.onKey([' ', 'Spacebar'], start);
      stage.querySelector('[data-go]').addEventListener('click', start);
      const btn = it => `<button class="opt${trial.layout === 'k-sorted' ? ' az-item' : ''}" data-name="${esc(it.name)}">${esc(it.name)}</button>`;
      function start() {
        if (started) return;
        started = true; off();
        const head = `${targetBar(trial.target.name, 'Cari item ini', `Kategori: <b>${esc(trial.target.cat)}</b>`)}<div class="menu-head"><h2>Pilih item</h2></div>`;
        stage.innerHTML = head + (trial.layout === 'k-group'
          ? `<div class="opt-groups">${trial.groupOrder.map(g => `<div class="opt-group"><div class="opt-group-title">${esc(g)}</div>${trial.items.filter(it => it.cat === g).map(btn).join('')}</div>`).join('')}</div>`
          : trial.layout === 'k-sorted' ? azList(trial.items, btn)
          : `<div class="grid-menu dense">${trial.items.map(btn).join('')}</div>`);
        t0 = U.now();
      }
      stage.addEventListener('click', e => {
        const b = e.target.closest('.opt');
        if (!b || !started || finished) return;
        b.blur();
        if (b.dataset.name === trial.target.name) {
          finished = true; b.classList.add('right');
          resolve({ time: U.now() - t0, errors, success: true, label: trial.target.name });
        } else { errors++; b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); }
      });
    });
  }

  function explainKonsep(S, sc) {
    const a = S.bad, b = S.good, you = a.avg / b.avg;
    let why, rows;
    if (sc.variant === 'sedikit') {
      rows = [
        ["Hick's Law (semua opsi sudah dikenal)", `log₂(${sc.nA}+1) ÷ log₂(${sc.nB}+1)`, U.log2(sc.nA + 1) / U.log2(sc.nB + 1)],
        ['Pencarian linear (daftar asing)', `(${sc.nA}+1)/2 ÷ (${sc.nB}+1)/2 item diperiksa`, (sc.nA + 1) / (sc.nB + 1)],
      ];
      why = `<p>Dengan <b>${sc.nA}</b> pilihan, otak Anda harus menyingkirkan lebih banyak alternatif sebelum bisa memutuskan. Hick's Law menyatakan waktu bertambah mengikuti
        <i>logaritma</i> jumlah pilihan: setiap kali pilihan berlipat dua, waktunya bertambah dengan jumlah yang kira-kira tetap. Mengurangi pilihan dari ${sc.nA} ke ${sc.nB}
        memangkas informasi yang harus diproses dari ${U.log2(sc.nA + 1).toFixed(1)} bit menjadi ${U.log2(sc.nB + 1).toFixed(1)} bit.</p>
        <p>Selisih nyata Anda kemungkinan <b>lebih besar</b> dari prediksi Hick's Law. Hukum itu mengasumsikan Anda sudah tahu letak setiap pilihan dan tinggal memutuskan.
        Di sini daftarnya baru dan diacak setiap kali, jadi Anda juga harus <i>mencari</i>, dan pencarian pada daftar tak berurutan tumbuh <i>linear</i> karena rata-rata
        Anda memeriksa separuh item.</p>`;
    } else if (sc.variant === 'kelompok') {
      const per = Math.round(sc.nA / sc.G);
      rows = [
        ["Hick's Law (keputusan murni)", `log₂(${sc.nA + 1}) ÷ [log₂(${sc.G + 1}) + log₂(${per + 1})]`, U.log2(sc.nA + 1) / (U.log2(sc.G + 1) + U.log2(per + 1))],
        ['Model pencarian (kelompok, lalu item)', `${((sc.nA + 1) / 2).toFixed(1)} ÷ ${((sc.G + 1) / 2 + (per + 1) / 2).toFixed(1)} hal diperiksa`, ((sc.nA + 1) / 2) / ((sc.G + 1) / 2 + (per + 1) / 2)],
      ];
      why = `<p>Jumlah itemnya sama, <b>${sc.nA}</b>. Yang berubah adalah <b>strukturnya</b>. Dengan kelompok berlabel Anda membuat dua keputusan kecil: pilih 1 dari ${sc.G} kelompok,
        lalu 1 dari sekitar ${per} item. Sisanya bisa diabaikan.</p>
        <p>Secara matematis, Hick's Law menyatakan dua keputusan kecil kira-kira sama lamanya dengan satu keputusan besar (lihat tabel). Pengelompokan tetap menang dalam praktik
        karena daftar datar yang asing memaksa <i>pencarian visual linear</i>, sedangkan label kelompok memungkinkan Anda melewati ±80% layar. Inilah <b>chunking</b>.</p>`;
    } else {
      rows = [
        ['Urutan acak: periksa satu per satu', `≈ (${sc.nA}+1)/2 = ${((sc.nA + 1) / 2).toFixed(1)} item`, null],
        ['Urut A–Z: lompat seperti kamus', `≈ log₂(${sc.nA}+1) = ${U.log2(sc.nA + 1).toFixed(1)} lompatan`, null],
      ];
      why = `<p>Item dan targetnya sama; hanya <b>urutannya</b> yang berubah. Pada urutan acak tidak ada jalan pintas, jadi waktu tumbuh <i>linear</i> terhadap panjang daftar.</p>
        <p>Saat item diurutkan A–Z, Anda bisa <b>membagi masalah menjadi dua</b> berulang kali. Strategi membagi inilah yang dijelaskan hukum logaritmik Hick. Itulah alasan pemilih negara,
        daftar kontak, dan kamus selalu berurutan abjad.</p>`;
    }
    const twist = you < 0.93 ? '<p class="obs"><b>Tahap A lebih cepat kali ini</b>Sampel kecil itu berisik: satu lirikan beruntung bisa membalik hasil. Ulangi beberapa kali dan bandingkan di halaman riwayat.</p>' : '';
    return `
      <div class="sec"><h3>Mengapa ini terjadi?</h3>${why}${twist}</div>
      <div class="sec"><h3>Model teori vs. Anda</h3>
        <div class="formula">T = a + b · log₂(n + 1)</div>
        <p class="small muted">T = waktu keputusan · n = jumlah pilihan yang setara · a, b = konstanta untuk orang dan tugasnya.</p>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Model</th><th>Perhitungan</th><th>Prediksi perlambatan A÷B</th></tr></thead>
          <tbody>${rows.map(r => `<tr><td>${r[0]}</td><td class="mono small">${r[1]}</td><td class="mono">${r[2] == null ? '—' : r[2].toFixed(2) + '×'}</td></tr>`).join('')}</tbody>
          <tfoot><tr><td>Anda (terukur)</td><td class="mono small">${U.sec(a.avg)} ÷ ${U.sec(b.avg)}</td><td class="mono">${you.toFixed(2)}×</td></tr></tfoot></table></div>
      </div>
      <div class="sec two">
        <div><h3>Pelajaran desain</h3><ul>
          <li>Kurangi pilihan pada saat keputusan diambil; sembunyikan opsi langka di balik “Lainnya…”.</li>
          <li>Kelompokkan daftar panjang ke kategori bermakna dengan label.</li>
          <li>Gunakan urutan yang dapat diprediksi (abjad, frekuensi, waktu).</li>
          <li>Tampilkan pilihan rekomendasi agar pengguna bisa melewati keputusan.</li>
        </ul></div>
        <div><h3>Contoh sehari-hari</h3><ul>
          <li>Aplikasi streaming yang hanya menampilkan beberapa baris, bukan seluruh katalog</li>
          <li>Menu restoran dengan bagian singkat “Rekomendasi Chef”</li>
          <li>Kolom pencarian pada daftar panjang (ketik untuk menyaring)</li>
        </ul></div>
      </div>`;
  }

  HCI.register({
    id: 'hicks', num: '02',
    modes: {
      aplikasi: {
        title: "Hick's Law", subtitle: 'Kompleksitas Pilihan',
        desc: 'Pencarian menu pengaturan pada daftar menu acak dibandingkan dengan struktur menu terkategori.',
        metric: 'Durasi Pencarian', debriefVar: 'Waktu pemindaian menu target pada susunan datar vs terkategori.',
      },
      konsep: {
        title: "Hick's Law", subtitle: 'Jumlah & Susunan Pilihan',
        desc: 'Temukan item pada daftar banyak vs sedikit pilihan, datar vs berkelompok, atau acak vs urut A–Z.',
        metric: 'Waktu Memilih', debriefVar: 'Waktu memilih berdasarkan jumlah, pengelompokan, dan urutan pilihan.',
      },
    },
    generate: mode => mode === 'konsep' ? genKonsep() : { ...genApp(), mode },
    runTrial: (stage, trial, cond, sc) => sc.mode === 'konsep' ? runKonsep(stage, trial) : runApp(stage, trial, cond),
    explain: (S, sc) => sc.mode === 'konsep' ? explainKonsep(S, sc) : explainApp(S, sc),
    debrief,
  });
})();
