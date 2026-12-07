'use strict';
/* App shell: landing (mode + module picker), instruction pages, sequential flow, debriefing, history. */
(function () {
  const { U, store, modules, order, chrome, MODES, MODE_LABEL } = HCI;
  const esc = U.esc;
  const app = document.getElementById('app');

  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };

  // Session state.
  const state = {
    mode: MODES.includes(load('hci-mode', 'aplikasi')) ? load('hci-mode', 'aplikasi') : 'aplikasi',
    pick: (Array.isArray(load('hci-pick', order)) ? load('hci-pick', order) : order).filter(id => modules[id]),
    seq: null,            // { list: [ids], mode } while running modules in sequence
    results: {},          // `${id}:${mode}` → { sc, S }
  };
  if (!state.pick.length) state.pick = order.slice();
  const key = (id, mode) => `${id}:${mode}`;
  const histLink = '<a href="#/riwayat">Riwayat Percobaan →</a>';

  // ---------- main outcome of a stored attempt (time by default; money / counts for some modules) ----------
  const outOf = r => r.out || { label: 'Waktu', unit: 'sec', a: r.bad.avg, b: r.good.avg };
  const fmtOut = (o, v) => o.unit === 'sec' ? U.sec(v) : o.unit === 'rp' ? U.rp(v) : `${v}${o.of ? ` / ${o.of}` : ''}`;
  const dOut = o => o.unit === 'sec' ? U.pct(o.b, o.a) : o.b - o.a;   // Tahap B relative to Tahap A
  const sgn = d => d > 0 ? '+' : d < 0 ? '−' : '';
  const fmtDiff = (o, d, dec = 0) => o.unit === 'sec' ? `${d > 0 ? '+' : ''}${d.toFixed(dec)}%`
    : o.unit === 'rp' ? `${sgn(d)}${U.rp(Math.abs(d))}` : `${sgn(d)}${String(+Math.abs(d).toFixed(1))}`;
  const MODE_DESC = {
    aplikasi: 'Skenario aplikasi sehari-hari: formulir, menu aplikasi, pembayaran tiket, dan asisten virtual.',
    konsep: 'Simulasi konsep murni: target titik, daftar pilihan, ragam dark pattern, dan bahasa chatbot.',
  };

  // ---------- landing ----------
  function landing() {
    chrome(`${order.length} Modul Simulasi`, histLink, 'Halaman Utama');
    const n = state.pick.length;
    app.innerHTML = `<div class="split landing">
      <section class="pane soft">
        <div class="eyebrow">Eksperimen Interaksi Manusia &amp; Komputer</div>
        <h1 class="display">Uji Dampak Desain Antarmuka pada Perilaku Pengguna.</h1>
        <p class="lede">Setiap modul diawali halaman instruksi singkat, lalu dua tahap perbandingan. Skenario diacak setiap kali, jadi Anda bisa mengulang berkali-kali.</p>
        <div class="picker push">
          <div class="pick-label"><span class="pick-n">1</span>Pilih mode</div>
          <div class="mode-pick">${MODES.map(m => `<button class="mode-opt ${m === state.mode ? 'on' : ''}" data-mode="${m}"><span class="radio-dot"></span><b>${MODE_LABEL[m]}</b><span>${MODE_DESC[m]}</span></button>`).join('')}</div>
          <div class="pick-label"><span class="pick-n">2</span>Pilih modul yang ingin dicoba</div>
          <div class="mod-checks">${order.map(id => { const v = HCI.view(id, state.mode);
            return `<label class="${state.pick.includes(id) ? 'on' : ''}"><input type="checkbox" data-pick="${id}" ${state.pick.includes(id) ? 'checked' : ''}><span><small>${modules[id].num}</small>${esc(v.title)}</span></label>`; }).join('')}</div>
          <button class="btn block" data-seq ${n ? '' : 'disabled'}>${n === order.length ? 'Mulai Semua Modul' : n ? `Mulai ${n} Modul Terpilih` : 'Pilih minimal 1 modul'} <span class="arr">→</span></button>
        </div>
      </section>
      <section class="pane flush rows">
        <div class="rows-head">Daftar Skenario Eksperimen · ${esc(MODE_LABEL[state.mode])}</div>
        ${order.map(id => {
          const v = HCI.view(id, state.mode);
          const doneTags = MODES.filter(m => state.results[key(id, m)]).map(m => `<span class="done-tag">${m === 'aplikasi' ? 'Aplikasi' : 'Konsep'} ✓</span>`).join(' ');
          return `<a class="row" href="#/modul/${id}/${state.mode}" data-single>
            <span class="num">${v.num}</span>
            <div><h3>${esc(v.title)}</h3><div class="row-sub">${esc(v.subtitle)}</div><p>${esc(v.desc)}</p>
              <div class="modes">${MODES.map(m => `<span class="chip mode-chip ${m === state.mode ? 'on' : ''}" data-href="#/modul/${id}/${m}">${esc(MODE_LABEL[m])} →</span>`).join('')}</div></div>
            <div class="meta"><span>Diukur</span><b>${esc(v.metric)}</b>${doneTags ? `<div>${doneTags}</div>` : ''}</div>
          </a>`;
        }).join('')}
      </section>
    </div>`;
    app.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { state.mode = b.dataset.mode; save('hci-mode', state.mode); landing(); }));
    app.querySelectorAll('[data-pick]').forEach(c => c.addEventListener('change', () => {
      state.pick = order.filter(id => app.querySelector(`[data-pick="${id}"]`).checked);
      save('hci-pick', state.pick); landing();
    }));
    app.querySelector('[data-seq]').addEventListener('click', () => startSeq());
    app.querySelectorAll('[data-single]').forEach(a => a.addEventListener('click', e => {
      state.seq = null;
      const chip = e.target.closest('[data-href]');
      if (chip) { e.preventDefault(); go(chip.dataset.href); }
    }));
  }

  function startSeq() {
    if (!state.pick.length) return;
    state.seq = { list: state.pick.slice(), mode: state.mode };
    state.results = {};
    go(`#/modul/${state.seq.list[0]}/${state.mode}`);
  }

  // ---------- instruction page (generates a fresh random scenario) ----------
  function instruction(id, mode) {
    const mod = HCI.view(id, mode);
    const sc = mod.generate(mode);
    const other = MODES.find(m => m !== mode);
    const pos = state.seq ? state.seq.list.indexOf(id) : -1;
    chrome(mod.ctx, mod.ctx, 'Halaman Instruksi');
    app.innerHTML = `<div class="split">
      <section class="pane soft">
        <div class="eyebrow">Instruksi Sebelum Mulai</div>
        <h1 class="display md">${esc(sc.instr.title)}</h1>
        <p class="lede">${sc.instr.desc}</p>
        <div class="chips"><span class="chip on">${esc(mod.modeLabel)}</span><span class="chip">Skenario: ${esc(sc.name)}</span></div>
        ${pos < 0 ? `<a class="switch-link" href="#/modul/${id}/${other}">Coba versi “${esc(MODE_LABEL[other])}” →</a>` : ''}
        <div class="ab-wrap push"><div class="ab-brief">
          <div class="cue-label">Urutan Pengerjaan Modul ${mod.num}${pos >= 0 ? ` · ${pos + 1} dari ${state.seq.list.length}` : ''}</div>
          <div class="ab-steps">
            <span class="now">Instruksi<small>layar ini</small></span>
            <span class="a">Tahap A<small>dikerjakan pertama</small></span>
            <span class="b">Tahap B<small>dikerjakan kedua</small></span>
          </div>
          <div class="ab-defs">
            <div class="ab-def a"><b>Tahap A</b><span>${esc(sc.conditions[0].short)}</span></div>
            <div class="ab-def b"><b>Tahap B</b><span>${esc(sc.conditions[1].short)}</span></div>
          </div>
        </div></div>
      </section>
      <section class="pane">
        <div class="label-strong">Langkah Tugas yang Harus Dilakukan</div>
        <ol class="steps">${sc.instr.steps.map(([h, p], i) => `<li><span class="n">${String(i + 1).padStart(2, '0')}.</span><div><h4>${esc(h)}</h4><p>${p}</p></div></li>`).join('')}</ol>
        <div class="btn-row push">
          <a class="btn ghost" href="#/">← Kembali</a>
          <button class="btn" data-start>Mulai Tahap A <span class="arr">→</span></button>
        </div>
      </section>
    </div>`;
    const start = () => HCI.runExperiment(mod, app, sc, S => finished(id, mode, sc, S));
    app.querySelector('[data-start]').addEventListener('click', start);
    HCI.onKey('Enter', () => { if (app.querySelector('[data-start]')) start(); });
  }

  function finished(id, mode, sc, S) {
    state.results[key(id, mode)] = { sc, S };
    if (state.seq) {
      const next = state.seq.list[state.seq.list.indexOf(id) + 1];
      if (next) return go(`#/modul/${next}/${state.seq.mode}`);
      state.seq = null;
      return go('#/ringkasan');
    }
    go(`#/hasil/${id}/${mode}`);
  }

  // ---------- analysis ----------
  function analysis(id, mode) {
    const r = state.results[key(id, mode)];
    if (!r) return go(`#/modul/${id}/${mode}`);
    HCI.renderAnalysis(app, HCI.view(id, mode), r.sc, r.S, {
      hasDebrief: Object.keys(state.results).length > 0,
      onAgain: () => { state.seq = null; go(`#/modul/${id}/${mode}`); },
    });
  }

  // ---------- debriefing ----------
  function debriefing() {
    chrome('Ringkasan Hasil Simulasi', 'Ringkasan Eksperimen Selesai', 'Debriefing');
    const entries = [];
    order.forEach(id => MODES.forEach(m => { if (state.results[key(id, m)]) entries.push([id, m]); }));
    const rows = entries.map(([id, m]) => {
      const v = HCI.view(id, m), r = state.results[key(id, m)], d = v.debrief(r.S, r.sc);
      return `<tr>
        <td><h4>${v.num}. ${esc(v.title)}</h4><p>${esc(v.debriefVar)}</p><span class="chip" style="display:inline-block;margin-top:8px">${esc(v.modeLabel)}</span></td>
        <td><div class="val">${esc(d.a.v)}</div><div class="sub">${esc(d.a.sub)}</div></td>
        <td><div class="val">${esc(d.b.v)}</div><div class="sub">${esc(d.b.sub)}</div></td>
        <td><div class="obs"><b>${esc(d.obs.h)}</b>${esc(d.obs.t)}</div><a class="link-a" href="#/hasil/${id}/${m}">Lihat analisis lengkap →</a></td></tr>`;
    }).join('');
    app.innerHTML = `<div class="split narrow">
      <aside class="pane soft"><div class="stick">
        <div class="eyebrow">Debriefing Eksperimen</div>
        <h1 class="display md">Perbandingan Perilaku Tahap A &amp; B.</h1>
        <p class="lede">${entries.length ? `Tabel di sebelah kanan merangkum catatan waktu reaksi, ketelitian klik, dan keputusan Anda pada ${entries.length} modul yang baru saja diselesaikan.`
          : 'Belum ada modul yang diselesaikan pada sesi ini. Mulai simulasi dari halaman utama.'}</p>
        <div class="btn-stack" style="padding-top:30px;border-top:1px solid var(--line)">
          <button class="btn" data-restart>Ulangi Simulasi dari Awal</button>
          <a class="btn ghost" href="#/">Pilih Mode / Modul Lain</a>
          <a class="btn ghost" href="#/riwayat">Lihat Riwayat Percobaan</a>
        </div>
      </div></aside>
      <section class="pane">
        ${entries.length ? `<div class="table-wrap"><table class="tbl debrief">
          <thead><tr><th>Modul &amp; Variabel</th><th>Hasil Tahap A</th><th>Hasil Tahap B</th><th>Selisih &amp; Observasi</th></tr></thead>
          <tbody>${rows}</tbody></table></div>` : '<p class="muted">Belum ada hasil.</p>'}
      </section>
    </div>`;
    app.querySelector('[data-restart]').addEventListener('click', startSeq);
  }

  // ---------- history ----------
  function csv() {
    const rows = [['attempt_id', 'tanggal', 'modul', 'mode', 'skenario', 'tahap', 'desain', 'percobaan', 'waktu_ms', 'meleset', 'hasil_benar', 'detail', 'ukuran_utama', 'nilai_ukuran_tahap']];
    store.all().forEach(r => { const o = outOf(r); [['bad', 'A'], ['good', 'B']].forEach(([k, t]) => r[k].trials.forEach((x, i) =>
      rows.push([r.id, r.at, r.title, r.mode || '', r.scenario, t, r[k].short, i + 1, x.t, x.e, x.s ? 'ya' : 'tidak', x.l, `${o.label} (${o.unit})`, t === 'A' ? o.a : o.b]))); });
    const text = '﻿' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = `riwayat-hci-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function history() {
    chrome('Riwayat Percobaan', '<a href="#/">← Halaman Utama</a>', 'Tersimpan di Peramban Ini');
    const all = store.all();
    const rows = all.slice().reverse().map(r => {
      const o = outOf(r);
      const times = k => r[k].trials.map(t => (t.t / 1000).toFixed(2)).join(' · ');
      return `<tr>
        <td class="mono small">${new Date(r.at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</td>
        <td><b>${esc(r.title)}</b><div class="sub">${esc(r.scenario)}</div><div class="sub">Ukuran utama: ${esc(o.label)}</div></td>
        <td><b class="mono">${fmtOut(o, o.a)}</b><div class="sub">${esc(r.bad.short)} · waktu: ${times('bad')} dtk</div></td>
        <td><b class="mono">${fmtOut(o, o.b)}</b><div class="sub">${esc(r.good.short)} · waktu: ${times('good')} dtk</div></td>
        <td class="mono">${fmtDiff(o, dOut(o), 1)}</td>
        <td><span class="mono small">${esc(r.obs || `${r.bad.errors + r.bad.fails} / ${r.good.errors + r.good.fails} meleset`)}</span></td>
      </tr>`;
    }).join('');
    const per = order.flatMap(id => MODES.map(m => {
      const v = HCI.view(id, m), rs = all.filter(r => r.module === id && (r.mode || 'aplikasi') === m);
      // Compare only attempts that measured the same outcome as the most recent one.
      const ref = rs.length ? outOf(rs[rs.length - 1]) : null;
      const same = ref ? rs.filter(r => { const o = outOf(r); return o.unit === ref.unit && o.label === ref.label; }) : [];
      const avg = same.length ? U.mean(same.map(r => dOut(outOf(r)))) : null;
      return `<div class="stat"><div class="cue-label">${v.num}. ${esc(v.title)} · ${m === 'aplikasi' ? 'Aplikasi' : 'Konsep'}</div>
        <div class="stat-val">${avg == null ? '—' : fmtDiff(ref, avg)}</div>
        <div class="stat-sub">${same.length ? `rata-rata selisih ${esc(ref.label.toLowerCase())} B vs A · ${same.length} percobaan` : 'belum dicoba'}</div></div>`;
    })).join('');
    app.innerHTML = `<div class="split narrow">
      <aside class="pane soft"><div class="stick">
        <div class="eyebrow">Riwayat Percobaan</div>
        <h1 class="display md">Semua percobaan Anda.</h1>
        <p class="lede">Setiap percobaan tersimpan di peramban ini. Satu percobaan bisa berisik, jadi lihat polanya dari beberapa percobaan sekaligus.</p>
        <div class="btn-stack" style="padding-top:30px;border-top:1px solid var(--line)">
          <button class="btn" data-csv ${all.length ? '' : 'disabled'}>Ekspor CSV</button>
          <button class="btn ghost" data-clear ${all.length ? '' : 'disabled'}>Hapus Riwayat</button>
        </div>
      </div></aside>
      <section class="pane">
        <div class="stats">${per}</div>
        ${all.length ? `<div class="table-wrap"><table class="tbl">
          <thead><tr><th>Waktu</th><th>Modul · skenario</th><th>Tahap A</th><th>Tahap B</th><th>Selisih</th><th>Observasi</th></tr></thead>
          <tbody>${rows}</tbody></table></div>` : '<p class="muted">Belum ada percobaan. Mulai dari halaman utama.</p>'}
      </section>
    </div>`;
    app.querySelector('[data-csv]').addEventListener('click', csv);
    app.querySelector('[data-clear]').addEventListener('click', () => {
      if (confirm('Hapus semua riwayat percobaan? Tindakan ini tidak bisa dibatalkan.')) { store.clear(); history(); }
    });
  }

  // ---------- router ----------
  function go(hash) {
    if (location.hash === hash) route(); else location.hash = hash;
  }
  function route() {
    HCI.cancelRuns();
    const [page, id, m] = location.hash.replace(/^#\/?/, '').split('/');
    const mode = MODES.includes(m) ? m : state.mode;
    if (page === 'modul' && modules[id]) instruction(id, mode);
    else if (page === 'hasil' && modules[id]) analysis(id, mode);
    else if (page === 'ringkasan') debriefing();
    else if (page === 'riwayat') history();
    else landing();
    window.scrollTo({ top: 0 });
  }
  window.addEventListener('hashchange', route);
  // A link to the page you're already on (e.g. during a run) should still re-route.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href') === (location.hash || '#/')) { e.preventDefault(); route(); }
  });
  route();
})();
