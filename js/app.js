/* محراب التلاوة — تطبيق الموقع (بلا fetch) */
(function () {
  "use strict";
  var S = window.SITE;
  var app = document.getElementById("app");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(t) {
    return String(t == null ? "" : t)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function num(n) { return String(n); }
  function pad(n, w) {
    var s = String(n);
    while (s.length < w) s = "0" + s;
    return s;
  }
  function shuffle(arr) {
    var a = arr.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) {
      j = Math.floor(Math.random() * (i + 1));
      t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function iconPlay() {
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M9 6.5v11l9-5.5-9-5.5z"/></svg>';
  }
  function iconPause() {
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="7" y="6" width="3.5" height="12" rx="1"/><rect x="13.5" y="6" width="3.5" height="12" rx="1"/></svg>';
  }

  var HK = "quran_g10_hifz";
  function hifzMap() {
    try { return JSON.parse(localStorage.getItem(HK) || "{}") || {}; }
    catch (e) { return {}; }
  }
  function setHifz(id, val) {
    var m = hifzMap();
    if (val) m[id] = true; else delete m[id];
    localStorage.setItem(HK, JSON.stringify(m));
  }
  function groupDone(g) {
    var m = hifzMap(), n = 0, a;
    for (a = g.fromAyah; a <= g.toAyah; a++) if (m[g.surah + ":" + a]) n++;
    return n;
  }
  function verseById(id) {
    var i;
    for (i = 0; i < S.verses.length; i++) if (S.verses[i].id === id) return S.verses[i];
    return null;
  }
  function lessonById(id) {
    var i;
    for (i = 0; i < S.lessons.length; i++) if (S.lessons[i].id === +id) return S.lessons[i];
    return null;
  }
  function groupById(id) {
    var i;
    for (i = 0; i < S.groups.length; i++) if (S.groups[i].id === id) return S.groups[i];
    return null;
  }
  function versesOf(g) {
    return S.verses.filter(function (v) {
      return v.surah === g.surah && v.ayah >= g.fromAyah && v.ayah <= g.toAyah;
    });
  }
  function quotedBlock(key, ref) {
    var t = S.quoted[key] || "";
    var parts = key.split(":");
    return '<div class="callout gold"><div class="ayah-text">' + esc(t) +
      ' <span class="num">﴿' + num(parts[1]) + '﴾</span></div>' +
      (ref ? '<div class="muted center">' + esc(ref) + '</div>' : "") + "</div>";
  }

  function setNav(view) {
    $$("#nav a").forEach(function (a) {
      var key = a.getAttribute("data-nav");
      var on = (key === view) || (view === "lesson" && key === "lessons") ||
        (view === "unit" && key === "lessons") || (view === "game" && key === "games") ||
        (view === "worksheet" && key === "worksheets");
      a.classList.toggle("on", !!on);
    });
  }

  function parseHash() {
    var h = (location.hash || "#home").replace(/^#/, "");
    if (!h) h = "home";
    var p = h.split("/");
    return { view: p[0], a: p[1] || "", b: p[2] || "" };
  }

  /* ---------- HOME ---------- */
  var homeAudio = null;
  var homeRate = 1;
  function renderHome() {
    var cards = S.groups.map(function (g) {
      var d = groupDone(g), pct = Math.round(d * 100 / g.count);
      return '<div class="surah-row" data-go="#hifz/' + g.id + '">' +
        '<span class="nm">' + esc(g.name) + "</span>" +
        '<span class="meta">الآيات <bdi dir=ltr>' + num(g.fromAyah) + "-" + num(g.toAyah) +
        "</bdi> · <bdi dir=ltr>" + num(d) + " / " + num(g.count) + "</bdi></span>" +
        '<div class="bar"><span style="width:' + pct + '%"></span></div></div>';
    }).join("");
    var pills = S.tajweed.filter(function (t) {
      return ["istiadha", "lamat", "madd", "ranks"].indexOf(t.id) >= 0;
    }).map(function (t) {
      return '<a href="#lesson/' + t.lesson + '">' + esc(t.title) + "</a>";
    }).join("");
    var games = S.games.map(function (g) {
      return '<a class="g" href="#game/' + g.id + '"><img src="' + g.img + '" alt=""><i>' + esc(g.title) + "</i></a>";
    }).join("");
    var waves = "";
    for (var i = 0; i < 20; i++) waves += '<i style="height:' + (7 + ((i * 11) % 20)) + 'px"></i>';
    var modes = S.rates.map(function (r, i) {
      return '<button type="button" data-rate="' + r.rate + '" class="' + (r.id === "tadweer" ? "on" : "") + '">' + esc(r.name) + "</button>";
    }).join("");

    app.innerHTML =
      '<div class="home-grid">' +
        '<div class="col-stack">' +
          '<section class="card"><h3>تتبّع الحفظ</h3><div class="track">' + cards + "</div></section>" +
          '<section class="card"><h3>قواعد التجويد</h3><div class="badges">' + pills + "</div></section>" +
          '<section class="card" style="flex:1"><h3>ألعاب مصورة</h3><div class="games">' + games + "</div></section>" +
        "</div>" +
        '<section class="mihrab"><div class="arch"><div class="arch-frame">' +
          '<img src="assets/img/quran_hero.jpg" alt="محراب ومصحف مغلق">' +
          '<div class="arch-cap"><div class="kicker">محراب التلاوة</div>' +
          " <h1>مادة القرآن الكريم</h1>" +
          "<p>علوم القرآن والتجويد والحفظ — من الكتاب المقرر، ويعمل دون اتصال بعد أول فتح</p></div>" +
          '<div class="audio-bar">' +
            '<button type="button" class="play-btn" id="homePlay" aria-label="تشغيل">' + iconPlay() + "</button>" +
            "<div><div style=\"font-size:12px;color:#e8d7a3;margin-bottom:4px\">مراتب القراءة — تلاوة الشيخ الحصري</div>" +
            '<div class="wave" id="homeWave">' + waves + "</div></div>" +
            '<div class="modes" id="homeModes">' + modes + "</div>" +
          "</div></div></div></section>" +
        '<aside class="card">' +
          " <h3>عارض كتاب القرآن الكريم — من صفحات المقرر</h3>" +
          '<div class="book-spread">' +
            '<img src="assets/img/quran_cover.jpg" alt="غلاف الكتاب">' +
            '<div class="spine"></div>' +
            '<img src="assets/img/quran_toc.jpg" alt="محتويات الكتاب">' +
          "</div>" +
          '<div class="tools">' +
            '<a href="#lessons">شرح الدرس</a>' +
            '<a href="#hifz">محاكاة التلاوة</a>' +
            '<a href="#games">اختبار قصير</a>' +
            '<a href="#worksheets">ورقة عمل للطباعة</a>' +
            '<a href="#islamic/book">عارض كتاب الدراسات الإسلامية كاملاً</a>' +
          "</div>" +
        "</aside></div>";

    $$(".surah-row", app).forEach(function (el) {
      el.addEventListener("click", function () { location.hash = el.getAttribute("data-go"); });
    });
    homeRate = 1;
    if (homeAudio) { try { homeAudio.pause(); } catch (e) {} }
    homeAudio = new Audio("assets/audio/003026.mp3");
    homeAudio.preload = "auto";
    homeAudio.playbackRate = homeRate;
    var playBtn = $("#homePlay");
    var wave = $("#homeWave");
    playBtn.addEventListener("click", function () {
      if (homeAudio.paused) {
        homeAudio.playbackRate = homeRate;
        homeAudio.play().then(function () {
          playBtn.innerHTML = iconPause();
          wave.classList.add("playing");
        }).catch(function () {});
      } else {
        homeAudio.pause();
        playBtn.innerHTML = iconPlay();
        wave.classList.remove("playing");
      }
    });
    homeAudio.addEventListener("ended", function () {
      playBtn.innerHTML = iconPlay();
      wave.classList.remove("playing");
    });
    $$("#homeModes button").forEach(function (b) {
      b.addEventListener("click", function () {
        $$("#homeModes button").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        homeRate = parseFloat(b.getAttribute("data-rate"));
        homeAudio.playbackRate = homeRate;
      });
    });
  }

  /* ---------- LESSONS ---------- */
  function renderLessons() {
    var html = '<p class="crumb"><a href="#home">الرئيسية</a> / شرح الدروس</p><h2 class="section-title">دروس الكتاب — ' + S.lessons.length + ' درساً في أربع وحدات</h2><div class="units">';
    S.units.forEach(function (u) {
      html += '<div class="card unit-card"><div class="uh" style="background:linear-gradient(135deg,' + u.color + ',#0d4a44)">' +
        "<b>" + esc(u.title) + "</b><div style=\"font-size:12px;opacity:.9\">صفحات <bdi dir=\"ltr\">" + esc(u.pages) + "</bdi></div></div><ul class=\"lesson-list\">";
      u.lessons.forEach(function (id) {
        var L = lessonById(id);
        html += "<li><a href=\"#lesson/" + id + "\">الدرس " + num(L.number) + ": " + esc(L.title) +
          "</a><div class=\"muted\">" + esc(L.domain) + " · ص " + esc(L.pages) + "</div></li>";
      });
      html += "</ul></div>";
    });
    html += "</div>";
    app.innerHTML = html;
  }

  function renderBlock(b) {
    if (b.type === "heading") return "<h3 class=\"section-title\" style=\"font-size:22px\">" + esc(b.text) + "</h3>";
    if (b.type === "h4") return "<h4 style=\"color:var(--em);margin:10px 0 6px\">" + esc(b.text) + "</h4>";
    if (b.type === "p") return "<p>" + esc(b.text) + "</p>";
    if (b.type === "list") return "<ul>" + b.items.map(function (it) { return "<li>" + esc(it) + "</li>"; }).join("") + "</ul>";
    if (b.type === "callout") return '<div class="callout">' + esc(b.text) + "</div>";
    if (b.type === "quote") return quotedBlock(b.key, b.ref);
    if (b.type === "img") return '<figure class="mt"><img src="' + esc(b.src) + '" alt="' + esc(b.caption || "") + '" style="border-radius:10px;border:1px solid var(--line);margin:0 auto"><figcaption class="muted center">' + esc(b.caption || "") + "</figcaption></figure>";
    if (b.type === "crop") {
      var g = groupById(b.group);
      return '<div class="ayah-panel"><img src="' + g.crop + '" alt="لوحة الآيات من الكتاب المقرر"></div>' +
        '<div class="btn-row"><a class="btn" href="#hifz/' + g.id + '">محاكاة التلاوة والحفظ</a>' +
        '<a class="btn ghost" href="#book/' + (g.mushafPage + 1) + '">صفحة كتاب القرآن الكريم</a></div>';
    }
    if (b.type === "vocab") {
      var rows = b.rows.map(function (r) {
        return "<tr><td>" + esc(r[0]) + "</td><td>" + esc(r[1]) + "</td></tr>";
      }).join("");
      return '<table class="vocab"><thead><tr><th>المفردات</th><th>معناها</th></tr></thead><tbody>' + rows + "</tbody></table>";
    }
    if (b.type === "letters") {
      return '<div class="letters">' + b.items.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</div>";
    }
    if (b.type === "poem") {
      return '<div class="callout gold" style="font-family:Amiri,serif;font-size:20px;line-height:2.2;text-align:center">' +
        b.lines.map(function (ln) { return "<div>" + esc(ln) + "</div>"; }).join("") + "</div>";
    }
    return "";
  }

  function renderExercises(list, keyPrefix) {
    var html = '<div class="card"><h3>التقويم</h3>';
    list.forEach(function (ex, i) {
      var id = keyPrefix + "-" + i;
      html += '<div class="ex" data-ex="' + id + '"><h4>' + esc(ex.heading) + "</h4>";
      if (ex.prompt) html += "<p>" + esc(ex.prompt) + "</p>";
      if (ex.type === "mcq_group") {
        ex.items.forEach(function (it, j) {
          html += "<p><b>" + esc(it.q) + "</b></p>";
          shuffle(it.options).forEach(function (op) {
            html += '<label class="choice"><input type="radio" name="' + id + "-" + j + '" value="' + esc(op) + '"> ' + esc(op) + "</label>";
          });
        });
        html += '<button type="button" class="btn mt" data-check="mcq_group">تحقّق من الإجابة</button><div class="feedback"></div>';
      } else if (ex.type === "mcq") {
        shuffle(ex.options).forEach(function (op) {
          html += '<label class="choice"><input type="radio" name="' + id + '" value="' + esc(op) + '"> ' + esc(op) + "</label>";
        });
        html += '<button type="button" class="btn mt" data-check="mcq">تحقّق من الإجابة</button><div class="feedback"></div>';
      } else if (ex.type === "tf") {
        ex.items.forEach(function (it, j) {
          html += "<p><b>" + esc(it.q) + "</b></p>";
          html += '<label class="choice"><input type="radio" name="' + id + "-" + j + '" value="1"> صحيحة (✓)</label>';
          html += '<label class="choice"><input type="radio" name="' + id + "-" + j + '" value="0"> غير صحيحة (×)</label>';
        });
        html += '<button type="button" class="btn mt" data-check="tf">تحقّق من الإجابة</button><div class="feedback"></div>';
      } else if (ex.type === "match") {
        var rights = shuffle(ex.pairs.map(function (p) { return p.right; }));
        ex.pairs.forEach(function (p, j) {
          html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center;margin:6px 0"><div><b>' +
            esc(p.left) + '</b></div><select data-left="' + esc(p.left) + '"><option value="">— اختَر —</option>' +
            rights.map(function (r) { return '<option value="' + esc(r) + '">' + esc(r) + "</option>"; }).join("") +
            "</select></div>";
        });
        html += '<button type="button" class="btn mt" data-check="match">تحقّق من الإجابة</button><div class="feedback"></div>';
      } else if (ex.type === "complete" || ex.type === "classify") {
        var items = ex.pairs || ex.items;
        items.forEach(function (it, j) {
          var label = it.blank || (it.word + (it.letter ? " — " + it.letter : ""));
          html += '<p>' + esc(label) + ' <input data-complete="' + j + '" style="border:0;border-bottom:1px solid var(--em);background:transparent;min-width:160px;padding:4px"></p>';
        });
        html += '<button type="button" class="btn mt" data-check="complete">تحقّق من الإجابة</button><div class="feedback"></div>';
      } else {
        html += '<textarea rows="3" style="width:100%;padding:8px;border:1px solid var(--line);border-radius:8px;background:#fff"></textarea>';
        html += '<button type="button" class="btn mt" data-check="short">اعرض الإجابة النموذجية</button><div class="feedback"></div>';
      }
      html += "</div>";
    });
    html += "</div>";
    return html;
  }

  function bindExercises(root, list) {
    $$(".ex", root).forEach(function (box, i) {
      var ex = list[i];
      var btn = $("[data-check]", box);
      if (!btn) return;
      btn.addEventListener("click", function () {
        var fb = $(".feedback", box);
        var typ = btn.getAttribute("data-check");
        var ok = 0, total = 0;
        if (typ === "mcq") {
          total = 1;
          var sel = $("input:checked", box);
          ok = sel && sel.value === ex.answer ? 1 : 0;
          $$(".choice", box).forEach(function (c) {
            var inp = $("input", c);
            c.classList.remove("correct", "wrong");
            if (inp.value === ex.answer) c.classList.add("correct");
            else if (inp.checked) c.classList.add("wrong");
          });
        } else if (typ === "mcq_group") {
          ex.items.forEach(function (it, j) {
            total++;
            var sel = $("input[name$='-" + j + "']:checked", box);
            if (sel && sel.value === it.answer) ok++;
            $$("input[name$='-" + j + "']", box).forEach(function (inp) {
              var c = inp.closest(".choice");
              c.classList.remove("correct", "wrong");
              if (inp.value === it.answer) c.classList.add("correct");
              else if (inp.checked) c.classList.add("wrong");
            });
          });
        } else if (typ === "tf") {
          ex.items.forEach(function (it, j) {
            total++;
            var sel = $("input[name$='-" + j + "']:checked", box);
            var want = it.answer ? "1" : "0";
            if (sel && sel.value === want) ok++;
            $$("input[name$='-" + j + "']", box).forEach(function (inp) {
              var c = inp.closest(".choice");
              c.classList.remove("correct", "wrong");
              if (inp.value === want) c.classList.add("correct");
              else if (inp.checked) c.classList.add("wrong");
            });
          });
        } else if (typ === "match") {
          ex.pairs.forEach(function (p) {
            total++;
            var sel = $("select[data-left='" + p.left.replace(/'/g, "\\'") + "']", box) ||
              $$("select", box).filter(function (s) { return s.getAttribute("data-left") === p.left; })[0];
            if (sel && sel.value === p.right) ok++;
            if (sel) sel.style.background = (sel.value === p.right) ? "#d8f0e3" : "#f8d8d8";
          });
        } else if (typ === "complete") {
          var items = ex.pairs || ex.items;
          $$("[data-complete]", box).forEach(function (inp) {
            total++;
            var it = items[+inp.getAttribute("data-complete")];
            var want = it.answer || it.kind;
            var got = (inp.value || "").replace(/\s+/g, " ").trim();
            var hit = got && want && (got === want || want.indexOf(got) >= 0 || got.indexOf(want) >= 0);
            if (hit) ok++;
            inp.style.background = hit ? "#d8f0e3" : "#f8d8d8";
            if (!hit) inp.value = (inp.value ? inp.value + " ← " : "") + want;
          });
        } else {
          fb.className = "feedback ok";
          fb.textContent = "الإجابة النموذجية: " + ex.model;
          return;
        }
        fb.className = "feedback " + (ok === total ? "ok" : "bad");
        fb.textContent = "النتيجة: " + num(ok) + " / " + num(total);
      });
    });
  }

  function renderLesson(id) {
    var L = lessonById(id);
    if (!L) { location.hash = "#lessons"; return; }
    var unit = S.units.filter(function (u) { return u.id === L.unit; })[0];
    var html = '<p class="crumb"><a href="#home">الرئيسية</a> / <a href="#lessons">الدروس</a> / ' +
      esc(unit.title) + "</p>";
    html += '<div class="card"><div class="banner-row"><span class="tag">الدرس ' + num(L.number) + "</span>" +
      '<span class="tag gold">' + esc(L.domain) + "</span>" +
      '<span class="tag">ص <bdi dir=ltr>' + esc(L.pages) + "</bdi></span></div>" +
      '<h2 class="section-title" style="margin-top:4px">' + esc(L.title) + "</h2>";
    html += '<div class="prose">';
    (L.blocks || []).forEach(function (b) { html += renderBlock(b); });
    html += "</div></div>";
    html += renderExercises(L.exercises || [], "L" + L.id);
    var prev = lessonById(L.id - 1), next = lessonById(L.id + 1);
    html += '<div class="btn-row">';
    if (prev) html += '<a class="btn ghost" href="#lesson/' + prev.id + '">الدرس السابق: ' + esc(prev.title) + "</a>";
    if (next) html += '<a class="btn" href="#lesson/' + next.id + '">الدرس التالي: ' + esc(next.title) + "</a>";
    html += '<a class="btn gold" href="#book/' + L.pdfFrom + '">عرض صفحات كتاب القرآن الكريم</a></div>';
    app.innerHTML = html;
    bindExercises(app, L.exercises || []);
  }

  function renderTajweed() {
    var html = '<p class="crumb"><a href="#home">الرئيسية</a> / التجويد</p><h2 class="section-title">قواعد التجويد في الكتاب</h2><div class="units">';
    S.tajweed.forEach(function (t) {
      var L = lessonById(t.lesson);
      html += '<a class="card" href="#lesson/' + t.lesson + '" style="text-decoration:none;color:inherit"><h3>' +
        esc(t.title) + "</h3><p class=\"muted\">الدرس " + num(L.number) + ": " + esc(L.title) + "</p>";
      if (t.letters && t.letters.length) {
        html += '<div class="letters">' + t.letters.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</div>";
      }
      html += "</a>";
    });
    html += "</div>";
    app.innerHTML = html;
  }

  /* ---------- HIFZ PLAYER ---------- */
  var ply = { audio: null, list: [], i: 0, rate: 1, loop: false, hide: false, group: null };

  function stopPly() {
    if (ply.audio) { try { ply.audio.pause(); } catch (e) {} ply.audio = null; }
  }
  function updatePlyUI() {
    var v = ply.list[ply.i];
    if (!v) return;
    var textEl = $("#plyText");
    var cropWrap = $("#plyCrop");
    var meta = $("#plyMeta");
    var btns = $$("#plyAyahs button");
    if (meta) meta.innerHTML = esc(ply.group.name) + " — الآية <bdi dir=\"ltr\">" + num(v.ayah) + "</bdi>";
    if (textEl) {
      textEl.innerHTML = esc(v.text) + ' <span class="num">﴿' + num(v.ayah) + "﴾</span>";
      textEl.classList.toggle("hidden-verse", ply.hide);
    }
    if (cropWrap) cropWrap.classList.toggle("hidden-verse", ply.hide);
    btns.forEach(function (b, i) { b.classList.toggle("on", i === ply.i); });
    var mem = hifzMap()[v.id];
    var mb = $("#plyMem");
    if (mb) mb.textContent = mem ? "هذه الآية محفوظة ✓" : "علّم الآية محفوظة";
    if (mb) mb.classList.toggle("ok", !!mem);
    var pb = $("#plyPlay");
    if (pb && ply.audio) pb.innerHTML = ply.audio.paused ? iconPlay() : iconPause();
  }
  function playIndex(i) {
    if (i < 0 || i >= ply.list.length) return;
    ply.i = i;
    var v = ply.list[i];
    stopPly();
    ply.audio = new Audio(v.audio);
    ply.audio.preload = "auto";
    ply.audio.playbackRate = ply.rate;
    ply.audio.addEventListener("ended", function () {
      if (ply.loop) { ply.audio.currentTime = 0; ply.audio.playbackRate = ply.rate; ply.audio.play(); }
      else if (ply.i < ply.list.length - 1) playIndex(ply.i + 1);
      else updatePlyUI();
    });
    ply.audio.play().catch(function () {});
    updatePlyUI();
  }

  function renderHifz(gid) {
    var g = groupById(gid) || S.groups[0];
    var list = versesOf(g);
    ply.group = g; ply.list = list; ply.i = 0; ply.loop = false; ply.hide = false;
    if (!ply.rate) ply.rate = 1;
    var tabs = S.groups.map(function (x) {
      var d = groupDone(x);
      return '<a class="btn ' + (x.id === g.id ? "" : "ghost") + '" href="#hifz/' + x.id + '">' +
        esc(x.name) + " <span class=\"num\">" + num(d) + "/" + num(x.count) + "</span></a>";
    }).join("");
    var modes = S.rates.map(function (r) {
      return '<button type="button" class="btn ' + (r.rate === ply.rate ? "gold" : "ghost") + '" data-rate="' + r.rate + '">' +
        esc(r.name) + " <span class=\"num\">" + r.rate + "x</span></button>";
    }).join("");
    var ayahBtns = list.map(function (v, i) {
      var mem = hifzMap()[v.id] ? " mem" : "";
      return '<button type="button" class="' + (i === 0 ? "on" : "") + mem + '" data-i="' + i + '">' + num(v.ayah) + "</button>";
    }).join("");
    app.innerHTML =
      '<p class="crumb"><a href="#home">الرئيسية</a> / محاكاة التلاوة والحفظ</p>' +
      '<h2 class="section-title">محاكاة التلاوة والحفظ</h2>' +
      '<div class="btn-row" style="margin-bottom:12px">' + tabs + "</div>" +
      '<div class="player">' +
        "<h3 id=\"plyMeta\"></h3>" +
        (g.crop ? '<div id="plyCrop" class="ayah-panel"><img src="' + g.crop + '" alt="لوحة الآيات من الكتاب المقرر"></div>' : '<div id="plyCrop"><p style="color:#f3e6c4;margin:6px 0 10px">' + esc(g.note || "") + '</p></div>') +
        '<div class="verse-now ayah-text" id="plyText"></div>' +
        "<p class=\"muted\">التلاوة: " + esc(S.meta.reciter) + " — ملفات صوتية محفوظة في الموقع</p>" +
        '<div class="controls">' +
          '<button type="button" class="play-btn" id="plyPlay">' + iconPlay() + "</button>" +
          '<button type="button" class="btn ghost" id="plyPrev">الآية السابقة</button>' +
          '<button type="button" class="btn ghost" id="plyNext">الآية التالية</button>' +
          '<button type="button" class="btn ghost" id="plyLoop">تكرار الآية</button>' +
          '<button type="button" class="btn ghost" id="plyHide">إخفاء الآية للاختبار</button>' +
          '<button type="button" class="btn" id="plyMem">علّم الآية محفوظة</button>' +
        "</div>" +
        '<div class="mt"><div class="muted">مراتب القراءة</div><div class="btn-row" id="plyRates">' + modes + "</div></div>" +
        '<div class="ayah-list" id="plyAyahs">' + ayahBtns + "</div>" +
      "</div>" +
      '<p class="muted">يمكنك تتبع الحفظ لكل آية، ويُحفظ التقدم على هذا الجهاز.</p>';
    updatePlyUI();
    $("#plyPlay").addEventListener("click", function () {
      if (!ply.audio) { playIndex(ply.i); return; }
      if (ply.audio.paused) { ply.audio.playbackRate = ply.rate; ply.audio.play(); }
      else ply.audio.pause();
      updatePlyUI();
    });
    $("#plyPrev").addEventListener("click", function () { playIndex(Math.max(0, ply.i - 1)); });
    $("#plyNext").addEventListener("click", function () { playIndex(Math.min(ply.list.length - 1, ply.i + 1)); });
    $("#plyLoop").addEventListener("click", function () {
      ply.loop = !ply.loop;
      $("#plyLoop").classList.toggle("gold", ply.loop);
      $("#plyLoop").textContent = ply.loop ? "التكرار يعمل" : "تكرار الآية";
    });
    $("#plyHide").addEventListener("click", function () {
      ply.hide = !ply.hide;
      $("#plyHide").classList.toggle("gold", ply.hide);
      $("#plyHide").textContent = ply.hide ? "أظهر الآية" : "إخفاء الآية للاختبار";
      updatePlyUI();
    });
    $("#plyMem").addEventListener("click", function () {
      var v = ply.list[ply.i];
      setHifz(v.id, !hifzMap()[v.id]);
      $$("#plyAyahs button")[ply.i].classList.toggle("mem", !!hifzMap()[v.id]);
      updatePlyUI();
    });
    $$("#plyRates [data-rate]").forEach(function (b) {
      b.addEventListener("click", function () {
        ply.rate = parseFloat(b.getAttribute("data-rate"));
        if (ply.audio) ply.audio.playbackRate = ply.rate;
        $$("#plyRates [data-rate]").forEach(function (x) {
          x.classList.toggle("gold", parseFloat(x.getAttribute("data-rate")) === ply.rate);
          x.classList.toggle("ghost", parseFloat(x.getAttribute("data-rate")) !== ply.rate);
        });
      });
    });
    $$("#plyAyahs button").forEach(function (b) {
      b.addEventListener("click", function () { playIndex(+b.getAttribute("data-i")); });
    });
  }

  /* ---------- GAMES ---------- */
  function renderGamesHub() {
    var html = '<p class="crumb"><a href="#home">الرئيسية</a> / الألعاب</p><h2 class="section-title">ألعاب مصورة</h2><div class="games-hub">';
    S.games.forEach(function (g) {
      html += '<a class="g" href="#game/' + g.id + '"><img src="' + g.img + '" alt=""><i>' + esc(g.title) + "</i></a>";
    });
    html += "</div>";
    app.innerHTML = html;
  }

  function scoreBox(ok, total) {
    return '<div class="score-board">النتيجة: <bdi dir=ltr>' + num(ok) + " / " + num(total) + "</bdi></div>";
  }

  function renderGame(id) {
    var g = S.games.filter(function (x) { return x.id === +id; })[0];
    if (!g) { location.hash = "#games"; return; }
    app.innerHTML = '<p class="crumb"><a href="#home">الرئيسية</a> / <a href="#games">الألعاب</a> / ' + esc(g.title) + "</p>" +
      '<div class="game-wrap"><div class="card"><div class="game-hero"><img src="' + g.img + '" alt=""><div><h2 class="section-title" style="margin:0">' +
      esc(g.title) + "</h2><p class=\"muted\">" + esc(g.blurb) + "</p></div></div><div id=\"gameBody\"></div></div></div>";
    var body = $("#gameBody");
    if (g.type === "classify_pick" || g.type === "quiz") playMcqGame(body, g.questions);
    else if (g.type === "match") playMatchGame(body, g);
  }

  function playMcqGame(body, questions) {
    var qi = 0, ok = 0, locked = false;
    var qs = shuffle(questions);
    function show() {
      locked = false;
      if (qi >= qs.length) {
        body.innerHTML = scoreBox(ok, qs.length) + '<a class="btn" href="#games">العودة للألعاب</a>';
        return;
      }
      var q = qs[qi];
      var opts = shuffle(q.choices.slice());
      body.innerHTML = '<div class="muted">سؤال <bdi dir=ltr>' + num(qi + 1) + " / " + num(qs.length) + "</bdi></div>" +
        scoreBox(ok, qs.length) + "<p><b>" + esc(q.q) + "</b></p>" +
        opts.map(function (o) { return '<button type="button" class="choice" data-v="' + esc(o) + '">' + esc(o) + "</button>"; }).join("") +
        '<div class="feedback"></div>';
      $$(".choice", body).forEach(function (b) {
        b.addEventListener("click", function () {
          if (locked) return;
          locked = true;
          var val = b.getAttribute("data-v");
          $$(".choice", body).forEach(function (c) {
            if (c.getAttribute("data-v") === q.answer) c.classList.add("correct");
            else if (c === b) c.classList.add("wrong");
          });
          if (val === q.answer) ok++;
          var sb = $(".score-board", body);
          if (sb) sb.outerHTML = scoreBox(ok, qs.length);
          var fb = $(".feedback", body);
          fb.className = "feedback " + (val === q.answer ? "ok" : "bad");
          fb.textContent = val === q.answer ? "أحسنت" : "الإجابة: " + q.answer;
          setTimeout(function () { qi++; show(); }, 850);
        });
      });
    }
    show();
  }

  function playMatchGame(body, g) {
    var ok = 0, used = {}, step = 0;
    var lefts = shuffle(g.pairs.slice());
    var rights = shuffle(g.pairs.map(function (p) { return p.right; }));
    var pick = null;
    function draw() {
      body.innerHTML = scoreBox(ok, g.pairs.length) + '<div class="drop-grid">' +
        '<div><h4>المرتبة</h4>' + lefts.map(function (p, i) {
          return '<button type="button" class="choice" data-k="L" data-i="' + i + '"' + (used["L"+i] ? " disabled" : "") + ">" + esc(p.left) + "</button>";
        }).join("") + "</div>" +
        '<div><h4>التعريف</h4>' + rights.map(function (r, i) {
          return '<button type="button" class="choice" data-k="R" data-i="' + i + '"' + (used["R"+i] ? " disabled" : "") + ">" + esc(r) + "</button>";
        }).join("") + "</div></div><div class=\"feedback\" id=\"mf\"></div>";
      $$(".choice", body).forEach(function (b) {
        b.addEventListener("click", function () {
          if (b.disabled) return;
          var k = b.getAttribute("data-k"), i = +b.getAttribute("data-i");
          if (k === "L") { pick = i; $$(".choice", body).forEach(function (x) { x.classList.remove("on"); }); b.style.outline = "2px solid var(--gold)"; return; }
          if (pick == null) return;
          var left = lefts[pick], right = rights[i];
          var fb = $("#mf");
          if (left.right === right) {
            ok++; used["L"+pick] = 1; used["R"+i] = 1; pick = null;
            fb.className = "feedback ok"; fb.textContent = "مطابقة صحيحة";
          } else {
            fb.className = "feedback bad"; fb.textContent = "حاول مرة أخرى";
            pick = null;
          }
          if (ok === g.pairs.length) {
            var extra = "";
            if (g.scenarios && g.scenarios.length) {
              extra = '<hr class="gold"><h4>مواقف تطبيقية</h4><div id="scen"></div>';
            }
            body.innerHTML = scoreBox(ok, g.pairs.length) + "<p>أحسنت، طابقت المراتب الأربع كلها.</p>" + extra;
            if (g.scenarios) playMcqGame($("#scen"), g.scenarios);
          } else draw();
        });
      });
    }
    draw();
  }

  /* ---------- BOOK ---------- */
  function pageSrc(n) { return "assets/pages/p" + pad(n, 3) + ".jpg"; }
  function printedLabel(n) {
    if (n === 1) return "الغلاف";
    return "صفحة الكتاب " + num(n - 1);
  }
  function renderBook(n) {
    n = parseInt(n, 10);
    if (!n || n < 1) n = 1;
    if (n > S.book.count) n = S.book.count;
    var jumps = S.units.map(function (u) {
      return '<a class="btn ghost" href="#book/' + u.coverPdf + '">' + esc(u.title.replace("التعلمية ", "")) + "</a>";
    }).join("");
    var blank = S.book.blanks.indexOf(n) >= 0 ? '<p class="muted">هذه الصفحة فارغة في الكتاب.</p>' : "";
    app.innerHTML =
      '<p class="crumb"><a href="#home">الرئيسية</a> / عارض كتاب القرآن الكريم</p>' +
      '<h2 class="section-title">عارض كتاب القرآن الكريم — من صفحات المقرر</h2>' +
      '<p class="muted">هذا كتاب القرآن الكريم (حفظ وتجويد). كتاب الدراسات الإسلامية QI101 كاملاً في <a href="#islamic/book">عارض كتاب الدراسات الإسلامية</a>.</p>' +
      '<div class="viewer">' +
        '<div class="pager">' +
          '<a class="btn ghost" href="#book/' + Math.max(1, n - 1) + '">السابق</a>' +
          "<span><b>" + printedLabel(n) + "</b> · ملف <bdi dir=\"ltr\">" + num(n) + " / " + num(S.book.count) + "</bdi></span>" +
          '<a class="btn ghost" href="#book/' + Math.min(S.book.count, n + 1) + '">التالي</a>' +
          ' <input id="goPage" type="number" min="1" max="' + S.book.count + '" value="' + n + '" dir=ltr>' +
          '<button type="button" class="btn" id="goBtn">انتقل</button>' +
        "</div>" +
        '<div class="btn-row">' + jumps + '<a class="btn ghost" href="#book/' + S.book.toc + '">المحتويات</a></div>' +
        blank +
        '<img class="page" id="bookPage" src="' + pageSrc(n) + '" alt="' + printedLabel(n) + '">' +
      "</div>";
    $("#goBtn").addEventListener("click", function () {
      var v = parseInt($("#goPage").value, 10);
      if (v >= 1 && v <= S.book.count) location.hash = "#book/" + v;
    });
    $("#goPage").addEventListener("keydown", function (e) {
      if (e.key === "Enter") $("#goBtn").click();
    });
  }

  /* ---------- WORKSHEETS ---------- */
  function renderWsHub() {
    var html = '<p class="crumb"><a href="#home">الرئيسية</a> / أوراق العمل</p><h2 class="section-title">أوراق العمل — للحل على الشاشة وللطباعة</h2><div class="units">';
    S.worksheets.forEach(function (w) {
      html += '<a class="card" href="#worksheet/' + w.id + '" style="text-decoration:none;color:inherit"><h3>' +
        esc(w.title) + "</h3><p class=\"muted\">" + esc(w.subtitle) + "</p></a>";
    });
    html += "</div><p class=\"muted mt\">عند الطباعة تظهر نسختان في صفحة A4 واحدة، مع خط قص متقطع وبيانات الطالب.</p>";
    app.innerHTML = html;
  }

  function renderWorksheet(id) {
    var w = S.worksheets.filter(function (x) { return x.id === +id; })[0];
    if (!w) { location.hash = "#worksheets"; return; }
    function fields() {
      return '<div class="ws-head" style="display:flex;align-items:center;gap:10px;margin-bottom:6px">' +
        '<img src="assets/img/logo.png" alt="" style="height:40px;background:#fff;border-radius:6px;padding:2px">' +
        "<div><b>ثانوية سلوى — نظام المسارات</b><div class=\"muted\">مادة القرآن الكريم · مرحلة تأسيسية مشتركة · الفصل الأول</div></div></div>" +
        "<h3 style=\"margin:0 0 6px\">" + esc(w.title) + "</h3>" +
        '<div class="muted">' + esc(w.subtitle) + "</div>" +
        '<div class="ws-fields"><div><label>الاسم</label><input></div><div><label>الصف</label><input></div><div><label>التاريخ</label><input></div></div>';
    }
    function questions(prefix) {
      return w.items.map(function (it, i) {
        var h = '<div class="ws-q"><b>' + esc(it.heading) + "</b><p>" + esc(it.prompt) + "</p>";
        if (it.type === "mcq") {
          shuffle(it.options.slice()).forEach(function (op) {
            h += '<label class="choice"><input type="radio" name="' + prefix + i + '" value="' + esc(op) + '"> ' + esc(op) + "</label>";
          });
        } else {
          h += '<label class="choice"><input type="radio" name="' + prefix + i + '" value="1"> صحيحة (✓)</label>';
          h += '<label class="choice"><input type="radio" name="' + prefix + i + '" value="0"> غير صحيحة (×)</label>';
        }
        h += "</div>";
        return h;
      }).join("");
    }
    app.innerHTML =
      '<p class="crumb no-print"><a href="#home">الرئيسية</a> / <a href="#worksheets">أوراق العمل</a> / ' + esc(w.title) + "</p>" +
      '<div class="btn-row no-print"><button type="button" class="btn" id="wsCheck">تصحيح فوري</button>' +
      '<button type="button" class="btn gold" id="wsPrint">طباعة نسختين في صفحة A4</button></div>' +
      '<div class="score-board no-print" id="wsScore"></div>' +
      '<div class="print-root">' +
        '<div class="card ws-copy" id="wsA">' + fields() + '<div id="qA">' + questions("a") + "</div></div>" +
        '<div class="cut-line">✂ ——— قص من هنا ———</div>' +
        '<div class="card ws-copy" id="wsB">' + fields() + questions("b") + "</div>" +
      "</div>";
    $("#wsCheck").addEventListener("click", function () {
      var ok = 0;
      w.items.forEach(function (it, i) {
        var want = it.type === "mcq" ? it.answer : (it.answer ? "1" : "0");
        var sel = $("input[name='a" + i + "']:checked", $("#qA"));
        if (sel && sel.value === want) ok++;
        $$("input[name='a" + i + "']", $("#qA")).forEach(function (inp) {
          var c = inp.closest(".choice");
          if (!c) return;
          c.classList.remove("correct", "wrong");
          if (inp.value === want) c.classList.add("correct");
          else if (inp.checked) c.classList.add("wrong");
        });
      });
      $("#wsScore").textContent = "النتيجة: " + num(ok) + " / " + num(w.items.length);
    });
    $("#wsPrint").addEventListener("click", function () { window.print(); });
  }

  /* ---------- ROUTER ---------- */
  function render() {
    stopPly();
    if (homeAudio) { try { homeAudio.pause(); } catch (e) {} }
    var r = parseHash();
    setNav(r.view);
    window.scrollTo(0, 0);
    try {
      if (location.hash.indexOf("#islamic") === 0 && window.ISL) window.ISL.render(app);
      else if (r.view === "home") { renderHome(); if (window.ISL) window.ISL.homeCard(app); }
      else if (r.view === "lessons") renderLessons();
      else if (r.view === "unit") renderLessons();
      else if (r.view === "lesson") renderLesson(r.a);
      else if (r.view === "tajweed") renderTajweed();
      else if (r.view === "hifz") renderHifz(r.a);
      else if (r.view === "games") renderGamesHub();
      else if (r.view === "game") renderGame(r.a);
      else if (r.view === "book") renderBook(r.a);
      else if (r.view === "worksheets") renderWsHub();
      else if (r.view === "worksheet") renderWorksheet(r.a);
      else renderHome();
    } catch (err) {
      app.innerHTML = '<div class="card"><h3>تعذّر عرض الصفحة</h3><p class="muted">' + esc(err && err.message) + "</p></div>";
      if (typeof console !== "undefined") console.error(err);
    }
  }
  window.addEventListener("hashchange", render);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
