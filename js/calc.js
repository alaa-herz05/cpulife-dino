/* ==========================================================================
   calc.js - scheduling layer: hero (3D dino), algorithm info, per-algorithm
   step-by-step calculations (CT / TAT / WT / RT + averages + throughput),
   compare summary table, quantum-effect chart, criteria cards.
   Every number comes from Scheduler.* ; nothing is hard-coded.
   ========================================================================== */
(function (root) {
  'use strict';
  var S = root.Scheduler, V = root.Viz, App = root.App, I = root.I18N;
  var $ = function (id) { return document.getElementById(id); };
  var t = function (k, p) { return I.t(k, p); };
  var calcAlgo = null, lastAlgo = null, critKey = 'cpu';

  var EN = {
    'sample.bkfcfs': 'Classic: FCFS example (24, 3, 3)', 'sample.bksjf': 'Classic: SJF example (6, 8, 7, 3)', 'sample.bkrr': 'Classic: Round Robin (q = 4)', 'sample.bkpr': 'Classic: Priority example (5 processes)', 'sample.starve': 'Starvation demo (use Aging!)',
    'ai.w': 'How it chooses', 'ai.p': 'Strength', 'ai.c': 'Weakness', 'ai.pre': 'preemptive', 'ai.non': 'non-preemptive',
    'ai.fcfs.w': 'The process that asked for the CPU first (head of the FIFO queue) runs next. Ties: row order.', 'ai.fcfs.p': 'Very simple to write and understand.', 'ai.fcfs.c': 'Convoy effect: short jobs wait behind one long job.',
    'ai.sjf.w': 'The ready process with the smallest next CPU burst. Ties: FCFS.', 'ai.sjf.p': 'Minimum average waiting time.', 'ai.sjf.c': 'Needs the burst in advance; long jobs can starve.',
    'ai.priority.w': 'The ready process with the highest priority (lowest number). Ties: FCFS.', 'ai.priority.p': 'Important work runs first.', 'ai.priority.c': 'Starvation of low priorities. Fix: aging.',
    'ai.rr.w': 'FIFO circular queue; each process runs at most one quantum, then goes to the back.', 'ai.rr.p': 'Fair, good response time.', 'ai.rr.c': 'Too small q = many context switches; too large q = FCFS.',
    'calc.avg': 'Average', 'calc.thr': 'Throughput', 'calc.thr.u': 'processes / time unit', 'calc.aged': 'Aging is ON: a waiting process gets priority +1 every {n} time units.', 'calc.open': 'Open full calculation',
    'cmp.col.algo': 'Algorithm', 'cmp.col.cs': 'Ctx switches', 'cmp.col.thr': 'Throughput', 'qs.at': 'At q = {q}: avg WT {wt}, avg TAT {tat}, avg RT {rt}, context switches {cs}.', 'qs.none': 'Add processes to see the quantum effect.',
    'crit.cpu': 'CPU utilization', 'crit.thr': 'Throughput', 'crit.tat': 'Turnaround time', 'crit.wt': 'Waiting time', 'crit.rt': 'Response time',
    'crit.cpu.d': 'Keep the CPU as busy as possible. It ranges from 0 to 100% (in a real system, 40% to 90%).', 'crit.cpu.f': 'busy time ÷ total time × 100',
    'crit.thr.d': 'The number of processes completed per time unit.', 'crit.thr.f': 'processes ÷ total time',
    'crit.tat.d': 'From submission to completion: waiting in the ready queue + executing + I/O.', 'crit.tat.f': 'TAT = CT − AT',
    'crit.wt.d': 'The sum of the periods spent waiting in the ready queue.', 'crit.wt.f': 'WT = TAT − BT',
    'crit.rt.d': 'From submission of a request until the first response (time to start, not to finish).', 'crit.rt.f': 'RT = first start − AT',
    'crit.live': 'Live value ({a}):', 'crit.none': 'no data yet', 'crit.avg': 'average'
  };
  var AR = {
    'hero.eye': 'محاكي جدولة المعالج', 'hero.h': 'جدولة المعالج بالصورة والحركة', 'hero.p': 'أضف العمليات، اختر الخوارزمية وشاهد المعالج وهو يقرر. كل الأرقام (CT, TAT, WT, RT) تُحسب لك خطوة بخطوة.',
    'hero.s1': 'أضف العمليات', 'hero.s2': 'اختر الخوارزمية', 'hero.s3': 'اضغط ابدأ', 'hero.s4': 'اقرأ الحسابات',
    'age.label': 'Aging كل', 'age.unit': 'وحدة زمنية (0 = متوقف)', 'tip.aging': 'الأولوية قد تجوّع العمليات منخفضة الأولوية. الـ Aging يرفع أولوية العملية المنتظرة بمقدار 1 كل N وحدة زمنية.',
    'calc.title': 'الحسابات خطوة بخطوة (كل خوارزمية لوحدها)', 'cmp.tbl': 'ملخص كل الخوارزميات', 'cmp.tbl.h': 'أفضل قيمة في كل عمود مُظلَّلة. اضغط على صف لفتح حسابه.',
    'qs.title': 'أثر الكوانتم الزمني (Round Robin)', 'qs.p': 'كوانتم صغير جداً: تبديلات سياق كثيرة. كوانتم كبير جداً: يصبح مثل FCFS. حرّك المنزلق لترى مجموعتك عند كل كوانتم.',
    'c5.t': '★ جدولة المعالج (ملخص تفاعلي)', 'c5.p': 'جدولة المعالج تقرر أي عملية في طابور الجاهزة تأخذ نواة المعالج. نفترض نواة واحدة فيعمل برنامج واحد في كل لحظة. اضغط على معيار لترى قانونه وقيمته الحية من محاكاتك.',
    'c5.fcfs': 'العملية التي تطلب المعالج أولاً تأخذه أولاً. طابور FIFO: الـ PCB الجديد يدخل الذيل والمعالج يأخذ الرأس. بسيط لكن فيه <b>convoy effect</b> إذا جاءت مهمة طويلة أولاً.',
    'c5.sjf': 'المعالج لأصغر CPU burst قادم؛ والتعادل يُحل بـ FCFS. يعطي أقل متوسط انتظار. و SJF حالة من الأولوية حيث الأولوية = مقلوب الـ burst المتوقع.',
    'c5.rr': 'مثل FCFS مع إضافة الاستباق. الطابور دائري وكل عملية تعمل كوانتم واحد كحد أقصى (غالباً 10 إلى 100 ms). إن زاد الـ burst عن q تُقاطَع وتذهب للخلف.',
    'c5.pr': 'المعالج لأعلى أولوية؛ والتساوي بـ FCFS. المشكلة: <b>starvation</b> (حجب غير محدد) للأولويات المنخفضة. الحل: <b>aging</b> أي رفع أولوية العمليات التي تنتظر طويلاً.',
    'c5.try': 'جرّب الأمثلة الكلاسيكية في المحاكي ←'
  };
  var AR2 = {
    'sample.bkfcfs': 'كلاسيكي: مثال FCFS (24, 3, 3)', 'sample.bksjf': 'كلاسيكي: مثال SJF (6, 8, 7, 3)', 'sample.bkrr': 'كلاسيكي: Round Robin (q = 4)', 'sample.bkpr': 'كلاسيكي: مثال Priority (5 عمليات)', 'sample.starve': 'مثال التجويع (جرّب Aging!)',
    'ai.w': 'كيف تختار', 'ai.p': 'نقطة القوة', 'ai.c': 'نقطة الضعف', 'ai.pre': 'استباقي', 'ai.non': 'غير استباقي',
    'ai.fcfs.w': 'تعمل العملية التي طلبت المعالج أولاً (رأس طابور FIFO). التعادل: ترتيب الصف.', 'ai.fcfs.p': 'بسيطة جداً في الكتابة والفهم.', 'ai.fcfs.c': 'Convoy effect: المهام القصيرة تنتظر خلف مهمة طويلة.',
    'ai.sjf.w': 'العملية الجاهزة ذات أصغر CPU burst قادم. التعادل: FCFS.', 'ai.sjf.p': 'أقل متوسط وقت انتظار.', 'ai.sjf.c': 'تحتاج معرفة الـ burst مسبقاً؛ والمهام الطويلة قد تُجوَّع.',
    'ai.priority.w': 'العملية الجاهزة الأعلى أولوية (أصغر رقم). التعادل: FCFS.', 'ai.priority.p': 'الأعمال المهمة تعمل أولاً.', 'ai.priority.c': 'تجويع الأولويات المنخفضة. الحل: aging.',
    'ai.rr.w': 'طابور FIFO دائري؛ كل عملية تعمل كوانتم واحد كحد أقصى ثم تذهب للخلف.', 'ai.rr.p': 'عادلة وبوقت استجابة جيد.', 'ai.rr.c': 'q صغير = تبديلات كثيرة؛ q كبير = FCFS.',
    'calc.avg': 'المتوسط', 'calc.thr': 'الإنتاجية (Throughput)', 'calc.thr.u': 'عملية / وحدة زمنية', 'calc.aged': 'الـ Aging مفعّل: تزداد أولوية العملية المنتظرة 1 كل {n} وحدة زمنية.', 'calc.open': 'افتح الحساب الكامل',
    'cmp.col.algo': 'الخوارزمية', 'cmp.col.cs': 'تبديلات السياق', 'cmp.col.thr': 'الإنتاجية', 'qs.at': 'عند q = {q}: متوسط WT {wt}، متوسط TAT {tat}، متوسط RT {rt}، تبديلات السياق {cs}.', 'qs.none': 'أضف عمليات لترى أثر الكوانتم.',
    'crit.cpu': 'استغلال المعالج', 'crit.thr': 'الإنتاجية', 'crit.tat': 'وقت الدوران', 'crit.wt': 'وقت الانتظار', 'crit.rt': 'وقت الاستجابة',
    'crit.cpu.d': 'إبقاء المعالج مشغولاً قدر الإمكان. المدى من 0 إلى 100% (في نظام حقيقي من 40% إلى 90%).', 'crit.cpu.f': 'وقت الانشغال ÷ الزمن الكلي × 100',
    'crit.thr.d': 'عدد العمليات المكتملة في كل وحدة زمنية.', 'crit.thr.f': 'عدد العمليات ÷ الزمن الكلي',
    'crit.tat.d': 'من لحظة التقديم حتى الاكتمال: انتظار في طابور الجاهزة + تنفيذ + I/O.', 'crit.tat.f': 'TAT = CT − AT',
    'crit.wt.d': 'مجموع الفترات التي قضتها العملية تنتظر في طابور الجاهزة.', 'crit.wt.f': 'WT = TAT − BT',
    'crit.rt.d': 'من تقديم الطلب حتى أول استجابة (زمن البدء وليس زمن الانتهاء).', 'crit.rt.f': 'RT = أول تشغيل − AT',
    'crit.live': 'القيمة الحية ({a}):', 'crit.none': 'لا توجد بيانات', 'crit.avg': 'المتوسط'
  };
  EN['calc.work'] = 'Worked example for {p}'; EN['calc.tap'] = 'Tap a row to see its formulas with the real numbers.'; EN['calc.order'] = 'Order on the CPU:';
  EN['mt.lower'] = 'Lower is better'; EN['mt.higher'] = 'Higher is better'; EN['mt.tie'] = 'all algorithms tie'; EN['mt.best'] = 'Best'; EN['mt.vs'] = '+{d} vs best';
  AR2['calc.work'] = 'مثال محسوب للعملية {p}'; AR2['calc.tap'] = 'اضغط على أي صف لترى معادلاته بالأرقام الحقيقية.'; AR2['calc.order'] = 'الترتيب على المعالج:';
  AR2['mt.lower'] = 'الأقل هو الأفضل'; AR2['mt.higher'] = 'الأعلى هو الأفضل'; AR2['mt.tie'] = 'كل الخوارزميات متساوية'; AR2['mt.best'] = 'الأفضل'; AR2['mt.vs'] = '+{d} عن الأفضل';
  AR['mt.title'] = 'المقارنة حسب المقياس'; AR['foot.team'] = 'فريق العمل'; AR['foot.uid'] = 'الرقم الجامعي'; AR['foot.hint'] = 'اضغط على الاسم ليظهر الرقم الجامعي';
  var ARall = {}; Object.keys(AR).forEach(function (k) { ARall[k] = AR[k]; }); Object.keys(AR2).forEach(function (k) { ARall[k] = AR2[k]; });
  ARall['foot.tag'] = 'شاهد كيف يجدول المعالج كل عملية.'; ARall['foot.rights'] = 'جميع الحقوق محفوظة';
  I.extend(EN, ARall);

  function scrollTo(id) { var el = $(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  function sumOf(rows, k) { return rows.reduce(function (a, r) { return a + r[k]; }, 0); }

  /* ---------- algorithm info ---------- */
  function renderInfo() {
    var k = App.algo, pre = S.ALGORITHMS[k].preemptive;
    $('algoinfo').innerHTML = '<div class="ai-h"><b>' + V.esc(App.algoName(k)) + '</b><span class="tag">' + t(pre ? 'ai.pre' : 'ai.non') + '</span></div>' +
      '<p><b>' + t('ai.w') + ':</b> ' + t('ai.' + k + '.w') + '</p><p class="g"><b>＋ ' + t('ai.p') + ':</b> ' + t('ai.' + k + '.p') + '</p><p class="r"><b>− ' + t('ai.c') + ':</b> ' + t('ai.' + k + '.c') + '</p>';
  }

  /* ---------- per-algorithm calculations (clean) ---------- */
  var calcPid = null;
  function renderCalc() {
    var all = App.all, tabs = $('calc-tabs'), body = $('calc-body');
    if (App.algo !== lastAlgo) { lastAlgo = App.algo; calcAlgo = App.algo; }
    if (!calcAlgo) calcAlgo = App.algo;
    tabs.innerHTML = S.ALGO_ORDER.map(function (k) {
      return '<button type="button" role="tab" class="stab" aria-selected="' + (k === calcAlgo) + '" data-k="' + k + '">' + V.esc(App.algoName(k)) + '</button>';
    }).join('');
    if (!all) { body.innerHTML = '<div class="empty">' + t('res.empty') + '</div>'; return; }
    var r = all[calcAlgo], st = r.stats, f = V.fmt, n = r.rows.length, cols = App.colors(), pr = calcAlgo === 'priority';
    if (!r.rows.some(function (x) { return x.id === calcPid; })) calcPid = r.rows[0] ? r.rows[0].id : null;
    var order = []; r.blocks.forEach(function (b) { if (b.pid && order[order.length - 1] !== b.pid) order.push(b.pid); });
    var rows = r.rows.map(function (x) {
      return '<tr data-id="' + V.esc(x.id) + '" class="' + (x.id === calcPid ? 'sel' : '') + '" tabindex="0"><td class="l"><i class="dot" style="background:' + cols[x.id] + '"></i><b>' + V.esc(x.id) + '</b></td><td>' + x.arrival + '</td><td>' + x.burst + '</td>' +
        (pr ? '<td>' + x.priority + (x.agedPr != null && x.agedPr !== x.priority ? ' → ' + x.agedPr : '') + '</td>' : '') +
        '<td>' + x.completion + '</td><td class="k">' + x.tat + '</td><td class="k">' + x.wt + '</td><td class="k">' + x.rt + '</td></tr>';
    }).join('');
    var hd = ['th.id', 'th.at', 'th.bt'].concat(pr ? ['th.pr'] : [], ['th.ct', 'th.tat', 'th.wt', 'th.rt']);
    var sel = r.rows.filter(function (x) { return x.id === calcPid; })[0];
    var work = sel ? '<div class="work"><h4>' + t('calc.work', { p: V.esc(sel.id) }) + '</h4><code>TAT = CT − AT = ' + sel.completion + ' − ' + sel.arrival + ' = <b>' + sel.tat + '</b></code><code>WT&nbsp; = TAT − BT = ' + sel.tat + ' − ' + sel.burst + ' = <b>' + sel.wt + '</b></code><code>RT&nbsp; = start − AT = ' + sel.start + ' − ' + sel.arrival + ' = <b>' + sel.rt + '</b></code></div>' : '';
    var avg = function (l, k) { var s = sumOf(r.rows, k); return '<div class="avg"><small>' + l + '</small><b>' + f(s / n) + '</b><span>' + r.rows.map(function (x) { return x[k]; }).join(' + ') + ' ÷ ' + n + '</span></div>'; };
    body.innerHTML = '<p class="calc-rule"><span class="tag">' + t(S.ALGORITHMS[calcAlgo].preemptive ? 'ai.pre' : 'ai.non') + '</span><span>' + t('ai.' + calcAlgo + '.w') + '</span></p>' +
      '<div class="calc-order"><small>' + t('calc.order') + '</small>' + order.map(function (id, i) { return (i ? '<span class="ar">→</span>' : '') + '<span class="o" style="background:' + cols[id] + '">' + V.esc(id) + '</span>'; }).join('') + '</div>' +
      '<div id="calc-g"></div><div class="legend" id="calc-l"></div>' +
      (pr && App.aging ? '<div class="tip">' + t('calc.aged', { n: App.aging }) + '</div>' : '') +
      '<div class="tscroll" style="margin-top:10px"><table class="calc simple"><thead><tr>' + hd.map(function (k, i) { return '<th' + (i === 0 ? ' class="l"' : '') + ' title="' + V.esc(t(k + '.f')) + '">' + t(k) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="mut" style="margin:6px 2px 0;font-size:13px">' + t('calc.tap') + '</p>' + work +
      '<div class="avgs">' + avg(t('stat.atat'), 'tat') + avg(t('stat.awt'), 'wt') + avg(t('stat.art'), 'rt') + '</div>' +
      '<div class="minis"><span>' + t('stat.util') + ': <b>' + f(st.utilization) + '%</b> (' + st.busy + '/' + r.total + ')</span><span>' + t('calc.thr') + ': <b>' + f(st.throughput) + '</b> (' + n + '/' + r.total + ')</span><span>' + t('stat.cs') + ': <b>' + st.contextSwitches + '</b></span></div>';
    V.renderGantt($('calc-g'), r, { colors: cols, idleLabel: t('gantt.idle') });
    V.renderLegend($('calc-l'), App.procs, cols);
  }

  /* ---------- compare by metric ---------- */
  var mKey = 'avgWT';
  var METRICS = [['avgWT', 'th.wt', 1, 'avg'], ['avgTAT', 'th.tat', 1, 'avg'], ['avgRT', 'th.rt', 1, 'avg'], ['utilization', 'stat.util', 0, ''], ['throughput', 'calc.thr', 0, ''], ['contextSwitches', 'cmp.col.cs', 1, '']];
  function mLabel(m) { return (m[3] ? t('crit.avg') + ' ' : '') + t(m[1]); }
  function renderMetric() {
    var seg = $('mt-seg'); if (!seg) return;
    seg.innerHTML = METRICS.map(function (m) { return '<button type="button" role="tab" data-k="' + m[0] + '" aria-selected="' + (m[0] === mKey) + '">' + V.esc(mLabel(m)) + '</button>'; }).join('');
    var all = App.all, bars = $('mt-bars'), note = $('mt-note'), m = METRICS.filter(function (x) { return x[0] === mKey; })[0];
    if (!all) { bars.innerHTML = '<div class="empty">' + t('res.empty') + '</div>'; note.textContent = ''; return; }
    var low = m[2], f = V.fmt, keys = S.ALGO_ORDER.slice(), val = function (k) { return all[k].stats[mKey]; };
    keys.sort(function (a, b) { return low ? val(a) - val(b) : val(b) - val(a); });
    var best = val(keys[0]), mx = Math.max.apply(null, keys.map(val)) || 1, tie = keys.every(function (k) { return Math.abs(val(k) - best) < 1e-9; });
    note.textContent = t(low ? 'mt.lower' : 'mt.higher') + (tie ? ' · ' + t('mt.tie') : '');
    bars.innerHTML = keys.map(function (k, i) {
      var v = val(k), isBest = Math.abs(v - best) < 1e-9, d = Math.abs(v - best);
      return '<div class="mt-row' + (isBest && !tie ? ' best' : '') + '"><span class="mt-rank">' + (isBest && !tie ? '★' : i + 1) + '</span><span class="mt-name">' + V.esc(App.algoName(k)) + '</span>' +
        '<div class="mt-track"><div class="mt-fill" style="width:' + Math.max(4, v / mx * 100) + '%"></div></div>' +
        '<span class="mt-val">' + f(v) + (mKey === 'utilization' ? '%' : '') + '<small>' + (isBest ? t('mt.best') : t('mt.vs', { d: f(d) })) + '</small></span></div>';
    }).join('');
  }

  /* ---------- compare: summary table ---------- */
  function renderCmp() {
    var all = App.all, tb = $('cmp-table'); if (!tb) return;
    if (!all) { tb.innerHTML = ''; return; }
    var f = V.fmt, keys = S.ALGO_ORDER;
    var C = [['avgWT', 'th.wt', 0], ['avgTAT', 'th.tat', 0], ['avgRT', 'th.rt', 0], ['utilization', 'stat.util', 1], ['throughput', 'cmp.col.thr', 1], ['contextSwitches', 'cmp.col.cs', 0]];
    var best = C.map(function (c) {
      var vs = keys.map(function (k) { return all[k].stats[c[0]]; }), b = c[2] ? Math.max.apply(null, vs) : Math.min.apply(null, vs);
      return vs.every(function (v) { return Math.abs(v - b) < 1e-9; }) ? null : b;
    });
    tb.innerHTML = '<thead><tr><th class="l">' + t('cmp.col.algo') + '</th>' + C.map(function (c) { return '<th>' + (c[1] === 'th.wt' || c[1] === 'th.tat' || c[1] === 'th.rt' ? t('crit.avg') + ' ' : '') + t(c[1]) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      keys.map(function (k) {
        return '<tr class="clk" data-k="' + k + '" tabindex="0"><td class="l"><b>' + V.esc(App.algoName(k)) + '</b></td>' + C.map(function (c, i) {
          var v = all[k].stats[c[0]]; return '<td class="' + (best[i] != null && Math.abs(v - best[i]) < 1e-9 ? 'best' : '') + '">' + f(v) + (c[0] === 'utilization' ? '%' : '') + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody>';
  }

  /* ---------- compare: quantum sweep chart ---------- */
  function renderSweep() {
    var host = $('qs-chart'); if (!host) return;
    var q = +$('qs-range').value; $('qs-val').textContent = 'q = ' + q;
    if (!App.procs.length) { host.innerHTML = '<div class="empty">' + t('qs.none') + '</div>'; return; }
    var d = S.quantumSweep(App.procs, 20), W = 640, H = 230, L = 38, B = 28, T = 12, R = 12;
    var mx = Math.max.apply(null, d.map(function (p) { return Math.max(p.avgWT, p.avgTAT, p.avgRT); })) || 1, mc = Math.max.apply(null, d.map(function (p) { return p.cs; })) || 1;
    var X = function (i) { return L + i * (W - L - R) / 19; }, Y = function (v) { return H - B - v / mx * (H - B - T); };
    var line = function (key, col) { return '<polyline fill="none" stroke="' + col + '" stroke-width="2.5" points="' + d.map(function (p, i) { return X(i) + ',' + Y(p[key]); }).join(' ') + '"/>'; };
    var bars = d.map(function (p, i) { var h = p.cs / mc * 38; return '<rect x="' + (X(i) - 4) + '" y="' + (H - B - h) + '" width="8" height="' + h + '" fill="rgba(255,208,74,.28)"/>'; }).join('');
    var ticks = d.map(function (p, i) { return (i % 2 === 0 ? '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + p.q + '</text>' : ''); }).join('');
    var p = d[q - 1];
    host.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="qsvg" role="img"><line x1="' + L + '" y1="' + (H - B) + '" x2="' + (W - R) + '" y2="' + (H - B) + '" stroke="#2a6aa6"/><line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (H - B) + '" stroke="#2a6aa6"/>' +
      '<text x="4" y="' + (T + 8) + '">' + V.fmt(mx) + '</text>' + bars + line('avgTAT', '#7cd4ff') + line('avgWT', '#ffd04a') + line('avgRT', '#7fd36a') + ticks +
      '<line x1="' + X(q - 1) + '" y1="' + T + '" x2="' + X(q - 1) + '" y2="' + (H - B) + '" stroke="#eaf3ff" stroke-dasharray="4 4"/></svg>' +
      '<div class="legend"><span><i class="dot" style="background:#ffd04a"></i>WT</span><span><i class="dot" style="background:#7cd4ff"></i>TAT</span><span><i class="dot" style="background:#7fd36a"></i>RT</span><span><i class="dot" style="background:rgba(255,208,74,.5)"></i>' + t('cmp.col.cs') + '</span></div>' +
      '<div class="tip">' + t('qs.at', { q: q, wt: V.fmt(p.avgWT), tat: V.fmt(p.avgTAT), rt: V.fmt(p.avgRT), cs: p.cs }) + '</div>';
  }

  /* ---------- Learn: criteria cards ---------- */
  function renderCrit() {
    var keys = ['cpu', 'thr', 'tat', 'wt', 'rt'], st = App.result ? App.result.stats : null, f = V.fmt;
    $('crit').innerHTML = keys.map(function (k) { return '<button type="button" class="pcbf' + (k === critKey ? ' on' : '') + '" data-k="' + k + '">' + t('crit.' + k) + '</button>'; }).join('');
    var val = !st ? t('crit.none') : { cpu: f(st.utilization) + '%', thr: f(st.throughput) + ' ' + t('calc.thr.u'), tat: f(st.avgTAT), wt: f(st.avgWT), rt: f(st.avgRT) }[critKey];
    $('crit-msg').innerHTML = '<b>' + t('crit.' + critKey) + '</b> — ' + t('crit.' + critKey + '.d') + '<br><code>' + t('crit.' + critKey + '.f') + '</code><br>' + t('crit.live', { a: App.algoName(App.algo) }) + ' <b class="num">' + val + '</b>' +
      (critKey === 'tat' || critKey === 'wt' || critKey === 'rt' ? ' <span class="mut">(' + t('crit.avg') + ')</span>' : '');
  }

  function renderAllExtra() { renderInfo(); renderCalc(); renderMetric(); renderCmp(); renderSweep(); renderCrit(); }

  App.initCalc = function () {
    $('yr').textContent = new Date().getFullYear();
    $('calc-tabs').onclick = function (e) { var b = e.target.closest('[data-k]'); if (b) { calcAlgo = b.dataset.k; renderCalc(); } };
    $('cmp-table').addEventListener('click', function (e) { var r = e.target.closest('tr[data-k]'); if (r) { calcAlgo = r.dataset.k; renderCalc(); App.showTab('sim'); setTimeout(function () { scrollTo('calc'); }, 60); } });
    [].forEach.call(document.querySelectorAll('.member'), function (m) { m.onclick = function () { var o = m.classList.toggle('open'); m.setAttribute('aria-expanded', o); }; });
    $('qs-range').oninput = renderSweep;
    $('mt-seg').onclick = function (e) { var b = e.target.closest('[data-k]'); if (b) { mKey = b.dataset.k; renderMetric(); } };
    $('calc-body').addEventListener('click', function (e) { var r = e.target.closest('tr[data-id]'); if (r) { calcPid = r.dataset.id; renderCalc(); } });
    $('crit').onclick = function (e) { var b = e.target.closest('[data-k]'); if (b) { critKey = b.dataset.k; renderCrit(); } };
    [].forEach.call(document.querySelectorAll('.steps4 li'), function (li) { li.onclick = function () { scrollTo(li.dataset.go); }; });
    App.on('data', renderAllExtra); App.on('lang', renderAllExtra); App.on('sim', renderInfo);
    renderAllExtra();
  };
})(window);
