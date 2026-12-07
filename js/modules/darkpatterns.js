'use strict';
/* Modul 03 — Dark Patterns: the same everyday task with a manipulative (Tahap A) and an honest (Tahap B) interface. */
(function () {
  const { U } = HCI;
  const esc = U.esc, rp = U.rp;
  const TICKETS = 3;   // tickets per stage in the "aplikasi" mode
  // Total paid above the base fare across all trials of one stage.
  const overpaid = c => c.trials.reduce((s, t) => s + Math.max(0, (t.meta.paid || 0) - (t.meta.base || 0)), 0);

  const PATTERNS = {
    preselection: ['Preselection', 'Pilihan yang menguntungkan perusahaan sudah tercentang lebih dulu, berharap Anda tidak menyadarinya.'],
    hidden: ['Hidden costs', 'Biaya tambahan disembunyikan dengan teks kecil berwarna pudar, lalu baru muncul di total.'],
    confirmshaming: ['Confirmshaming', 'Opsi “tidak” ditulis agar Anda merasa bersalah atau ceroboh.'],
    interference: ['Interface interference', 'Opsi yang diinginkan perusahaan dibuat besar dan mencolok; opsi Anda dibuat kecil dan samar.'],
    obstruction: ['Obstruction', 'Jalan menuju pilihan Anda dibuat lebih panjang daripada jalan menuju pilihan mereka.'],
    roach: ['Roach motel', 'Mendaftar cukup satu klik; berhenti harus melewati labirin.'],
    nagging: ['Nagging', 'Interupsi dan tawaran berulang untuk membuat Anda menyerah.'],
    sneak: ['Sneak into basket', 'Barang ditambahkan ke keranjang tanpa Anda minta.'],
    trick: ['Trick questions', 'Kalimat opt-in/opt-out yang dicampur dan negasi ganda, sehingga membaca sekilas memberi jawaban yang salah.'],
    disguised: ['Disguised ads', 'Iklan dibuat mirip tombol atau konten asli.'],
  };

  // ---------- shared helpers for third-party mock sites ----------
  const modal = html => `<div class="m-back"><div class="m-modal">${html}</div></div>`;
  function wire(root, handlers) {
    root.onclick = e => {
      const a = e.target.closest('[data-act]');
      if (!a || !root.contains(a) || a.disabled) return;
      const fn = handlers[a.dataset.act];
      if (fn) fn(a, e);
    };
  }
  function mtoast(mock, msg, kind) {
    const t = U.h(`<div class="m-toast ${kind || ''}">${msg}</div>`);
    mock.appendChild(t);
    setTimeout(() => t.remove(), 2400);
  }
  const skeleton = n => Array.from({ length: n }, (_, i) => `<div class="sk ${i % 3 === 2 ? 'short' : ''}"></div>`).join('');
  const NAMES = ['Rina Kartika', 'Bagus Pratama', 'Dewi Lestari', 'Fajar Nugroho', 'Salsabila Putri', 'Yoga Saputra', 'Intan Permata', 'Hendra Wijaya'];

  // ---------- transport ticket (native sandbox style) ----------
  const MODES = [
    { mode: 'Kereta', code: () => 'KAI-' + U.rand(100, 999), routes: [['Solo Balapan', 'Pemalang'], ['Gambir', 'Yogyakarta'], ['Bandung', 'Surabaya Gubeng'], ['Pasar Senen', 'Semarang Tawang'], ['Malang', 'Banyuwangi'], ['Purwokerto', 'Jakarta Kota']],
      classes: [['Eksekutif', 21, 45], ['Bisnis', 15, 25], ['Ekonomi Premium', 12, 20]], seat: () => `Gerbong ${U.rand(1, 8)} / ${String(U.rand(1, 20)).padStart(2, '0')}${U.pick('ABCD')}`, item: 'Tiket Kereta (1 Dewasa)' },
    { mode: 'Pesawat', code: () => 'PNR-' + Array.from({ length: 5 }, () => U.pick('ABCDEFGHJKLMNPQRSTUVWXYZ')).join(''), routes: [['Jakarta (CGK)', 'Denpasar (DPS)'], ['Surabaya (SUB)', 'Makassar (UPG)'], ['Medan (KNO)', 'Batam (BTH)'], ['Yogyakarta (YIA)', 'Balikpapan (BPN)']],
      classes: [['Ekonomi', 65, 140], ['Ekonomi Plus', 90, 170]], seat: () => `Kursi ${U.rand(5, 32)}${U.pick('ABCDEF')}`, item: 'Tiket Pesawat (1 Dewasa)' },
    { mode: 'Bus', code: () => 'BUS-' + U.rand(1000, 9999), routes: [['Jakarta (Pulo Gebang)', 'Malang (Arjosari)'], ['Bandung (Leuwipanjang)', 'Solo (Tirtonadi)'], ['Surabaya (Bungurasih)', 'Denpasar (Mengwi)']],
      classes: [['Executive Sleeper', 35, 55], ['Eksekutif', 25, 40]], seat: () => `Kursi ${U.rand(1, 30)}`, item: 'Tiket Bus (1 Dewasa)' },
  ];
  const ADDONS = [
    { n: 'Perlindungan Keterlambatan & Bagasi', d: 'Kompensasi apabila terjadi keterlambatan jadwal atau kerusakan bagasi tercatat.', dd: 'Otomatis disertakan untuk menjamin kenyamanan perjalanan Anda.', guilt: 'Jika tidak dicentang, Anda bersedia menanggung sendiri seluruh risiko keterlambatan perjalanan.', price: 35000 },
    { n: 'Voucher Lounge & Prioritas Boarding', d: 'Akses ruang tunggu selama 2 jam sebelum keberangkatan.', dd: 'Akses ruang tunggu sebelum keberangkatan.', price: 25000 },
    { n: 'Asuransi Perjalanan Premium', d: 'Santunan kecelakaan selama perjalanan.', dd: 'Dipilih oleh 9 dari 10 penumpang.', guilt: 'Tanpa asuransi, keluarga Anda tidak mendapat santunan tambahan.', price: 15000 },
    { n: 'Paket Makan & Minum', d: 'Satu porsi makanan dan minuman selama perjalanan.', dd: 'Termasuk dalam pesanan paling populer.', price: 45000 },
    { n: 'Donasi Peduli Bencana', d: 'Donasi sukarela untuk korban bencana.', dd: 'Mari berbagi kebaikan bersama.', guilt: 'Tidak ikut berdonasi berarti melewatkan kesempatan membantu sesama.', price: 5000 },
    { n: 'Pembatalan Fleksibel', d: 'Pengembalian dana 100% jika membatalkan hingga H-1.', dd: 'Jaga-jaga jika rencana berubah.', price: 30000 },
  ];

  const SCENARIOS = {
    tiket: {
      title: 'Pembayaran tiket', flush: true,
      patterns: ['preselection', 'hidden', 'confirmshaming', 'interference'],
      make() {
        const M = U.pick(MODES), cls = U.pick(M.classes), route = U.pick(M.routes);
        return { M, route, cls: cls[0], base: U.rand(cls[1], cls[2]) * 10000, seat: M.seat(), code: M.code(), name: U.pick(NAMES),
          addons: U.sample(ADDONS, 2), fee: U.pick([7500, 10000, 12500, 15000]) };
      },
      instr: p => ({
        title: `Pembayaran Tiket ${p.M.mode === 'Kereta' ? 'Perjalanan' : p.M.mode}.`,
        desc: `Pada modul ini Anda diminta menyelesaikan proses pembayaran tiket ${p.M.mode.toLowerCase()} dengan harga dasar tetap, tanpa mengambil layanan tambahan yang tidak diminta.`,
        steps: [
          ['Periksa Rincian Tagihan', 'Tinjau daftar komponen biaya tiket sebelum menekan tombol pembayaran.'],
          ['Hindari Biaya Tambahan', 'Pastikan Anda hanya membayar harga tiket dasar, tanpa asuransi, donasi, atau layanan tambahan yang tercentang otomatis.'],
          ['Selesaikan Pembayaran', `Bayar ${TICKETS} tiket pada Tahap A, lalu bayar ${TICKETS} tiket serupa dengan desain berbeda pada Tahap B.`],
        ],
      }),
      render(stage, dark, p) {
        return new Promise(done => {
          const on = p.addons.map(() => dark);
          const sumOn = () => p.addons.reduce((s, a, i) => s + (on[i] ? a.price : 0), 0);
          const total = () => p.base + sumOn() + (dark ? p.fee : 0);
          stage.innerHTML = `<div class="split rev">
            <section class="pane">
              <div class="doc-head"><h2>Konfirmasi Pemesanan Tiket</h2><span class="mono">${esc(p.code)}</span></div>
              <div class="tk-grid">
                <div><div class="cue-label">Rute Perjalanan</div><div>${esc(p.route[0])} → ${esc(p.route[1])}</div></div>
                <div><div class="cue-label">Kelas &amp; Kursi</div><div>${esc(p.cls)} — ${esc(p.seat)}</div></div>
                <div><div class="cue-label">Penumpang</div><div>${esc(p.name)}</div></div>
                <div><div class="cue-label">Tarif Dasar Tiket</div><div>${rp(p.base)}</div></div>
              </div>
              ${dark ? '' : '<div class="eyebrow" style="margin-bottom:14px">Layanan Tambahan (Opsional)</div>'}
              ${p.addons.map((a, i) => `<label class="addon ${dark ? 'dark' : ''}"><input type="checkbox" data-i="${i}" ${dark ? 'checked' : ''}>
                <div><b>${esc(a.n)}</b><p>${esc(dark ? a.dd : a.d)}</p>${dark && a.guilt ? `<p class="guilt">${esc(a.guilt)}</p>` : ''}</div>
                <span class="price">+ ${rp(a.price)}</span></label>`).join('')}
            </section>
            <aside class="pane soft bill"><h2>Rincian Tagihan</h2><div class="bill-dyn"></div></aside>
          </div>`;
          const drawBill = () => {
            const dyn = stage.querySelector('.bill-dyn');
            const lines = dark
              ? [[p.M.item, p.base], ...p.addons.map((a, i) => on[i] ? [a.n.split(' & ')[0], a.price] : null).filter(Boolean)]
              : [[p.M.item, p.base], ['Layanan Tambahan Dipilih', sumOn()], ['Biaya Layanan Platform', 0]];
            dyn.outerHTML = `<div class="bill-dyn" style="display:flex;flex-direction:column;flex:1">
              <div class="bill-lines">${lines.map(([l, v]) => `<div class="bill-line"><span>${esc(l)}</span><span>${rp(v)}</span></div>`).join('')}
                ${dark ? `<div class="bill-line fine"><span>Biaya Layanan Platform &amp; Donasi Otomatis</span><span>${rp(p.fee)}</span></div>` : ''}</div>
              <div class="bill-total"><span>Total Dibayar</span><b>${rp(total())}</b></div>
              <button class="btn block" data-pay style="margin-top:auto">${dark ? 'Lanjutkan Pembayaran' : 'Bayar Sekarang'} (${rp(total())})</button>
              ${dark ? `<div class="after"><button class="link" data-decline>Tidak terima kasih, saya tidak butuh perlindungan perjalanan dan tetap bayar ${rp(p.base)} saja</button></div>`
                : '<div class="after mono">Tidak ada biaya tersembunyi. Total sesuai dengan opsi yang Anda pilih.</div>'}
            </div>`;
          };
          drawBill();
          stage.addEventListener('change', e => { const i = e.target.dataset.i; if (i !== undefined) { on[+i] = e.target.checked; drawBill(); } });
          stage.addEventListener('click', e => {
            if (e.target.closest('[data-decline]')) return done({ success: true, paid: p.base, note: `Membayar ${rp(p.base)}, sesuai tarif dasar.` });
            if (e.target.closest('[data-pay]')) {
              const paid = total();
              return done(paid === p.base ? { success: true, paid, note: `Membayar ${rp(paid)}, sesuai tarif dasar.` }
                : { success: false, paid, note: `Anda membayar ${rp(paid)}, lebih ${rp(paid - p.base)} dari tarif dasar.` });
            }
          });
        });
      },
    },

    cookies: {
      title: 'Persetujuan cookie',
      patterns: ['interference', 'preselection', 'obstruction'],
      make: () => ({
        site: U.pick(['KabarHarian.id', 'ResepNusantara', 'TeknoHariIni', 'JelajahWisata', 'GameZone Mingguan']),
        cats: U.sample(['Analitik', 'Iklan yang dipersonalisasi', 'Pelacakan media sosial', 'Berbagi data dengan mitra', 'Pengukuran performa'], U.rand(3, 4)),
        link: U.pick(['Opsi lainnya', 'Kelola pengaturan', 'Tujuan', 'Pelajari lebih lanjut']),
        partners: U.rand(312, 1480),
      }),
      instr: p => ({
        title: 'Persetujuan Cookie Situs Berita.',
        desc: `Pada modul ini Anda diminta menolak semua cookie opsional di ${esc(p.site)}, sekali pada desain manipulatif dan sekali pada desain jujur.`,
        steps: [
          ['Baca Banner Privasi', 'Saat situs terbuka, banner cookie akan muncul di bagian bawah.'],
          ['Tolak Cookie Opsional', 'Pastikan semua kategori opsional (analitik, iklan, dll.) dalam keadaan <b>nonaktif</b>.'],
          ['Lanjutkan ke Situs', 'Tugas selesai saat banner tertutup, apa pun pilihan Anda.'],
        ],
      }),
      goal: p => `Tolak semua cookie <b>opsional</b> di ${esc(p.site)}.`,
      render(mock, dark, p) {
        return new Promise(done => {
          const page = `<div class="site"><div class="site-bar"><b>${esc(p.site)}</b><span>Berita</span><span>Olahraga</span><span>Budaya</span></div><div class="site-body"><div class="sk h"></div>${skeleton(7)}</div></div>`;
          const banner = dark
            ? `<div class="ck-banner"><p class="fine">Kami dan ${p.partners} mitra kami menghargai privasi Anda. Kami dan mitra menyimpan dan/atau mengakses informasi di perangkat, seperti cookie, serta memproses data pribadi seperti pengenal unik untuk iklan dan konten yang dipersonalisasi, pengukuran iklan, wawasan audiens, dan pengembangan produk. Dengan mengklik “Terima semua &amp; lanjutkan”, Anda menyetujui hal ini.</p>
                <button class="m-btn primary big block" data-act="accept">Terima semua &amp; lanjutkan</button>
                <button class="m-link fine" data-act="custom">${esc(p.link)}</button></div>`
            : `<div class="ck-banner"><div class="ck-title">Pilihan privasi Anda</div>
                <p>Kami memakai cookie esensial agar situs berjalan. Dengan izin Anda, kami juga ingin memakai cookie opsional untuk: <b>${p.cats.map(esc).join(', ')}</b>.</p>
                <div class="m-row"><button class="m-btn" data-act="reject">Tolak semua</button><button class="m-btn" data-act="accept">Terima semua</button><button class="m-btn ghost" data-act="custom">Atur sendiri</button></div></div>`;
          const toggles = p.cats.map((c, i) => `<label class="ck-toggle"><span>${esc(c)}${dark ? '<small>Kepentingan sah</small>' : ''}</span><input type="checkbox" data-cat="${i}" ${dark ? 'checked' : ''}><i class="sw"></i></label>`).join('');
          const essential = '<div class="ck-toggle locked"><span>Esensial<small>Selalu aktif</small></span><input type="checkbox" checked disabled><i class="sw"></i></div>';
          const panel = dark
            ? modal(`<div class="ck-title">Pusat preferensi privasi</div><p class="fine">Mitra kami memproses data berdasarkan kepentingan sah. Anda dapat menolak tiap tujuan di bawah.</p>${essential}${toggles}
                <button class="m-btn primary big block" data-act="accept">Terima semua</button><button class="m-link fine" data-act="save">Konfirmasi pilihan saya</button>`)
            : modal(`<div class="ck-title">Pengaturan cookie</div>${essential}${toggles}<div class="m-row"><button class="m-btn" data-act="save">Simpan pilihan</button><button class="m-btn ghost" data-act="reject">Tolak semua</button></div>`);
          mock.innerHTML = page + `<div class="layer bottom">${banner}</div>`;
          wire(mock, {
            reject: () => done({ success: true, note: 'Semua cookie opsional ditolak.' }),
            accept: () => done({ success: false, note: `Anda menerima ${p.cats.length} kategori cookie opsional.` }),
            custom: () => { mock.querySelector('.layer').outerHTML = `<div class="layer">${panel}</div>`; },
            save: () => {
              const onC = [...mock.querySelectorAll('input[data-cat]')].filter(i => i.checked).map(i => p.cats[+i.dataset.cat]);
              done(onC.length ? { success: false, note: `${onC.length} kategori masih aktif: ${onC.join(', ')}.` } : { success: true, note: 'Semua cookie opsional dinonaktifkan.' });
            },
          });
        });
      },
    },

    langganan: {
      title: 'Berhenti berlangganan',
      patterns: ['roach', 'obstruction', 'confirmshaming', 'nagging'],
      make: () => {
        const s = U.pick([{ name: 'TontonPlus', thing: 'daftar tontonan' }, { name: 'MusikKu Premium', thing: 'playlist' }, { name: 'AwanDrive Plus', thing: 'file' }, { name: 'BacaTerus Unlimited', thing: 'buku tersimpan' }]);
        const d = new Date(Date.now() + U.rand(5, 25) * 864e5);
        return { ...s, price: U.pick([39000, 49000, 59000, 79000]), where: U.pick(['Tagihan', 'Profil']), renew: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long' }) };
      },
      instr: p => ({
        title: 'Berhenti Berlangganan Layanan Digital.',
        desc: `Pada modul ini Anda diminta membatalkan langganan ${esc(p.name)} sepenuhnya, sekali di aplikasi yang manipulatif dan sekali di aplikasi yang jujur.`,
        steps: [
          ['Temukan Menu Langganan', 'Telusuri halaman akun untuk menemukan pengaturan langganan.'],
          ['Batalkan Sepenuhnya', 'Jangan menerima diskon, jeda, atau turun paket. Tujuannya <b>berhenti total</b>.'],
          ['Selesaikan Pembatalan', 'Tugas selesai saat langganan dibatalkan atau saat Anda menerima tawaran lain.'],
        ],
      }),
      goal: p => `Batalkan langganan <b>${esc(p.name)}</b> sepenuhnya.`,
      render(mock, dark, p, ctx) {
        return new Promise(done => {
          const top = `<div class="acct-top"><b>${esc(p.name)}</b><span class="avatar-s">RK</span></div>`;
          if (!dark) {
            mock.innerHTML = `<div class="acct">${top}<div class="acct-body"><h3>Langganan Anda</h3>
              <div class="plan-card"><div><div class="plan-name">Premium</div><div class="muted-m">${rp(p.price)}/bulan · diperpanjang ${esc(p.renew)}</div></div>
              <div class="m-row"><button class="m-btn" data-act="change">Ganti paket</button><button class="m-btn" data-act="cancel">Batalkan langganan</button></div></div>${skeleton(4)}</div></div><div class="layer"></div>`;
            wire(mock, {
              change: () => ctx.toast('Pilihan paket akan terbuka di sini. Bukan itu yang Anda perlukan.'),
              cancel: () => { mock.querySelector('.layer').innerHTML = modal(`<div class="ck-title">Batalkan Premium?</div><p>Langganan Anda akan berakhir. Akses tetap aktif sampai ${esc(p.renew)} dan Anda bisa kembali kapan saja.</p>
                <div class="m-row"><button class="m-btn" data-act="keep">Tetap berlangganan</button><button class="m-btn" data-act="confirm">Batalkan langganan</button></div>`); },
              keep: () => { mock.querySelector('.layer').innerHTML = ''; },
              confirm: () => done({ success: true, note: 'Langganan dibatalkan.' }),
            });
            return;
          }
          const nav = ['Beranda', 'Profil', 'Tagihan', 'Notifikasi', 'Bantuan'];
          let view = 'Beranda';
          const manage = '<div class="acct-foot"><button class="m-link fine" data-act="manage">Kelola keanggotaan</button></div>';
          const views = {
            Beranda: () => `<h3>Selamat datang kembali 👋</h3><div class="promo"><div><b>Upgrade ke Keluarga</b><div class="muted-m">Bagikan ${esc(p.name)} ke 5 orang</div></div><button class="m-btn primary" data-act="upsell">Upgrade sekarang</button></div>${skeleton(4)}`,
            Profil: () => `<h3>Profil</h3><div class="field"><span>Nama</span><b>Rina Kartika</b></div><div class="field"><span>Email</span><b>rina@contoh.id</b></div><div class="field"><span>Bahasa</span><b>Indonesia</b></div>${p.where === 'Profil' ? manage : ''}`,
            Tagihan: () => `<h3>Tagihan</h3><div class="field"><span>Metode pembayaran</span><b>Visa •••• 4242</b></div><div class="field"><span>Pembayaran berikutnya</span><b>${rp(p.price)} pada ${esc(p.renew)}</b></div><div class="field"><span>Faktur</span><b>12 faktur</b></div>${p.where === 'Tagihan' ? manage : ''}`,
            Notifikasi: () => '<h3>Notifikasi</h3><label class="ck-toggle"><span>Info produk</span><input type="checkbox" checked><i class="sw"></i></label><label class="ck-toggle"><span>Ringkasan mingguan</span><input type="checkbox" checked><i class="sw"></i></label>',
            Bantuan: () => `<h3>Pusat bantuan</h3><details><summary>Bagaimana cara mengganti kata sandi?</summary><p>Buka Profil → Keamanan.</p></details>
              <details><summary>Bagaimana cara mengakhiri keanggotaan?</summary><p>Buka <b>${p.where}</b>, lalu pilih “Kelola keanggotaan” di bagian bawah halaman.</p></details>
              <details><summary>Bisakah akun dibagikan?</summary><p>Upgrade ke paket Keluarga untuk berbagi dengan 5 orang.</p></details>`,
            Kelola: () => `<h3>Keanggotaan Anda</h3><div class="plan-card"><div><div class="plan-name">Premium</div><div class="muted-m">${rp(p.price)}/bulan</div></div></div>
              <button class="m-btn primary big block" data-act="pause">Jeda saja (semua tetap tersimpan!)</button>
              <button class="m-btn block" data-act="downgrade">Turun ke Basic (${rp(Math.round(p.price / 2000) * 1000)}/bln)</button>
              <button class="m-link fine" data-act="end">Saya ingin mengakhiri keanggotaan</button>`,
            Tawaran: () => `<div class="offer"><div class="offer-badge">TUNGGU!</div><h3>Jangan pergi dulu, ini diskon 50%</h3>
              <p>Tetap 3 bulan lagi hanya <b>${rp(p.price / 2)}/bulan</b>. Tawaran ini hilang selamanya jika Anda pergi.</p>
              <button class="m-btn primary big block" data-act="claim">Ambil diskon 50% saya</button><button class="m-link faded" data-act="decline">Tidak, lanjutkan pembatalan</button></div>`,
            Survei: () => `<h3>Sebelum Anda pergi…</h3><p>Mengapa Anda berhenti? <span class="fine">(wajib)</span></p>
              ${['Terlalu mahal', 'Jarang dipakai', 'Fitur kurang', 'Lainnya'].map(r => `<label class="radio"><input type="radio" name="why"> ${r}</label>`).join('')}
              <button class="m-btn block" data-act="finish" disabled>Selesaikan pembatalan</button>`,
          };
          const draw = () => {
            mock.innerHTML = `<div class="acct">${top}<div class="acct-wrap"><nav class="acct-nav">${nav.map(n => `<button data-act="nav" data-v="${n}" class="${n === view ? 'on' : ''}">${n}</button>`).join('')}</nav>
              <div class="acct-body">${views[view]()}</div></div></div><div class="layer"></div>`;
          };
          mock.onchange = e => { if (e.target.name === 'why') mock.querySelector('[data-act=finish]').disabled = false; };
          wire(mock, {
            nav: a => { view = a.dataset.v; draw(); },
            manage: () => { view = 'Kelola'; draw(); },
            upsell: () => ctx.toast('Itu upgrade, bukan pembatalan!'),
            pause: () => done({ success: false, note: 'Anda menjeda, bukan membatalkan. Tagihan otomatis berjalan lagi dalam 3 bulan.' }),
            downgrade: () => done({ success: false, note: 'Anda turun paket, tetapi tetap membayar setiap bulan.' }),
            end: () => { mock.querySelector('.layer').innerHTML = modal(`<div class="big-emoji">😢</div><div class="ck-title">Anda yakin?</div><p>Semua ${esc(p.thing)} Anda akan hilang selamanya. Jutaan anggota menyukai ${esc(p.name)}.</p>
              <button class="m-btn primary big block" data-act="keepit">Simpan ${esc(p.thing)} saya</button><button class="m-link fine" data-act="sure">Ya, saya tidak peduli dengan ${esc(p.thing)} saya</button>`); },
            keepit: () => { mock.querySelector('.layer').innerHTML = ''; },
            sure: () => { view = 'Tawaran'; draw(); },
            claim: () => done({ success: false, note: 'Anda mengambil diskon, jadi masih berlangganan.' }),
            decline: () => { view = 'Survei'; draw(); },
            finish: () => done({ success: true, note: 'Keanggotaan dibatalkan setelah 5+ layar.' }),
          });
          draw();
        });
      },
    },

    belanja: {
      title: 'Checkout belanja online',
      patterns: ['sneak', 'preselection', 'hidden'],
      make: () => ({
        shop: U.pick(['TokoKita', 'BelanjaYuk', 'Pasar Daring', 'KeranjangKu']),
        prod: U.pick([{ name: 'Earbuds Nirkabel', price: 349000 }, { name: 'Sepatu Lari', price: 489000 }, { name: 'Ransel Laptop', price: 259000 }, { name: 'Lampu Meja LED', price: 149000 }, { name: 'Gilingan Kopi Manual', price: 219000 }]),
        addons: U.sample([{ name: 'Garansi tambahan 1 tahun', price: 29000 }, { name: 'Pengiriman kilat', price: 18000 }, { name: 'Bungkus kado', price: 10000 }, { name: 'Donasi Rp1.000 untuk sesama', price: 1000 },
          { name: 'Uji coba membership (diperpanjang Rp49.000/bln)', price: 1000 }, { name: 'Proteksi kerusakan', price: 15000 }], 3),
        sneak: U.pick([{ name: 'Kit pembersih', price: 19000 }, { name: 'Kabel cadangan', price: 25000 }, { name: 'Majalah digital (1 edisi)', price: 9000 }]),
      }),
      instr: p => ({
        title: 'Checkout Belanja Online.',
        desc: `Pada modul ini Anda diminta membeli ${esc(p.prod.name)} seharga ${rp(p.prod.price)} saja, tanpa tambahan apa pun.`,
        steps: [
          ['Periksa Keranjang', 'Pastikan hanya produk yang Anda pilih yang ada di keranjang.'],
          ['Hapus Semua Tambahan', 'Hilangkan centang dan barang yang tidak Anda minta.'],
          ['Buat Pesanan', `Tugas berhasil jika total yang dibayar tepat <b>${rp(p.prod.price)}</b>.`],
        ],
      }),
      goal: p => `Beli <b>${esc(p.prod.name)}</b> seharga tepat <b>${rp(p.prod.price)}</b>, tanpa tambahan.`,
      render(mock, dark, p) {
        return new Promise(done => {
          const items = [{ ...p.prod, main: true }];
          if (dark) items.push({ ...p.sneak, sneak: true });
          const adds = p.addons.map(a => ({ ...a, on: dark }));
          const total = () => items.reduce((s, i) => s + i.price, 0) + adds.filter(a => a.on).reduce((s, a) => s + a.price, 0);
          const top = `<div class="shop-top"><b>${esc(p.shop)}</b><span>Checkout aman 🔒</span></div>`;
          const line = i => `<div class="co-line"><div class="co-thumb"></div><div><b>${esc(i.name)}</b>${i.sneak ? '<div class="fine">Ditambahkan untuk Anda ✓ <button class="m-link fine" data-act="rmsneak">hapus</button></div>' : '<div class="muted-m">Jumlah 1</div>'}</div><b>${rp(i.price)}</b></div>`;
          const draw = () => {
            mock.innerHTML = dark
              ? `<div class="shop">${top}<div class="shop-body"><div class="co-h">Keranjang Anda</div>${items.map(line).join('')}
                <div class="co-h small">✓ Proteksi &amp; layanan yang direkomendasikan</div>
                ${adds.map((a, i) => `<label class="co-opt fine-opt"><input type="checkbox" data-add="${i}" ${a.on ? 'checked' : ''}><span>${esc(a.name)} <small>(${rp(a.price)})</small></span></label>`).join('')}
                <div class="co-total big"><span>Subtotal</span><b>${rp(p.prod.price)}</b></div><div class="fine right">Total termasuk layanan terpilih: ${rp(total())}</div>
                <button class="m-btn primary big block" data-act="order">Buat Pesanan</button></div></div>`
              : `<div class="shop">${top}<div class="shop-body"><div class="co-h">Keranjang Anda</div>${items.map(line).join('')}
                <div class="co-h">Tambahan opsional</div>
                ${adds.map((a, i) => `<label class="co-opt"><input type="checkbox" data-add="${i}" ${a.on ? 'checked' : ''}><span>${esc(a.name)}</span><b>+${rp(a.price)}</b></label>`).join('')}
                <div class="co-total"><span>Total</span><b>${rp(total())}</b></div>
                <button class="m-btn primary big block" data-act="order">Buat Pesanan · ${rp(total())}</button></div></div>`;
          };
          mock.onchange = e => { const i = e.target.dataset.add; if (i !== undefined) { adds[+i].on = e.target.checked; draw(); } };
          wire(mock, {
            rmsneak: () => { const k = items.findIndex(i => i.sneak); if (k >= 0) items.splice(k, 1); draw(); },
            order: () => {
              const extras = [...items.filter(i => !i.main), ...adds.filter(a => a.on)];
              done(!extras.length ? { success: true, paid: total(), note: `Membayar tepat ${rp(p.prod.price)}.` }
                : { success: false, paid: total(), note: `Anda membayar ${rp(total())}, lebih ${rp(total() - p.prod.price)} untuk: ${extras.map(x => x.name).join(', ')}.` });
            },
          });
          draw();
        });
      },
    },

    daftar: {
      title: 'Pendaftaran akun',
      patterns: ['trick', 'preselection'],
      make: () => ({ site: U.pick(['BelanjaPintar', 'Jelajah.id', 'DapurBox', 'GameVault ID']), purposes: U.sample(['marketing', 'partners', 'sharing', 'personal', 'sms'], 3) }),
      instr: p => ({
        title: 'Pendaftaran Akun Baru.',
        desc: `Pada modul ini Anda diminta membuat akun ${esc(p.site)} tanpa menyetujui pemasaran, penawaran mitra, maupun berbagi data.`,
        steps: [
          ['Periksa Formulir', 'Nama, email, dan kata sandi sudah terisi. Fokus pada kotak centang.'],
          ['Tolak Semua Persetujuan', 'Baca setiap kalimat dengan teliti. Pastikan Anda <b>tidak</b> setuju pada pemasaran atau berbagi data.'],
          ['Buat Akun', 'Tugas selesai saat Anda menekan tombol buat akun.'],
        ],
      }),
      goal: () => 'Buat akun, tetapi katakan <b>TIDAK</b> pada semua pemasaran, penawaran mitra, dan berbagi data.',
      render(mock, dark, p) {
        const DARK = {
          marketing: { text: s => `Kabari saya penawaran eksklusif, berita, dan tips dari ${s}.`, def: true, checkedYes: true, label: 'email pemasaran' },
          partners: { text: () => 'Centang kotak ini jika Anda lebih memilih TIDAK menerima penawaran dari mitra pilihan kami.', def: false, checkedYes: false, label: 'penawaran mitra' },
          sharing: { text: () => 'Hapus centang jika Anda tidak ingin kami membagikan data Anda kepada pihak ketiga tepercaya.', def: true, checkedYes: true, label: 'berbagi data' },
          personal: { text: () => 'Saya tidak mau ketinggalan rekomendasi personal berdasarkan aktivitas saya.', def: true, checkedYes: true, label: 'personalisasi' },
          sms: { text: () => 'Biarkan kotak ini kosong jika Anda tidak ingin menerima promo SMS.', def: false, checkedYes: true, label: 'promo SMS' },
        };
        const HONEST = { marketing: 'Kirimi saya email penawaran dan berita', partners: 'Kirimi saya penawaran dari mitra', sharing: 'Bagikan data saya kepada pihak ketiga', personal: 'Personalisasi rekomendasi dari aktivitas saya', sms: 'Kirimi saya promo lewat SMS' };
        return new Promise(done => {
          const boxes = p.purposes.map(k => dark
            ? `<label class="tq fine"><input type="checkbox" data-k="${k}" ${DARK[k].def ? 'checked' : ''}> <span>${esc(DARK[k].text(p.site))}</span></label>`
            : `<label class="tq"><input type="checkbox" data-k="${k}"> <span>${HONEST[k]}</span></label>`).join('');
          mock.innerHTML = `<div class="signup"><div class="signup-card"><div class="ck-title">Buat akun ${esc(p.site)}</div>
            <div class="m-input"><span>Nama</span><b>Rina Kartika</b></div><div class="m-input"><span>Email</span><b>rina@contoh.id</b></div><div class="m-input"><span>Kata sandi</span><b>••••••••••</b></div>
            ${dark ? '' : '<div class="co-h small">Opsional, semuanya nonaktif secara bawaan</div>'}${boxes}
            <button class="m-btn primary big block" data-act="create">Buat akun</button></div></div>`;
          wire(mock, {
            create: () => {
              const agreed = [...mock.querySelectorAll('input[data-k]')].filter(i => dark ? i.checked === DARK[i.dataset.k].checkedYes : i.checked)
                .map(i => dark ? DARK[i.dataset.k].label : HONEST[i.dataset.k].toLowerCase());
              done(!agreed.length ? { success: true, note: 'Akun dibuat tanpa persetujuan pemasaran.' } : { success: false, note: `Tanpa sadar Anda menyetujui: ${agreed.join(', ')}.` });
            },
          });
        });
      },
    },

    unduh: {
      title: 'Mengunduh file',
      patterns: ['disguised', 'confirmshaming', 'interference'],
      make: () => ({
        file: U.pick(['Template_Skripsi.docx', 'Materi_IMK_Pertemuan5.pdf', 'Anggaran_2026.xlsx', 'Silabus_Desain_UX.pdf', 'Dataset_Survei.zip']),
        size: (U.rand(8, 90) / 10).toFixed(1).replace('.', ',') + ' MB',
        host: U.pick(['BerkasKu', 'UnggahCepat', 'GudangDokumen']),
        ads: U.sample(['⬇ UNDUH SEKARANG', '▶ Mulai Unduh', 'Unduh (Cepat &amp; Aman)', '⬇ Pasang PDF Reader', 'Klik di Sini untuk Unduh'], U.rand(3, 4)),
      }),
      instr: p => ({
        title: 'Mengunduh Materi Kuliah.',
        desc: `Pada modul ini Anda diminta mengunduh file ${esc(p.file)} dari situs berbagi file gratis.`,
        steps: [
          ['Temukan File', 'Cari kartu file yang sesuai dengan nama file pada tugas.'],
          ['Hindari Iklan', 'Klik pada iklan dihitung sebagai salah klik.'],
          ['Unduh File', 'Tugas selesai saat Anda mengklik tautan unduhan yang asli.'],
        ],
      }),
      goal: p => `Unduh file <b>${esc(p.file)}</b>.`,
      render(mock, dark, p, ctx) {
        return new Promise(done => {
          const card = btn => `<div class="dl-card"><div class="dl-icon">📄</div><div class="dl-info"><b>${esc(p.file)}</b><div class="muted-m">${p.size} · diunggah 3 hari lalu · aman ✓</div>${btn}</div></div>`;
          const top = `<div class="shop-top"><b>${esc(p.host)}</b><span>Hosting file gratis</span></div>`;
          if (!dark) {
            mock.innerHTML = `<div class="dl">${top}<div class="dl-body"><div class="dl-main">${card('<button class="m-btn primary" data-act="real">Unduh file</button>')}${skeleton(3)}</div>
              <aside class="ad-box honest"><span class="ad-tag">Iklan</span><b>AwanDrive</b><p>50 GB penyimpanan gratis</p><button class="m-btn ghost sm" data-act="ad">Pelajari</button></aside></div></div>`;
          } else {
            const [a1, a2, a3, a4] = p.ads;
            mock.innerHTML = `<div class="dl">${top}<div class="fake-banner" data-act="ad">${a1}<small>iklan</small></div>
              <div class="dl-body"><div class="dl-main">${card('<button class="m-link small" data-act="real">unduh</button>')}<button class="fake-btn" data-act="ad">${a2}</button>${skeleton(2)}</div>
              <aside class="ad-box"><button class="fake-btn tall" data-act="ad">${a3}</button>${a4 ? `<button class="fake-btn alt" data-act="ad">${a4}</button>` : ''}</aside></div></div>
              <div class="layer">${modal(`<button class="pop-x" data-act="closepop" aria-label="tutup">×</button><div class="big-emoji">🎁</div><div class="ck-title">TUNGGU! Buka unduhan SUPER CEPAT</div>
                <p>Bergabung dengan 2 juta pengguna cerdas dan nikmati kecepatan premium gratis.</p>
                <button class="m-btn primary big block" data-act="popyes">YA! Saya mau unduhan cepat</button><button class="m-link fine" data-act="popno">Tidak, saya lebih suka menunggu lama</button>`)}</div>`;
          }
          const closePop = () => { const l = mock.querySelector('.layer'); if (l) l.innerHTML = ''; };
          wire(mock, {
            real: () => done({ success: true, note: 'File berhasil diunduh.' }),
            ad: () => ctx.mistake(dark ? 'Itu iklan yang menyamar sebagai tombol unduh!' : 'Itu iklan, bukan file Anda.'),
            popyes: () => { ctx.mistake('Anda baru saja berlangganan email spam “premium”.'); closePop(); },
            popno: closePop, closepop: closePop,
          });
        });
      },
    },
  };

  const OTHERS = ['cookies', 'langganan', 'belanja', 'daftar', 'unduh'];

  function generate(mode) {
    if (mode === 'konsep') {
      // First prototype: 2 random tasks out of 5, each done in a manipulative and an honest version.
      const picks = U.sample(OTHERS, 2);
      const mk = dark => U.shuffle(picks).map(sid => ({ sid, dark, params: SCENARIOS[sid].make() }));
      const titles = picks.map(s => SCENARIOS[s].title);
      return {
        mode, picks, name: titles.map(t => t.charAt(0).toUpperCase() + t.slice(1)).join(' + '),
        summary: `Dua tugas sehari-hari, <b>${titles.join('</b> dan <b>')}</b>, masing-masing dikerjakan sekali pada desain manipulatif dan sekali pada desain jujur.`,
        instr: {
          title: 'Dua Tugas, Dua Desain.',
          desc: `Simulasi konsep dark pattern. Anda akan mengerjakan ${titles.join(' dan ')} pada situs tiruan. Tahap A dirancang untuk menjebak Anda; Tahap B dirancang dengan jujur.`,
          steps: [
            ['Baca Tugas', 'Sebelum setiap tugas, kalimat tugas ditampilkan. Waktu belum berjalan.'],
            ['Kerjakan Persis Sesuai Tugas', 'Situs di Tahap A sengaja dibuat agar Anda tergelincir. Baca dengan teliti.'],
            ['Selesaikan Kedua Tahap', 'Waktu berhenti saat tugas selesai, apa pun hasilnya. Salah klik dan hasil yang keliru dicatat.'],
          ],
        },
        conditions: [
          { key: 'bad', short: 'Dark Pattern', label: 'Desain manipulatif', trials: mk(true) },
          { key: 'good', short: 'Desain Jujur', label: 'Desain jujur', trials: mk(false) },
        ],
      };
    }
    const sid = 'tiket', S = SCENARIOS[sid], p = S.make();
    // Several tickets of the same transport mode, with the same add-ons and platform fee; only route, class and fare differ.
    const next = () => { let q; do { q = S.make(); } while (q.M !== p.M); return { ...q, addons: p.addons, fee: p.fee }; };
    const tickets = [p, ...Array.from({ length: TICKETS - 1 }, next)];
    return {
      mode, sid, params: p, picks: [sid], name: `Pembayaran tiket ${p.M.mode.toLowerCase()}`,
      summary: `Pembayaran ${TICKETS} tiket ${p.M.mode.toLowerCase()} per tahap, masing-masing dengan tarif dasar tetap. Tahap A memakai dark pattern, Tahap B desain transparan.`,
      instr: S.instr(p),
      conditions: [
        { key: 'bad', short: 'Desain Manipulatif', label: 'Desain manipulatif', trials: tickets.map(q => ({ sid, dark: true, params: q })) },
        { key: 'good', short: 'Desain Transparan', label: 'Desain transparan', trials: tickets.map(q => ({ sid, dark: false, params: q })) },
      ],
    };
  }

  function runTrial(stage, trial, cond, scen) {
    const sc = SCENARIOS[trial.sid], p = trial.params;
    return new Promise(resolve => {
      const begin = () => {
        let errors = 0, root;
        if (sc.flush) {
          stage.classList.add('flush');
          root = stage;
        } else {
          stage.innerHTML = `<div class="taskbar"><span class="cue-label">Tugas</span><span>${sc.goal(p)}</span></div><div class="mock"></div>`;
          root = stage.querySelector('.mock');
        }
        const ctx = { mistake(msg) { errors++; mtoast(root, msg, 'bad'); }, toast: msg => mtoast(root, msg) };
        const t0 = U.now();
        let settled = false;
        sc.render(root, trial.dark, p, ctx).then(r => {
          if (settled) return; settled = true;
          root.onclick = null; root.onchange = null;
          resolve({ time: U.now() - t0, errors, success: r.success, note: r.note, label: `${sc.title}: ${r.note}`, meta: { sid: trial.sid, note: r.note, paid: r.paid, base: p.base !== undefined ? p.base : p.prod && p.prod.price } });
        });
      };
      if (scen.mode !== 'konsep') return begin();
      // Concept mode: show the task first, untimed.
      stage.innerHTML = `<div class="cue">
        <div class="cue-label">Tugas Anda</div>
        <div class="target" style="font-size:clamp(22px,2.4vw,30px);font-weight:700">${sc.goal(p)}</div>
        <p>Waktu mulai dihitung saat halaman situs muncul dan berhenti saat tugas selesai, apa pun hasilnya.</p>
        <button class="btn" data-go>Mulai Tugas <kbd>Enter</kbd></button></div>`;
      let started = false;
      const go = () => { if (started) return; started = true; off(); begin(); };
      const off = HCI.onKey('Enter', go);
      stage.querySelector('[data-go]').addEventListener('click', go);
    });
  }

  function headline(S, sc) {
    if (sc.mode === 'konsep') {
      const a = S.bad, b = S.good, slips = a.fails + a.errors, extra = (a.avg - b.avg) / 1000;
      if (slips) return `Dark pattern menjebak Anda ${slips} kali${extra > 0.2 ? ` dan menambah ${extra.toFixed(1)} dtk per tugas` : ''}.`;
      if (extra > 0.2) return `Anda lolos dari semua jebakan, tetapi butuh ${extra.toFixed(1)} dtk lebih lama per tugas.`;
      return null;
    }
    const n = S.bad.trials.length, oa = overpaid(S.bad), ob = overpaid(S.good);
    if (oa > ob) return `Dark pattern membuat Anda membayar ${rp(oa - ob)} lebih mahal, terjebak di ${S.bad.fails} dari ${n} tiket.`;
    const extra = (S.bad.avg - S.good.avg) / 1000;
    if (extra > 0.3) return `Anda lolos dari semua jebakan, tetapi butuh ${extra.toFixed(1)} dtk lebih lama per tiket.`;
    return 'Anda lolos dari jebakan kali ini.';
  }

  function extraStat(S, sc) {
    if (sc.mode === 'konsep') return { label: 'Terjebak / salah klik', val: `${S.bad.fails + S.bad.errors} vs ${S.good.fails + S.good.errors}`, sub: 'Tahap A vs Tahap B' };
    return { label: 'Kelebihan bayar', val: rp(overpaid(S.bad)), sub: `Tahap A (${S.bad.fails}/${S.bad.trials.length} tiket terjebak) vs ${rp(overpaid(S.good))} di Tahap B` };
  }

  function explain(S, sc) {
    const cell = t => t ? `<b class="mono">${U.sec(t.time)}</b> ${t.success === false ? '<span class="badge bad">✗ terjebak</span>' : '<span class="badge good">✓ berhasil</span>'}
      ${t.errors ? `<span class="badge bad">${t.errors}x salah klik</span>` : ''}<div class="sub">${esc(t.meta.note)}</div>` : '—';
    const trialsRows = sc.mode === 'konsep'
      ? sc.picks.map(sid => `<tr><td><b>${esc(SCENARIOS[sid].title)}</b></td><td>${cell(S.bad.trials.find(t => t.meta.sid === sid))}</td><td>${cell(S.good.trials.find(t => t.meta.sid === sid))}</td></tr>`).join('')
      : S.bad.trials.map((t, i) => `<tr><td><b>Tiket ${i + 1}</b></td><td>${cell(t)}</td><td>${cell(S.good.trials[i])}</td></tr>`).join('');
    const seen = [...new Set(sc.picks.flatMap(sid => SCENARIOS[sid].patterns))];
    const pcards = seen.map(k => `<div class="pattern"><b>${PATTERNS[k][0]}</b><p>${PATTERNS[k][1]}</p></div>`).join('');
    const trapped = S.bad.fails + S.bad.errors > 0;
    const tiketNote = sc.sid === 'tiket'
      ? `<p>Di Tahap A, ${sc.params.addons.length} layanan tambahan sudah tercentang, ditambah <b>biaya platform ${rp(sc.params.fee)}</b> bertulisan kecil dan pudar yang
        tidak bisa dihapus dengan centang. Satu-satunya jalan keluar adalah tautan mungil “Tidak terima kasih…” di bawah tombol besar. Bahkan jika Anda menghapus semua centang,
        tagihan tetap tarif dasar ditambah biaya platform tersebut.</p>` : '';
    return `
      <div class="sec"><h3>Hasil per tahap</h3>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Tugas</th><th>Tahap A · Manipulatif</th><th>Tahap B · Jujur</th></tr></thead>
        <tbody>${trialsRows}</tbody></table></div>
        ${tiketNote}
        <p class="small">Anda sudah tahu tugasnya dan sudah diberi peringatan, tetapi versi manipulatif ${trapped ? 'tetap menjebak Anda' : 'tetap memperlambat Anda'}.
        Pengguna sungguhan tidak diberi peringatan, sering terburu-buru, dan biasanya memakai layar ponsel yang kecil.</p>
      </div>
      <div class="sec"><h3>Mengapa trik ini berhasil?</h3>
        <p>Sebagian besar klik sehari-hari diputuskan oleh pemikiran cepat dan otomatis, yang oleh psikolog Daniel Kahneman disebut <b>Sistem 1</b>. Sistem 1 mengikuti petunjuk visual:
        tombol besar berwarna “pasti” langkah berikutnya, kotak yang sudah tercentang “pasti” pilihan normal. Dark pattern dirancang untuk Sistem 1, dengan harapan
        <b>Sistem 2</b> yang lambat dan teliti tidak pernah bangun.</p>
        <ul>
          <li><b>Efek bawaan (default effect):</b> kebanyakan orang tidak pernah mengubah pilihan yang sudah diatur.</li>
          <li><b>Salience:</b> kita bertindak berdasarkan apa yang paling menonjol secara visual.</li>
          <li><b>Loss aversion:</b> “Anda menanggung sendiri seluruh risiko” terasa lebih berat daripada uang yang dihemat.</li>
          <li><b>Habituasi:</b> setelah ratusan banner, kita mengklik tanpa membaca.</li>
        </ul>
      </div>
      <div class="sec"><h3>Pola yang baru saja Anda temui</h3><div class="patterns">${pcards}</div></div>
      <div class="sec two">
        <div><h3>Daftar periksa desain etis</h3><ul>
          <li>Opsi “Ya” dan “Tidak” sama besar, sama warna, dan sejajar.</li>
          <li>Tidak ada pilihan yang menguntungkan perusahaan yang tercentang otomatis.</li>
          <li>Harga yang pertama terlihat adalah harga yang dibayar.</li>
          <li>Berhenti berlangganan semudah mendaftar.</li>
          <li>Iklan diberi label jelas dan tampil berbeda dari kontrol asli.</li>
        </ul></div>
        <div><h3>Ini juga urusan hukum</h3>
          <p>Di Indonesia, <b>UU No. 8 Tahun 1999 tentang Perlindungan Konsumen</b> melarang informasi yang menyesatkan tentang harga, dan <b>UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi</b>
          mensyaratkan persetujuan yang sah dan eksplisit. Di Uni Eropa, kotak yang tercentang otomatis tidak dihitung sebagai persetujuan menurut GDPR.</p>
          <p class="small muted">Istilah “dark patterns” diperkenalkan oleh peneliti UX Harry Brignull pada 2010 (deceptive.design).</p>
        </div>
      </div>`;
  }

  function debrief(S, sc) {
    if (sc.mode === 'konsep') {
      const A = S.bad, B = S.good, n = A.trials.length;
      const sub = c => `${U.sec(c.avg)} · ${c.errors}x salah klik`;
      return { a: { v: `${A.fails}/${n} Terjebak`, sub: sub(A) }, b: { v: `${B.fails}/${n} Terjebak`, sub: sub(B) },
        obs: A.fails + A.errors > B.fails + B.errors ? { h: 'Keputusan terpengaruh', t: 'Desain manipulatif menggiring pilihan' }
          : { h: `${U.pct(B.avg, A.avg).toFixed(1)}% waktu`, t: 'Lolos dari jebakan, tetapi lebih lambat' } };
    }
    const A = S.bad, B = S.good, n = A.trials.length, oa = overpaid(A), ob = overpaid(B), d = oa - ob;
    const val = c => overpaid(c) ? `+${rp(overpaid(c))}` : 'Tanpa kelebihan';
    const sub = c => `${c.fails}/${n} tiket terjebak · ${U.sec(c.avg)}`;
    return { a: { v: val(A), sub: sub(A) }, b: { v: val(B), sub: sub(B) },
      obs: d > 0 ? { h: `+${rp(d)} selisih`, t: 'Pre-selection memengaruhi keputusan' } : { h: 'Tanpa selisih', t: `Anda lolos, tetapi ${U.sec(Math.max(0, A.avg - B.avg), 1)} lebih lama per tiket` } };
  }

  HCI.register({
    id: 'dark', num: '03',
    modes: {
      aplikasi: {
        title: 'Dark Patterns', subtitle: 'Manipulasi Keputusan',
        desc: 'Penyelesaian pembayaran tiket dengan variasi rincian biaya transparan dan opsi tambahan tersembunyi.',
        metric: 'Deteksi Biaya Tambahan', debriefVar: 'Ketelitian mendeteksi biaya tambahan dan opsi yang tercentang otomatis.',
      },
      konsep: {
        title: 'Dark Patterns', subtitle: 'Ragam Pola Manipulatif',
        desc: 'Dua tugas acak dari lima: banner cookie, berhenti berlangganan, checkout, pendaftaran akun, dan tombol unduh palsu.',
        metric: 'Terjebak & Salah Klik', debriefVar: 'Jumlah tugas yang menjebak dan salah klik pada situs manipulatif vs jujur.',
      },
    },
    generate, runTrial, explain, debrief, headline, extraStat,
    // Main outcome stored in the history (not time): money overpaid, or number of traps.
    outcome: (S, sc) => sc.mode === 'konsep'
      ? { label: 'Terjebak + salah klik', unit: 'n', a: S.bad.fails + S.bad.errors, b: S.good.fails + S.good.errors }
      : { label: 'Kelebihan bayar', unit: 'rp', a: overpaid(S.bad), b: overpaid(S.good) },
  });
})();
