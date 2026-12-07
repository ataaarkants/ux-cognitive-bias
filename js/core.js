'use strict';
/* Core: utilities, storage, the A→B experiment runner, and the per-module analysis page. */
(function () {
  // ---------- utilities ----------
  const U = {
    rand(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; },
    pick(a) { return a[Math.floor(Math.random() * a.length)]; },
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
    sample(a, n) { return U.shuffle(a).slice(0, n); },
    esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
    h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; },
    now() { return performance.now(); },
    sleep(ms) { return new Promise(r => setTimeout(r, ms)); },
    sec(ms, d = 2) { return (ms / 1000).toFixed(d) + ' dtk'; },
    mean(a) { return a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0; },
    median(a) {
      if (!a.length) return 0;
      const s = [...a].sort((x, y) => x - y), m = s.length >> 1;
      return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
    },
    log2(x) { return Math.log(x) / Math.LN2; },
    rp(n) { return 'Rp ' + Math.round(n).toLocaleString('id-ID'); },
    pct(a, b) { return b ? ((a - b) / b) * 100 : 0; },
    niceStep(raw) {
      if (!(raw > 0)) return 1;
      const p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
      return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
    },
  };

  // ---------- frame chrome (header right, footer left/right) ----------
  function chrome(ctx, footL, footR) {
    document.getElementById('ctx').textContent = ctx || '';
    document.getElementById('footL').innerHTML = footL || '';
    document.getElementById('footR').innerHTML = footR || '';
  }

  // ---------- keyboard (auto-cleaned when a run is cancelled) ----------
  const keyOffs = new Set();
  function onKey(keys, fn) {
    const list = [].concat(keys);
    const h = e => {
      if (e.target && e.target.closest && e.target.closest('input, textarea, select')) return;
      if (list.includes(e.key) || list.includes(e.code)) { e.preventDefault(); fn(e); }
    };
    document.addEventListener('keydown', h);
    const off = () => { document.removeEventListener('keydown', h); keyOffs.delete(off); };
    keyOffs.add(off);
    return off;
  }

  // ---------- storage ----------
  const KEY = 'hci-lab-history-v1';
  let mem = [];
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) mem = v; } catch (e) { /* ignore */ }
  const store = {
    all() { return mem; },
    add(rec) {
      mem.push(rec);
      if (mem.length > 500) mem = mem.slice(-500);
      try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* ignore */ }
    },
    clear() { mem = []; try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } },
  };

  // ---------- registry ----------
  // Each module has two modes: 'aplikasi' (real-app scenarios) and 'konsep' (pure concept simulations).
  const modules = {};
  const order = [];
  const MODES = ['aplikasi', 'konsep'];
  const MODE_LABEL = { aplikasi: 'Versi Aplikasi', konsep: 'Hanya Konsep' };
  function register(m) { modules[m.id] = m; order.push(m.id); }
  function view(id, mode) {
    const m = modules[id];
    const v = Object.create(m);
    Object.assign(v, m.modes[mode], { mode, modeLabel: MODE_LABEL[mode] });
    v.ctx = `Modul ${m.num} — ${v.title}`;
    return v;
  }

  // ---------- runner: Tahap A (concept ignored) → Tahap B (concept applied) ----------
  let runToken = 0;
  function cancelRuns() { runToken++; [...keyOffs].forEach(off => off()); }

  function summarize(cond) {
    const times = cond.trials.map(t => t.time);
    return {
      key: cond.key, label: cond.label, short: cond.short, trials: cond.trials,
      times, avg: U.mean(times), median: U.median(times),
      errors: cond.trials.reduce((s, t) => s + (t.errors || 0), 0),
      fails: cond.trials.filter(t => t.success === false).length,
    };
  }

  // Banner shown above every trial so the person always knows whether they are in Tahap A or Tahap B.
  function phaseBanner(tahap, c, ti, n) {
    const dots = Array.from({ length: n }, (_, i) => `<i class="${i < ti ? 'done' : i === ti ? 'now' : ''}"></i>`).join('');
    return `<div class="phase ${tahap.toLowerCase()}" role="status" aria-live="polite">
      <div class="phase-id"><small>Tahap</small><b>${tahap}</b></div>
      <div class="phase-mid">
        <small>Tahap ${tahap === 'A' ? '1' : '2'} dari 2<span class="ab-mini" aria-hidden="true"><i class="${tahap === 'A' ? 'on' : ''}">A</i><i class="${tahap === 'B' ? 'on' : ''}">B</i></span></small>
        <strong>${U.esc(c.short)}</strong>
      </div>
      ${n > 1 ? `<div class="phase-prog"><small>Percobaan ${ti + 1} dari ${n}</small><span class="dots">${dots}</span></div>` : ''}
    </div>`;
  }

  // Short screen between Tahap A and Tahap B: marks the switch and names what changes.
  function interlude(root, mod, sc) {
    return new Promise(resolve => {
      const prev = sc.conditions[0], next = sc.conditions[1];
      chrome(mod.ctx, mod.ctx, 'Jeda · Tahap A selesai');
      root.innerHTML = `<div class="stage inter"><div class="inter-box">
        <div class="eyebrow">Tahap A selesai ✓</div>
        <h1 class="display md">Sekarang masuk ke Tahap B.</h1>
        <div class="ab-compare">
          <div class="ab a done"><span>Tahap A · selesai</span><b>${U.esc(prev.short)}</b></div>
          <div class="ab-arrow" aria-hidden="true">→</div>
          <div class="ab b next"><span>Tahap B · berikutnya</span><b>${U.esc(next.short)}</b></div>
        </div>
        <p class="lede">Jenis tugasnya sama. Yang berubah hanya desain yang Anda gunakan, jadi perhatikan perbedaannya.</p>
        <button class="btn" data-next>Mulai Tahap B <kbd>Enter</kbd></button>
      </div></div>`;
      window.scrollTo({ top: 0 });
      let off = null;
      const go = () => { if (off) off(); resolve(); };
      off = onKey('Enter', go);
      root.querySelector('[data-next]').addEventListener('click', go);
    });
  }

  async function runExperiment(mod, root, sc, onDone) {
    cancelRuns();
    const token = runToken;
    const alive = () => token === runToken;
    const done = [];
    for (let ci = 0; ci < sc.conditions.length; ci++) {
      const c = sc.conditions[ci];
      const tahap = ci === 0 ? 'A' : 'B';
      const trials = [];
      if (ci > 0) { await interlude(root, mod, sc); if (!alive()) return; }
      for (let ti = 0; ti < c.trials.length; ti++) {
        chrome(mod.ctx, mod.ctx, `Tahap ${tahap} dari 2${c.trials.length > 1 ? ` · Percobaan ${ti + 1}/${c.trials.length}` : ''}`);
        root.innerHTML = phaseBanner(tahap, c, ti, c.trials.length) + '<div class="stage"></div>';
        root.style.setProperty('--phase-h', root.querySelector('.phase').offsetHeight + 'px');
        window.scrollTo({ top: 0 });
        const stage = root.querySelector('.stage');
        const r = await mod.runTrial(stage, c.trials[ti], c, sc, { tahap, index: ti });
        if (!alive()) return;
        trials.push(r);
        const failed = r.success === false;
        if (!r.silent) {
          stage.appendChild(U.h(`<div class="pill ${failed ? 'bad' : ''}"><b>${failed ? '✗' : '✓'} ${U.sec(r.time)}</b>
            ${r.errors ? `${r.errors}x meleset / salah klik` : ''}${failed && r.note ? `<div>${U.esc(r.note)}</div>` : ''}</div>`));
          await U.sleep(failed ? 2300 : r.errors ? 1000 : 750);
        }
        if (!alive()) return;
      }
      done.push({ ...c, trials });
    }
    const S = { bad: summarize(done[0]), good: summarize(done[1]) };
    const pack = c => ({
      short: c.short, avg: Math.round(c.avg), errors: c.errors, fails: c.fails,
      trials: c.trials.map(t => ({ t: Math.round(t.time), e: t.errors || 0, s: t.success !== false, l: t.label || '' })),
    });
    const db = mod.debrief(S, sc);
    store.add({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      module: mod.id, mode: mod.mode, title: `${mod.title} · ${mod.modeLabel}`, scenario: sc.name, at: new Date().toISOString(), first: 'bad',
      good: pack(S.good), bad: pack(S.bad), obs: db.obs.h,
      // Main outcome of the module (default: average time). unit: 'sec' (ms) | 'rp' | 'n' (count).
      out: (mod.outcome && mod.outcome(S, sc)) || { label: 'Waktu', unit: 'sec', a: Math.round(S.bad.avg), b: Math.round(S.good.avg) },
    });
    onDone(S);
  }

  // ---------- charts ----------
  function barChart(cs) {
    const W = 760, H = 290, pl = 52, pr = 12, pt = 26, pb = 48, gap = 44;
    const all = cs.flatMap(c => c.trials.map(t => t.time / 1000));
    const rawMax = Math.max(...all, 0.1);
    const step = U.niceStep(rawMax / 4);
    const max = Math.ceil((rawMax * 1.12) / step) * step;
    const slot = (W - pl - pr - gap * (cs.length - 1)) / all.length;
    const bw = Math.min(48, slot * 0.62);
    const y = v => H - pb - (v / max) * (H - pt - pb);
    let out = '';
    for (let v = 0; v <= max + 1e-9; v += step) {
      out += `<line class="grid" x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}"/>`;
      out += `<text class="axis" x="${pl - 8}" y="${y(v) + 4}" text-anchor="end">${+v.toFixed(2)}</text>`;
    }
    out += `<text class="axis" x="${pl - 8}" y="${pt - 12}" text-anchor="end">dtk</text>`;
    let x = pl;
    cs.forEach((c, ci) => {
      const k = ci === 0 ? 'a' : 'b', x0 = x;
      c.trials.forEach((t, i) => {
        const v = t.time / 1000, bx = x + (slot - bw) / 2, by = y(v), failed = t.success === false;
        out += `<rect class="bar ${k}${failed ? ' failed' : ''}" x="${bx}" y="${by}" width="${bw}" height="${Math.max(1, H - pb - by)}"><title>Tahap ${ci ? 'B' : 'A'} · percobaan ${i + 1}: ${v.toFixed(2)} dtk${t.errors ? ` · ${t.errors}x meleset` : ''}${failed ? ' · hasil keliru' : ''}</title></rect>`;
        out += `<text class="bar-val" x="${bx + bw / 2}" y="${by - 7}" text-anchor="middle">${v.toFixed(2)}${failed ? ' ✗' : t.errors ? ' !' : ''}</text>`;
        x += slot;
      });
      const av = U.mean(c.trials.map(t => t.time / 1000));
      if (c.trials.length > 1) out += `<line class="avg ${k}" x1="${x0 + 2}" x2="${x - 2}" y1="${y(av)}" y2="${y(av)}"/>`;
      out += `<text class="cluster" x="${(x0 + x) / 2}" y="${H - pb + 21}" text-anchor="middle">Tahap ${ci ? 'B' : 'A'} · ${U.esc(c.short)}</text>`;
      out += `<text class="cluster-sub" x="${(x0 + x) / 2}" y="${H - pb + 38}" text-anchor="middle">rata-rata ${av.toFixed(2)} dtk</text>`;
      x += gap;
    });
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Waktu per percobaan pada Tahap A dan B">${out}</svg>`;
  }

  function trialTable(cs) {
    const n = Math.max(...cs.map(c => c.trials.length));
    const cell = t => t ? `<td><b class="mono">${U.sec(t.time)}</b>
        ${t.errors ? `<span class="badge bad">${t.errors}x meleset</span>` : ''}${t.success === false ? '<span class="badge bad">hasil keliru</span>' : ''}
        ${t.label ? `<div class="sub">${U.esc(t.label)}</div>` : ''}</td>` : '<td class="muted">—</td>';
    let rows = '';
    for (let i = 0; i < n; i++) rows += `<tr><td class="mono muted">${String(i + 1).padStart(2, '0')}.</td>${cs.map(c => cell(c.trials[i])).join('')}</tr>`;
    return `<div class="table-wrap"><table class="tbl">
      <thead><tr><th>No.</th><th>Tahap A · ${U.esc(cs[0].short)}</th><th>Tahap B · ${U.esc(cs[1].short)}</th></tr></thead>
      <tbody>${rows}</tbody>
      ${n > 1 ? `<tfoot><tr><td>Rata-rata</td>${cs.map(c => `<td class="mono">${U.sec(c.avg)}</td>`).join('')}</tr></tfoot>` : ''}
    </table></div>`;
  }

  // ---------- analysis page ----------
  function renderAnalysis(root, mod, sc, S, opts) {
    const a = S.bad, b = S.good;
    const ratio = a.avg / b.avg;
    let head = mod.headline ? mod.headline(S, sc) : null;
    if (!head) {
      if (ratio >= 1.08) head = `Tahap B ${ratio.toFixed(1)}× lebih cepat untuk Anda.`;
      else if (ratio > 0.93) head = 'Waktu kedua tahap hampir sama.';
      else head = 'Kali ini Tahap A justru lebih cepat.';
    }
    const diff = U.pct(b.avg, a.avg);
    const extra = mod.extraStat ? mod.extraStat(S, sc)
      : { label: 'Meleset / keliru', val: `${a.errors + a.fails} vs ${b.errors + b.fails}`, sub: 'Tahap A vs Tahap B' };
    const stat = (c, k, t) => `<div class="stat"><div class="cue-label"><span class="sw ${k}"></span>Tahap ${t}</div>
      <div class="stat-val">${U.sec(c.avg)}</div><div class="stat-sub">${U.esc(c.short)}${c.trials.length > 1 ? ` · median ${U.sec(c.median)}` : ''}</div></div>`;
    chrome(mod.ctx, mod.ctx, 'Analisis');
    root.innerHTML = `<div class="split narrow">
      <aside class="pane soft"><div class="stick">
        <div class="eyebrow">Analisis Modul ${mod.num}</div>
        <h1 class="display md">${head}</h1>
        <p class="lede">${sc.summary || ''}</p>
        <div class="kvs">
          <div><span>Mode</span><b>${U.esc(mod.modeLabel)}</b></div>
          <div><span>Skenario</span><b>${U.esc(sc.name)}</b></div>
          <div><span>Tahap A</span><b>${U.esc(a.short)}</b></div>
          <div><span>Tahap B</span><b>${U.esc(b.short)}</b></div>
        </div>
        <div class="btn-stack">
          <button class="btn" data-again>Ulangi dengan Skenario Acak Baru <span class="arr">↻</span></button>
          ${opts.hasDebrief ? '<a class="btn ghost" href="#/ringkasan">Lihat Ringkasan Semua Modul</a>' : ''}
          <a class="btn ghost" href="#/">← Halaman Utama</a>
        </div>
      </div></aside>
      <section class="pane">
        <div class="stats">
          ${stat(a, 'a', 'A')}
          ${stat(b, 'b', 'B')}
          <div class="stat"><div class="cue-label">Selisih waktu</div><div class="stat-val">${diff > 0 ? '+' : ''}${diff.toFixed(1)}%</div><div class="stat-sub">Tahap B dibanding Tahap A</div></div>
          <div class="stat"><div class="cue-label">${extra.label}</div><div class="stat-val">${extra.val}</div><div class="stat-sub">${extra.sub}</div></div>
        </div>
        <div class="sec">
          <div class="sec-head"><h3>Catatan waktu setiap percobaan</h3>
            <div class="legend"><span><span class="sw a"></span>Tahap A</span><span><span class="sw b"></span>Tahap B</span></div></div>
          ${barChart([a, b])}
          ${trialTable([a, b])}
          <p class="note">Tahap A selalu dikerjakan lebih dulu, sesuai alur eksperimen. Artinya Tahap B sedikit diuntungkan oleh latihan.
          Ulangi beberapa kali dan lihat <a href="#/riwayat">riwayat</a> Anda untuk melihat apakah efeknya tetap muncul.</p>
        </div>
        ${mod.explain(S, sc)}
      </section>
    </div>`;
    root.querySelector('[data-again]').addEventListener('click', () => opts.onAgain());
    window.scrollTo({ top: 0 });
  }

  window.HCI = { U, chrome, onKey, store, register, modules, order, MODES, MODE_LABEL, view, runExperiment, cancelRuns, renderAnalysis };
})();
