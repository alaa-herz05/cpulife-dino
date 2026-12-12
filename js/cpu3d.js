/* ==========================================================================
   cpu3d.js - the "Live CPU view": a 3D chip (pure CSS 3D, drag to rotate),
   the ready queue and the finished shelf. Everything shown comes from the
   real schedule (App.result / Scheduler.statesAt); nothing is faked.
   ========================================================================== */
(function (root) {
  'use strict';
  var S = root.Scheduler, V = root.Viz, App = root.App, I18N = root.I18N;
  var $ = function (id) { return document.getElementById(id); };
  var t = function (k, p) { return I18N.t(k, p); };

  I18N.extend({
    'cpu.idle': 'Press Start (or Next step) to run the schedule. Each tick is one time unit.',
    'cpu.running': 'Running {p}', 'cpu.left': '{r} of {b} time units left',
    'cpu.first': 'Dispatch: the scheduler gives the CPU to {p}.',
    'cpu.cs': 'Context switch {a} → {b}: the kernel saves {a}’s state into its PCB and loads {b}’s saved state. This is pure overhead.',
    'cpu.gap': 'The CPU is idle: no process has arrived yet.',
    'cpu.all': 'All processes finished at t = {t}.',
    'cpu.empty': 'empty', 'cpu.lbl.idle': 'IDLE', 'cpu.lbl.rdy': 'READY', 'cpu.lbl.end': 'DONE', 'cpu.rem': 'left'
  }, {
    'cpu.title': 'عرض المعالج المباشر', 'cpu.hint': 'اسحب الشريحة لتدويرها. ابدأ المحاكاة لترى العمليات تدخل المعالج.',
    'cpu.queue': 'طابور الجاهزية (Ready)', 'cpu.done': 'المنتهية',
    'cpu.idle': 'اضغط ابدأ (أو الخطوة التالية) لتشغيل الجدولة. كل نبضة تساوي وحدة زمنية واحدة.',
    'cpu.running': 'تُنفَّذ {p}', 'cpu.left': 'تبقّى {r} من {b} وحدة زمنية',
    'cpu.first': 'Dispatch: يعطي المجدول المعالج إلى {p}.',
    'cpu.cs': 'Context switch من {a} إلى {b}: تحفظ النواة حالة {a} في الـ PCB الخاص بها وتحمّل الحالة المحفوظة لـ {b}. هذا overhead خالص.',
    'cpu.gap': 'المعالج خامل (idle): لم تصل أي عملية بعد.',
    'cpu.all': 'انتهت كل العمليات عند t = {t}.',
    'cpu.empty': 'فارغ', 'cpu.lbl.idle': 'IDLE', 'cpu.lbl.rdy': 'READY', 'cpu.lbl.end': 'DONE', 'cpu.rem': 'متبقٍ'
  });

  /* a slab = a box with 6 faces; children placed on its top face use class "on" */
  function slab(cls, w, h, d, style, inner) {
    return '<div class="slab ' + cls + '" style="--w:' + w + 'px;--h:' + h + 'px;--d:' + d + 'px;' + (style || '') + '">' +
      '<i class="f top"></i><i class="f bot"></i><i class="f fr"></i><i class="f bk"></i><i class="f lf"></i><i class="f rt"></i>' + (inner || '') + '</div>';
  }
  function pads() {
    var o = '';
    ['n', 's', 'e', 'w'].forEach(function (k) { o += '<i class="pad ' + k + '"></i>'; });
    return o;
  }

  var rx = 58, rz = -38, drag = null, prevRun, lastCaption = null, csTimer = 0;
  function pose() {
    var sc = $('cpu-iso'); if (sc) { sc.style.setProperty('--rx', rx + 'deg'); sc.style.setProperty('--rz', rz + 'deg'); }
    var w = $('cpu-lblwrap'); if (w) w.style.setProperty('--ly', (-70 * Math.sin(rx * Math.PI / 180)).toFixed(1) + 'px');   // keep the flat label above the die at any tilt
  }

  function build() {
    $('cpu-stage').innerHTML =
      '<div class="cpu-scene" id="cpu-scene"><div class="cpu-iso" id="cpu-iso">' +
      slab('board', 250, 250, 10, '', '<i class="on grid"></i>' + pads() +
        slab('chip', 150, 150, 24, 'transform:translateZ(11.5px)', '<i class="on lanes"></i><i class="led a"></i><i class="led b"></i><i class="led c"></i><i class="led d"></i>' +
          slab('die', 84, 84, 9, 'transform:translateZ(26px)', ''))) +
      '</div><div class="cpu-shadow"></div><div class="cpu-ring"></div>' +
      '<div class="cpu-lblwrap" id="cpu-lblwrap"><b id="cpu-lbl">IDLE</b><small id="cpu-sub"></small></div></div>';
    pose();
    var st = $('cpu-stage');
    st.onpointerdown = function (e) { drag = { x: e.clientX, y: e.clientY, rx: rx, rz: rz }; try { st.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } st.classList.add('grab'); };
    st.onpointermove = function (e) {
      if (!drag) return;
      rz = drag.rz + (e.clientX - drag.x) * .45;
      rx = Math.max(25, Math.min(80, drag.rx - (e.clientY - drag.y) * .3)); pose();
    };
    var end = function () { drag = null; st.classList.remove('grab'); };
    st.onpointerup = end; st.onpointercancel = end;
    st.ondblclick = function () { rx = 58; rz = -38; pose(); };
  }

  function executed(res, id, T) { var n = 0; for (var i = 0; i < T && i < res.snapshots.length; i++) if (res.snapshots[i].running === id) n++; return n; }

  function cube(id, cols, small) {
    return '<span class="cube" style="--c:' + cols[id] + '"><b>' + V.esc(id) + '</b>' + (small != null ? '<i>' + small + '</i>' : '') + '</span>';
  }

  function render() {
    if (!$('cpu-stage')) return;
    var v = App.view(), r = App.result, cols = App.colors(), s = App.sim;
    var scene = $('cpu-scene'), lbl = $('cpu-lbl'), sub = $('cpu-sub'), info = $('cpu-info');
    if (!scene) { build(); scene = $('cpu-scene'); lbl = $('cpu-lbl'); sub = $('cpu-sub'); }
    var st = v.states, run = st ? st.running : null;

    // chip
    scene.classList.toggle('run', !!run);
    scene.classList.toggle('fin', v.status === 'done');
    scene.style.setProperty('--pc', run ? cols[run] : '#6b5a3a');
    lbl.textContent = run ? run : v.status === 'done' ? t('cpu.lbl.end') : v.status === 'idle' ? t('cpu.lbl.rdy') : t('cpu.lbl.idle');
    lbl.style.color = run ? cols[run] : '';
    var left = '';
    if (run && r) {
      var row = r.rows.filter(function (x) { return x.id === run; })[0];
      left = (row.burst - executed(r, run, v.T)) + ' ' + t('cpu.rem');
    }
    sub.textContent = left;

    // queues
    var q = st ? st.queue : [], done = [];
    if (st && r) r.rows.forEach(function (x) { if (st.map[x.id] === 'terminated') done.push(x.id); });
    var remOf = function (id) { var row = r.rows.filter(function (x) { return x.id === id; })[0]; return row.burst - executed(r, id, v.T == null ? 0 : v.T); };
    var qIds = st ? q : (r ? r.rows.map(function (x) { return x.id; }) : []);   // before starting: show everything waiting to be admitted
    $('cpu-queue').innerHTML = qIds.length ? qIds.map(function (id) { return cube(id, cols, r ? (st ? remOf(id) : r.rows.filter(function (x) { return x.id === id; })[0].burst) : null); }).join('') : '<em class="mut">' + t('cpu.empty') + '</em>';
    $('cpu-done').innerHTML = done.length ? done.map(function (id) { return cube(id, cols, '✓'); }).join('') : '<em class="mut">' + t('cpu.empty') + '</em>';

    // caption (derived from real transitions)
    var cap = null;
    if (v.status === 'idle') { prevRun = undefined; cap = { k: 'cpu.idle' }; }
    else if (v.status === 'done' && r) cap = { k: 'cpu.all', p: { t: r.total } };
    else if (run) {
      if (prevRun && prevRun !== run) { cap = { k: 'cpu.cs', p: { a: prevRun, b: run } }; flashCs(); }
      else if (prevRun === null || prevRun === undefined) cap = { k: 'cpu.first', p: { p: run } };
      else cap = lastCaption && lastCaption.keep ? lastCaption : null;
    } else if (v.status !== 'idle') cap = { k: 'cpu.gap' };
    if (v.status !== 'idle') prevRun = run;
    if (cap) { cap.keep = cap.k === 'cpu.first' || cap.k === 'cpu.cs'; lastCaption = cap; }
    else if (v.status !== 'idle' && lastCaption) cap = lastCaption;

    var bar = '';
    if (run && r) {
      var row2 = r.rows.filter(function (x) { return x.id === run; })[0], ex = executed(r, run, v.T);
      bar = '<div class="runbar"><b style="color:' + cols[run] + '">' + t('cpu.running', { p: V.esc(run) }) + '</b><span class="num">' + t('cpu.left', { r: row2.burst - ex, b: row2.burst }) +
        '</span><div class="meter"><i style="width:' + (ex / row2.burst * 100) + '%;background:' + cols[run] + '"></i></div></div>';
    }
    info.innerHTML = bar + (cap ? '<div class="capt">' + V.esc(t(cap.k, cap.p)) + '</div>' : '');
  }

  function flashCs() {
    var sc = $('cpu-scene'); if (!sc) return;
    sc.classList.remove('cs'); void sc.offsetWidth; sc.classList.add('cs');
    clearTimeout(csTimer); csTimer = setTimeout(function () { sc.classList.remove('cs'); }, 1100);
  }

  App.initCpu3d = function () { build(); App.on('sim', render); App.on('lang', render); render(); };
})(window);
