/* ctx.js - interactive dispatcher: P0 executing -> save into PCB0 -> restore from PCB1 -> P1 executing. */
(function (root) {
  'use strict';
  var App = root.App, I = root.I18N;
  var $ = function (id) { return document.getElementById(id); };
  var t = function (k, p) { return I.t(k, p); };
  var calm = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  I.extend({
    'cx.q': 'Scheduling queues', 'cx.cs': 'Context switch', 'cx.ds': 'Dispatcher',
    'ds.exec': '<b>P{n}</b> executing', 'ds.save': 'save state into <b>PCB{n}</b>', 'ds.load': 'restore state from <b>PCB{n}</b>', 'ds.lat': 'dispatch latency',
    'ds.m0': 'P{a} is running in user mode. Its live values are in the CPU registers; PCB{a} still holds old ones.',
    'ds.m1': 'Interrupt or system call: the CPU enters kernel mode and copies P{a}’s registers into PCB{a}.',
    'ds.m2': 'The dispatcher loads the CPU registers from PCB{b}. No process does useful work during these two steps.',
    'ds.m3': 'The dispatcher switches to user mode and jumps to the saved PC. P{b} continues where it stopped.',
    'ds.next': 'Next step', 'ds.again': 'Switch back', 'ds.auto': 'Auto-play', 'ds.stop': 'Stop', 'ds.reset': 'Reset',
    'ds.user': 'user mode', 'ds.kernel': 'kernel mode',
    'ds.s': 'Save time', 'ds.r': 'Restore time', 'ds.q': 'Run time before switching',
    'ds.out': 'Dispatch latency = {s} + {r} = <b>{l} µs</b>. Overhead = {l} ÷ ({q} + {l}) = <b>{o}%</b>'
  }, {
    'cx.q': 'طوابير الجدولة', 'cx.cs': 'تبديل السياق', 'cx.ds': 'الـ Dispatcher',
    'ds.title': 'دور الـ Dispatcher', 'ds.intro': 'الـ Dispatcher يسلّم المعالج للعملية التي اختارها المجدول: يبدّل السياق، ثم يحوّل إلى user mode، ثم يقفز إلى المكان الذي توقفت عنده العملية.',
    'ds.calc': 'حاسبة الـ Dispatch latency',
    'ds.exec': '<b>P{n}</b> تُنفَّذ', 'ds.save': 'حفظ الحالة في <b>PCB{n}</b>', 'ds.load': 'استعادة الحالة من <b>PCB{n}</b>', 'ds.lat': 'dispatch latency',
    'ds.m0': 'P{a} تعمل في user mode. قيمها الحالية في مسجلات المعالج، و PCB{a} فيه قيم قديمة.',
    'ds.m1': 'تحدث مقاطعة أو system call: يدخل المعالج kernel mode وتُنسخ مسجلات P{a} إلى PCB{a}.',
    'ds.m2': 'الـ Dispatcher يحمّل مسجلات المعالج من PCB{b}. لا تنجز أي عملية عملاً مفيداً خلال هاتين الخطوتين.',
    'ds.m3': 'الـ Dispatcher يحوّل إلى user mode ويقفز إلى الـ PC المحفوظ، فتكمل P{b} من حيث توقفت.',
    'ds.next': 'الخطوة التالية', 'ds.again': 'بدّل بالعكس', 'ds.auto': 'تشغيل تلقائي', 'ds.stop': 'إيقاف', 'ds.reset': 'إعادة',
    'ds.user': 'user mode', 'ds.kernel': 'kernel mode',
    'ds.s': 'زمن الحفظ', 'ds.r': 'زمن الاستعادة', 'ds.q': 'زمن التشغيل قبل التبديل',
    'ds.out': 'Dispatch latency = {s} + {r} = <b>{l} µs</b>. الـ Overhead = {l} ÷ ({q} + {l}) = <b>{o}%</b>'
  });

  var round = 0, phase = 0, timer = 0, V = { s: 5, r: 5, q: 100 };
  function copy(o) { return { PC: o.PC, SP: o.SP, R1: o.R1 }; }
  // replay from the start so any step can be shown directly
  function machine() {
    var cpu = { PC: 1004, SP: 7000, R1: 5 }, pcb = [{ PC: 1000, SP: 7000, R1: 4 }, { PC: 2040, SP: 8000, R1: 12 }];
    for (var r = 0; r <= round; r++) {
      var a = r % 2, p = r < round ? 3 : phase;
      if (p >= 1) pcb[a] = copy(cpu);
      if (p >= 2) cpu = copy(pcb[1 - a]);
      if (p >= 3) { cpu.PC += 4; cpu.R1 += 1; }
    }
    return { cpu: cpu, pcb: pcb };
  }
  function card(id, title, vals, cls, tag) {
    return '<div class="reg ' + cls + '" id="' + id + '"><h3>' + title + '</h3>' + (tag ? '<small>' + tag + '</small>' : '') +
      Object.keys(vals).map(function (k) { return '<div><span>' + k + '</span><code>' + vals[k] + '</code></div>'; }).join('') + '</div>';
  }
  function fly(from, to) {
    var f = $(from).getBoundingClientRect(), g = $(to).getBoundingClientRect();
    if (calm || !f.width || !document.body.animate) return;
    var d = document.createElement('i'); d.className = 'fly'; d.textContent = 'PC SP R1';
    d.style.left = f.left + f.width / 2 - 40 + 'px'; d.style.top = f.top + f.height / 2 + 'px'; document.body.appendChild(d);
    d.animate([{ transform: 'none' }, { transform: 'translate(' + (g.left - f.left) + 'px,' + (g.top - f.top) + 'px)' }], { duration: 650, easing: 'ease-in-out' }).onfinish = function () { d.remove(); };
  }
  function paint(move) {
    var a = round % 2, b = 1 - a, m = machine(), kernel = phase === 1 || phase === 2;
    var steps = [t('ds.exec', { n: a }), t('ds.save', { n: a }), t('ds.load', { n: b }), t('ds.exec', { n: b })];
    $('ds-flow').innerHTML = '<div class="col">' + steps.map(function (s, i) {
      return '<button type="button" data-p="' + i + '" class="' + (i % 3 ? 'os' : 'ex') + (i === phase ? ' on' : '') + '">' + s + '</button>';
    }).join('<i></i>') + '</div><div class="brace' + (kernel ? ' on' : '') + '"><span>' + t('ds.lat') + '</span></div>';
    $('ds-hw').innerHTML = [0, 'cpu', 1].map(function (x) {
      if (x === 'cpu') return card('r-cpu', 'CPU', m.cpu, 'cpu' + (kernel ? ' k' : ''), t(kernel ? 'ds.kernel' : 'ds.user'));
      var on = (phase === 1 && x === a) || (phase === 2 && x === b);
      return card('r-' + x, 'PCB' + x, m.pcb[x], on ? 'on' : '');
    }).join('');
    $('ds-msg').textContent = t('ds.m' + phase, { a: a, b: b });
    $('ds-next').textContent = t(phase === 3 ? 'ds.again' : 'ds.next');
    $('ds-auto').textContent = t(timer ? 'ds.stop' : 'ds.auto');
    $('ds-reset').textContent = t('ds.reset');
    if (move && phase === 1) fly('r-cpu', 'r-' + a);
    if (move && phase === 2) fly('r-' + b, 'r-cpu');
  }
  function next() { if (phase < 3) phase++; else { round++; phase = 1; } paint(true); }
  function stop() { clearInterval(timer); timer = 0; }
  function calc() {
    var l = V.s + V.r;
    $('ds-out').innerHTML = t('ds.out', { s: V.s, r: V.r, q: V.q, l: l, o: (l / (V.q + l) * 100).toFixed(1) });
    $('ds-tl').innerHTML = [['P0', V.q / 2, 'ex'], ['save', V.s, 'os'], ['restore', V.r, 'os'], ['P1', V.q / 2, 'ex']].map(function (x) {
      return '<span class="' + x[2] + '" style="flex:' + x[1] + '">' + x[0] + '</span>';
    }).join('');
  }
  function sliders() {
    $('ds-sl').innerHTML = [['s', 1, 50], ['r', 1, 50], ['q', 10, 1000]].map(function (x) {
      return '<label>' + t('ds.' + x[0]) + ' <b>' + V[x[0]] + ' µs</b><input type="range" data-k="' + x[0] + '" min="' + x[1] + '" max="' + x[2] + '" value="' + V[x[0]] + '"></label>';
    }).join('');
  }
  App.initDs = function () {
    $('cx-seg').onclick = function (e) {
      var v = e.target.dataset.v; if (!v) return; stop(); paint();
      [].forEach.call(this.children, function (c) { c.setAttribute('aria-selected', c.dataset.v === v); $('cx-' + c.dataset.v).hidden = c.dataset.v !== v; });
    };
    $('ds-next').onclick = function () { stop(); next(); };
    $('ds-auto').onclick = function () { if (timer) { stop(); paint(); } else { timer = setInterval(next, 1800); next(); } };
    $('ds-reset').onclick = function () { stop(); round = phase = 0; paint(); };
    $('ds-flow').onclick = function (e) { var x = e.target.closest('[data-p]'); if (x) { stop(); phase = +x.dataset.p; paint(true); } };
    $('ds-sl').oninput = function (e) { var k = e.target.dataset.k; V[k] = +e.target.value; e.target.parentNode.querySelector('b').textContent = V[k] + ' µs'; calc(); };
    App.on('lang', function () { paint(); sliders(); calc(); });
    paint(); sliders(); calc();
  };
})(window);
