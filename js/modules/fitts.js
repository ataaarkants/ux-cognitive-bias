'use strict';
/* Modul 01 — Fitts's Law: real forms with tiny & far vs. wide & near action buttons (+ an abstract pointing test). */
(function () {
  const { U } = HCI;
  const esc = U.esc;
  const SR = 22;

  const NAMES = ['Rina Kartika', 'Bagus Pratama', 'Dewi Lestari', 'Fajar Nugroho', 'Salsabila Putri', 'Yoga Saputra', 'Intan Permata', 'Hendra Wijaya', 'Nabila Azzahra', 'Rizky Ramadhan', 'Putu Ayu Saraswati', 'Andi Firmansyah'];
  const PRODI = ['Informatika — Fakultas Teknologi Informasi dan Sains Data', 'Sistem Informasi — Fakultas Ilmu Komputer', 'Desain Komunikasi Visual — Fakultas Seni Rupa dan Desain',
    'Teknik Industri — Fakultas Teknik', 'Psikologi — Fakultas Psikologi', 'Statistika — Fakultas MIPA'];
  const nim = () => U.pick(['L0', 'M0', 'K3', 'F1', 'I0']) + U.rand(1, 2) + U.rand(22, 25) + String(U.rand(0, 999)).padStart(3, '0');

  const FORMS = [
    () => ({ title: 'Formulir Pendaftaran Seminar', code: 'REG-2026', fields: [['Nama Lengkap Peserta', U.pick(NAMES)], ['Nomor Induk Mahasiswa', nim()], ['Program Studi & Fakultas', U.pick(PRODI)]],
      agree: 'Saya menyatakan data pendaftaran di atas sudah benar.', action: 'Simpan & Konfirmasi' }),
    () => ({ title: 'Pengisian Kartu Rencana Studi', code: 'KRS-' + U.rand(2025, 2026) + '/2', fields: [['Nama Mahasiswa', U.pick(NAMES)], ['NIM', nim()],
      ['Mata Kuliah Diambil', U.pick(['Interaksi Manusia & Komputer (3 SKS)', 'Kecerdasan Buatan (3 SKS)', 'Basis Data Lanjut (3 SKS)', 'Desain Pengalaman Pengguna (2 SKS)'])]],
      agree: 'Saya sudah berkonsultasi dengan dosen pembimbing akademik.', action: 'Ajukan KRS' }),
    () => ({ title: 'Pengajuan Beasiswa Prestasi', code: 'BSW-' + U.rand(100, 999), fields: [['Nama Pemohon', U.pick(NAMES)], ['NIM', nim()], ['IPK Terakhir', (U.rand(330, 398) / 100).toFixed(2)]],
      agree: 'Saya menyetujui syarat dan ketentuan beasiswa.', action: 'Kirim Pengajuan' }),
    () => ({ title: 'Peminjaman Buku Perpustakaan', code: 'PUS-' + U.rand(1000, 9999), fields: [['Nama Anggota', U.pick(NAMES)], ['Nomor Anggota', nim()],
      ['Judul Buku', U.pick(['The Design of Everyday Things — Don Norman', "Don't Make Me Think — Steve Krug", 'Laws of UX — Jon Yablonski', 'About Face — Alan Cooper'])]],
      agree: 'Saya bersedia mengembalikan buku dalam 14 hari.', action: 'Konfirmasi Peminjaman' }),
    () => ({ title: 'Reservasi Ruang Diskusi', code: 'RSV-' + U.rand(100, 999), fields: [['Nama Pemesan', U.pick(NAMES)],
      ['Ruangan', U.pick(['Lab HCI — Lantai 3', 'Ruang Diskusi B2.04', 'Co-working Perpustakaan Pusat', 'Studio Riset Pengguna'])],
      ['Waktu', `${U.pick(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'])}, ${U.rand(8, 12)}.00 – ${U.rand(13, 16)}.00 WIB`]],
      agree: 'Saya akan menjaga kebersihan dan ketertiban ruangan.', action: 'Pesan Ruangan' }),
    () => ({ title: 'Pendaftaran Lomba UI/UX', code: 'UIX-2026', fields: [['Nama Tim', U.pick(['Tim Piksel', 'Kopi Desain', 'Tim Heuristik', 'Prototipe 404'])], ['Ketua Tim', U.pick(NAMES)],
      ['Kategori', U.pick(['Aplikasi Kesehatan', 'Layanan Publik Digital', 'Edukasi Inklusif'])]],
      agree: 'Karya yang dikirim adalah hasil orisinal tim kami.', action: 'Daftarkan Tim' }),
  ];

  // ---------- scenario generation ----------
  function generate(mode) {
    return { ...(mode === 'konsep' ? genPoint() : genForm()), mode };
  }

  function genForm() {
    const forms = U.sample(FORMS, 6).map(f => f());
    const fs = U.rand(10, 12);
    const a = forms.slice(0, 3).map(form => ({ kind: 'form', form, layout: 'far', corner: U.pick(['br', 'br', 'tr', 'rm']), fs }));
    const b = forms.slice(3).map(form => ({ kind: 'form', form, layout: 'near' }));
    return {
      name: 'Formulir akademik · posisi & ukuran tombol', variant: 'form',
      summary: 'Tiga formulir akademik acak per tahap. Di Tahap A, tombol aksi kecil dan jauh di tepi layar. Di Tahap B, tombol lebar tepat di bawah kotak centang.',
      instr: {
        title: 'Konfirmasi Formulir Akademik.',
        desc: 'Pada modul ini Anda akan menyelesaikan tugas konfirmasi formulir akademik sebanyak tiga kali pada setiap tahap, dengan tata letak tombol yang berbeda.',
        steps: [
          ['Periksa Data', 'Pastikan kolom nama, NIM, dan data lain sudah tampil pada formulir.'],
          ['Centang Persetujuan', 'Aktifkan kotak centang pernyataan di bagian bawah formulir.'],
          ['Tekan Tombol Aksi Utama', 'Cari dan klik tombol aksi utama (misalnya <b>Simpan &amp; Konfirmasi</b>) untuk menyelesaikan setiap formulir.'],
        ],
      },
      conditions: [
        { key: 'bad', short: 'Target Kecil & Jauh', label: 'Tombol kecil di tepi layar', trials: a },
        { key: 'good', short: 'Target Lebar & Dekat', label: 'Tombol lebar di bawah formulir', trials: b },
      ],
    };
  }

  function genPoint() {
    const N = 8;
    const variant = U.pick(['size', 'distance', 'both']);
    let a, b, sa, sb, summary;
    if (variant === 'size') {
      const fr = Array.from({ length: N }, () => U.rand(38, 68) / 100);
      const ws = U.rand(14, 20), wb = U.rand(64, 88);
      a = U.shuffle(fr).map(f => ({ kind: 'point', w: ws, d: { frac: f } }));
      b = U.shuffle(fr).map(f => ({ kind: 'point', w: wb, d: { frac: f } }));
      sa = `Target Kecil (${ws}px)`; sb = `Target Lebar (${wb}px)`;
      summary = `Jarak sama, ukuran berbeda: target ${ws}px vs ${wb}px.`;
    } else if (variant === 'distance') {
      const w = U.rand(26, 34);
      a = Array.from({ length: N }, () => ({ kind: 'point', w, d: { frac: U.rand(72, 92) / 100 } }));
      b = Array.from({ length: N }, () => ({ kind: 'point', w, d: { px: U.rand(70, 130) } }));
      sa = 'Target Jauh'; sb = 'Target Dekat';
      summary = `Ukuran target sama (${w}px), jarak berbeda: jauh di seberang area vs tepat di samping tombol Mulai.`;
    } else {
      const ws = U.rand(14, 20), wb = U.rand(64, 84);
      a = Array.from({ length: N }, () => ({ kind: 'point', w: ws, d: { frac: U.rand(72, 92) / 100 } }));
      b = Array.from({ length: N }, () => ({ kind: 'point', w: wb, d: { px: U.rand(84, 140) } }));
      sa = 'Target Kecil & Jauh'; sb = 'Target Lebar & Dekat';
      summary = `Kasus terburuk vs terbaik: target ${ws}px yang jauh vs ${wb}px yang dekat.`;
    }
    return {
      name: `Uji penunjukan · ${{ size: 'ukuran', distance: 'jarak', both: 'ukuran + jarak' }[variant]}`, variant: 'point', summary,
      instr: {
        title: 'Uji Penunjukan Target.',
        desc: 'Versi laboratorium murni dari Fitts\'s Law: tanpa formulir, hanya titik awal dan target bulat. Pada setiap tahap Anda akan mengklik delapan target dengan ukuran dan jarak yang diacak.',
        steps: [
          ['Klik Tombol Mulai', 'Klik lingkaran <b>Mulai</b>. Target akan muncul dan waktu mulai dihitung.'],
          ['Klik Target Secepatnya', 'Arahkan kursor ke lingkaran hitam dan klik secepat mungkin. Klik yang meleset dicatat.'],
          ['Selesaikan Kedua Tahap', 'Posisi acak, delapan percobaan per tahap. Setelah Tahap A Anda akan melihat layar penanda sebelum masuk ke Tahap B.'],
        ],
      },
      conditions: [{ key: 'bad', short: sa, label: sa, trials: a }, { key: 'good', short: sb, label: sb, trials: b }],
    };
  }

  // ---------- trials ----------
  function runForm(stage, t) {
    return new Promise(resolve => {
      const f = t.form;
      const btns = t.layout === 'near'
        ? `<div class="f-actions near"><button class="f-go" data-go>${esc(f.action)}</button><button class="f-cancel" data-cancel>Batal</button></div>`
        : `<div class="f-actions far ${t.corner}" style="--fs:${t.fs}px"><button class="f-cancel" data-cancel>Batal</button><button class="f-go" data-go>${esc(f.action)}</button></div>`;
      stage.innerHTML = `<div class="fstage">
        <div class="fform">
          <div class="doc-head"><h2>${esc(f.title)}</h2><span class="mono">${esc(f.code)}</span></div>
          ${f.fields.map(([l, v]) => `<div class="f-field"><span>${esc(l)}</span><div class="f-input">${esc(v)}</div></div>`).join('')}
          <label class="f-check"><input type="checkbox" data-agree><span>${esc(f.agree)}</span></label>
          ${t.layout === 'near' ? btns : ''}
        </div>
        ${t.layout === 'far' ? btns : ''}
      </div>`;
      const area = stage.querySelector('.fstage');
      const agree = stage.querySelector('[data-agree]');
      const t0 = U.now();
      let errors = 0, tCheck = null, pCheck = null, last = { x: 0, y: 0 }, finished = false;
      const toast = (msg, bad) => { const el = U.h(`<div class="toast ${bad ? 'bad' : ''}">${msg}</div>`); stage.appendChild(el); setTimeout(() => el.remove(), 1800); };
      // The checkbox may only be ticked with the pointer (mouse / touch), never with the keyboard.
      let ptrAt = -1e9;
      agree.tabIndex = -1;
      agree.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toast('Centang dengan mouse, bukan keyboard.', true); } });
      agree.addEventListener('keyup', e => { if (e.key === ' ') e.preventDefault(); });
      agree.addEventListener('click', e => { if (U.now() - ptrAt > 1000) e.preventDefault(); });
      agree.addEventListener('change', () => { if (agree.checked) { tCheck = U.now(); pCheck = { ...last }; } });
      stage.addEventListener('pointerdown', e => {
        last = { x: e.clientX, y: e.clientY };
        if (e.target.closest('.f-check')) ptrAt = U.now();
        if (finished) return;
        const go = e.target.closest('[data-go]'), cancel = e.target.closest('[data-cancel]');
        if (go) {
          e.preventDefault();
          if (!agree.checked) { errors++; toast('Centang pernyataan persetujuan terlebih dahulu.', true); return; }
          finished = true;
          const r = go.getBoundingClientRect();
          const W = Math.min(r.width, r.height);
          const D = Math.max(1, Math.hypot(r.left + r.width / 2 - pCheck.x, r.top + r.height / 2 - pCheck.y));
          const id = U.log2(D / W + 1);
          go.style.outline = '3px solid #111'; go.style.outlineOffset = '2px';
          resolve({ time: U.now() - t0, errors, success: true, label: `${f.title} · lebar ${Math.round(W)}px · jarak ${Math.round(D)}px`, meta: { w: W, d: D, id, mt: U.now() - tCheck } });
          return;
        }
        if (cancel) { e.preventDefault(); errors++; toast('Itu tombol Batal — formulir tidak tersimpan.', true); return; }
        if (agree.checked && !e.target.closest('.f-check')) {
          errors++;
          const rect = area.getBoundingClientRect();
          area.appendChild(U.h(`<span class="f-miss" style="left:${e.clientX - rect.left}px;top:${e.clientY - rect.top}px"></span>`));
        }
      });
    });
  }

  function place(W, H, trial) {
    const r = trial.w / 2, m = 8;
    const diag = Math.hypot(W, H);
    let D = trial.d.frac ? trial.d.frac * (diag - 2 * Math.max(r, SR) - 2 * m) : trial.d.px;
    D = Math.max(D, r + SR + 10);
    for (let shrink = 0; shrink < 25; shrink++) {
      for (let k = 0; k < 300; k++) {
        const sx = U.rand(SR + m, W - SR - m), sy = U.rand(SR + m, H - SR - m);
        const a = Math.random() * Math.PI * 2;
        const tx = sx + D * Math.cos(a), ty = sy + D * Math.sin(a);
        if (tx - r < m || tx + r > W - m || ty - r < m || ty + r > H - m) continue;
        return { sx, sy, tx, ty, D };
      }
      D = Math.max(r + SR + 10, D * 0.92);
    }
    return { sx: SR + m, sy: H / 2, tx: Math.min(W - r - m, SR + m + D), ty: H / 2, D: Math.min(D, W - r - SR - 2 * m) };
  }

  function runPoint(stage, trial) {
    return new Promise(resolve => {
      stage.innerHTML = '<div class="fitts-arena"><div class="fitts-hint">Klik MULAI, lalu klik target secepat mungkin.</div></div>';
      const arena = stage.querySelector('.fitts-arena');
      const H = arena.clientHeight, W = arena.clientWidth;
      const p = place(W, H, trial);
      const start = U.h(`<button class="fitts-start" style="left:${p.sx - SR}px;top:${p.sy - SR}px;width:${SR * 2}px;height:${SR * 2}px">MULAI</button>`);
      arena.appendChild(start);
      let t0 = 0, errors = 0, live = false, target = null;
      start.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        if (live || target) return;
        live = true;
        start.classList.add('used');
        stage.querySelector('.fitts-hint').style.opacity = '0';
        target = U.h(`<div class="fitts-target" style="left:${p.tx - trial.w / 2}px;top:${p.ty - trial.w / 2}px;width:${trial.w}px;height:${trial.w}px"></div>`);
        arena.appendChild(target);
        t0 = U.now();
      });
      arena.addEventListener('pointerdown', e => {
        if (!live) return;
        if (e.target === target) {
          live = false;
          const time = U.now() - t0, id = U.log2(p.D / trial.w + 1);
          resolve({ time, errors, success: true, label: `lebar ${trial.w}px · jarak ${Math.round(p.D)}px · ID ${id.toFixed(2)} bit`, meta: { w: trial.w, d: p.D, id, mt: time } });
          return;
        }
        if (e.target === start) return;
        errors++;
        const rect = arena.getBoundingClientRect();
        arena.appendChild(U.h(`<span class="fitts-miss" style="left:${e.clientX - rect.left}px;top:${e.clientY - rect.top}px"></span>`));
      });
    });
  }

  function runTrial(stage, trial) {
    return trial.kind === 'form' ? runForm(stage, trial) : runPoint(stage, trial);
  }

  // ---------- analysis ----------
  function regression(pts) {
    const n = pts.length;
    const mx = U.mean(pts.map(p => p.x)), my = U.mean(pts.map(p => p.y));
    let sxy = 0, sxx = 0, syy = 0;
    pts.forEach(p => { sxy += (p.x - mx) * (p.y - my); sxx += (p.x - mx) ** 2; syy += (p.y - my) ** 2; });
    if (sxx < 1e-9 || n < 3) return null;
    const b = sxy / sxx;
    return { a: my - b * mx, b, r2: syy > 0 ? (sxy * sxy) / (sxx * syy) : 0 };
  }

  function scatter(S, reg) {
    const W = 760, H = 300, pl = 52, pr = 14, pt = 18, pb = 46;
    const pts = [...S.bad.trials.map(t => ({ x: t.meta.id, y: t.meta.mt / 1000, k: 'a' })), ...S.good.trials.map(t => ({ x: t.meta.id, y: t.meta.mt / 1000, k: 'b' }))];
    const xMax = Math.ceil(Math.max(...pts.map(p => p.x)) + 0.5);
    const yRaw = Math.max(...pts.map(p => p.y), 0.2);
    const ys = U.niceStep(yRaw / 4), yMax = Math.ceil((yRaw * 1.1) / ys) * ys;
    const X = v => pl + (v / xMax) * (W - pl - pr), Y = v => H - pb - (v / yMax) * (H - pt - pb);
    let out = '';
    for (let v = 0; v <= yMax + 1e-9; v += ys) out += `<line class="grid" x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}"/><text class="axis" x="${pl - 8}" y="${Y(v) + 4}" text-anchor="end">${+v.toFixed(2)}</text>`;
    for (let v = 0; v <= xMax; v++) out += `<text class="axis" x="${X(v)}" y="${H - pb + 18}" text-anchor="middle">${v}</text>`;
    out += `<text class="axis-title" x="${(pl + W - pr) / 2}" y="${H - 6}" text-anchor="middle">Indeks kesulitan (bit) = log₂(D/W + 1)</text>`;
    if (reg) {
      const c = v => Math.max(0, Math.min(yMax, v));
      out += `<line class="reg" x1="${X(0)}" y1="${Y(c(reg.a))}" x2="${X(xMax)}" y2="${Y(c(reg.a + reg.b * xMax))}"/>`;
    }
    pts.forEach(p => { out += `<circle class="dot ${p.k}" cx="${X(p.x)}" cy="${Y(p.y)}" r="6"><title>ID ${p.x.toFixed(2)} bit · ${p.y.toFixed(2)} dtk</title></circle>`; });
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Waktu gerak terhadap indeks kesulitan">${out}</svg>`;
  }

  function explain(S, sc) {
    const a = S.bad, b = S.good;
    const m = (c, k) => U.mean(c.trials.map(t => t.meta[k]));
    const idA = m(a, 'id'), idB = m(b, 'id'), wA = m(a, 'w'), wB = m(b, 'w'), dA = m(a, 'd'), dB = m(b, 'd');
    const mtA = m(a, 'mt'), mtB = m(b, 'mt');
    const reg = regression([...a.trials, ...b.trials].map(t => ({ x: t.meta.id, y: t.meta.mt / 1000 })));
    const tp = U.mean([...a.trials, ...b.trials].map(t => t.meta.id / Math.max(0.05, t.meta.mt / 1000)));
    const form = sc.variant === 'form';
    const why = form
      ? `<p>Kedua tahap memakai formulir yang setara. Bedanya hanya pada <b>tombol aksi</b>. Di Tahap A tombolnya hanya setinggi ±${Math.round(wA)}px dan berada
         ±${Math.round(dA)}px dari kotak centang, yaitu titik terakhir yang Anda klik. Di Tahap B tombolnya ±${Math.round(wB)}px dan hanya ±${Math.round(dB)}px dari sana.</p>
         <p>Gerakan kursor terdiri dari dua fase: <i>lompatan cepat</i> ke arah target, lalu <i>koreksi kecil</i> agar mendarat tepat di dalamnya. Target yang kecil
         dan jauh membutuhkan lompatan panjang <b>dan</b> banyak koreksi. Itu sebabnya gerakan dari centang ke tombol rata-rata memakan
         <b>${U.sec(mtA)}</b> di Tahap A dibanding <b>${U.sec(mtB)}</b> di Tahap B.</p>`
      : `<p>Rata-rata indeks kesulitan turun dari <b>${idA.toFixed(1)} bit</b> (lebar ±${Math.round(wA)}px, jarak ±${Math.round(dA)}px) menjadi
         <b>${idB.toFixed(1)} bit</b> (lebar ±${Math.round(wB)}px, jarak ±${Math.round(dB)}px). Semakin kecil dan jauh target, semakin banyak koreksi gerakan
         yang diperlukan, dan hubungannya logaritmik: menggandakan jarak hanya menambah sekitar satu bit kesulitan.</p>`;
    const twist = a.avg < b.avg * 0.93 ? '<p class="obs"><b>Hasil tidak sesuai prediksi</b>Dengan sedikit percobaan, satu keraguan atau satu klik meleset bisa menutupi efeknya. Coba ulangi beberapa kali.</p>' : '';
    const regTxt = reg
      ? `<p>Garis tren dari ${a.trials.length + b.trials.length} titik Anda: <span class="mono">MT = ${reg.a.toFixed(2)} + ${reg.b.toFixed(2)} × ID</span> detik (R² = ${reg.r2.toFixed(2)}).
         ${reg.b > 0 ? `Setiap tambahan 1 bit kesulitan menambah ±<b>${(reg.b * 1000).toFixed(0)} ms</b>.` : 'Kemiringannya tidak positif, jadi sampel ini masih terlalu berisik.'}
         Throughput rata-rata Anda <b class="mono">${tp.toFixed(1)} bit/dtk</b>. Pengguna mouse biasanya mencapai sekitar 4–5 bit/dtk.</p>` : '';
    return `
      <div class="sec"><h3>Mengapa ini terjadi?</h3>${why}${twist}</div>
      <div class="sec">
        <div class="sec-head"><h3>Data Anda vs. Fitts's Law</h3>
          <div class="legend"><span><span class="sw a"></span>Tahap A</span><span><span class="sw b"></span>Tahap B</span><span><span class="sw line" style="background:var(--warn)"></span>garis tren</span></div></div>
        <div class="formula">MT = a + b · log₂(D / W + 1)</div>
        <p class="small muted">MT = waktu gerak${form ? ' (dari klik centang sampai klik tombol)' : ''} · D = jarak ke pusat target · W = lebar target · suku log disebut <b>indeks kesulitan (ID)</b> dalam bit.</p>
        ${scatter(S, reg)}
        ${regTxt}
        <div class="table-wrap"><table class="tbl">
          <thead><tr><th></th><th>Lebar</th><th>Jarak</th><th>Kesulitan</th><th>Waktu gerak</th><th>Meleset</th></tr></thead>
          <tbody>
            <tr><td><span class="sw a"></span> Tahap A</td><td class="mono">${Math.round(wA)}px</td><td class="mono">${Math.round(dA)}px</td><td class="mono">${idA.toFixed(2)} bit</td><td class="mono">${U.sec(mtA)}</td><td class="mono">${a.errors}</td></tr>
            <tr><td><span class="sw b"></span> Tahap B</td><td class="mono">${Math.round(wB)}px</td><td class="mono">${Math.round(dB)}px</td><td class="mono">${idB.toFixed(2)} bit</td><td class="mono">${U.sec(mtB)}</td><td class="mono">${b.errors}</td></tr>
          </tbody></table></div>
      </div>
      <div class="sec two">
        <div><h3>Pelajaran desain</h3><ul>
          <li>Buat tombol utama <b>besar</b>. Target sentuh minimal 44–48px.</li>
          <li>Letakkan tombol aksi <b>dekat</b> dengan elemen terakhir yang diisi pengguna.</li>
          <li>Tepi dan sudut layar “tak terhingga dalamnya”: kursor tidak bisa melewatinya.</li>
          <li>Jadikan seluruh baris atau kartu dapat diklik, bukan hanya teks kecilnya.</li>
          <li>Jauhkan aksi destruktif (Hapus, Batal) dari aksi yang sering dipakai.</li>
        </ul></div>
        <div><h3>Contoh di dunia nyata</h3><ul>
          <li>Tombol “Bayar” selebar layar pada aplikasi e-commerce dan ojek daring</li>
          <li>Tombol Start Windows dan menu bar macOS yang menempel di tepi layar</li>
          <li>Menu klik kanan yang muncul tepat di posisi kursor</li>
          <li>Tombol “×” mungil pada iklan, sengaja <i>melawan</i> Fitts's Law</li>
        </ul></div>
      </div>`;
  }

  function debrief(S) {
    const a = S.bad, b = S.good, p = U.pct(b.avg, a.avg);
    return {
      a: { v: U.sec(a.avg), sub: `${a.short} (${a.errors}x meleset)` },
      b: { v: U.sec(b.avg), sub: `${b.short} (${b.errors}x meleset)` },
      obs: { h: `${p > 0 ? '+' : ''}${p.toFixed(1)}% waktu`, t: p < -5 ? 'Lebih cepat pada posisi ergonomis' : 'Efek belum terlihat, coba ulangi' },
    };
  }

  HCI.register({
    id: 'fitts', num: '01',
    modes: {
      aplikasi: {
        title: "Fitts's Law", subtitle: 'Ukuran & Jarak Target',
        desc: 'Konfirmasi formulir pendaftaran akademik dengan posisi serta ukuran tombol aksi yang berbeda pada tiap halaman.',
        metric: 'Waktu Klik & Meleset', debriefVar: 'Jarak tempuh kursor dan luas area tombol konfirmasi formulir.',
      },
      konsep: {
        title: "Fitts's Law", subtitle: 'Uji Penunjukan Murni',
        desc: 'Klik titik Mulai lalu target bulat secepat mungkin. Ukuran dan jarak target diacak: kecil vs lebar, jauh vs dekat.',
        metric: 'Waktu Gerak & Throughput', debriefVar: 'Waktu gerak terhadap indeks kesulitan target (bit).',
      },
    },
    generate, runTrial, explain, debrief,
  });
})();
