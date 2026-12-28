/* قسم الدراسات الإسلامية */
(function () {
  var D = window.ISL_DATA; if (!D) return;
  var ISL = {};
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lesson(id) { for (var i = 0; i < D.lessons.length; i++) if (D.lessons[i].id === +id) return D.lessons[i]; return null; }
  function bankOf(id) { return D.bank.filter(function (q) { return q.l === +id; }); }
  function unitLessons(u) { return D.lessons.filter(function (l) { return l.unit === +u; }); }
  var ORD = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع"];
  /* points & progress */
  var KEY = "isl-progress-v1";
  function st() { try { return JSON.parse(localStorage.getItem(KEY)) || { pts: 0, done: {} }; } catch (e) { return { pts: 0, done: {} }; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function addPts(n) { var s = st(); s.pts += n; save(s); var el = $("#islPts"); if (el) el.textContent = s.pts; }
  function markDone(id) { var s = st(); if (!s.done[id]) { s.done[id] = 1; s.pts += 10; save(s); } }
  function progressHtml() {
    var s = st(), d = Object.keys(s.done).length, pct = Math.round(d * 100 / D.lessons.length);
    return '<div class="isl-pts"><b>النقاط: <span id="islPts">' + s.pts + '</span></b><div class="isl-bar"><i style="width:' + pct + '%"></i></div><span>' + d + " / " + D.lessons.length + " دروس</span></div>";
  }
  function srcTag(q) { return '<span class="src ' + q.src + '">' + (q.src === "official" ? (q.a ? "بنك التوجيه الفني" : "بنك التوجيه الفني · بلا إجابة موثقة") : "بنك مدرسة الأصمعي — أ. يعقوب") + "</span>"; }
  function crumb(parts) { return '<p class="crumb no-print"><a href="#home">الرئيسية</a> / <a href="#islamic">الدراسات الإسلامية</a>' + (parts ? " / " + parts : "") + "</p>"; }
  function reveal(root) {
    var els = $$(".reveal", root);
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("vis"); }); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("vis"); io.unobserve(x.target); } }); }, { threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }
  /* timer */
  var tm = { left: 300, run: null };
  function timerHtml() { return '<div class="isl-timer no-print" id="islTimer"><span>المؤقت</span><b id="islT">05:00</b><button data-t="300">5</button><button data-t="600">10</button><button id="islTgo">ابدأ</button></div>'; }
  function fmt(s) { var m = Math.floor(s / 60), x = s % 60; return (m < 10 ? "0" : "") + m + ":" + (x < 10 ? "0" : "") + x; }
  function bindTimer() {
    var b = $("#islT"); if (!b) return; b.textContent = fmt(tm.left);
    $$("#islTimer [data-t]").forEach(function (k) { k.onclick = function () { clearInterval(tm.run); tm.run = null; tm.left = +k.getAttribute("data-t"); b.textContent = fmt(tm.left); $("#islTgo").textContent = "ابدأ"; }; });
    $("#islTgo").onclick = function () {
      if (tm.run) { clearInterval(tm.run); tm.run = null; this.textContent = "ابدأ"; return; }
      var me = this; me.textContent = "إيقاف";
      tm.run = setInterval(function () { tm.left--; var el = $("#islT"); if (el) el.textContent = fmt(Math.max(0, tm.left)); if (tm.left <= 0) { clearInterval(tm.run); tm.run = null; me.textContent = "ابدأ"; tm.left = 300; } }, 1000);
    };
  }
  /* ---------- hub ---------- */
  function hub(app) {
    var nq = D.bank.length, nf = 0; D.lessons.forEach(function (l) { l.blocks.forEach(function (b) { if (b.type === "fig") nf++; }); });
    var s = st();
    var html = crumb("") +
      '<div class="isl"><section class="isl-hero reveal"><div><div class="kick">الدراسات الإسلامية · QI101 (كتاب «التربية الإسلامية») · مرحلة تأسيسية مشتركة · الفصل الدراسي الأول</div><h1>الدراسات الإسلامية</h1><p>دروس الكتاب المقرر بنصوصه وآياته وأحاديثه ورسوماته، مع أسئلة للمراجعة من بنكي التوجيه الفني والمدرسة</p></div><div class="sp"></div>' +
      '<div class="isl-stats"><div class="isl-stat"><b>' + D.units.length + '</b><span>وحدتان</span></div><div class="isl-stat"><b>' + D.lessons.length + '</b><span>درسًا</span></div><div class="isl-stat"><b>' + nq + '</b><span>سؤالًا</span></div><div class="isl-stat"><b>' + nf + '</b><span>رسمًا من الكتاب</span></div></div></section>' +
      progressHtml() +
      '<div class="isl-tools reveal">' +
      '<a href="#islamic/book">عارض كتاب الدراسات الإسلامية كاملاً<small>جميع صفحات كتاب الطالب الرسمي QI101 — 174 صفحة بالغلاف</small></a>' +
      '<a href="#islamic/bank">بنك الأسئلة<small>تصفية حسب الوحدة والدرس والمصدر، وطباعة</small></a>' +
      '<a href="#islamic/ws">أوراق العمل<small>لكل درس مع نموذج الإجابة للمعلم</small></a>' +
      '<a href="#islamic/mm/1">الخرائط الذهنية<small>خريطة لكل وحدة</small></a>' +
      '<a href="#islamic/games">الألعاب والمختبر<small>تحدٍّ ومطابقة وبطاقات</small></a>' +
      '<a href="#islamic/glossary">المصطلحات<small>صناديق المصطلحات من الكتاب</small></a>' +
      '<a href="#islamic/quran-bank">أسئلة القرآن الكريم<small>حفظ وتجويد — بنك التوجيه الفني</small></a></div>' +
      '<div class="isl-units">';
    D.units.forEach(function (u) {
      html += '<div class="isl-unit reveal"><div class="uh"><b>' + esc(u.title) + "</b><div>" + (u.sub ? esc(u.sub) + " · " : "") + "صفحات " + esc(u.pages) + "</div></div><ol>";
      unitLessons(u.id).forEach(function (l, i) {
        html += '<li><span class="no">' + (i + 1) + '</span><div><a href="#islamic/l/' + l.id + '">' + esc(l.title) + '</a><div class="dm">' + esc(l.domain) + " · ص " + esc(l.pages) + "</div></div>" + (s.done[l.id] ? '<span class="done">✓ تم</span>' : "") + "</li>";
      });
      html += "</ol></div>";
    });
    html += "</div></div>";
    app.innerHTML = html; reveal(app);
  }
  /* ---------- lesson ---------- */
  function lessonView(app, id) {
    var L = lesson(id); if (!L) { location.hash = "#islamic"; return; }
    var idx = D.lessons.indexOf(L), prev = D.lessons[idx - 1], next = D.lessons[idx + 1];
    var html = crumb('<a href="#islamic">الدروس</a> / ' + esc(L.title)) + '<div class="isl">' +
      '<header class="isl-lhead reveal"><span class="chip">' + esc(L.domain) + '</span><h1>' + esc(L.title) + '</h1><div class="meta">الوحدة التعلمية ' + (L.unit === 1 ? "الأولى" : "الثانية") + " · الدرس " + ORD[L.n - 1] + " · صفحات الكتاب " + esc(L.pages) + '</div>' +
      '<div class="isl-actions no-print"><button class="isl-btn" id="islBoard">وضع السبورة</button><a class="isl-btn ghost" href="#islamic/ws/' + L.id + '">ورقة عمل</a><a class="isl-btn ghost" href="#islamic/bank/' + L.id + '">أسئلة الدرس</a>' + '<a class="isl-btn ghost" href="#islamic/book/' + L.pdf[0] + '">صفحات الدرس في كتاب الدراسات الإسلامية</a></div></header>';
    if (L.objectives.length) html += '<div class="isl-obj reveal"><h3>محتوى الدرس</h3><ul>' + L.objectives.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ul></div>";
    html += '<article class="isl-body" id="islBody"><div class="bsec cur">';
    var secN = 0;
    L.blocks.forEach(function (b, i) {
      var h = b.html;
      if (b.type === "h3") { secN++; if (i > 0) html += '</div><div class="bsec">'; html += '<h3 class="sec reveal"><span class="n">' + secN + "</span>" + h + "</h3>"; }
      else if (b.type === "h4") html += '<h4 class="reveal">' + h + "</h4>";
      else if (b.type === "important") html += '<div class="isl-imp reveal">' + h + "</div>";
      else if (b.type === "skill") html += '<div class="isl-skill reveal"><b class="t">' + h + "</b></div>";
      else if (b.type === "reflect") html += '<div class="isl-reflect reveal"><b>' + h + '</b><textarea aria-label="إجابتك" placeholder="اكتب إجابتك هنا"></textarea></div>';
      else if (b.type === "fig") html += '<figure class="isl-fig reveal"><img loading="lazy" src="' + esc(b.src) + '" alt="رسم من الكتاب المقرر صفحة ' + b.page + '"><figcaption>من الكتاب المقرر — صفحة ' + b.page + "</figcaption></figure>";
      else if (b.type === "textimg") html += '<figure class="isl-fig reveal" style="margin:8px 0"><img loading="lazy" src="' + esc(b.src) + '" alt="نص من الكتاب المقرر صفحة ' + b.page + '" style="border:0;background:transparent"></figure>';
      else if (b.type === "fn") html += '<div class="isl-fn">' + h + "</div>";
      else html += '<p class="reveal">' + h + "</p>";
    });
    html += "</div></article>";
    // assessment from bank
    var qs = bankOf(L.id);
    html += '<section class="isl-sec"><h2>تقويم الدرس — من بنك الأسئلة</h2><p class="muted">اضغط «إظهار الإجابة» ثم قيّم إجابتك لتحصل على النقاط.</p>';
    qs.slice(0, 12).forEach(function (q, i) { html += qCard(q, i); });
    if (qs.length > 12) html += '<a class="isl-btn em" href="#islamic/bank/' + L.id + '">جميع أسئلة الدرس (' + qs.length + ")</a>";
    html += "</section>";
    if (L.exercises.length) {
      html += '<section class="isl-sec"><h2>أسئلة الكتاب</h2>';
      L.exercises.forEach(function (e) { html += '<div class="isl-card reveal"><b>' + esc(e.q) + "</b><ol style=\"list-style:none;padding:0;margin:6px 0 0\">" + e.items.map(function (t) { return "<li style=\"margin:4px 0\">" + esc(t) + "</li>"; }).join("") + "</ol></div>"; });
      html += "</section>";
    }
    html += '<div class="isl-nav no-print">' + (prev ? '<a class="isl-btn ghost" href="#islamic/l/' + prev.id + '">الدرس السابق: ' + esc(prev.title) + "</a>" : "<span></span>") +
      '<button class="isl-btn em" id="islDone">أنهيت الدرس (+10)</button>' + (next ? '<a class="isl-btn" href="#islamic/l/' + next.id + '">الدرس التالي: ' + esc(next.title) + "</a>" : "<span></span>") + "</div>";
    html += '<div class="isl-bnav"><button class="isl-btn" data-d="1">التالي ◀</button><button class="isl-btn" data-d="-1">▶ السابق</button><button class="isl-btn em" data-x="1">إغلاق السبورة</button></div>';
    html += timerHtml() + "</div>";
    app.innerHTML = html; reveal(app); bindQ(app); bindTimer();
    $("#islDone").onclick = function () { markDone(L.id); this.textContent = "✓ تم تسجيل الدرس"; };
    var secs = $$("#islBody .bsec"), cur = 0;
    function show(k) { cur = Math.max(0, Math.min(secs.length - 1, k)); secs.forEach(function (s, i) { s.classList.toggle("cur", i === cur); }); $$(".reveal", secs[cur]).forEach(function (e) { e.classList.add("vis"); }); window.scrollTo(0, 0); }
    $("#islBoard").onclick = function () { document.documentElement.classList.add("isl-board"); show(0); if (document.documentElement.requestFullscreen) { try { document.documentElement.requestFullscreen().catch(function () {}); } catch (e) {} } };
    $$(".isl-bnav [data-d]").forEach(function (b) { b.onclick = function () { show(cur + (+b.getAttribute("data-d"))); }; });
    $(".isl-bnav [data-x]").onclick = function () { document.documentElement.classList.remove("isl-board"); secs.forEach(function (s) { s.classList.add("cur"); }); if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {}); };
    secs.forEach(function (s) { s.classList.add("cur"); });
  }
  function qCard(q, i) {
    var L = lesson(q.l);
    return '<div class="isl-q reveal"><div class="qt">' + (i + 1) + ". " + esc(q.q) + " " + srcTag(q) + "</div>" +
      '<div class="muted" style="font-size:12px">' + (L ? esc(L.title) + " · " : "") + 'كتاب الدراسات الإسلامية ص ' + q.p + ' · <a href="#islamic/book/' + (q.p + 1) + '">صفحة الكتاب</a></div>' +
      (q.a ? '<div class="ans">' + esc(q.a) + "</div>" : '<div class="ans">لا توجد إجابة موثقة في المصدر لهذا السؤال — <a href="#islamic/book/' + (q.p + 1) + '">افتح صفحة ' + q.p + ' في كتاب الدراسات الإسلامية</a></div>') +
      '<div class="row no-print"><button class="isl-btn ghost" data-a="show">' + (q.a ? "إظهار الإجابة" : "مكان الإجابة في الكتاب") + '</button><button class="isl-btn" data-a="ok">أجبت صحيحًا (+2)</button><button class="isl-btn ghost" data-a="no">أحتاج مراجعة</button></div></div>';
  }
  function bindQ(root) {
    $$(".isl-q", root).forEach(function (c) {
      $$("[data-a]", c).forEach(function (b) {
        b.onclick = function () {
          var a = b.getAttribute("data-a");
          if (a === "show") { c.classList.toggle("open"); b.textContent = c.classList.contains("open") ? "إخفاء الإجابة" : "إظهار الإجابة"; }
          else if (a === "ok") { if (!c.classList.contains("ok")) { c.classList.add("ok", "open"); c.classList.remove("no"); addPts(2); } }
          else { c.classList.add("no", "open"); c.classList.remove("ok"); }
        };
      });
    });
  }
  /* ---------- bank ---------- */
  function bankView(app, lid) {
    var opts = '<option value="">كل الدروس</option>' + D.lessons.map(function (l) { return '<option value="' + l.id + '"' + (+lid === l.id ? " selected" : "") + ">" + esc(l.title) + "</option>"; }).join("");
    app.innerHTML = crumb("بنك الأسئلة") + '<div class="isl"><section class="isl-hero"><div><div class="kick">بنك الأسئلة</div><h1>بنك أسئلة الدراسات الإسلامية</h1><p>المصدر الأول: بنك إدارة التوجيه الفني للتربية الإسلامية (بنك أ. فاطمة الكندري)، والمصدر الثاني: بنك مدرسة الأصمعي الثانوية (أ. يعقوب) بإجاباته. أسئلة التوجيه مجمعة بإجاباتها من البنك نفسه، وكل سؤال مربوط بصفحة كتاب الدراسات الإسلامية</p></div></section>' +
      '<div class="isl-filters no-print"><select id="fU"><option value="">كل الوحدات</option><option value="1">الوحدة الأولى</option><option value="2">الوحدة الثانية</option></select><select id="fL">' + opts + '</select><select id="fS"><option value="">كل المصادر</option><option value="official">بنك التوجيه الفني</option><option value="school">بنك المدرسة</option></select><input id="fQ" type="search" placeholder="ابحث في الأسئلة"><label><input type="checkbox" id="fA"> إظهار الإجابات</label><button class="isl-btn" id="fP">طباعة</button><b id="fN"></b></div><div id="fList"></div></div>';
    function draw() {
      var u = $("#fU").value, l = $("#fL").value, s = $("#fS").value, t = $("#fQ").value.trim();
      var list = D.bank.filter(function (q) { var L = lesson(q.l); return (!u || L.unit === +u) && (!l || q.l === +l) && (!s || q.src === s) && (!t || (q.q + q.a).indexOf(t) >= 0); });
      list.sort(function (a, b) { return a.l - b.l || (a.src === b.src ? 0 : a.src === "official" ? -1 : 1); });
      $("#fN").textContent = list.length + " سؤالًا";
      $("#fList").innerHTML = list.map(qCard).join("");
      if ($("#fA").checked) $$("#fList .isl-q").forEach(function (c) { c.classList.add("open"); });
      $$("#fList .reveal").forEach(function (e) { e.classList.add("vis"); });
      bindQ($("#fList"));
    }
    ["fU", "fL", "fS", "fA"].forEach(function (k) { $("#" + k).onchange = draw; }); $("#fQ").oninput = draw;
    $("#fP").onclick = function () { window.print(); };
    draw();
  }
  function quranBankView(app) {
    var secs = [], seen = {};
    D.quranBank.forEach(function (q) { if (!seen[q.sec]) { seen[q.sec] = 1; secs.push(q.sec); } });
    var answered = D.quranBank.filter(function (q) { return q.a; }).length;
    var h = crumb("أسئلة القرآن الكريم") + '<div class="isl"><section class="isl-hero"><div>'
      + '<div class="kick">بنك إدارة التوجيه الفني للتربية الإسلامية · بنك أ. فاطمة الكندري 2026/2027</div>'
      + '<h1>أسئلة القرآن الكريم: الحفظ والتجويد والفهم</h1>'
      + '<p>تدريبات بنك التوجيه الفني كاملة بإجاباتها من البنك نفسه وحقائقه، ومراجعة أحكام التجويد من مذكرة أ. يعقوب. '
      + 'أُجيب عن ' + answered + ' من ' + D.quranBank.length + ' سؤالاً، وما لم ترد إجابته صراحة في المصدر عُلّم بلا إجابة موثقة.</p></div></section>'
      + '<div class="isl-filters no-print"><button class="isl-btn" onclick="window.print()">طباعة</button><b>' + D.quranBank.length + ' سؤالاً</b></div>';
    secs.forEach(function (sec) {
      h += '<h2 class="section-title">' + esc(sec) + "</h2>";
      D.quranBank.filter(function (q) { return q.sec === sec; }).forEach(function (q, i) {
        h += '<div class="isl-q"><div class="qt">' + (i + 1) + ". " + esc(q.q) + " " + srcTag(q) + "</div>"
          + '<div class="muted" style="font-size:12px">كتاب القرآن الكريم · ص ' + q.p
          + ' · <a href="#book/' + (q.p + 1) + '">صفحة الدرس في كتاب القرآن الكريم</a></div>'
          + (q.a ? '<div class="ans">' + esc(q.a) + "</div>"
                 : '<div class="ans">لا توجد إجابة موثقة في بنك التوجيه الفني لهذا السؤال — أمثلته مصورة في البنك ولم تُستخرج نصًا؛ ارجع إلى كتاب القرآن الكريم صفحة ' + q.p + "</div>")
          + '<div class="row no-print"><button class="isl-btn ghost" data-a="show">إظهار الإجابة</button></div></div>';
      });
    });
    app.innerHTML = h + "</div>";
    bindQ(app);
  }

  /* ---------- عارض كتاب الدراسات الإسلامية كاملاً ---------- */
  var BOOK_COUNT = 174, BOOK_TOC = 10;
  function bookSrc(n) { var s = String(n); while (s.length < 3) s = "0" + s; return "assets/islamic-book/p" + s + ".jpg"; }
  function bookLabel(n) { return n === 1 ? "غلاف الكتاب" : "صفحة الكتاب " + (n - 1); }
  function bookView(app, n) {
    n = parseInt(n, 10); if (!n || n < 1) n = 1; if (n > BOOK_COUNT) n = BOOK_COUNT;
    var jumps = D.lessons.map(function (l) {
      return '<a class="isl-btn ghost" href="#islamic/book/' + l.pdf[0] + '">' + esc(l.title) + " (ص " + esc(l.pages) + ")</a>";
    }).join("");
    app.innerHTML = crumb('<a href="#islamic/book">عارض كتاب الدراسات الإسلامية</a>') +
      '<div class="isl"><section class="isl-hero"><div><div class="kick">الدراسات الإسلامية · QI101 · كتاب الطالب الرسمي كاملاً</div>' +
      '<h1>عارض كتاب الدراسات الإسلامية</h1><p>جميع صفحات الكتاب المقرر (' + BOOK_COUNT + ' صفحة بالغلاف) من مصدره الرسمي، '
      + 'وهو غير كتاب القرآن الكريم الذي له <a href="#book">عارضه الخاص</a>.</p></div></section>' +
      '<div class="isl-filters no-print"><a class="isl-btn ghost" href="#islamic/book/' + Math.max(1, n - 1) + '">السابق</a>' +
      '<b>' + bookLabel(n) + ' · ملف <bdi dir="ltr">' + n + " / " + BOOK_COUNT + '</bdi></b>' +
      '<a class="isl-btn ghost" href="#islamic/book/' + Math.min(BOOK_COUNT, n + 1) + '">التالي</a>' +
      '<input id="islGoPage" type="number" min="1" max="' + BOOK_COUNT + '" value="' + n + '" dir="ltr" aria-label="رقم ملف الصفحة">' +
      '<button class="isl-btn" id="islGoBtn" type="button">انتقل</button>' +
      '<a class="isl-btn ghost" href="#islamic/book/1">الغلاف</a>' +
      '<a class="isl-btn ghost" href="#islamic/book/' + BOOK_TOC + '">المحتويات</a></div>' +
      '<figure class="isl-fig"><img src="' + bookSrc(n) + '" alt="' + bookLabel(n) + ' من كتاب الدراسات الإسلامية QI101"></figure>' +
      '<h2 class="section-title">الانتقال إلى دروس الكتاب</h2><div class="isl-filters">' + jumps + "</div></div>";
    $("#islGoBtn").onclick = function () {
      var v = parseInt($("#islGoPage").value, 10);
      if (v >= 1 && v <= BOOK_COUNT) location.hash = "#islamic/book/" + v;
    };
    $("#islGoPage").onkeydown = function (e) { if (e.key === "Enter") $("#islGoBtn").click(); };
  }

  /* ---------- worksheets ---------- */
  function wsHub(app) {
    var h = crumb("أوراق العمل") + '<div class="isl"><h2 class="section-title">أوراق العمل — ورقة لكل درس مع نموذج الإجابة</h2><div class="isl-grid">';
    D.lessons.forEach(function (l) { h += '<a class="isl-card" style="text-decoration:none;color:inherit" href="#islamic/ws/' + l.id + '"><b style="color:#0d4a44">' + esc(l.title) + '</b><div class="muted">' + esc(l.domain) + " · ص " + esc(l.pages) + "</div></a>"; });
    app.innerHTML = h + "</div></div>";
  }
  function wsView(app, id) {
    var L = lesson(id); if (!L) { location.hash = "#islamic/ws"; return; }
    var qs = bankOf(id), off = qs.filter(function (q) { return q.src === "official" && q.a; }), sch = qs.filter(function (q) { return q.src === "school"; }), opn = qs.filter(function (q) { return q.src === "official" && !q.a; });
    var pick = off.slice(0, 4).concat(opn.slice(0, 2)).concat(sch).slice(0, 8);
    var h = crumb('<a href="#islamic/ws">أوراق العمل</a> / ' + esc(L.title)) + '<div class="isl"><div class="isl-filters no-print"><button class="isl-btn" id="wsK">نموذج الإجابة للمعلم</button><button class="isl-btn em" onclick="window.print()">طباعة</button></div>' +
      '<div class="isl-ws" id="ws"><div class="wh"><img src="assets/img/logo.png" alt="شعار ثانوية سلوى"><div><b>ثانوية سلوى — نظام المسارات</b><div class="muted">التربية الإسلامية · مرحلة تأسيسية مشتركة · الفصل الدراسي الأول</div></div></div>' +
      '<h2 class="amiri" style="color:#0d4a44;margin:4px 0">ورقة عمل: ' + esc(L.title) + '</h2><div class="muted">صفحات الكتاب ' + esc(L.pages) + '</div><div class="fields"><span>الاسم:</span><span>الصف:</span><span>التاريخ:</span></div>';
    pick.forEach(function (q, i) {
      h += '<div class="wq"><b>السؤال ' + ORD[i] + ":</b> " + esc(q.q) + '<div class="lines"></div><div class="lines"></div><div class="key">' + (q.a ? esc(q.a) : "الإجابة من الكتاب المقرر صفحة " + q.p) + "</div></div>";
    });
    h += '<p class="muted" style="font-size:12px;margin-top:14px">ثانوية سلوى - نظام المسارات · المديرة: أ. شريفة عبدالعزيز سعود الصقر · المديرات المساعدات: أ. إيمان عبدالوهاب جاسم عبدالله / أ. معالي عواد حربي الحيص</p></div></div>';
    app.innerHTML = h;
    $("#wsK").onclick = function () { $("#ws").classList.toggle("showkey"); };
  }
  /* ---------- mind maps ---------- */
  function mmView(app, u) {
    u = +u || 1; var U = D.units[u - 1];
    var h = crumb("الخرائط الذهنية") + '<div class="isl"><div class="isl-filters no-print"><a class="isl-btn' + (u === 1 ? "" : " ghost") + '" href="#islamic/mm/1">الوحدة الأولى</a><a class="isl-btn' + (u === 2 ? "" : " ghost") + '" href="#islamic/mm/2">الوحدة الثانية</a><button class="isl-btn em" onclick="window.print()">طباعة</button></div><div class="isl-mm"><div class="root reveal">' + esc(U.title) + (U.sub ? "<br><small style=\"font-size:16px\">" + esc(U.sub) + "</small>" : "") + '</div><div class="br">';
    unitLessons(u).forEach(function (l) {
      var heads = l.blocks.filter(function (b) { return b.type === "h3"; }).map(function (b) { return b.html.replace(/<[^>]+>/g, ""); }).filter(function (t) { return t.length < 70 && !/^تعلمنا/.test(t); }).slice(0, 6);
      h += '<div class="node reveal"><b><a href="#islamic/l/' + l.id + '" style="color:inherit;text-decoration:none">' + esc(l.title) + '</a></b><div class="muted" style="font-size:12px">' + esc(l.domain) + "</div><ul>" + heads.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>";
    });
    app.innerHTML = h + "</div></div></div>"; reveal(app);
  }
  /* ---------- glossary ---------- */
  function allTerms() {
    var t = [];
    D.lessons.forEach(function (l) { l.glossary.forEach(function (g) { t.push({ term: g[0], def: g[1], l: l.id }); }); });
    D.bank.forEach(function (q) { if (q.t === "term" && q.a && q.a.length < 40) t.push({ term: q.a, def: q.q, l: q.l }); });
    var seen = {}; return t.filter(function (x) { var k = x.term + "|" + x.def; if (seen[k]) return false; seen[k] = 1; return true; });
  }
  function glossView(app) {
    var T = allTerms();
    app.innerHTML = crumb("المصطلحات") + '<div class="isl"><h2 class="section-title">المصطلحات — ' + T.length + ' مصطلحًا</h2><div class="isl-filters"><input id="gq" type="search" placeholder="ابحث عن مصطلح"></div><div class="isl-grid" id="gl"></div></div>';
    function draw() { var q = $("#gq").value.trim(); $("#gl").innerHTML = T.filter(function (x) { return !q || (x.term + x.def).indexOf(q) >= 0; }).map(function (x) { var L = lesson(x.l); return '<div class="isl-card"><b class="amiri" style="font-size:20px;color:#0d4a44">' + esc(x.term) + "</b><p style=\"margin:4px 0\">" + esc(x.def) + '</p><div class="muted" style="font-size:12px">' + esc(L ? L.title : "") + "</div></div>"; }).join(""); }
    $("#gq").oninput = draw; draw();
  }
  /* ---------- games & lab ---------- */
  function gamesHub(app) {
    var h = crumb("الألعاب والمختبر") + '<div class="isl"><h2 class="section-title">الألعاب</h2><div class="isl-tools">';
    [["quiz", "تحدي الأسئلة", "اختيار من متعدد من بنك الأسئلة"], ["race", "سباق الدقيقة", "أجب أكبر عدد في 60 ثانية"], ["match", "مطابقة المصطلحات", "صل المصطلح بتعريفه"], ["cards", "بطاقات المراجعة", "اقلب البطاقة لترى الإجابة"]].forEach(function (g) {
      [1, 2].forEach(function (u) { h += '<a href="#islamic/g/' + g[0] + "/" + u + '">' + g[1] + " — الوحدة " + (u === 1 ? "الأولى" : "الثانية") + "<small>" + g[2] + "</small></a>"; });
    });
    h += '</div><h2 class="section-title">مختبر المفاهيم</h2><div class="isl-tools"><a href="#islamic/g/lab/1">مختبر الوحدة الأولى<small>بطاقات المصطلحات المقلوبة</small></a><a href="#islamic/g/lab/2">مختبر الوحدة الثانية<small>بطاقات المصطلحات المقلوبة</small></a></div></div>';
    app.innerHTML = h;
  }
  function unitQA(u) { return D.bank.filter(function (q) { var L = lesson(q.l); return L.unit === +u && q.a && q.a.length < 260; }); }
  function mcqFrom(pool) {
    return shuffle(pool).slice(0, 10).map(function (q) {
      var others = shuffle(pool.filter(function (x) { return x.a !== q.a && x.l === q.l; })).slice(0, 2);
      if (others.length < 2) others = others.concat(shuffle(pool.filter(function (x) { return x.a !== q.a; })).slice(0, 2 - others.length));
      return { q: q, opts: shuffle([q.a].concat(others.map(function (x) { return x.a; }))) };
    });
  }
  function gameView(app, kind, u) {
    u = +u || 1;
    var title = { quiz: "تحدي الأسئلة", race: "سباق الدقيقة", match: "مطابقة المصطلحات", cards: "بطاقات المراجعة", lab: "مختبر المفاهيم" }[kind] || "لعبة";
    var h = crumb('<a href="#islamic/games">الألعاب</a> / ' + title) + '<div class="isl"><section class="isl-hero"><div><div class="kick">الوحدة ' + (u === 1 ? "الأولى" : "الثانية") + "</div><h1>" + title + '</h1></div><div class="sp"></div><div class="isl-stats"><div class="isl-stat"><b id="gS">0</b><span>النتيجة</span></div><div class="isl-stat"><b id="gT">—</b><span>الوقت</span></div></div></section><div id="gB" style="margin-top:14px"></div></div>';
    app.innerHTML = h;
    var B = $("#gB"), score = 0;
    function sc(n) { score += n; $("#gS").textContent = score; if (n > 0) addPts(n); }
    if (kind === "quiz" || kind === "race") {
      var items = mcqFrom(unitQA(u)), k = 0, timer = null, left = 60;
      if (kind === "race") { $("#gT").textContent = left; timer = setInterval(function () { left--; var e = $("#gT"); if (!e) { clearInterval(timer); return; } e.textContent = left; if (left <= 0) { clearInterval(timer); end(); } }, 1000); }
      function end() { B.innerHTML = '<div class="isl-card" style="text-align:center"><h2 class="amiri" style="color:#0d4a44">انتهت اللعبة</h2><p>نتيجتك: <b>' + score + '</b></p><a class="isl-btn" href="#islamic/games">العودة إلى الألعاب</a></div>'; }
      function step() {
        if (k >= items.length) { if (timer) clearInterval(timer); end(); return; }
        var it = items[k];
        B.innerHTML = '<div class="isl-q"><div class="qt">' + (k + 1) + " / " + items.length + " — " + esc(it.q.q) + " " + srcTag(it.q) + '</div><div class="isl-opts">' + it.opts.map(function (o, i) { return '<button data-i="' + i + '">' + esc(o) + "</button>"; }).join("") + "</div></div>";
        $$(".isl-opts button", B).forEach(function (b) {
          b.onclick = function () {
            var ok = it.opts[+b.getAttribute("data-i")] === it.q.a;
            $$(".isl-opts button", B).forEach(function (x) { x.disabled = true; if (it.opts[+x.getAttribute("data-i")] === it.q.a) x.classList.add("right"); });
            if (!ok) b.classList.add("wrong"); else sc(5);
            setTimeout(function () { k++; step(); }, kind === "race" ? 700 : 1400);
          };
        });
      }
      step();
    } else if (kind === "match") {
      var T = allTerms().filter(function (x) { return lesson(x.l).unit === u && x.def.length < 200; }), set = shuffle(T).slice(0, 6), sel = null, done = 0;
      if (!set.length) { B.innerHTML = '<p class="muted">لا توجد مصطلحات كافية في هذه الوحدة.</p>'; return; }
      var rights = shuffle(set);
      B.innerHTML = '<p class="muted">اختر المصطلح ثم اختر تعريفه.</p><div class="isl-match"><div style="display:grid;gap:8px">' + set.map(function (x, i) { return '<button data-t="' + i + '" class="amiri" style="font-size:18px;font-weight:700">' + esc(x.term) + "</button>"; }).join("") + '</div><div style="display:grid;gap:8px">' + rights.map(function (x) { return '<button data-d="' + set.indexOf(x) + '">' + esc(x.def) + "</button>"; }).join("") + "</div></div>";
      $$("[data-t]", B).forEach(function (b) { b.onclick = function () { if (b.classList.contains("done")) return; $$("[data-t]", B).forEach(function (x) { x.classList.remove("sel"); }); b.classList.add("sel"); sel = b; }; });
      $$("[data-d]", B).forEach(function (b) { b.onclick = function () { if (!sel || b.classList.contains("done")) return; if (sel.getAttribute("data-t") === b.getAttribute("data-d")) { sel.classList.add("done"); b.classList.add("done"); sel.classList.remove("sel"); sel = null; sc(5); done++; if (done === set.length) B.insertAdjacentHTML("beforeend", '<div class="isl-imp" style="margin-top:12px">أحسنت! أكملت المطابقة.</div>'); } else { b.classList.add("wrong"); setTimeout(function () { b.classList.remove("wrong"); }, 600); } }; });
    } else {
      var src = kind === "lab" ? allTerms().filter(function (x) { return lesson(x.l).unit === u; }).map(function (x) { return { f: x.term, b: x.def }; }) : shuffle(unitQA(u)).slice(0, 12).map(function (q) { return { f: q.q, b: q.a }; });
      B.innerHTML = '<p class="muted">اضغط البطاقة لقلبها.</p><div class="isl-grid">' + src.map(function (c) { return '<div class="isl-flip"><div class="in"><div class="f"' + (kind === "lab" ? "" : ' style="font-size:16px;font-family:Tajawal,sans-serif"') + ">" + esc(c.f) + '</div><div class="b">' + esc(c.b) + "</div></div></div>"; }).join("") + "</div>";
      $$(".isl-flip", B).forEach(function (f) { f.onclick = function () { if (!f.classList.contains("on") && !f.getAttribute("data-s")) { f.setAttribute("data-s", 1); sc(1); } f.classList.toggle("on"); }; });
      $$(".isl-flip", B).forEach(function (f) { var bh = $(".b", f), fh = $(".f", f); var h2 = Math.max(150, Math.ceil(Math.max(bh.textContent.length, fh.textContent.length) / 32) * 26 + 40); f.style.minHeight = h2 + "px"; $(".in", f).style.minHeight = h2 + "px"; });
    }
  }
  ISL.render = function (app) {
    document.documentElement.classList.remove("isl-board");
    var p = location.hash.replace(/^#/, "").split("/");
    if (p[1] === "book") bookView(app, p[2]);
    else if (p[1] === "l") lessonView(app, p[2]);
    else if (p[1] === "bank") bankView(app, p[2]);
    else if (p[1] === "quran-bank") quranBankView(app);
    else if (p[1] === "ws" && p[2]) wsView(app, p[2]);
    else if (p[1] === "ws") wsHub(app);
    else if (p[1] === "mm") mmView(app, p[2]);
    else if (p[1] === "glossary") glossView(app);
    else if (p[1] === "games") gamesHub(app);
    else if (p[1] === "g") gameView(app, p[2], p[3]);
    else hub(app);
  };
  ISL.homeCard = function (app) {
    app.insertAdjacentHTML("afterbegin", '<a class="isl-home-card" href="#islamic"><div><b>الدراسات الإسلامية</b><br><span>' + D.lessons.length + " درسًا من كتاب الدراسات الإسلامية · الكتاب كاملاً بالعارض · بنك أسئلة · أوراق عمل · ألعاب</span></div><span class=\"go\">ادخل القسم</span></a>");
  };
  window.ISL = ISL;
})();
