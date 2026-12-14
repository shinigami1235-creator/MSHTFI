{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'mshtfi-demo-v1';
  const base = JSON.parse(JSON.stringify(window.DEMO));
  let S = load();
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.cases) return s; } catch (e) {}
    return { role: null, cases: base.cases, done: base.done, queue: base.queue, announcements: base.announcements, classes: base.classes };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  const D = base;
  const reqById = Object.fromEntries(D.requirements.map(r => [r.id, r]));
  const fmt = d => new Date(d + 'T00:00:00').toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
  const fmtDay = d => new Date(d + 'T00:00:00').toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' });

  const TABS = {
    trainee: [['home', 'Overview', 'M3 11l9-8 9 8v10h-6v-6H9v6H3z'], ['cases', 'Cases', 'M9 2h6v3h4v17H5V5h4zm0 9h6m-6 4h6'], ['classes', 'Classes', 'M3 5h18v16H3zM3 10h18M8 2v5m8-5v5'], ['rotations', 'Rotations', 'M12 2l3 7h7l-6 4 3 8-7-5-7 5 3-8-6-4h7z'], ['profile', 'Profile', 'M12 12a5 5 0 100-10 5 5 0 000 10zm-9 10a9 9 0 0118 0']],
    faculty: [['verify', 'To verify', 'M4 12l5 5L20 6'], ['classes', 'Classes', 'M3 5h18v16H3zM3 10h18M8 2v5m8-5v5'], ['trainees', 'Trainees', 'M8 11a4 4 0 100-8 4 4 0 000 8zm8 0a3 3 0 100-6M2 21a6 6 0 0112 0m2 0a5 5 0 016-5'], ['profile', 'Profile', 'M12 12a5 5 0 100-10 5 5 0 000 10zm-9 10a9 9 0 0118 0']],
    admin: [['batch', 'Batch', 'M3 21V9l9-6 9 6v12M8 21v-6h8v6'], ['schedule', 'Schedule', 'M3 5h18v16H3zM3 10h18M8 2v5m8-5v5'], ['news', 'Announcements', 'M3 11v3l12 5V6L3 11zm12-5l5-2v16l-5-2'], ['profile', 'Profile', 'M12 12a5 5 0 100-10 5 5 0 000 10zm-9 10a9 9 0 0118 0']]
  };
  const icon = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;

  /* ---------- sign in ---------- */
  $('#siForm').addEventListener('submit', e => { e.preventDefault(); signIn('trainee'); });
  $$('.si-roles button').forEach(b => b.addEventListener('click', () => signIn(b.dataset.role)));
  function signIn(role) { S.role = role; save(); start(); }
  function signOut() { S.role = null; save(); $('#app').hidden = true; $('#signin').hidden = false; history.replaceState(null, '', location.pathname); }

  function start() {
    if (!S.role) { $('#signin').hidden = false; return; }
    $('#signin').hidden = true; $('#app').hidden = false;
    const tabs = TABS[S.role];
    const html = tabs.map(([id, label, p]) => `<a href="#${id}" data-tab="${id}">${icon(p)}<span>${label}</span></a>`).join('');
    $('#tabs').innerHTML = html; $('#bottom').innerHTML = html;
    const who = S.role === 'trainee' ? D.trainee : S.role === 'faculty' ? D.faculty : D.admin;
    $('#me').innerHTML = `<b>${esc(who.name)}</b><span>${esc(who.batch || who.role)}</span><button id="out">Sign out</button>`;
    $('#out').onclick = signOut;
    route();
  }
  addEventListener('hashchange', route);
  function route() {
    if (!S.role) return;
    const tabs = TABS[S.role].map(t => t[0]);
    let id = location.hash.slice(1); if (!tabs.includes(id)) id = tabs[0];
    $$('[data-tab]').forEach(a => a.classList.toggle('on', a.dataset.tab === id));
    const t = TABS[S.role].find(x => x[0] === id);
    $('#title').textContent = t[1];
    $('#crumb').textContent = S.role === 'trainee' ? `${D.trainee.batch} · ${fmt(D.batch.start)} to ${fmt(D.batch.end)}` : S.role === 'faculty' ? D.faculty.role : 'Admin office';
    $('#view').innerHTML = VIEWS[id]();
    (BIND[id] || (() => {}))();
    $('.main').scrollTop = 0; scrollTo(0, 0);
  }

  /* ---------- helpers ---------- */
  function totals() {
    const need = D.requirements.reduce((a, r) => a + r.need, 0);
    const got = D.requirements.reduce((a, r) => a + Math.min(r.need, S.done[r.id] || 0), 0);
    return { need, got, pct: Math.round(got / need * 100) };
  }
  const ring = (pct, label) => `<div class="ring" style="--p:${pct / 100}"><b>${pct}%</b><span>${label}</span></div>`;
  const status = s => `<span class="st st-${s}">${{ pending: 'Waiting for verification', verified: 'Verified', returned: 'Returned' }[s]}</span>`;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); }

  /* ---------- views ---------- */
  const VIEWS = {
    home() {
      const t = totals();
      const left = D.requirements.map(r => ({ ...r, got: Math.min(r.need, S.done[r.id] || 0) })).sort((a, b) => (a.got / a.need) - (b.got / b.need));
      const next = S.classes[0], rot = D.rotations.find(r => r.state === 'now'), nrot = D.rotations.find(r => r.state === 'next');
      const pend = S.cases.filter(c => c.status === 'pending').length, ret = S.cases.filter(c => c.status === 'returned').length;
      return `
      <div class="grid g-home">
        <section class="card hero-card">
          ${ring(t.pct, 'complete')}
          <div><h2>${t.need - t.got} cases to go</h2><p>${t.got} of ${t.need} required cases verified. ${pend} waiting for verification${ret ? `, ${ret} returned to you` : ''}.</p>
          <button class="btn btn-gold" data-log>Log a case</button></div>
        </section>
        <section class="card"><h3>Next class</h3><p class="big">${fmtDay(next.date)}</p><p>${esc(next.title)}<br><span class="mute">${esc(next.time)} · ${esc(next.room)}</span></p><a href="#classes">All classes</a></section>
        <section class="card"><h3>Rotation now</h3><p class="big">${esc(rot.focus)}</p><p>${esc(rot.site)}<br><span class="mute">Until ${fmt(rot.to)}</span></p><p class="mute">Next: ${esc(nrot.site)} from ${fmt(nrot.from)}</p><a href="#rotations">All rotations</a></section>
        <section class="card wide"><div class="card-h"><h3>Cases still needed</h3><a href="#cases">Case log</a></div>
          <ul class="bars">${left.map(r => `<li class="${r.got >= r.need ? 'full' : ''}"><span>${esc(r.name)}</span><i style="--w:${r.got / r.need}"></i><em>${r.got >= r.need ? 'Done' : `${r.need - r.got} left`}</em><small>${r.got} of ${r.need}</small></li>`).join('')}</ul>
        </section>
        <section class="card wide"><h3>Announcements</h3>${S.announcements.map(a => `<article class="ann"><time>${fmt(a.date)}</time><b>${esc(a.title)}</b><p>${esc(a.body)}</p></article>`).join('')}</section>
      </div>`;
    },
    cases() {
      const filt = ['all', 'pending', 'verified', 'returned'];
      return `<div class="bar-row"><div class="chips" id="chips">${filt.map((f, i) => `<button data-f="${f}" class="${i ? '' : 'on'}">${{ all: 'All', pending: 'Waiting', verified: 'Verified', returned: 'Returned' }[f]}</button>`).join('')}</div><button class="btn btn-gold" data-log>Log a case</button></div>
      <ul class="caselist" id="caselist">${S.cases.map(caseRow).join('')}</ul>`;
    },
    classes() {
      const byDay = {}; S.classes.forEach(c => (byDay[c.date] = byDay[c.date] || []).push(c));
      return `<div class="days">${Object.entries(byDay).map(([d, list]) => `<section class="day"><h3><b>${new Date(d + 'T00:00:00').getDate()}</b>${fmtDay(d)}</h3>${list.map(c => `<article class="cls"><time>${esc(c.time)}</time><b>${esc(c.title)}</b><span>${esc(c.room)} · ${esc(c.by)}</span></article>`).join('')}</section>`).join('')}</div>
      ${S.role === 'trainee' ? '<p class="mute">Classes run on Saturdays at the training center, 30 Examiner St., Quezon City.</p>' : ''}`;
    },
    rotations() {
      return `<ol class="rots">${D.rotations.map(r => `<li class="rot rot-${r.state}"><span class="dot"></span><div><time>${fmt(r.from)} to ${fmt(r.to)}</time><b>${esc(r.site)}</b><span>${esc(r.focus)}</span>${r.state === 'now' ? '<em>Current</em>' : ''}</div></li>`).join('')}</ol>`;
    },
    profile() {
      const who = S.role === 'trainee' ? D.trainee : S.role === 'faculty' ? D.faculty : D.admin;
      return `<section class="card prof"><h2>${esc(who.name)}</h2>
        ${S.role === 'trainee' ? `<dl><dt>Email</dt><dd>${esc(who.email)}</dd><dt>PRC licence</dt><dd>${esc(who.prc)}</dd><dt>Batch</dt><dd>${esc(who.batch)}</dd><dt>Training period</dt><dd>${fmt(D.batch.start)} to ${fmt(D.batch.end)}</dd></dl>` : `<p>${esc(who.role)}</p>`}
        <div class="row"><button class="btn btn-line" id="reset">Reset demo data</button><button class="btn btn-line" id="out2">Sign out</button></div>
        <p class="mute">In the real portal this page also holds two-factor login, the privacy notice and your consent record.</p></section>`;
    },
    verify() {
      if (!S.queue.length) return `<section class="card empty"><h2>All caught up</h2><p>No cases are waiting for you.</p></section>`;
      return `<p class="mute">${S.queue.length} cases waiting. Check each against the chart before verifying.</p><ul class="caselist">${S.queue.map(q => `<li class="case" data-q="${q.id}"><div class="c-main"><b>${esc(reqById[q.cat].name)}</b><span>${esc(q.trainee)} · ${fmt(q.date)} · ${esc(q.code)}</span><p>${esc(q.note)}</p></div><div class="c-act"><button class="btn btn-gold" data-ok>Verify</button><button class="btn btn-line" data-ret>Return</button></div></li>`).join('')}</ul>`;
    },
    trainees() { return rosterTable(false); },
    batch() {
      const avg = Math.round(D.roster.reduce((a, r) => a + r.pct, 0) / D.roster.length);
      const behind = D.roster.filter(r => r.pct < 50).length;
      return `<div class="grid g-stats"><section class="card stat"><b>${D.roster.length}</b><span>trainees in ${D.batch.name}</span></section><section class="card stat"><b>${avg}%</b><span>average progress</span></section><section class="card stat"><b>${behind}</b><span>under 50% at mid-year</span></section><section class="card stat"><b>${S.queue.length}</b><span>cases waiting for faculty</span></section></div>${rosterTable(true)}`;
    },
    schedule() {
      return `<div class="bar-row"><p class="mute">Changes reach trainees' Classes page at once.</p><button class="btn btn-gold" id="addCls">Add a class</button></div>${VIEWS.classes()}<h2 class="sub">Rotations</h2>${VIEWS.rotations()}`;
    },
    news() {
      return `<form class="card post" id="postForm"><h3>Post an announcement</h3><label>Title<input name="t" required></label><label>Message<textarea name="b" rows="3" required></textarea></label><button class="btn btn-gold">Post to ${D.batch.name}</button></form>
      <section class="card">${S.announcements.map(a => `<article class="ann"><time>${fmt(a.date)}</time><b>${esc(a.title)}</b><p>${esc(a.body)}</p></article>`).join('')}</section>`;
    }
  };

  function caseRow(c) {
    return `<li class="case" data-s="${c.status}"><div class="c-main"><b>${esc(reqById[c.cat].name)}</b><span>${fmt(c.date)} · ${esc(D.sites[c.site])} · ${esc(D.supervisors[c.sup])}</span><p>${esc(c.note)} <span class="mute">(${esc(c.code)})</span></p>${c.reason ? `<p class="reason">Returned: ${esc(c.reason)}</p>` : ''}</div>${status(c.status)}</li>`;
  }
  function rosterTable(admin) {
    return `<section class="card"><div class="card-h"><h3>${D.batch.name} progress</h3>${admin ? '<button class="btn btn-line" id="export">Export CSV</button>' : ''}</div>
    <table class="roster"><thead><tr><th>Trainee</th><th>Progress</th><th>Waiting</th><th>Rotation</th></tr></thead><tbody>${D.roster.map(r => `<tr><td>${esc(r.name)}</td><td><div class="mini"><i style="--w:${r.pct / 100}" class="${r.pct < 50 ? 'low' : ''}"></i></div><span>${r.pct}%</span></td><td>${r.pending}</td><td>${esc(r.rot)}</td></tr>`).join('')}</tbody></table></section>`;
  }

  /* ---------- actions ---------- */
  const BIND = {
    home() { bindLog(); },
    cases() {
      bindLog();
      $$('#chips button').forEach(b => b.onclick = () => {
        $$('#chips button').forEach(x => x.classList.toggle('on', x === b));
        $$('#caselist .case').forEach(li => li.hidden = b.dataset.f !== 'all' && li.dataset.s !== b.dataset.f);
      });
    },
    profile() {
      $('#reset').onclick = () => { const role = S.role; try { localStorage.removeItem(KEY); } catch (e) {} S = load(); S.role = role; save(); toast('Demo data reset'); route(); };
      $('#out2').onclick = signOut;
    },
    verify() {
      $$('[data-q]').forEach(li => {
        const id = li.dataset.q, q = S.queue.find(x => x.id === id);
        $('[data-ok]', li).onclick = () => { finish(q, 'verified'); toast('Case verified'); };
        $('[data-ret]', li).onclick = () => { finish(q, 'returned'); toast('Case returned to the trainee'); };
      });
      function finish(q, st) {
        S.queue = S.queue.filter(x => x !== q);
        const c = S.cases.find(c => c.code === q.code && c.status === 'pending');
        if (c) { c.status = st; if (st === 'verified') S.done[c.cat] = (S.done[c.cat] || 0) + 1; else c.reason = 'Please check the details against the chart.'; }
        save(); route();
      }
    },
    batch() { bindExport(); },
    trainees() {},
    schedule() {
      $('#addCls').onclick = () => {
        S.classes.push({ date: '2027-01-30', time: '9:00 AM to 12:00 PM', title: 'Hair and scalp disorders', room: 'Lecture room', by: 'Dr. Grace M. Lopez' });
        save(); toast('Class added on Jan 30'); route();
      };
    },
    news() {
      $('#postForm').onsubmit = e => {
        e.preventDefault(); const f = new FormData(e.target);
        S.announcements.unshift({ date: new Date().toLocaleDateString('en-CA'), title: f.get('t'), body: f.get('b') });
        save(); toast('Posted'); route();
      };
    }
  };
  function bindExport() {
    const b = $('#export'); if (!b) return;
    b.onclick = () => toast('The real portal downloads a CSV of every trainee’s case counts');
  }

  /* ---------- log a case dialog ---------- */
  const dlg = $('#caseDlg');
  $('#catSel').innerHTML = D.requirements.map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join('');
  $('#siteSel').innerHTML = D.sites.map((s, i) => `<option value="${i}">${esc(s)}</option>`).join('');
  $('#supSel').innerHTML = D.supervisors.map((s, i) => `<option value="${i}">${esc(s)}</option>`).join('');
  function bindLog() {
    $$('[data-log]').forEach(b => b.onclick = () => {
      $('#caseForm').reset(); $('#caseForm').date.value = new Date().toLocaleDateString('en-CA');
      dlg.showModal();
    });
  }
  dlg.addEventListener('close', () => {
    if (dlg.returnValue !== 'ok') return;
    const f = new FormData($('#caseForm'));
    const c = { id: 'c' + Date.now(), date: f.get('date'), cat: f.get('cat'), site: +f.get('site'), sup: +f.get('sup'), code: f.get('code'), note: f.get('note') || '', status: 'pending' };
    S.cases.unshift(c);
    S.queue.unshift({ id: 'q' + Date.now(), trainee: D.trainee.name, date: c.date, cat: c.cat, code: c.code, note: c.note });
    save(); toast('Case saved. It waits for your supervisor to verify.'); route();
  });

  start();
}
