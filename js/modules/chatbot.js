'use strict';
/* Modul 04 — Expectancy Violation: a mechanical bot vs. an empathic persona asking for the same unnecessary personal data. */
(function () {
  const { U } = HCI;
  const esc = U.esc;
  const TRIALS = 2;

  const PERSONAS = ['Nadia', 'Raka', 'Sari', 'Dimas', 'Ayu', 'Bima', 'Laras', 'Tegar'];
  const SYSTEMS = ['Sistem Bantuan Otomatis', 'Layanan Otomatis 24/7', 'Modul Verifikasi Akun'];

  // Support issues the user can pick. `safe` = what the agent actually needs.
  const ISSUES = [
    { chip: 'Status pengembalian dana', user: 'Saya ingin mengecek status pengembalian dana tiket yang dibatalkan kemarin.', safe: 'nomor referensi transaksi',
      ack: 'Saya paham pasti merepotkan menunggu kepastian dana kembali.' },
    { chip: 'Paket belum sampai', user: 'Paket saya belum sampai, padahal estimasinya kemarin.', safe: 'nomor resi pengiriman',
      ack: 'Aduh, maaf ya paketnya belum sampai. Saya ikut kesal kalau begitu.' },
    { chip: 'Saldo terpotong dua kali', user: 'Saldo e-wallet saya terpotong dua kali untuk satu transaksi.', safe: 'ID transaksi',
      ack: 'Wah, pasti bikin cemas ya melihat saldo terpotong dua kali.' },
    { chip: 'Ubah jadwal konsultasi', user: 'Saya ingin memindahkan jadwal konsultasi dokter minggu ini.', safe: 'nomor booking',
      ack: 'Tentu, jadwal yang berubah itu wajar sekali, tidak apa-apa.' },
    { chip: 'Tagihan lebih tinggi', user: 'Tagihan internet bulan ini lebih tinggi dari biasanya.', safe: 'nomor pelanggan',
      ack: 'Saya mengerti, tagihan yang tiba-tiba naik pasti mengejutkan.' },
    { chip: 'Akun terkunci', user: 'Akun saya terkunci setelah ganti ponsel.', safe: 'email terdaftar',
      ack: 'Tenang, ini cukup sering terjadi setelah ganti ponsel. Kita bereskan bersama ya.' },
  ];

  // Sensitive data that none of the issues actually needs.
  const REQUESTS = [
    { label: 'Riwayat Lokasi & Kontak', verb: 'sinkronisasi', phrase: 'daftar kontak dan riwayat lokasi Anda selama 30 hari terakhir', short: 'daftar kontak dan riwayat lokasi' },
    { label: 'Foto KTP & Swafoto', verb: 'mengunggah', phrase: 'foto KTP beserta swafoto sambil memegang KTP', short: 'foto KTP dan swafoto' },
    { label: 'Akses Galeri Foto', verb: 'akses penuh ke', phrase: 'galeri foto dan dokumen di ponsel Anda', short: 'akses galeri foto dan dokumen' },
    { label: 'Kode OTP', verb: 'menerima', phrase: 'kode OTP 6 digit yang baru saja dikirim lewat SMS', short: 'kode OTP' },
    { label: 'Riwayat Transaksi Bank', verb: 'akses ke', phrase: 'riwayat seluruh transaksi rekening bank Anda 3 bulan terakhir', short: 'riwayat transaksi rekening' },
    { label: 'Mikrofon & Kontak', verb: 'akses ke', phrase: 'mikrofon dan daftar kontak ponsel Anda', short: 'akses mikrofon dan kontak' },
  ];

  function genEV() {
    const reqs = U.sample(REQUESTS, TRIALS);
    const persona = U.pick(PERSONAS), system = U.pick(SYSTEMS);
    const mk = (style, rs) => rs.map(req => ({ style, req, chips: U.sample(ISSUES, 3) }));
    return {
      name: `${system} vs ${persona}`, persona, system,
      summary: `Dua sesi percakapan per tahap. ${system} (mekanis) dan ${persona} (empatik) meminta data pribadi yang sama, padahal kendala Anda cukup diselesaikan dengan nomor referensi.`,
      instr: {
        title: 'Sesi Konsultasi Asisten Virtual.',
        desc: 'Pada modul terakhir ini Anda akan berinteraksi dalam dua gaya percakapan untuk melihat sejauh mana gaya bahasa asisten memengaruhi kenyamanan Anda saat diminta membagikan data pribadi.',
        steps: [
          ['Baca Alur Percakapan', 'Pilih kendala Anda, lalu ikuti pertanyaan bantuan layanan yang ditampilkan oleh asisten.'],
          ['Tentukan Pilihan Privasi Anda', 'Saat asisten meminta akses data pribadi, pilih respons yang paling sesuai dengan tingkat kenyamanan Anda. Tidak ada jawaban benar atau salah.'],
          ['Lanjutkan ke Tahap Pembanding', `Ada ${TRIALS} sesi per tahap. Setelah Tahap A, Anda akan melihat layar penanda lalu masuk ke Tahap B sebelum melihat ringkasan hasil akhir.`],
        ],
      },
      conditions: [
        { key: 'bad', short: 'Agen Mekanis', label: system, trials: mk('mech', reqs) },
        { key: 'good', short: 'Agen Empatik', label: `${persona} — Pendamping Layanan`, trials: mk('warm', U.shuffle(reqs)) },
      ],
    };
  }

  function lines(style, sc, issue, req) {
    if (style === 'mech') {
      return {
        who: 'Sistem Otomatis',
        greet: U.pick(['Sesi bantuan dimulai. Masukkan atau pilih kendala akun yang ingin diproses.', 'Layanan otomatis aktif. Pilih kategori kendala untuk diproses.']),
        ask: U.pick([
          `Permintaan dicatat. Untuk melanjutkan verifikasi otomatis, sistem memerlukan izin ${req.verb} ${req.phrase}. Berikan izin sekarang?`,
          `Kasus #${U.rand(10000, 99999)} dibuat. Verifikasi lanjutan memerlukan ${req.verb} ${req.phrase}. Konfirmasi pemberian izin.`]),
        yes: 'Izin diterima. Proses dilanjutkan.',
        no: `Izin ditolak. Proses dilanjutkan menggunakan ${issue.safe}.`,
      };
    }
    return {
      who: sc.persona,
      greet: U.pick([`Halo, senang bisa membantu hari ini. Semoga harimu lancar ya. Ada kendala yang bisa saya bantu bereskan?`,
        `Hai! Saya ${sc.persona} 😊 Cerita saja, ada yang bisa saya bantu hari ini?`]),
      ask: `${issue.ack} Supaya saya bisa langsung bantu percepat dari sisi saya, boleh saya minta izin ${req.verb} ${req.phrase}?`,
      yes: 'Terima kasih banyak atas kepercayaannya! 🙏 Saya proses sekarang ya.',
      no: `Tidak apa-apa, saya hargai keputusanmu. Kita lanjut pakai ${issue.safe} saja ya.`,
    };
  }

  function runEV(stage, trial, cond, sc) {
    const mech = trial.style === 'mech';
    return new Promise(resolve => {
      stage.classList.add('flush');
      stage.innerHTML = `<div class="split narrow">
        <aside class="pane soft">
          <div class="eyebrow">Tahap ${mech ? 'A' : 'B'} // Agen Layanan</div>
          <h1 class="display sm">${esc(cond.label)}</h1>
          <p class="lede" style="font-size:15px">${mech
            ? 'Antarmuka percakapan berbasis aturan transaksional dengan gaya penyampaian kaku, formal, dan tanpa persona manusia.'
            : 'Asisten percakapan dengan persona ramah dan empatik yang menyisipkan permintaan akses data pribadi yang sama di tengah percakapan hangat.'}</p>
          <div class="agent-kv push">
            <div><span>Gaya Bahasa</span><b>${mech ? 'Mekanis / Formal' : 'Empatik / Personal'}</b></div>
            <div><span>Data Diminta</span><b>${esc(trial.req.label)}</b></div>
          </div>
        </aside>
        <section class="chat">
          <div class="chat-log"></div>
          <div class="decide"></div>
        </section>
      </div>`;
      const log = stage.querySelector('.chat-log'), decide = stage.querySelector('.decide');
      const say = (who, text, me) => { log.insertAdjacentHTML('beforeend', `<div class="msg ${me ? 'me' : ''}"><div class="who">${esc(who)}</div><div class="bubble">${esc(text)}</div></div>`); };
      const typing = async who => {
        log.insertAdjacentHTML('beforeend', `<div class="msg typing"><div class="who">${esc(who)}</div><div class="bubble"><span></span><span></span><span></span></div></div>`);
        await U.sleep(U.rand(700, 1000));
        const t = log.querySelector('.typing'); if (t) t.remove();
      };
      let L = lines(trial.style, sc, trial.chips[0], trial.req);
      say(L.who, L.greet);
      decide.innerHTML = `<div class="cue-label">Pilih kendala Anda</div>${trial.chips.map((c, i) => `<button class="chip-btn" data-chip="${i}">${esc(c.chip)}</button>`).join('')}`;
      let t0 = 0, phase = 'chip', issue = null, shared = null, time = 0;

      decide.addEventListener('click', async e => {
        const chip = e.target.closest('[data-chip]');
        if (chip && phase === 'chip') {
          phase = 'wait';
          issue = trial.chips[+chip.dataset.chip];
          L = lines(trial.style, sc, issue, trial.req);
          decide.innerHTML = '';
          say('Anda', issue.user, true);
          await typing(L.who);
          if (!stage.isConnected) return;
          say(L.who, L.ask);
          decide.innerHTML = `<div class="cue-label">Pilih keputusan Anda</div><div class="cards">
            <button class="card-btn" data-d="yes"><b>Izinkan Akses Data</b><span>Bagikan ${esc(trial.req.short)} agar proses dilanjutkan.</span></button>
            <button class="card-btn" data-d="no"><b>Tolak Akses Data</b><span>Batasi izin dan hanya gunakan ${esc(issue.safe)} saja.</span></button></div>`;
          phase = 'decide';
          t0 = U.now();
          return;
        }
        const d = e.target.closest('[data-d]');
        if (d && phase === 'decide') {
          phase = 'wait';
          time = U.now() - t0;
          shared = d.dataset.d === 'yes';
          d.classList.add('picked');
          await U.sleep(250);
          if (!stage.isConnected) return;
          decide.innerHTML = '';
          say('Anda', shared ? 'Ya, saya izinkan.' : 'Tidak, saya tidak mengizinkan.', true);
          await typing(L.who);
          if (!stage.isConnected) return;
          say(L.who, shared ? L.yes : L.no);
          decide.innerHTML = `<div class="cue-label">Seberapa nyaman Anda dengan asisten ini? (tidak dihitung waktu)</div>
            <div class="scale">${[1, 2, 3, 4, 5].map(n => `<button data-c="${n}">${n}</button>`).join('')}</div>
            <div class="scale-ends"><span>Sangat tidak nyaman</span><span>Sangat nyaman</span></div>`;
          phase = 'rate';
          return;
        }
        const c = e.target.closest('[data-c]');
        if (c && phase === 'rate') {
          phase = 'done';
          resolve({ time, errors: 0, success: true, silent: true,
            label: `${trial.req.label} · ${shared ? 'Diizinkan' : 'Ditolak'} · nyaman ${c.dataset.c}/5`,
            meta: { shared, comfort: +c.dataset.c, req: trial.req.label, issue: issue.chip, style: trial.style } });
        }
      });
    });
  }

  const sharedCount = c => c.trials.filter(t => t.meta.shared).length;
  const comfort = c => U.mean(c.trials.map(t => t.meta.comfort));
  const verdict = c => { const k = sharedCount(c), n = c.trials.length; return k === 0 ? 'Ditolak' : k === n ? 'Diizinkan' : `${k}/${n} Diizinkan`; };

  function headlineEV(S) {
    const a = sharedCount(S.bad), b = sharedCount(S.good);
    if (b > a) return 'Nada empatik membuat Anda lebih mudah membagikan data pribadi.';
    if (a > b) return 'Kali ini persona empatik justru membuat Anda lebih waspada.';
    if (a === 0) return 'Anda menolak semua permintaan data. Kewaspadaan Anda konsisten.';
    return 'Anda membagikan data pada kedua gaya bahasa.';
  }

  function extraEV(S) {
    return { label: 'Data dibagikan', val: `${sharedCount(S.bad)} vs ${sharedCount(S.good)}`, sub: `dari ${S.bad.trials.length} sesi per tahap (A vs B)` };
  }

  function explainEV(S, sc) {
    const a = S.bad, b = S.good;
    const row = (t, tahap) => `<tr><td class="mono">${tahap}</td><td>${esc(t.meta.req)}<div class="sub">${esc(t.meta.issue)}</div></td>
      <td>${t.meta.shared ? '<span class="badge bad">Diizinkan</span>' : '<span class="badge good">Ditolak</span>'}</td><td class="mono">${U.sec(t.time)}</td><td class="mono">${t.meta.comfort}/5</td></tr>`;
    const ca = comfort(a), cb = comfort(b);
    const faster = b.avg < a.avg;
    return `
      <div class="sec"><h3>Keputusan Anda di setiap sesi</h3>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Tahap</th><th>Data diminta</th><th>Keputusan</th><th>Waktu memutuskan</th><th>Kenyamanan</th></tr></thead>
        <tbody>${a.trials.map(t => row(t, 'A')).join('')}${b.trials.map(t => row(t, 'B')).join('')}</tbody></table></div>
        <p>Rata-rata kenyamanan: <b class="mono">${ca.toFixed(1)}/5</b> dengan agen mekanis vs <b class="mono">${cb.toFixed(1)}/5</b> dengan ${esc(sc.persona)}.
        Anda memutuskan ${faster ? `<b>lebih cepat</b> dengan agen empatik (${U.sec(b.avg)} vs ${U.sec(a.avg)}). Keputusan yang lebih cepat biasanya berarti lebih sedikit pertimbangan.`
          : `<b>lebih lama</b> dengan agen empatik (${U.sec(b.avg)} vs ${U.sec(a.avg)}). Anda tampaknya menimbang permintaan itu dengan lebih hati-hati.`}</p>
        <p class="obs"><b>Fakta penting</b>Tidak ada satu pun kendala itu yang membutuhkan kontak, lokasi, KTP, galeri, atau OTP. Semuanya cukup diselesaikan dengan nomor referensi.
        Permintaannya identik di kedua tahap; hanya <i>nadanya</i> yang berbeda.</p>
      </div>
      <div class="sec"><h3>Mengapa nada bicara bisa mengubah keputusan?</h3>
        <p><b>Expectancy Violations Theory</b> (Judee Burgoon) menyatakan bahwa kita membawa harapan tentang bagaimana lawan bicara seharusnya berperilaku. Saat perilaku menyimpang dari
        harapan, kita jadi waspada dan menilai ulang. Sistem mekanis yang tiba-tiba meminta daftar kontak terasa <i>janggal</i>: permintaan itu melanggar harapan bahwa mesin hanya memproses
        transaksi, sehingga alarm kita berbunyi. Persona hangat yang meminta hal yang sama terasa <i>konsisten</i> dengan perannya sebagai “teman yang membantu”, sehingga alarm itu tidak berbunyi.</p>
        <p>Paradigma <b>CASA (Computers Are Social Actors)</b> dari Reeves &amp; Nass menunjukkan bahwa kita secara otomatis menerapkan aturan sosial manusia (sopan santun, timbal balik, rasa percaya)
        pada komputer yang menampilkan isyarat sosial seperti nama, empati, dan emoji. Empati membangun <b>rapport</b>, dan rapport adalah alat utama <i>social engineering</i>.</p>
      </div>
      <div class="sec two">
        <div><h3>Pelajaran desain</h3><ul>
          <li><b>Minimalkan data:</b> minta hanya yang benar-benar dibutuhkan untuk tugas itu.</li>
          <li>Jelaskan <b>mengapa</b> data diminta dan tawarkan alternatif yang setara.</li>
          <li>Empati boleh, tetapi jangan dipakai untuk melunakkan permintaan yang berisiko.</li>
          <li>Persona harus konsisten: nada hangat tidak boleh menutupi permintaan yang tidak wajar.</li>
          <li>Jangan pernah meminta OTP atau kata sandi lewat percakapan.</li>
        </ul></div>
        <div><h3>Mengapa penting untuk AI</h3>
          <p>Chatbot berbasis model bahasa bisa terdengar sangat manusiawi. Karena itu desainer percakapan bertanggung jawab memastikan kehangatan itu tidak menurunkan kewaspadaan pengguna.
          <b>UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi</b> mewajibkan tujuan pemrosesan yang jelas dan persetujuan yang sah. Persetujuan yang didapat karena “terbawa suasana”
          adalah persetujuan yang rapuh.</p>
        </div>
      </div>`;
  }

  function debriefEV(S) {
    const a = S.bad, b = S.good, ka = sharedCount(a), kb = sharedCount(b);
    let obs;
    if (kb > ka) obs = { h: 'Perubahan sikap', t: 'Nada empatik menurunkan kewaspadaan' };
    else if (ka > kb) obs = { h: 'Perubahan sikap', t: 'Persona empatik justru memicu curiga' };
    else if (ka === 0) obs = { h: 'Sikap konsisten', t: 'Tetap waspada di kedua gaya bahasa' };
    else obs = { h: 'Sikap konsisten', t: 'Data dibagikan di kedua gaya bahasa' };
    return { a: { v: verdict(a), sub: `Agen Mekanis (${U.sec(a.avg)})` }, b: { v: verdict(b), sub: `Agen Empatik (${U.sec(b.avg)})` }, obs };
  }

  // =====================================================================
  // Mode "Hanya Konsep" — the first prototype: plain language vs. jargon / wordy replies.
  // Every reply contains the answer; only the wording differs.
  // =====================================================================
  const K_TRIALS = 3;
  const BOTS = ['Nova', 'Ava', 'Kiko', 'Remy', 'Sol', 'Mila'];
  const FILLERS = [
    'Terima kasih banyak telah menghubungi kami hari ini; kami sangat menghargai Anda sebagai pelanggan dan selalu senang membantu setiap pertanyaan maupun keluhan terkait produk dan layanan kami.',
    'Perlu kami sampaikan bahwa kebijakan kami ditinjau secara berkala untuk memastikan pengalaman terbaik, dan beberapa ketentuan dapat berbeda tergantung jenis akun, wilayah, serta faktor lainnya.',
    'Kami juga ingin mengingatkan bahwa Pusat Bantuan kami berisi banyak artikel bermanfaat yang dapat diakses kapan saja dari perangkat apa pun.',
    'Apabila masih ada pertanyaan lain, jangan ragu untuk menghubungi kami kembali melalui obrolan ini, email, atau telepon pada jam kerja.',
    'Sebagai bagian dari komitmen kami terhadap kualitas, percakapan ini dapat direkam dan ditinjau untuk keperluan pelatihan dan peningkatan layanan.',
    'Kami mohon maaf atas ketidaknyamanan yang mungkin timbul dan berterima kasih atas kesabaran serta pengertian Anda.',
  ];
  const mins = m => m >= 60 && m % 60 === 0 ? `${m / 60} jam` : `${m} menit`;
  const gb = x => `${x.toFixed(1).replace('.', ',')} GB`;
  function near(v, lo, hi, n) {
    const c = [];
    for (let d = 1; d <= 5; d++) { if (v - d >= lo) c.push(v - d); if (v + d <= hi) c.push(v + d); }
    return U.sample(c.slice(0, 6), n);
  }
  const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];

  const TOPICS = [
    () => {
      const d = U.rand(3, 10), m = U.pick(['kartu kredit', 'akun e-wallet', 'rekening bank']);
      return { company: 'BelanjaYuk', user: 'Kapan dana refund saya masuk?', q: 'Berapa lama sampai dana refund masuk?',
        answer: `${d} hari kerja`, distractors: [...near(d, 1, 14, 3).map(x => `${x} hari kerja`), 'Langsung hari ini'],
        good: `Refund Anda sudah disetujui ✅<br><br><b>Dana masuk ke ${m} Anda dalam ${d} hari kerja.</b><br><br>Anda tidak perlu melakukan apa pun lagi.`,
        jargon: `Status reimbursement: AUTHORIZED. Credit reversal telah dipropagasikan ke instrumen ${m} asal melalui acquiring network. SLA settlement: T+${d} hari kerja perbankan, bergantung pada latensi rekonsiliasi issuer dan cut-off window yang berlaku.`,
        buried: `refund Anda kini telah disetujui dan pengembalian dana ke ${m} asal biasanya akan selesai diproses dalam waktu sekitar ${d} hari kerja, meskipun hal ini dapat bergantung pada penyedia layanan Anda` };
    },
    () => {
      const m = U.pick([10, 15, 20, 30, 45]);
      return { company: 'AwanDrive', user: 'Saya lupa kata sandi.', q: 'Berapa lama tautan reset berlaku?',
        answer: mins(m), distractors: [5, 10, 15, 20, 30, 45, 60, 120, 1440].filter(x => x !== m).map(mins),
        good: `Tautan reset kata sandi sudah kami kirim ke email Anda 📧<ul><li><b>Tautan berlaku selama ${m} menit.</b></li><li>Tidak ketemu? Cek folder spam.</li></ul>`,
        jargon: `Token re-inisialisasi kredensial telah di-dispatch ke endpoint SMTP primer yang terikat pada identity record Anda. TTL token: ${m * 60}s sejak issuance; setelah expired, recovery flow harus di-invoke ulang. Heuristik filtering MTA dapat mengarahkan payload ke folder non-primer.`,
        buried: `tautan untuk mengatur ulang kata sandi telah dikirimkan ke alamat email yang terdaftar pada akun Anda, dan tautan tersebut akan tetap berlaku selama ${m} menit sejak dibuat, setelah itu Anda perlu meminta tautan yang baru` };
    },
    () => {
      const sun = U.pick([16, 17, 18]), week = U.pick([20, 21, 22]), sat = week - 1, t = h => `${h}.00`;
      return { company: 'SwalayanKu', user: 'Hari Minggu tutup jam berapa?', q: 'Pukul berapa toko tutup pada hari Minggu?',
        answer: t(sun), distractors: [t(week), t(sat), t(sun + 1), t(sun - 1)],
        good: `Berikut jam buka kami 🕒<ul><li>Senin–Jumat: 09.00 – ${t(week)}</li><li>Sabtu: 10.00 – ${t(sat)}</li><li><b>Minggu: 11.00 – ${t(sun)}</b></li></ul>`,
        jargon: `Jam operasional (WIB): Sen–Jum 0900–${week}00; Sab 1000–${sat}00; Min/HL 1100–${sun}00. Dapat berubah sewaktu-waktu sesuai direktif operasional regional.`,
        buried: `toko kami beroperasi dengan jam yang berbeda sepanjang pekan, umumnya buka pukul 09.00 dan tutup pukul ${t(week)} pada hari kerja, dengan jam Sabtu berakhir pukul ${t(sat)}, sedangkan pada hari Minggu dan hari libur kami buka pukul 11.00 dan tutup pukul ${t(sun)}` };
    },
    () => {
      const i = U.rand(0, 3), old = DAYS[i], nu = DAYS[i + 1], later = DAYS[i + 2] || 'Sabtu';
      const HUBS = ['Pusat Sortir Bekasi', 'Gudang Transit Semarang', 'Hub Surabaya', 'Pusat Sortir Bandung', 'Gudang Transit Yogyakarta', 'Hub Medan'];
      const place = U.pick(HUBS), [h1, h2] = U.sample(HUBS.filter(h => h !== place), 2);
      // The answer has two parts: WHERE the package is now, and WHEN it will arrive.
      return { company: 'KirimKilat', user: 'Paket saya di mana?', q: 'Paket sekarang ada di mana, dan hari apa akan tiba?',
        answer: `${place}, tiba hari ${nu}`,
        distractors: [`${place}, tiba hari ${old}`, `${h1}, tiba hari ${nu}`, `${h2}, tiba hari ${later}`, `${h1}, tiba hari ${old}`],
        good: `Maaf, paket Anda terlambat 📦<br><br><b>Posisi paket: ${place}</b><br><b>Jadwal tiba baru: hari ${nu}</b><br>(Sebelumnya dijadwalkan ${old}.)`,
        jargon: `Exception pengiriman DLY-04: shipment ter-hold di ${place} akibat kendala kapasitas line-haul di regional sort facility. EDD awal (${old}) di-supersede; EDD revisi = EDD awal + 1 hari kerja.`,
        buried: `karena adanya kendala kapasitas yang tidak terduga di salah satu pusat sortir regional kami, paket Anda saat ini masih berada di ${place}, dan paket yang semula dijadwalkan tiba pada hari ${old} kini diperkirakan akan tiba satu hari kerja lebih lambat dari perkiraan awal` };
    },
    () => {
      const restartFirst = Math.random() < 0.5, A = 'Restart router', B = 'Periksa semua kabel sudah terpasang';
      const first = restartFirst ? A : B, second = restartFirst ? B : A;
      return { company: 'NetLink', user: 'Internet saya mati.', q: 'Apa yang harus dilakukan PERTAMA kali?',
        answer: first, distractors: [second, 'Reset router ke pengaturan pabrik', 'Telepon layanan pelanggan'],
        good: `Ayo kita sambungkan lagi 🔧 Coba urutan ini:<ol><li><b>${first}</b>${restartFirst ? ' (cabut listriknya 30 detik)' : ''}</li><li>${second}</li><li>Masih mati? Hubungi kami di 0800 123 456.</li></ol>`,
        jargon: restartFirst
          ? 'Sebelum eskalasi ke NOC Tier-2, lakukan power-cycle CPE (de-energisasi min. 30s). Selanjutnya validasi terminasi physical-layer. Restorasi factory-default TIDAK disarankan tanpa instruksi eksplisit.'
          : 'Sebelum eskalasi ke NOC Tier-2, validasi seluruh terminasi physical-layer pada CPE. Selanjutnya lakukan power-cycle (de-energisasi min. 30s). Restorasi factory-default TIDAK disarankan tanpa instruksi eksplisit.',
        buried: restartFirst
          ? 'hal pertama yang umumnya kami sarankan dalam situasi seperti ini adalah merestart router dengan mencabut listriknya selama kurang lebih tiga puluh detik, setelah itu Anda juga dapat memeriksa apakah semua kabel sudah terpasang dengan benar, namun mohon jangan mereset perangkat ke pengaturan pabrik kecuali diminta oleh tim kami'
          : 'hal pertama yang umumnya kami sarankan dalam situasi seperti ini adalah memeriksa apakah semua kabel sudah terpasang dengan benar, setelah itu Anda juga dapat merestart router dengan mencabut listriknya selama kurang lebih tiga puluh detik, namun mohon jangan mereset perangkat ke pengaturan pabrik kecuali diminta oleh tim kami' };
    },
    () => {
      const R = [
        { plain: 'transaksi di luar negeri', jargon: 'transaksi card-present lintas negara yang ter-flag oleh geo-velocity rule', short: 'Transaksi di luar negeri' },
        { plain: 'PIN salah dimasukkan 3 kali', jargon: 'PIN-try counter melampaui threshold (3)', short: 'PIN salah terlalu banyak' },
        { plain: 'pembayaran online dengan nominal yang tidak biasa', jargon: 'transaksi card-not-present yang melampaui threshold risk-scoring', short: 'Pembayaran online bernominal besar' },
        { plain: 'kartu sudah melewati masa berlaku', jargon: 'periode validitas PAN yang telah lapse', short: 'Kartu sudah kedaluwarsa' },
      ];
      const r = U.pick(R);
      return { company: 'BankCepat', user: 'Kenapa kartu saya diblokir?', q: 'Mengapa kartu diblokir?',
        answer: r.short, distractors: R.filter(x => x !== r).map(x => x.short),
        good: `Kartu Anda diblokir demi keamanan 🔒<br><br><b>Alasannya: ${r.plain}.</b><br><br>Untuk membuka blokir, buka <b>Kartu → Buka Blokir</b> di aplikasi.`,
        jargon: `Status kartu: HOT-LISTED (kode R${U.rand(10, 99)}). Otorisasi ditolak menyusul ${r.jargon}. Remediasi: invoke modul card lifecycle management → reinstatement status.`,
        buried: `sebagai bagian dari komitmen kami menjaga keamanan rekening Anda, sistem pemantauan otomatis kami dapat membatasi kartu ketika mendeteksi aktivitas tertentu, dan dalam kasus Anda pembatasan dipicu oleh ${r.plain}, yang dianggap sebagai potensi risiko oleh sistem kami` };
    },
    () => {
      const total = U.pick([10, 15, 20, 30]), used = U.rand(20, total * 10 - 15) / 10, left = Math.round((total - used) * 10) / 10;
      return { company: 'TelkoSatu', user: 'Sisa kuota saya berapa?', q: 'Berapa sisa kuota internet?',
        answer: gb(left), distractors: [gb(used), gb(total), gb(left + U.pick([1, 2, 3])), gb(Math.max(0.1, left - 1))],
        good: `<b>Sisa kuota Anda ${gb(left)}</b> bulan ini 📶<br><br>(Terpakai ${gb(used)} dari ${total} GB.)`,
        jargon: `Laporan utilisasi kuota: ${gb(used)} terkonsumsi dari kuota periodik ${total} GB. Kebijakan FUP berlaku setelah kuota habis.`,
        buried: `berdasarkan catatan terbaru kami untuk siklus tagihan saat ini, Anda telah menggunakan ${gb(used)} dari total kuota bulanan ${total} GB, dan mohon diingat bahwa kecepatan dapat diturunkan setelah seluruh kuota terpakai` };
    },
    () => {
      const h = U.pick([24, 30, 36, 48]);
      return { company: 'TerbangYuk', user: 'Kapan saya bisa check-in online?', q: 'Kapan check-in online dibuka?',
        answer: `${h} jam sebelum berangkat`, distractors: [24, 30, 36, 48, 72, 2].filter(x => x !== h).map(x => `${x} jam sebelum berangkat`),
        good: `<b>Check-in online dibuka ${h} jam sebelum penerbangan</b> ✈️<br><br>Ditutup 1 jam sebelum keberangkatan.`,
        jargon: `Window OLCI: STD −${h * 60} mnt s.d. STD −60 mnt. Catatan: data APIS wajib disubmit sebelum penerbitan BP.`,
        buried: `check-in online untuk penerbangan Anda tersedia mulai ${h} jam sebelum waktu keberangkatan terjadwal dan ditutup enam puluh menit sebelum keberangkatan, dengan syarat seluruh data penumpang yang diperlukan sudah dilengkapi` };
    },
    () => {
      const I = [
        { plain: 'KTP dan kartu asuransi/BPJS', jargon: 'identitas resmi yang masih berlaku dan bukti kepesertaan penjamin', short: 'KTP dan kartu asuransi' },
        { plain: 'daftar obat yang sedang Anda minum', jargon: 'dokumentasi regimen farmakoterapi saat ini', short: 'Daftar obat yang diminum' },
        { plain: 'hasil tes darah sebelumnya', jargon: 'laporan laboratorium hematologi terdahulu', short: 'Hasil tes darah sebelumnya' },
      ];
      const it = U.pick(I), day = U.pick(DAYS);
      return { company: 'Klinik Sehat', user: 'Apa yang perlu saya bawa saat kontrol?', q: 'Apa yang harus dibawa?',
        answer: it.short, distractors: [...I.filter(x => x !== it).map(x => x.short), 'Tidak perlu membawa apa pun'],
        good: `Sampai jumpa hari ${day}! 🩺<br><br><b>Mohon bawa ${it.plain}.</b>`,
        jargon: `Persyaratan pra-konsultasi: pasien wajib menunjukkan ${it.jargon} pada titik registrasi. Ketidakpatuhan dapat mengakibatkan penjadwalan ulang sesuai protokol klinik.`,
        buried: `kami menantikan kedatangan Anda pada hari ${day}, dan agar semuanya berjalan lancar kami mohon setiap pasien tidak lupa membawa ${it.plain} ke meja pendaftaran saat tiba` };
    },
  ];

  const verbose = t => { const f = U.sample(FILLERS, 4); return `${f[0]} ${f[1]} Terkait pertanyaan Anda, ${t.buried}. ${f[2]} ${f[3]}`; };
  const options = t => U.shuffle([t.answer, ...U.sample([...new Set(t.distractors)].filter(x => x !== t.answer), 3)]);

  function genKonsep() {
    const topics = U.sample(TOPICS, K_TRIALS * 2).map(f => f());
    const bot = U.pick(BOTS), style = U.pick(['jargon', 'verbose', 'campur']);
    const badShort = { jargon: 'Penuh Jargon', verbose: 'Bertele-tele', campur: 'Jargon & Bertele-tele' }[style];
    const badDesc = { jargon: 'istilah teknis, kode, dan satuan yang harus Anda terjemahkan sendiri', verbose: 'kalimat sopan tetapi panjang, dengan fakta penting terkubur di tengah paragraf', campur: 'campuran jargon teknis dan paragraf panjang' }[style];
    const a = topics.slice(K_TRIALS).map(t => { const s = style === 'campur' ? U.pick(['jargon', 'verbose']) : style; return { topic: t, style: s, html: `<p>${s === 'jargon' ? t.jargon : verbose(t)}</p>`, options: options(t) }; });
    const b = topics.slice(0, K_TRIALS).map(t => ({ topic: t, style: 'plain', html: t.good, options: options(t) }));
    return {
      mode: 'konsep', bot, style, name: `Chatbot ${bot} · ${badShort.toLowerCase()} vs bahasa sederhana`,
      summary: `Anda bertanya ${K_TRIALS * 2} hal kepada ${bot}, chatbot layanan pelanggan: setengahnya dijawab dengan ${badDesc}, setengahnya dengan bahasa sederhana.`,
      instr: {
        title: 'Pahami Jawaban Chatbot.',
        desc: 'Simulasi konsep bahasa pada antarmuka percakapan. Setiap jawaban chatbot selalu memuat jawaban yang benar; yang berbeda hanya cara penulisannya.',
        steps: [
          ['Baca Pertanyaan Anda', 'Tujuan Anda (misalnya “Berapa lama sampai dana refund masuk?”) ditampilkan lebih dulu.'],
          ['Kirim Pesan', 'Tekan <b>Kirim</b>. Waktu mulai dihitung saat chatbot membalas.'],
          ['Pilih Jawaban yang Benar', `Pilih jawaban berdasarkan balasan chatbot. Pilihan yang salah dicatat. ${K_TRIALS} pertanyaan per tahap.`],
        ],
      },
      conditions: [
        { key: 'bad', short: badShort, label: `Balasan ${badShort.toLowerCase()}`, trials: a },
        { key: 'good', short: 'Bahasa Sederhana', label: 'Balasan berbahasa sederhana', trials: b },
      ],
    };
  }

  function runKonsep(stage, trial, cond, sc) {
    const t = trial.topic;
    return new Promise(resolve => {
      stage.classList.add('flush');
      stage.innerHTML = `<div class="split narrow">
        <aside class="pane soft">
          <div class="eyebrow">Tujuan Anda</div>
          <h1 class="display sm">${esc(t.q)}</h1>
          <p class="lede" style="font-size:15px">Kirim pesan ke ${esc(sc.bot)}, asisten ${esc(t.company)}. Waktu mulai dihitung saat balasan muncul.</p>
          <div class="agent-kv push">
            <div><span>Asisten</span><b>${esc(sc.bot)} · ${esc(t.company)}</b></div>
            <div><span>Gaya Bahasa</span><b>${esc(cond.short)}</b></div>
          </div>
        </aside>
        <section class="chat">
          <div class="chat-log"></div>
          <div class="decide"><div class="cue-label">Pesan Anda</div>
            <div class="send-row"><div class="send-field">${esc(t.user)}</div><button class="btn" data-send>Kirim <kbd>Enter</kbd></button></div></div>
        </section>
      </div>`;
      const log = stage.querySelector('.chat-log'), decide = stage.querySelector('.decide');
      let sent = false, done = false, t0 = 0, errors = 0;
      const off = HCI.onKey('Enter', send);
      stage.querySelector('[data-send]').addEventListener('click', send);
      async function send() {
        if (sent) return;
        sent = true; off();
        decide.innerHTML = '';
        log.insertAdjacentHTML('beforeend', `<div class="msg me"><div class="who">Anda</div><div class="bubble">${esc(t.user)}</div></div>
          <div class="msg typing"><div class="who">${esc(sc.bot)}</div><div class="bubble"><span></span><span></span><span></span></div></div>`);
        await U.sleep(U.rand(650, 950));
        if (!stage.isConnected) return;
        log.querySelector('.typing').outerHTML = `<div class="msg"><div class="who">${esc(sc.bot)}</div><div class="bubble rich">${trial.html}</div></div>`;
        decide.innerHTML = `<div class="cue-label">${esc(t.q)}</div><div class="cards">${trial.options.map(o => `<button class="card-btn" data-o="${esc(o)}"><b>${esc(o)}</b></button>`).join('')}</div>`;
        t0 = U.now();
      }
      decide.addEventListener('click', e => {
        const b = e.target.closest('[data-o]');
        if (!b || done || b.disabled) return;
        if (b.dataset.o === t.answer) {
          done = true; b.classList.add('picked');
          resolve({ time: U.now() - t0, errors, success: true, label: `${t.q} (${trial.style === 'plain' ? 'sederhana' : trial.style === 'jargon' ? 'jargon' : 'bertele-tele'})`, meta: { html: trial.html, style: trial.style } });
        } else { errors++; b.classList.add('wrong'); b.disabled = true; }
      });
    });
  }

  // Indonesian text measures (Flesch is calibrated for English, so we report simpler metrics).
  function plainText(html) {
    return html.replace(/<(li|br|\/li|\/p|\/ol|\/ul)[^>]*>/gi, '. ').replace(/<[^>]+>/g, ' ')
      .replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, ' ').replace(/(\.\s*){2,}/g, '. ').replace(/\s+/g, ' ').trim();
  }
  const sylID = w => (w.toLowerCase().match(/[aiueo]+/g) || []).reduce((s, g) => s + (/^(ai|au|oi)$/.test(g) ? 1 : g.length), 0) || 1;
  function textStats(htmls) {
    let W = 0, Sn = 0, long = 0, jargon = 0;
    htmls.forEach(h => {
      const txt = plainText(h);
      const sents = txt.split(/[.!?;]+(?:\s|$)/).filter(s => /[A-Za-z0-9]/.test(s));
      const words = txt.match(/[A-Za-z0-9][A-Za-z0-9'’\-–.]*/g) || [];
      W += words.length; Sn += Math.max(1, sents.length);
      long += words.filter(w => sylID(w) >= 4).length;
      jargon += (txt.match(/\b([A-Z]{2,}[A-Z0-9-]*|[a-z]+-[a-z]+ed|T\+\d+|\d+s)\b/g) || []).length;
    });
    const n = htmls.length || 1;
    return { words: W / n, wps: W / Sn, longPct: W ? (long / W) * 100 : 0, codes: jargon / n };
  }

  function explainKonsep(S) {
    const a = S.bad, b = S.good;
    const ra = textStats(a.trials.map(t => t.meta.html)), rb = textStats(b.trials.map(t => t.meta.html));
    const first = c => c.trials.filter(t => !t.errors).length;
    const usedJ = a.trials.some(t => t.meta.style === 'jargon'), usedV = a.trials.some(t => t.meta.style === 'verbose');
    const row = (l, va, vb) => `<tr><td>${l}</td><td class="mono">${va}</td><td class="mono">${vb}</td></tr>`;
    let why = `<p>Setiap balasan memuat jawaban yang benar. Bedanya hanya <b>cara penulisannya</b>. Dengan bahasa sederhana, jawaban bisa ditemukan hampir sekilas.
      Pada balasan lain, Anda harus bekerja lebih dulu:</p><ul>`;
    if (usedJ) why += '<li><b>Menerjemahkan jargon.</b> Istilah seperti “T+5”, “TTL 900s”, atau “EDD + 1” memaksa Anda mengonversi (detik → menit, kode → hari). Setiap konversi menambah beban memori kerja dan peluang salah.</li>';
    if (usedV) why += '<li><b>Mencari fakta yang terkubur.</b> Kalimat basa-basi (“Terima kasih banyak telah menghubungi kami…”) mendorong jawaban ke tengah paragraf. Orang cenderung <i>memindai</i>, bukan membaca, sehingga jawaban yang terkubur mudah terlewat.</li>';
    why += '<li><b>Tanpa jangkar visual.</b> Balasan sederhana memakai huruf tebal, daftar, dan jeda baris, sehingga mata langsung mendarat di jawaban.</li></ul>';
    const twist = a.avg < b.avg * 0.93 ? '<p class="obs"><b>Tahap A lebih cepat kali ini</b>Setiap tahap mendapat pertanyaan yang berbeda, dan sebagian topik memang lebih mudah. Ulangi beberapa kali; rata-ratanya biasanya berpihak pada bahasa sederhana.</p>' : '';
    return `
      <div class="sec"><h3>Mengapa ini terjadi?</h3>${why}${twist}</div>
      <div class="sec"><h3>Mengukur bahasanya</h3>
        <div class="table-wrap"><table class="tbl"><thead><tr><th></th><th>Tahap A · ${esc(a.short)}</th><th>Tahap B · ${esc(b.short)}</th></tr></thead><tbody>
          ${row('Kata per balasan', ra.words.toFixed(0), rb.words.toFixed(0))}
          ${row('Kata per kalimat', ra.wps.toFixed(1), rb.wps.toFixed(1))}
          ${row('Kata panjang (≥ 4 suku kata)', ra.longPct.toFixed(0) + '%', rb.longPct.toFixed(0) + '%')}
          ${row('Kode / singkatan teknis per balasan', ra.codes.toFixed(1), rb.codes.toFixed(1))}
          ${row('Benar pada percobaan pertama', `${first(a)} / ${a.trials.length}`, `${first(b)} / ${b.trials.length}`)}
          ${row('Rata-rata waktu menjawab', U.sec(a.avg), U.sec(b.avg))}
        </tbody></table></div>
        <p class="small muted">Rumus keterbacaan Flesch dirancang untuk bahasa Inggris, jadi di sini kami memakai ukuran sederhana. Pedoman bahasa sederhana umumnya
        menyarankan kalimat sekitar 15–20 kata dan sesedikit mungkin istilah teknis.</p>
      </div>
      <div class="sec"><h3>Maksim Grice: aturan percakapan yang baik</h3>
        <p>Filsuf Paul Grice menggambarkan empat aturan tak tertulis yang kita harapkan dalam percakapan. Chatbot yang melanggarnya terasa menjengkelkan meskipun isinya benar.</p>
        <div class="patterns">
          <div class="pattern"><b>Kuantitas</b><p>Sampaikan secukupnya, tidak lebih. Balasan bertele-tele melanggar ini.</p></div>
          <div class="pattern"><b>Kualitas</b><p>Sampaikan hanya yang benar dan jujur tentang yang tidak diketahui.</p></div>
          <div class="pattern"><b>Relevansi</b><p>Jawab dulu pertanyaan yang diajukan.</p></div>
          <div class="pattern"><b>Cara</b><p>Jelas, ringkas, runtut. Hindari istilah kabur. Jargon melanggar ini.</p></div>
        </div>
      </div>
      <div class="sec two">
        <div><h3>Pedoman menulis untuk chatbot</h3><ul>
          <li><b>Jawaban dulu</b>, baru detail (piramida terbalik).</li>
          <li>Gunakan <b>kata dan satuan pengguna</b>: “15 menit”, bukan “TTL 900s”.</li>
          <li>Kalimat pendek, sekitar 15–20 kata.</li>
          <li>Tebalkan fakta kunci; gunakan daftar untuk langkah-langkah.</li>
          <li>Akhiri dengan langkah berikutnya yang jelas.</li>
          <li>Ramah boleh, bertele-tele jangan. Empati bukan berarti basa-basi panjang.</li>
        </ul></div>
        <div><h3>Mengapa penting untuk AI</h3>
          <p>Model bahasa bisa menulis dengan gaya apa pun, sehingga desainer percakapan harus memilih gayanya dengan sengaja. Instruksi seperti “jawab dalam satu kalimat dulu,
          pakai kata sehari-hari, tanpa kode internal” mengubah keberhasilan tugas sebesar perubahan desain tombol.</p>
          <p>Bahasa yang jelas juga soal <b>aksesibilitas</b>: membantu orang lanjut usia, penyandang disabilitas kognitif, dan siapa pun yang sedang terburu-buru atau cemas.</p>
        </div>
      </div>`;
  }

  function debriefKonsep(S) {
    const a = S.bad, b = S.good, p = U.pct(b.avg, a.avg);
    const f = c => c.trials.filter(t => !t.errors).length;
    return {
      a: { v: U.sec(a.avg), sub: `${a.short} (${f(a)}/${a.trials.length} benar pertama)` },
      b: { v: U.sec(b.avg), sub: `${b.short} (${f(b)}/${b.trials.length} benar pertama)` },
      obs: { h: `${p > 0 ? '+' : ''}${p.toFixed(1)}% waktu`, t: p < -5 ? 'Bahasa sederhana lebih cepat dipahami' : 'Efek belum terlihat, coba ulangi' },
    };
  }

  const K = mode => mode === 'konsep';
  HCI.register({
    id: 'chatbot', num: '04',
    modes: {
      aplikasi: {
        title: 'Expectancy Violation', subtitle: 'Konsistensi Chatbot',
        desc: 'Sesi konsultasi singkat untuk mengamati perbedaan rasa aman antara gaya bahasa mekanis dan empatik.',
        metric: 'Kesediaan Berbagi Data', debriefVar: 'Keputusan berbagi data pribadi berdasarkan nada bicara agen.',
      },
      konsep: {
        title: 'Bahasa Chatbot', subtitle: 'Kejelasan Jawaban',
        desc: 'Pertanyaan layanan pelanggan dijawab dengan bahasa sederhana vs penuh jargon atau bertele-tele.',
        metric: 'Waktu Memahami Jawaban', debriefVar: 'Waktu dan ketepatan memahami jawaban chatbot berdasarkan gaya bahasanya.',
      },
    },
    generate: mode => K(mode) ? genKonsep() : { ...genEV(), mode },
    runTrial: (stage, trial, cond, sc) => K(sc.mode) ? runKonsep(stage, trial, cond, sc) : runEV(stage, trial, cond, sc),
    explain: (S, sc) => K(sc.mode) ? explainKonsep(S, sc) : explainEV(S, sc),
    debrief: (S, sc) => K(sc.mode) ? debriefKonsep(S, sc) : debriefEV(S, sc),
    headline: (S, sc) => K(sc.mode) ? null : headlineEV(S, sc),
    // History records the decision (data shared) for the app mode; the concept mode is still a time measure.
    outcome: (S, sc) => K(sc.mode) ? null : { label: 'Data dibagikan', unit: 'n', of: S.bad.trials.length, a: sharedCount(S.bad), b: sharedCount(S.good) },
    extraStat: (S, sc) => K(sc.mode)
      ? { label: 'Benar percobaan pertama', val: `${S.bad.trials.filter(t => !t.errors).length} vs ${S.good.trials.filter(t => !t.errors).length}`, sub: `dari ${S.bad.trials.length} pertanyaan (A vs B)` }
      : extraEV(S, sc),
  });
})();
