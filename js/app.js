/* Tony QC — app shell, router and views */
(function () {
  'use strict';
  var t = I18N.t, tx = I18N.tx, T = TEMPLATES.T;
  var view = document.getElementById('view');
  var state = { tab: 'info', filter: { q: '', status: '', type: '', factory: '' } };

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function today() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  function fmtDate(s) { if (!s) return '—'; var p = s.slice(0, 10).split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function factoryName(id) { var f = Store.get('factories', id); return f ? f.name : '—'; }
  function opt(value, label, sel) { return '<option value="' + esc(value) + '"' + (String(sel) === String(value) ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('show'); }, 1800);
  }
  function badge(result) {
    if (!result) return '<span class="badge b-pending">' + t('pending') + '</span>';
    return '<span class="badge b-' + result + '">' + t(result) + '</span>';
  }
  function statusChip(s) { return '<span class="chip s-' + s + '">' + t(s) + '</span>'; }
  function weekStart() { var d = new Date(); var day = (d.getDay() + 6) % 7; d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - day); return d; }
  function aqlOptions(sel, allowZero) {
    var o = allowZero ? opt(0, t('notAllowed'), sel) : '';
    AQL.AQLS.forEach(function (a) { o += opt(a, a, sel); });
    return o;
  }
  function catOptions(sel) {
    return ['upholstery', 'casegoods', 'outdoor', 'metal', 'general'].map(function (c) { return opt(c, t(c), sel); }).join('');
  }
  function typeOptions(sel) { return ['IQC', 'DUPRO', 'PSI', 'REINSP'].map(function (c) { return opt(c, t(c), sel); }).join(''); }

  // ---------- inspection logic ----------
  function planFor(insp) {
    var lot = Number(insp.lotSize);
    if (!(lot >= 2)) return null;
    try { return AQL.inspectionPlan(lot, insp.level || 'II', insp.aql || {}); } catch (e) { return null; }
  }
  function defectCounts(insp) {
    var c = { critical: 0, major: 0, minor: 0 };
    (insp.defects || []).forEach(function (d) { c[d.cls] = (c[d.cls] || 0) + (Number(d.qty) || 0); });
    return c;
  }
  function measureCheck(m) {
    var vals = String(m.values || '').split(/[\s,;]+/).filter(Boolean).map(Number).filter(function (v) { return !isNaN(v); });
    var spec = Number(m.spec), tol = Number(m.tol) || 0;
    var bad = vals.filter(function (v) { return Math.abs(v - spec) > tol + 1e-9; });
    return { vals: vals, bad: bad, ok: vals.length > 0 && bad.length === 0, empty: vals.length === 0 };
  }
  function evaluate(insp) {
    var plan = planFor(insp);
    var counts = defectCounts(insp);
    var j = plan ? AQL.judge(plan, counts) : null;
    var ng = (insp.checklist || []).filter(function (c) { return c.result === 'ng'; });
    var mfail = (insp.measurements || []).filter(function (m) { var r = measureCheck(m); return !r.empty && !r.ok; });
    var suggested = !j ? '' : (j.result === 'fail' ? 'fail' : (ng.length || mfail.length ? 'hold' : 'pass'));
    return { plan: plan, counts: counts, judge: j, ng: ng, mfail: mfail, suggested: suggested };
  }
  function checklistProgress(insp) {
    var list = insp.checklist || [];
    var done = list.filter(function (c) { return c.result; }).length;
    return { done: done, total: list.length, pct: list.length ? Math.round(done * 100 / list.length) : 0 };
  }
  function nextNumber() {
    var s = Store.settings();
    var d = new Date();
    var prefix = 'QC-' + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + '-';
    var n = (s.counter || 0) + 1;
    Store.saveSettings({ counter: n });
    return prefix + String(n).padStart(3, '0');
  }

  // ---------- router ----------
  var routes = {
    '': dashboard, 'dashboard': dashboard,
    'inspections': inspectionsList,
    'new': newInspection,
    'insp': inspectionDetail,
    'report': report,
    'aql': aqlCalc,
    'factories': factories,
    'products': products,
    'defects': defectLib,
    'settings': settingsView,
    'more': moreMenu
  };
  function route() {
    var parts = location.hash.replace(/^#\/?/, '').split('/');
    var fn = routes[parts[0]] || dashboard;
    document.body.classList.toggle('printing-report', parts[0] === 'report');
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      var key = a.getAttribute('data-nav');
      a.classList.toggle('active', key === (parts[0] || 'dashboard') ||
        (key === 'inspections' && parts[0] === 'insp') ||
        (key === 'more' && ['factories', 'products', 'defects', 'settings'].indexOf(parts[0]) >= 0));
    });
    fn(parts[1], parts[2]);
    hydratePhotos();
  }
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function rerender() { var y = window.scrollY; route(); window.scrollTo(0, y); }

  function shellText() {
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    document.getElementById('lang').value = I18N.getLang();
  }

  // ---------- views ----------
  function dashboard() {
    var list = Store.all('inspections');
    var done = list.filter(function (i) { return i.status === 'completed' && i.result; });
    var passed = done.filter(function (i) { return i.result === 'pass'; }).length;
    var open = list.filter(function (i) { return i.status !== 'completed'; }).length;
    var ws = weekStart();
    var week = list.filter(function (i) { return new Date(i.date) >= ws; }).length;
    var sampled = 0, defects = 0;
    done.forEach(function (i) {
      var p = planFor(i); if (p) sampled += p.sampleSize;
      var c = defectCounts(i); defects += c.critical + c.major + c.minor;
    });

    // top defects
    var agg = {};
    list.forEach(function (i) {
      (i.defects || []).forEach(function (d) {
        var k = tx(d.text) || '—';
        agg[k] = agg[k] || { n: 0, cls: d.cls }; agg[k].n += Number(d.qty) || 0;
      });
    });
    var top = Object.keys(agg).map(function (k) { return { k: k, n: agg[k].n, cls: agg[k].cls }; })
      .sort(function (a, b) { return b.n - a.n; }).slice(0, 6);
    var topMax = top.length ? top[0].n : 1;

    // by factory
    var fac = {};
    done.forEach(function (i) {
      var k = i.factoryId || '_';
      fac[k] = fac[k] || { n: 0, p: 0 }; fac[k].n++; if (i.result === 'pass') fac[k].p++;
    });
    var facRows = Object.keys(fac).map(function (k) { return { name: factoryName(k), n: fac[k].n, pct: Math.round(fac[k].p * 100 / fac[k].n) }; })
      .sort(function (a, b) { return b.pct - a.pct; });

    // by type
    var types = { IQC: 0, DUPRO: 0, PSI: 0, REINSP: 0 };
    list.forEach(function (i) { types[i.type] = (types[i.type] || 0) + 1; });

    var upcoming = list.filter(function (i) { return i.status === 'planned'; })
      .sort(function (a, b) { return (a.date || '').localeCompare(b.date || ''); }).slice(0, 5);
    var recent = list.filter(function (i) { return i.status !== 'planned'; })
      .sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); }).slice(0, 6);

    var html = '<div class="page-head"><h1>' + t('dashboard') + '</h1>' +
      '<a class="btn primary" href="#/new">+ ' + t('newInspection') + '</a></div>';

    if (!list.length) {
      html += '<div class="card empty"><p>' + t('none') + '</p>' +
        '<button class="btn" data-act="demo">' + t('loadDemo') + '</button></div>';
    }

    html += '<div class="kpis">' +
      kpi(t('total'), list.length) +
      kpi(t('passRate'), done.length ? Math.round(passed * 100 / done.length) + '%' : '—', done.length ? (passed * 100 / done.length >= 90 ? 'good' : 'warn') : '') +
      kpi(t('openInsp'), open) +
      kpi(t('thisWeek'), week) +
      kpi(t('defectRate'), sampled ? (defects * 100 / sampled).toFixed(1) + '%' : '—') +
      '</div>';

    html += '<div class="grid2">';
    html += '<div class="card"><h2>' + t('topDefects') + '</h2>' + (top.length ? top.map(function (d) {
      return '<div class="bar-row"><span class="bar-label">' + esc(d.k) + '</span><span class="bar"><i class="c-' + d.cls + '" style="width:' + Math.max(4, d.n * 100 / topMax) + '%"></i></span><b>' + d.n + '</b></div>';
    }).join('') : '<p class="muted">' + t('none') + '</p>') + '</div>';

    html += '<div class="card"><h2>' + t('byFactory') + '</h2>' + (facRows.length ? facRows.map(function (f) {
      return '<div class="bar-row"><span class="bar-label">' + esc(f.name) + ' <small>(' + f.n + ')</small></span><span class="bar"><i class="' + (f.pct >= 90 ? 'good' : f.pct >= 70 ? 'warn' : 'bad') + '" style="width:' + Math.max(4, f.pct) + '%"></i></span><b>' + f.pct + '%</b></div>';
    }).join('') : '<p class="muted">' + t('none') + '</p>') + '</div>';

    html += '<div class="card"><h2>' + t('upcoming') + '</h2>' + (upcoming.length ? inspTable(upcoming) : '<p class="muted">' + t('none') + '</p>') + '</div>';

    html += '<div class="card"><h2>' + t('byType') + '</h2><div class="type-tiles">' +
      Object.keys(types).map(function (k) { return '<div><b>' + types[k] + '</b><span>' + esc(t(k).split(' – ')[0]) + '</span></div>'; }).join('') +
      '</div></div>';
    html += '</div>';

    html += '<div class="card"><h2>' + t('recent') + '</h2>' + (recent.length ? inspTable(recent) : '<p class="muted">' + t('none') + '</p>') + '</div>';
    view.innerHTML = html;
  }
  function kpi(label, value, cls) { return '<div class="kpi ' + (cls || '') + '"><span>' + esc(label) + '</span><b>' + esc(value) + '</b></div>'; }

  function inspTable(list) {
    return '<div class="list">' + list.map(function (i) {
      var pr = checklistProgress(i);
      return '<a class="row" href="#/insp/' + i.id + '">' +
        '<div class="row-main"><b>' + esc(i.productName || '—') + '</b>' +
        '<small>' + esc(i.no) + ' · ' + esc(i.type) + ' · PO ' + esc(i.po || '—') + ' · ' + esc(factoryName(i.factoryId)) + '</small></div>' +
        '<div class="row-side"><small>' + fmtDate(i.date) + '</small>' +
        (i.status === 'completed' ? badge(i.result) : statusChip(i.status) + (i.status === 'in_progress' ? '<small>' + pr.pct + '%</small>' : '')) +
        '</div></a>';
    }).join('') + '</div>';
  }

  function inspectionsList() {
    var f = state.filter;
    var list = Store.all('inspections').filter(function (i) {
      if (f.status && i.status !== f.status && i.result !== f.status) return false;
      if (f.type && i.type !== f.type) return false;
      if (f.factory && i.factoryId !== f.factory) return false;
      if (f.q) {
        var hay = [i.no, i.po, i.productName, i.itemNo, i.customer, factoryName(i.factoryId)].join(' ').toLowerCase();
        if (hay.indexOf(f.q.toLowerCase()) < 0) return false;
      }
      return true;
    }).sort(function (a, b) { return (b.date || '').localeCompare(a.date || '') || (b.no || '').localeCompare(a.no || ''); });

    view.innerHTML = '<div class="page-head"><h1>' + t('inspections') + '</h1><a class="btn primary" href="#/new">+ ' + t('newInspection') + '</a></div>' +
      '<div class="filters card">' +
      '<input type="search" placeholder="' + t('search') + '" value="' + esc(f.q) + '" data-filter="q">' +
      '<select data-filter="status">' + opt('', t('status') + ': ' + t('all'), f.status) +
      ['planned', 'in_progress', 'completed', 'pass', 'fail', 'hold'].map(function (s) { return opt(s, t(s), f.status); }).join('') + '</select>' +
      '<select data-filter="type">' + opt('', t('type') + ': ' + t('all'), f.type) + typeOptions(f.type) + '</select>' +
      '<select data-filter="factory">' + opt('', t('factory') + ': ' + t('all'), f.factory) +
      Store.all('factories').map(function (x) { return opt(x.id, x.name, f.factory); }).join('') + '</select>' +
      '</div>' +
      '<div class="card">' + (list.length ? inspTable(list) : '<p class="muted">' + t('none') + '</p>') + '</div>';
  }

  function infoForm(i) {
    var s = Store.settings();
    var prods = Store.all('products');
    return '<div class="form">' +
      field(t('type'), '<select data-bind="type">' + typeOptions(i.type) + '</select>') +
      field(t('date'), '<input type="date" data-bind="date" value="' + esc(i.date) + '">') +
      field(t('factory'), '<select data-bind="factoryId">' + opt('', '—', i.factoryId) + Store.all('factories').map(function (f) { return opt(f.id, f.name, i.factoryId); }).join('') + '</select>') +
      field(t('product'), '<select data-bind="productId">' + opt('', '—', i.productId) + prods.map(function (p) { return opt(p.id, p.name + (p.itemNo ? ' (' + p.itemNo + ')' : ''), i.productId); }).join('') + '</select>') +
      field(t('product') + ' — ' + t('name').toLowerCase(), '<input data-bind="productName" value="' + esc(i.productName) + '">') +
      field(t('itemNo'), '<input data-bind="itemNo" value="' + esc(i.itemNo) + '">') +
      field(t('po'), '<input data-bind="po" value="' + esc(i.po) + '">') +
      field(t('customer'), '<input data-bind="customer" value="' + esc(i.customer) + '">') +
      field(t('category'), '<select data-bind="category">' + catOptions(i.category) + '</select>') +
      field(t('inspector'), '<input data-bind="inspector" value="' + esc(i.inspector || s.inspector || '') + '">') +
      field(t('orderQty'), '<input type="number" inputmode="numeric" min="0" data-bind="orderQty" value="' + esc(i.orderQty) + '">') +
      field(t('lotSize'), '<input type="number" inputmode="numeric" min="2" data-bind="lotSize" value="' + esc(i.lotSize) + '">') +
      field(t('level'), '<select data-bind="level">' + AQL.LEVELS.map(function (l) { return opt(l, l, i.level || 'II'); }).join('') + '</select>') +
      field(t('aqlCritical'), '<select data-bind="aql.critical">' + aqlOptions(i.aql.critical, true) + '</select>') +
      field(t('aqlMajor'), '<select data-bind="aql.major">' + aqlOptions(i.aql.major, true) + '</select>') +
      field(t('aqlMinor'), '<select data-bind="aql.minor">' + aqlOptions(i.aql.minor, true) + '</select>') +
      '<label class="field wide"><span>' + t('notes') + '</span><textarea data-bind="notes" rows="2">' + esc(i.notes) + '</textarea></label>' +
      '</div>';
  }
  function field(label, control) { return '<label class="field"><span>' + esc(label) + '</span>' + control + '</label>'; }

  function blankInspection() {
    var s = Store.settings();
    var a = s.aql || { critical: 0, major: 2.5, minor: 4.0 };
    return {
      type: 'PSI', date: today(), status: 'planned', level: 'II',
      aql: { critical: a.critical, major: a.major, minor: a.minor },
      category: 'upholstery', inspector: s.inspector || '', checklist: [], measurements: [], defects: []
    };
  }

  var draft = null;
  function newInspection() {
    draft = draft || blankInspection();
    view.innerHTML = '<div class="page-head"><a class="btn ghost" href="#/inspections">← ' + t('back') + '</a><h1>' + t('newInspection') + '</h1></div>' +
      '<div class="card" data-scope="draft">' + infoForm(draft) +
      '<div class="actions"><button class="btn primary" data-act="createInsp">' + t('save') + '</button></div></div>';
  }

  function currentInsp() {
    var parts = location.hash.replace(/^#\/?/, '').split('/');
    return parts[0] === 'insp' ? Store.get('inspections', parts[1]) : null;
  }

  function inspectionDetail(id, tab) {
    var i = Store.get('inspections', id);
    if (!i) { view.innerHTML = '<div class="card">' + t('none') + '</div>'; return; }
    tab = tab || (i.status === 'planned' ? 'info' : i.status === 'completed' ? 'summary' : 'checklist');
    state.tab = tab;
    var ev = evaluate(i);
    var pr = checklistProgress(i);
    var tabs = ['info', 'checklist', 'measure', 'defects', 'summary'];
    var labels = { info: t('tabInfo'), checklist: t('tabChecklist') + ' ' + pr.done + '/' + pr.total, measure: t('tabMeasure'), defects: t('tabDefects') + ' (' + (ev.counts.critical + ev.counts.major + ev.counts.minor) + ')', summary: t('tabSummary') };
    var locked = i.status === 'completed';

    var html = '<div class="page-head"><a class="btn ghost" href="#/inspections">← ' + t('back') + '</a>' +
      '<div class="title-block"><h1>' + esc(i.productName || '—') + '</h1><small>' + esc(i.no) + ' · ' + esc(t(i.type)) + ' · ' + esc(factoryName(i.factoryId)) + '</small></div>' +
      '<div class="head-right">' + (locked ? badge(i.result) : statusChip(i.status)) + '<a class="btn" href="#/report/' + i.id + '">' + t('viewReport') + '</a></div></div>';

    if (ev.plan) {
      html += '<div class="plan-strip">' +
        '<span>' + t('codeLetter') + ' <b>' + ev.plan.letter + '</b></span>' +
        '<span>' + t('sampleSize') + ' <b>' + ev.plan.sampleSize + '</b></span>' +
        ['critical', 'major', 'minor'].map(function (k) {
          var ok = ev.judge.byClass[k].ok;
          return '<span class="' + (ok ? '' : 'over') + '">' + t(k) + ' <b>' + ev.counts[k] + '</b>/' + ev.plan[k].ac + '</span>';
        }).join('') + '</div>';
    }

    html += '<nav class="tabs">' + tabs.map(function (k) {
      return '<a href="#/insp/' + i.id + '/' + k + '" class="' + (k === tab ? 'active' : '') + '">' + esc(labels[k]) + '</a>';
    }).join('') + '</nav>';

    html += '<div class="card' + (locked ? ' locked' : '') + '" data-scope="insp">';
    if (tab === 'info') html += infoForm(i) + dangerZone(i);
    else if (tab === 'checklist') html += checklistTab(i);
    else if (tab === 'measure') html += measureTab(i);
    else if (tab === 'defects') html += defectsTab(i);
    else html += summaryTab(i, ev);
    html += '</div>';

    if (!locked && i.status === 'planned') {
      html += '<div class="sticky-actions"><button class="btn primary" data-act="start">' + t('start') + '</button></div>';
    }
    view.innerHTML = html;
    if (locked) view.querySelectorAll('[data-scope="insp"] input, [data-scope="insp"] select, [data-scope="insp"] textarea').forEach(function (el) {
      if (!el.closest('.allow-locked')) el.disabled = true;
    });
  }
  function dangerZone(i) {
    return '<div class="actions split"><button class="btn danger ghost" data-act="deleteInsp">' + t('delete') + '</button></div>';
  }

  function checklistTab(i) {
    if (!i.checklist || !i.checklist.length) {
      i.checklist = TEMPLATES.checklistFor(i.category);
      Store.put('inspections', i);
    }
    var pr = checklistProgress(i);
    var html = '<div class="progress"><span>' + t('progress') + ' ' + pr.done + '/' + pr.total + '</span><i style="width:' + pr.pct + '%"></i></div>';
    var sec = null;
    i.checklist.forEach(function (c, idx) {
      if (c.section !== sec) {
        sec = c.section;
        html += '<h3 class="section">' + esc(tx(TEMPLATES.SECTIONS[sec]) || sec) + '</h3>';
      }
      html += '<div class="check ' + (c.result ? 'r-' + c.result : '') + '">' +
        '<div class="check-text">' + esc(tx(c.text)) + '</div>' +
        '<div class="seg">' + ['ok', 'ng', 'na'].map(function (r) {
          return '<button class="' + (c.result === r ? 'on ' + r : '') + '" data-act="check" data-idx="' + idx + '" data-val="' + r + '">' + t(r) + '</button>';
        }).join('') + '</div>' +
        (c.result === 'ng' || c.note ? '<input class="check-note" placeholder="' + t('notes') + '" value="' + esc(c.note) + '" data-checknote="' + idx + '">' : '') +
        '</div>';
    });
    html += '<div class="add-inline"><input id="newCheck" placeholder="' + t('addItem') + '"><button class="btn" data-act="addCheck">+ ' + t('add') + '</button></div>';
    return html;
  }

  function measureTab(i) {
    var html = '<div class="actions left">' +
      (i.productId ? '<button class="btn" data-act="loadDims">' + t('loadFromProduct') + '</button>' : '') +
      '<button class="btn" data-act="addMeasure">+ ' + t('addMeasure') + '</button></div>';
    if (!i.measurements.length) return html + '<p class="muted">' + t('none') + '</p>';
    html += '<div class="measures">';
    i.measurements.forEach(function (m, idx) {
      var r = measureCheck(m);
      html += '<div class="measure ' + (r.empty ? '' : r.ok ? 'ok' : 'bad') + '">' +
        '<div class="m-grid">' +
        '<label><span>' + t('mName') + '</span><input data-mbind="' + idx + ':name" value="' + esc(m.name) + '"></label>' +
        '<label><span>' + t('mSpec') + '</span><input type="number" inputmode="decimal" data-mbind="' + idx + ':spec" value="' + esc(m.spec) + '"></label>' +
        '<label><span>' + t('mTol') + '</span><input type="number" inputmode="decimal" data-mbind="' + idx + ':tol" value="' + esc(m.tol) + '"></label>' +
        '<label><span>' + t('mUnit') + '</span><input data-mbind="' + idx + ':unit" value="' + esc(m.unit || 'mm') + '"></label>' +
        '</div>' +
        '<label class="wide"><span>' + t('mActual') + '</span><input inputmode="decimal" placeholder="2132 2135 2130" data-mbind="' + idx + ':values" value="' + esc(m.values) + '"></label>' +
        '<div class="m-vals">' + r.vals.map(function (v) { return '<span class="' + (r.bad.indexOf(v) >= 0 ? 'bad' : 'ok') + '">' + v + '</span>'; }).join('') +
        (r.bad.length ? ' <small class="bad-text">' + r.bad.length + ' ' + t('outOfTol') + '</small>' : '') +
        '<button class="icon-btn" data-act="delMeasure" data-idx="' + idx + '" title="' + t('delete') + '">✕</button></div>' +
        '</div>';
    });
    return html + '</div>';
  }

  function defectsTab(i) {
    var html = '<div class="actions left"><button class="btn primary" data-act="addDefect">+ ' + t('addDefect') + '</button></div>';
    if (!i.defects.length) return html + '<p class="muted">' + t('none') + '</p>';
    html += '<div class="defects">';
    i.defects.forEach(function (d, idx) {
      html += '<div class="defect c-border-' + d.cls + '">' +
        '<div class="d-head"><span class="cls-tag c-' + d.cls + '">' + t(d.cls) + '</span><b>' + esc(tx(d.text)) + '</b>' +
        '<span class="d-qty">× ' + esc(d.qty) + '</span>' +
        '<button class="icon-btn" data-act="editDefect" data-idx="' + idx + '">✎</button>' +
        '<button class="icon-btn" data-act="delDefect" data-idx="' + idx + '">✕</button></div>' +
        (d.location ? '<small>' + t('location') + ': ' + esc(d.location) + '</small>' : '') +
        '<div class="thumbs">' + (d.photos || []).map(function (p) { return '<img data-photo="' + p + '" alt="">'; }).join('') +
        '<label class="thumb-add">📷<input type="file" accept="image/*" capture="environment" multiple data-photofor="' + idx + '"></label></div>' +
        '</div>';
    });
    return html + '</div>';
  }

  function summaryTab(i, ev) {
    var html = '';
    if (!ev.plan) return '<p class="muted">' + t('lotSize') + ' ?</p>';
    html += '<h3 class="section">' + t('samplePlan') + '</h3>' + planTable(ev) +
      (ev.plan.critical.full || ev.plan.major.full || ev.plan.minor.full ? '<p class="note">' + t('fullInsp') + '</p>' : '');
    html += '<div class="sum-grid">' +
      '<div><span>' + t('aqlResult') + '</span>' + badge(ev.judge.result) + '</div>' +
      '<div><span>' + t('checklistNG') + '</span><b>' + ev.ng.length + '</b></div>' +
      '<div><span>' + t('measureFail') + '</span><b>' + ev.mfail.length + '</b></div>' +
      '<div><span>' + t('suggested') + '</span>' + badge(ev.suggested) + '</div></div>';
    if (ev.ng.length) html += '<ul class="ng-list">' + ev.ng.map(function (c) { return '<li>' + esc(tx(c.text)) + (c.note ? ' — <i>' + esc(c.note) + '</i>' : '') + '</li>'; }).join('') + '</ul>';

    var locked = i.status === 'completed';
    html += '<div class="form allow-locked">' +
      field(t('finalResult'), '<select data-bind="result"' + (locked ? ' disabled' : '') + '>' + opt('', t('pending'), i.result || ev.suggested) +
        ['pass', 'fail', 'hold'].map(function (r) { return opt(r, t(r), i.result || ev.suggested); }).join('') + '</select>') +
      '<label class="field wide"><span>' + t('comment') + '</span><textarea rows="3" data-bind="comment"' + (locked ? ' disabled' : '') + '>' + esc(i.comment) + '</textarea></label></div>';
    html += '<div class="actions allow-locked">' + (locked
      ? '<button class="btn" data-act="reopen">' + t('reopen') + '</button>'
      : '<button class="btn primary" data-act="complete">' + t('complete') + '</button>') +
      '<a class="btn" href="#/report/' + i.id + '">' + t('viewReport') + '</a></div>';
    return html;
  }

  function planTable(ev) {
    return '<table class="tbl"><thead><tr><th></th><th>AQL</th><th>n</th><th>' + t('acRe') + '</th><th>' + t('found') + '</th><th>' + t('result') + '</th></tr></thead><tbody>' +
      ['critical', 'major', 'minor'].map(function (k) {
        var p = ev.plan[k], b = ev.judge.byClass[k];
        return '<tr><td><span class="cls-tag c-' + k + '">' + t(k) + '</span></td><td>' + (p.aql || '0') + '</td><td>' + p.n + '</td><td>' + p.ac + ' / ' + p.re + '</td><td><b>' + b.found + '</b></td><td>' + (b.ok ? '<span class="ok-text">✓</span>' : '<span class="bad-text">✗</span>') + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  function report(id) {
    var i = Store.get('inspections', id);
    if (!i) { view.innerHTML = '<div class="card">' + t('none') + '</div>'; return; }
    var s = Store.settings();
    var ev = evaluate(i);
    var result = i.result || ev.suggested;
    var f = Store.get('factories', i.factoryId) || {};
    var html = '<div class="report-bar no-print"><a class="btn ghost" href="#/insp/' + i.id + '/summary">← ' + t('back') + '</a><button class="btn primary" data-act="print">' + t('print') + '</button></div>';
    html += '<article class="report">' +
      '<header class="r-head"><div><div class="r-brand">' + esc(s.company || 'Tony QC') + '</div><h1>' + t('reportTitle') + ' — ' + esc(t(i.type)) + '</h1>' +
      '<small>' + esc(i.no) + ' · ' + fmtDate(i.date) + '</small></div>' +
      '<div class="r-result r-' + (result || 'pending') + '">' + (result ? t(result) : t('pending')) + '</div></header>';

    html += '<table class="tbl kv"><tbody>' +
      kv(t('product'), i.productName) + kv(t('itemNo'), i.itemNo) + kv(t('po'), i.po) + kv(t('customer'), i.customer) +
      kv(t('factory'), f.name) + kv(t('address'), f.address) + kv(t('inspector'), i.inspector) + kv(t('category'), t(i.category)) +
      kv(t('orderQty'), i.orderQty) + kv(t('lotSize'), i.lotSize) + kv(t('level'), i.level) + kv(t('status'), t(i.status)) +
      '</tbody></table>';

    if (ev.plan) html += '<h2>' + t('samplePlan') + '</h2><p class="muted">' + t('codeLetter') + ' ' + ev.plan.letter + ' · ' + t('sampleSize') + ' ' + ev.plan.sampleSize + '</p>' + planTable(ev);

    html += '<h2>' + t('tabDefects') + '</h2>';
    if (!i.defects.length) html += '<p class="muted">' + t('none') + '</p>';
    else html += '<table class="tbl"><thead><tr><th>#</th><th>' + t('defect') + '</th><th>' + t('cls') + '</th><th>' + t('qty') + '</th><th>' + t('location') + '</th></tr></thead><tbody>' +
      i.defects.map(function (d, k) { return '<tr><td>' + (k + 1) + '</td><td>' + esc(tx(d.text)) + '</td><td><span class="cls-tag c-' + d.cls + '">' + t(d.cls) + '</span></td><td>' + esc(d.qty) + '</td><td>' + esc(d.location) + '</td></tr>'; }).join('') +
      '</tbody></table>';
    var photos = [];
    i.defects.forEach(function (d, k) { (d.photos || []).forEach(function (p) { photos.push({ p: p, cap: '#' + (k + 1) + ' ' + tx(d.text) }); }); });
    if (photos.length) html += '<div class="r-photos">' + photos.map(function (x) { return '<figure><img data-photo="' + x.p + '" alt=""><figcaption>' + esc(x.cap) + '</figcaption></figure>'; }).join('') + '</div>';

    if (i.measurements.length) {
      html += '<h2>' + t('tabMeasure') + '</h2><table class="tbl"><thead><tr><th>' + t('mName') + '</th><th>' + t('mSpec') + '</th><th>' + t('mTol') + '</th><th>' + t('mActual') + '</th><th>' + t('result') + '</th></tr></thead><tbody>' +
        i.measurements.map(function (m) {
          var r = measureCheck(m);
          return '<tr><td>' + esc(m.name) + '</td><td>' + esc(m.spec) + ' ' + esc(m.unit || '') + '</td><td>±' + esc(m.tol) + '</td><td>' + r.vals.map(function (v) { return r.bad.indexOf(v) >= 0 ? '<b class="bad-text">' + v + '</b>' : v; }).join(', ') + '</td><td>' + (r.empty ? '—' : r.ok ? '<span class="ok-text">✓</span>' : '<span class="bad-text">✗</span>') + '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    if (i.checklist.length) {
      html += '<h2>' + t('tabChecklist') + '</h2><table class="tbl"><thead><tr><th>' + t('tabChecklist') + '</th><th>' + t('result') + '</th><th>' + t('notes') + '</th></tr></thead><tbody>';
      var sec = null;
      i.checklist.forEach(function (c) {
        if (c.section !== sec) { sec = c.section; html += '<tr class="sec"><td colspan="3">' + esc(tx(TEMPLATES.SECTIONS[sec]) || sec) + '</td></tr>'; }
        html += '<tr><td>' + esc(tx(c.text)) + '</td><td>' + (c.result ? '<span class="res-' + c.result + '">' + t(c.result) + '</span>' : '—') + '</td><td>' + esc(c.note) + '</td></tr>';
      });
      html += '</tbody></table>';
    }

    if (i.comment) html += '<h2>' + t('comment') + '</h2><p class="r-comment">' + esc(i.comment) + '</p>';
    html += '<div class="r-sign">' + [t('signQC') + (i.inspector ? '<br><small>' + esc(i.inspector) + '</small>' : ''), t('signFactory'), t('signManager')].map(function (x) { return '<div><div class="line"></div>' + x + '</div>'; }).join('') + '</div>';
    html += '<footer class="r-foot">Tony QC · ' + t('credit') + '</footer></article>';
    view.innerHTML = html;
  }
  function kv(k, v) { return '<tr><th>' + esc(k) + '</th><td>' + esc(v == null || v === '' ? '—' : v) + '</td></tr>'; }

  var calc = { lot: 1000, level: 'II', critical: 0, major: 2.5, minor: 4.0 };
  function aqlCalc() {
    var res = '';
    try {
      var p = AQL.inspectionPlan(calc.lot, calc.level, calc);
      res = '<div class="calc-result"><div class="big"><span>' + t('codeLetter') + '</span><b>' + p.letter + '</b></div><div class="big"><span>' + t('sampleSize') + '</span><b>' + p.sampleSize + '</b></div></div>' +
        '<table class="tbl"><thead><tr><th></th><th>AQL</th><th>n</th><th>' + t('accept') + '</th><th>' + t('reject') + '</th></tr></thead><tbody>' +
        ['critical', 'major', 'minor'].map(function (k) { var x = p[k]; return '<tr><td><span class="cls-tag c-' + k + '">' + t(k) + '</span></td><td>' + (x.aql || 0) + '</td><td>' + x.n + (x.full ? ' *' : '') + '</td><td><b class="ok-text">' + x.ac + '</b></td><td><b class="bad-text">' + x.re + '</b></td></tr>'; }).join('') +
        '</tbody></table>' + (p.critical.full || p.major.full || p.minor.full ? '<p class="note">* ' + t('fullInsp') + '</p>' : '');
    } catch (e) { res = '<p class="bad-text">' + esc(e.message) + '</p>'; }
    view.innerHTML = '<div class="page-head"><h1>' + t('aqlCalc') + '</h1></div><div class="card"><p class="muted">' + t('calcHint') + '</p><div class="form" data-scope="calc">' +
      field(t('lotSize'), '<input type="number" inputmode="numeric" min="2" data-calc="lot" value="' + esc(calc.lot) + '">') +
      field(t('level'), '<select data-calc="level">' + AQL.LEVELS.map(function (l) { return opt(l, l, calc.level); }).join('') + '</select>') +
      field(t('aqlCritical'), '<select data-calc="critical">' + aqlOptions(calc.critical, true) + '</select>') +
      field(t('aqlMajor'), '<select data-calc="major">' + aqlOptions(calc.major, true) + '</select>') +
      field(t('aqlMinor'), '<select data-calc="minor">' + aqlOptions(calc.minor, true) + '</select>') +
      '</div>' + res + '<p class="muted small">ISO 2859-1 / ANSI Z1.4 — single sampling, normal inspection.</p></div>';
  }

  function factories() {
    var list = Store.all('factories').slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    view.innerHTML = '<div class="page-head"><a class="btn ghost" href="#/more">← ' + t('back') + '</a><h1>' + t('factories') + '</h1><button class="btn primary" data-act="editFactory">+ ' + t('addFactory') + '</button></div>' +
      '<div class="card"><div class="list">' + (list.length ? list.map(function (f) {
        var n = Store.all('inspections').filter(function (i) { return i.factoryId === f.id; });
        var done = n.filter(function (i) { return i.status === 'completed' && i.result; });
        var pct = done.length ? Math.round(done.filter(function (i) { return i.result === 'pass'; }).length * 100 / done.length) + '%' : '—';
        return '<div class="row" data-act="editFactory" data-id="' + f.id + '"><div class="row-main"><b>' + esc(f.name) + '</b><small>' + esc([f.address, f.contact, f.phone].filter(Boolean).join(' · ')) + '</small></div>' +
          '<div class="row-side"><small>' + n.length + ' ' + t('inspections').toLowerCase() + '</small><b>' + pct + '</b></div></div>';
      }).join('') : '<p class="muted">' + t('none') + '</p>') + '</div></div>';
  }

  function products() {
    var list = Store.all('products').slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    view.innerHTML = '<div class="page-head"><a class="btn ghost" href="#/more">← ' + t('back') + '</a><h1>' + t('products') + '</h1><button class="btn primary" data-act="editProduct">+ ' + t('addProduct') + '</button></div>' +
      '<div class="card"><div class="list">' + (list.length ? list.map(function (p) {
        return '<div class="row" data-act="editProduct" data-id="' + p.id + '"><div class="row-main"><b>' + esc(p.name) + '</b><small>' + esc([p.itemNo, t(p.category), factoryName(p.factoryId), p.customer].filter(Boolean).join(' · ')) + '</small></div>' +
          '<div class="row-side"><small>' + (p.dims || []).length + ' ' + t('mName').toLowerCase() + '</small></div></div>';
      }).join('') : '<p class="muted">' + t('none') + '</p>') + '</div></div>';
  }

  function defectLib() {
    var list = Store.all('defects').slice().sort(function (a, b) { return (a.group || '').localeCompare(b.group || '') || tx(a.text).localeCompare(tx(b.text)); });
    var used = {};
    Store.all('inspections').forEach(function (i) { (i.defects || []).forEach(function (d) { if (d.libId) used[d.libId] = (used[d.libId] || 0) + (Number(d.qty) || 0); }); });
    var grp = null;
    var html = '<div class="page-head"><a class="btn ghost" href="#/more">← ' + t('back') + '</a><h1>' + t('defectLibrary') + '</h1><button class="btn primary" data-act="editLib">+ ' + t('add') + '</button></div><div class="card"><div class="list">';
    list.forEach(function (d) {
      if (d.group !== grp) { grp = d.group; html += '<h3 class="section">' + esc(grp || '—') + '</h3>'; }
      html += '<div class="row" data-act="editLib" data-id="' + d.id + '"><div class="row-main"><b>' + esc(tx(d.text)) + '</b><small>' + esc([d.text.en, d.text.vi, d.text.zh].filter(function (x) { return x && x !== tx(d.text); }).join(' · ')) + '</small></div>' +
        '<div class="row-side"><span class="cls-tag c-' + d.cls + '">' + t(d.cls) + '</span>' + (used[d.id] ? '<small>' + used[d.id] + ' ' + t('usedTimes') + '</small>' : '') + '</div></div>';
    });
    view.innerHTML = html + '</div></div>';
  }

  function moreMenu() {
    view.innerHTML = '<div class="page-head"><h1>' + t('more') + '</h1></div><div class="card menu">' +
      [['factories', '🏭'], ['products', '🛋️'], ['defects', '📕'], ['aql', '🧮'], ['settings', '⚙️']].map(function (m) {
        var label = { factories: t('factories'), products: t('products'), defects: t('defectLibrary'), aql: t('aqlCalc'), settings: t('settings') }[m[0]];
        return '<a href="#/' + m[0] + '"><span>' + m[1] + '</span>' + esc(label) + '<i>›</i></a>';
      }).join('') + '</div>';
  }

  function settingsView() {
    var s = Store.settings();
    var a = s.aql || { critical: 0, major: 2.5, minor: 4.0 };
    view.innerHTML = '<div class="page-head"><a class="btn ghost" href="#/more">← ' + t('back') + '</a><h1>' + t('settings') + '</h1></div>' +
      '<div class="card"><div class="form" data-scope="settings">' +
      field(t('language'), '<select data-set="lang">' + opt('en', 'English', I18N.getLang()) + opt('vi', 'Tiếng Việt', I18N.getLang()) + opt('zh', '中文', I18N.getLang()) + '</select>') +
      field(t('inspectorName'), '<input data-set="inspector" value="' + esc(s.inspector) + '">') +
      field(t('company'), '<input data-set="company" value="' + esc(s.company || '') + '" placeholder="PKDC Vietnam">') +
      field(t('defaults') + ' — ' + t('critical'), '<select data-set="aql.critical">' + aqlOptions(a.critical, true) + '</select>') +
      field(t('defaults') + ' — ' + t('major'), '<select data-set="aql.major">' + aqlOptions(a.major, true) + '</select>') +
      field(t('defaults') + ' — ' + t('minor'), '<select data-set="aql.minor">' + aqlOptions(a.minor, true) + '</select>') +
      '</div></div>' +
      '<div class="card"><h2>' + t('backup') + '</h2><p class="muted">' + t('storageNote') + '</p><div class="actions left wrap">' +
      '<button class="btn" data-act="export">⬇ ' + t('exportData') + '</button>' +
      '<label class="btn">⬆ ' + t('importData') + '<input type="file" accept="application/json,.json" id="importFile" hidden></label>' +
      '<button class="btn" data-act="demo">' + t('loadDemo') + '</button>' +
      '<button class="btn danger ghost" data-act="reset">' + t('resetAll') + '</button></div>' +
      '<p class="muted small">' + t('installHint') + '</p></div>' +
      '<p class="credit">' + t('credit') + '</p>';
  }

  // ---------- modal ----------
  var modal = document.getElementById('modal');
  function openModal(title, body, onSave, onDelete) {
    modal.innerHTML = '<form method="dialog" class="modal-card"><h2>' + esc(title) + '</h2><div class="modal-body">' + body + '</div>' +
      '<div class="actions split">' + (onDelete ? '<button type="button" class="btn danger ghost" data-m="del">' + t('delete') + '</button>' : '<span></span>') +
      '<span><button type="button" class="btn ghost" data-m="cancel">' + t('cancel') + '</button> <button type="submit" class="btn primary" data-m="save">' + t('save') + '</button></span></div></form>';
    var form = modal.querySelector('form');
    form.addEventListener('submit', function (e) { e.preventDefault(); Promise.resolve(onSave(form)).then(function (ok) { if (ok !== false) modal.close(); }); });
    modal.querySelector('[data-m="cancel"]').onclick = function () { modal.close(); };
    if (onDelete) modal.querySelector('[data-m="del"]').onclick = function () { if (confirm(t('confirmDelete'))) { onDelete(); modal.close(); } };
    modal.showModal();
    var first = modal.querySelector('input,select,textarea'); if (first && window.innerWidth > 700) first.focus();
  }
  function val(form, name) { var el = form.querySelector('[name="' + name + '"]'); return el ? el.value.trim() : ''; }

  function factoryModal(id) {
    var f = id ? Store.get('factories', id) : {};
    openModal(id ? f.name : t('addFactory'),
      '<div class="form">' + field(t('name'), '<input name="name" required value="' + esc(f.name) + '">') +
      field(t('contact'), '<input name="contact" value="' + esc(f.contact) + '">') +
      field(t('phone'), '<input name="phone" type="tel" value="' + esc(f.phone) + '">') +
      '<label class="field wide"><span>' + t('address') + '</span><input name="address" value="' + esc(f.address) + '"></label></div>',
      async function (form) {
        if (!val(form, 'name')) return false;
        await Store.put('factories', Object.assign(f, { name: val(form, 'name'), contact: val(form, 'contact'), phone: val(form, 'phone'), address: val(form, 'address') }));
        toast(t('saved')); rerender();
      },
      id ? async function () { await Store.remove('factories', id); rerender(); } : null);
  }

  function parseDims(text) {
    return String(text || '').split('\n').map(function (l) { return l.split(',').map(function (x) { return x.trim(); }); })
      .filter(function (p) { return p[0]; })
      .map(function (p) { return { name: p[0], spec: p[1] || '', tol: p[2] || '', unit: p[3] || 'mm' }; });
  }
  function productModal(id) {
    var p = id ? Store.get('products', id) : { category: 'upholstery', dims: [] };
    openModal(id ? p.name : t('addProduct'),
      '<div class="form">' + field(t('name'), '<input name="name" required value="' + esc(p.name) + '">') +
      field(t('itemNo'), '<input name="itemNo" value="' + esc(p.itemNo) + '">') +
      field(t('category'), '<select name="category">' + catOptions(p.category) + '</select>') +
      field(t('factory'), '<select name="factoryId">' + opt('', '—', p.factoryId) + Store.all('factories').map(function (f) { return opt(f.id, f.name, p.factoryId); }).join('') + '</select>') +
      field(t('customer'), '<input name="customer" value="' + esc(p.customer) + '">') +
      field(t('material'), '<input name="material" value="' + esc(p.material) + '">') +
      '<label class="field wide"><span>' + t('dimensions') + '</span><textarea name="dims" rows="5" placeholder="' + esc(t('dimHint')) + '">' +
      esc((p.dims || []).map(function (d) { return [d.name, d.spec, d.tol, d.unit].join(', '); }).join('\n')) + '</textarea><small class="muted">' + esc(t('dimHint')) + '</small></label></div>',
      async function (form) {
        if (!val(form, 'name')) return false;
        await Store.put('products', Object.assign(p, {
          name: val(form, 'name'), itemNo: val(form, 'itemNo'), category: val(form, 'category'), factoryId: val(form, 'factoryId'),
          customer: val(form, 'customer'), material: val(form, 'material'), dims: parseDims(form.querySelector('[name="dims"]').value)
        }));
        toast(t('saved')); rerender();
      },
      id ? async function () { await Store.remove('products', id); rerender(); } : null);
  }

  function libModal(id) {
    var d = id ? Store.get('defects', id) : { cls: 'major', text: {} };
    openModal(id ? tx(d.text) : t('addLibDefect'),
      '<div class="form">' + field('English', '<input name="en" value="' + esc(d.text.en) + '">') +
      field('Tiếng Việt', '<input name="vi" value="' + esc(d.text.vi) + '">') +
      field('中文', '<input name="zh" value="' + esc(d.text.zh) + '">') +
      field(t('group'), '<input name="group" value="' + esc(d.group) + '" list="groups"><datalist id="groups">' +
        Array.from(new Set(Store.all('defects').map(function (x) { return x.group; }))).map(function (g) { return '<option value="' + esc(g) + '">'; }).join('') + '</datalist>') +
      field(t('cls'), '<select name="cls">' + ['critical', 'major', 'minor'].map(function (c) { return opt(c, t(c), d.cls); }).join('') + '</select>') + '</div>',
      async function (form) {
        var text = { en: val(form, 'en'), vi: val(form, 'vi'), zh: val(form, 'zh') };
        if (!text.en && !text.vi && !text.zh) return false;
        await Store.put('defects', Object.assign(d, { text: text, group: val(form, 'group'), cls: val(form, 'cls') }));
        toast(t('saved')); rerender();
      },
      id ? async function () { await Store.remove('defects', id); rerender(); } : null);
  }

  function defectModal(insp, idx) {
    var d = idx != null ? insp.defects[idx] : { cls: 'major', qty: 1, photos: [] };
    var lib = Store.all('defects').slice().sort(function (a, b) { return (a.group || '').localeCompare(b.group || ''); });
    var grp = null, options = opt('', '—', d.libId || '');
    lib.forEach(function (x) {
      if (x.group !== grp) { if (grp !== null) options += '</optgroup>'; grp = x.group; options += '<optgroup label="' + esc(grp) + '">'; }
      options += opt(x.id, tx(x.text), d.libId || '');
    });
    if (grp !== null) options += '</optgroup>';
    openModal(t('addDefect'),
      '<div class="form">' +
      '<label class="field wide"><span>' + t('pickFromLib') + '</span><select name="libId" id="libPick">' + options + '</select></label>' +
      '<label class="field wide"><span>' + t('customDefect') + '</span><input name="text" value="' + esc(d.libId ? '' : tx(d.text)) + '"></label>' +
      field(t('cls'), '<select name="cls" id="clsPick">' + ['critical', 'major', 'minor'].map(function (c) { return opt(c, t(c), d.cls); }).join('') + '</select>') +
      field(t('qty'), '<input name="qty" type="number" inputmode="numeric" min="1" value="' + esc(d.qty) + '">') +
      '<label class="field wide"><span>' + t('location') + '</span><input name="location" value="' + esc(d.location) + '"></label>' +
      '<label class="field wide"><span>' + t('photos') + '</span><input type="file" name="photos" accept="image/*" capture="environment" multiple></label>' +
      '</div>',
      async function (form) {
        var libId = val(form, 'libId');
        var custom = val(form, 'text');
        var libRow = libId ? Store.get('defects', libId) : null;
        if (!libRow && !custom) return false;
        d.libId = custom ? '' : libId;
        d.text = custom ? custom : libRow.text;
        d.cls = val(form, 'cls');
        d.qty = Math.max(1, parseInt(val(form, 'qty'), 10) || 1);
        d.location = val(form, 'location');
        d.photos = d.photos || [];
        var files = form.querySelector('[name="photos"]').files;
        for (var k = 0; k < files.length; k++) d.photos.push(await Store.putPhoto(await compress(files[k])));
        if (idx == null) { d.id = Store.uid('df'); insp.defects.push(d); }
        if (insp.status === 'planned') insp.status = 'in_progress';
        await Store.put('inspections', insp);
        rerender();
      },
      idx != null ? async function () { insp.defects.splice(idx, 1); await Store.put('inspections', insp); rerender(); } : null);
    var pick = document.getElementById('libPick');
    pick.addEventListener('change', function () {
      var r = Store.get('defects', pick.value);
      if (r) document.getElementById('clsPick').value = r.cls;
    });
  }

  // ---------- photos ----------
  function compress(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var max = 1280, w = img.width, h = img.height;
          if (w > max || h > max) { var r = Math.min(max / w, max / h); w = Math.round(w * r); h = Math.round(h * r); }
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', 0.72));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  function hydratePhotos() {
    view.querySelectorAll('img[data-photo]').forEach(function (img) {
      Store.getPhoto(img.getAttribute('data-photo')).then(function (d) { if (d) img.src = d; });
    });
  }

  // ---------- binding ----------
  function setPath(obj, path, value) {
    var p = path.split('.');
    var o = obj;
    for (var k = 0; k < p.length - 1; k++) { o[p[k]] = o[p[k]] || {}; o = o[p[k]]; }
    o[p[p.length - 1]] = value;
  }
  function coerce(path, v) {
    if (/^aql\./.test(path)) return Number(v);
    if (path === 'lotSize' || path === 'orderQty') return v === '' ? '' : Number(v);
    return v;
  }

  view.addEventListener('change', async function (e) {
    var el = e.target;
    var path = el.getAttribute('data-bind');
    if (path) {
      var scope = el.closest('[data-scope]').getAttribute('data-scope');
      var target = scope === 'draft' ? draft : currentInsp();
      if (!target) return;
      setPath(target, path, coerce(path, el.value));
      if (path === 'productId') {
        var p = Store.get('products', el.value);
        if (p) {
          target.productName = p.name; target.itemNo = p.itemNo || target.itemNo; target.category = p.category || target.category;
          if (p.factoryId) target.factoryId = p.factoryId; if (p.customer) target.customer = p.customer;
        }
      }
      if (path === 'category' && scope === 'insp' && !(target.checklist || []).some(function (c) { return c.result; })) target.checklist = [];
      if (scope === 'insp') { await Store.put('inspections', target); }
      if (['productId', 'lotSize', 'level', 'aql.critical', 'aql.major', 'aql.minor', 'type'].indexOf(path) >= 0 || path.indexOf('aql') === 0) rerender();
      return;
    }
    if (el.hasAttribute('data-checknote')) {
      var i1 = currentInsp(); i1.checklist[+el.getAttribute('data-checknote')].note = el.value; await Store.put('inspections', i1); return;
    }
    if (el.hasAttribute('data-mbind')) {
      var i2 = currentInsp(); var mp = el.getAttribute('data-mbind').split(':');
      i2.measurements[+mp[0]][mp[1]] = el.value;
      if (i2.status === 'planned') i2.status = 'in_progress';
      await Store.put('inspections', i2); rerender(); return;
    }
    if (el.hasAttribute('data-photofor')) {
      var i3 = currentInsp(); var d = i3.defects[+el.getAttribute('data-photofor')];
      d.photos = d.photos || [];
      for (var k = 0; k < el.files.length; k++) d.photos.push(await Store.putPhoto(await compress(el.files[k])));
      await Store.put('inspections', i3); rerender(); return;
    }
    if (el.hasAttribute('data-filter')) { state.filter[el.getAttribute('data-filter')] = el.value; rerender(); return; }
    if (el.hasAttribute('data-calc')) {
      var key = el.getAttribute('data-calc');
      calc[key] = key === 'level' ? el.value : Number(el.value);
      rerender(); return;
    }
    if (el.hasAttribute('data-set')) {
      var sk = el.getAttribute('data-set');
      var s = Store.settings();
      if (sk.indexOf('aql.') === 0) { var aq = Object.assign({ critical: 0, major: 2.5, minor: 4.0 }, s.aql); aq[sk.slice(4)] = Number(el.value); await Store.saveSettings({ aql: aq }); }
      else await Store.saveSettings((function () { var o = {}; o[sk] = el.value; return o; })());
      if (sk === 'lang') { I18N.setLang(el.value); shellText(); rerender(); }
      toast(t('saved')); return;
    }
    if (el.id === 'importFile' && el.files[0]) {
      try {
        var data = JSON.parse(await el.files[0].text());
        await Store.importAll(data, false);
        if (Store.settings().lang) I18N.setLang(Store.settings().lang);
        shellText(); toast(t('saved')); go('#/dashboard');
      } catch (err) { alert(err.message); }
    }
  });
  view.addEventListener('input', function (e) {
    if (e.target.getAttribute('data-filter') === 'q') {
      state.filter.q = e.target.value;
      clearTimeout(view._q); view._q = setTimeout(function () {
        var pos = e.target.selectionStart; rerender();
        var inp = view.querySelector('[data-filter="q"]'); if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      }, 250);
    }
  });

  var ACTIONS = {
    createInsp: async function () {
      draft.no = nextNumber();
      if (!draft.productName) { var p = Store.get('products', draft.productId); draft.productName = p ? p.name : ''; }
      var saved = await Store.put('inspections', draft);
      draft = null; state.tab = 'info';
      go('#/insp/' + saved.id + '/checklist');
    },
    start: async function () { var i = currentInsp(); i.status = 'in_progress'; await Store.put('inspections', i); go('#/insp/' + i.id + '/checklist'); },
    check: async function (el) {
      var i = currentInsp(); var c = i.checklist[+el.getAttribute('data-idx')];
      var v = el.getAttribute('data-val'); c.result = c.result === v ? '' : v;
      if (i.status === 'planned') i.status = 'in_progress';
      await Store.put('inspections', i); rerender();
    },
    addCheck: async function () {
      var inp = document.getElementById('newCheck'); var v = inp.value.trim(); if (!v) return;
      var i = currentInsp(); i.checklist.push({ id: Store.uid('c'), section: 'test', text: T(v, v, v), result: '', note: '' });
      await Store.put('inspections', i); rerender();
    },
    addMeasure: async function () { var i = currentInsp(); i.measurements.push({ id: Store.uid('m'), name: '', spec: '', tol: '', unit: 'mm', values: '' }); await Store.put('inspections', i); rerender(); },
    loadDims: async function () {
      var i = currentInsp(); var p = Store.get('products', i.productId); if (!p) return;
      var have = i.measurements.map(function (m) { return m.name; });
      (p.dims || []).forEach(function (d) { if (have.indexOf(d.name) < 0) i.measurements.push({ id: Store.uid('m'), name: d.name, spec: d.spec, tol: d.tol, unit: d.unit, values: '' }); });
      await Store.put('inspections', i); rerender();
    },
    delMeasure: async function (el) { var i = currentInsp(); i.measurements.splice(+el.getAttribute('data-idx'), 1); await Store.put('inspections', i); rerender(); },
    addDefect: function () { defectModal(currentInsp(), null); },
    editDefect: function (el) { defectModal(currentInsp(), +el.getAttribute('data-idx')); },
    delDefect: async function (el) {
      if (!confirm(t('confirmDelete'))) return;
      var i = currentInsp(); var d = i.defects.splice(+el.getAttribute('data-idx'), 1)[0];
      (d.photos || []).forEach(function (p) { Store.removePhoto(p); });
      await Store.put('inspections', i); rerender();
    },
    complete: async function () {
      var i = currentInsp(); var ev = evaluate(i);
      i.result = i.result || ev.suggested; i.status = 'completed'; i.completedAt = new Date().toISOString();
      await Store.put('inspections', i); toast(t('saved')); rerender();
    },
    reopen: async function () { var i = currentInsp(); i.status = 'in_progress'; await Store.put('inspections', i); rerender(); },
    deleteInsp: async function () {
      if (!confirm(t('confirmDelete'))) return;
      var i = currentInsp();
      i.defects.forEach(function (d) { (d.photos || []).forEach(function (p) { Store.removePhoto(p); }); });
      await Store.remove('inspections', i.id); go('#/inspections');
    },
    print: function () { window.print(); },
    editFactory: function (el) { factoryModal(el.getAttribute('data-id')); },
    editProduct: function (el) { productModal(el.getAttribute('data-id')); },
    editLib: function (el) { libModal(el.getAttribute('data-id')); },
    export: async function () {
      var data = await Store.exportAll();
      var blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'tony-qc-backup-' + today() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
    },
    demo: async function () { await DEMO.load(); toast(t('saved')); go('#/dashboard'); },
    reset: async function () {
      if (!confirm(t('confirmReset'))) return;
      await Store.clearAll(); await seedLibrary(); go('#/dashboard');
    }
  };

  view.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el || !view.contains(el)) return;
    var fn = ACTIONS[el.getAttribute('data-act')];
    if (fn) { e.preventDefault(); fn(el); }
  });

  async function seedLibrary() {
    if (!Store.all('defects').length) {
      var rows = TEMPLATES.seedDefects();
      for (var k = 0; k < rows.length; k++) await Store.put('defects', rows[k]);
    }
  }

  // ---------- boot ----------
  async function boot() {
    await Store.init();
    var s = Store.settings();
    var lang = s.lang || ((navigator.language || 'en').slice(0, 2) === 'vi' ? 'vi' : (navigator.language || '').slice(0, 2) === 'zh' ? 'zh' : 'en');
    I18N.setLang(lang);
    await seedLibrary();
    document.getElementById('lang').addEventListener('change', async function (e) {
      I18N.setLang(e.target.value); await Store.saveSettings({ lang: e.target.value }); shellText(); rerender();
    });
    shellText();
    window.addEventListener('hashchange', function () { route(); window.scrollTo(0, 0); });
    route();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
  }
  window.TonyQC = { evaluate: evaluate, measureCheck: measureCheck };
  boot().catch(function (e) { view.innerHTML = '<div class="card bad-text">' + esc(e.message) + '</div>'; });
})();
