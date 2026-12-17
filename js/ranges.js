/* Keep number ranges (pages, ayat) in left-to-right order, e.g. 54–61, inside Arabic RTL text */
(function () {
  var D = "0-9\u0660-\u0669\u06F0-\u06F9";
  var RE = new RegExp("[" + D + "]+(?:\\s*[\u2010-\u2015\\-\\/]\\s*[" + D + "]+)+", "g");
  var busy = false;
  function fix(root) {
    if (!root) return;
    var nodes = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var p = n.parentNode;
      if (!p || !p.closest) continue;
      if (p.closest("bdi,bdo,script,style,textarea,input,[dir=ltr]")) continue;
      RE.lastIndex = 0;
      if (RE.test(n.nodeValue)) nodes.push(n);
    }
    nodes.forEach(function (t) {
      var s = t.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
      RE.lastIndex = 0;
      while ((m = RE.exec(s))) {
        if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
        var b = document.createElement("bdo");
        b.setAttribute("dir", "ltr");
        b.setAttribute("data-rng", "1");
        b.textContent = m[0];
        frag.appendChild(b);
        last = m.index + m[0].length;
      }
      if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
      t.parentNode.replaceChild(frag, t);
    });
  }
  function run() { busy = true; try { fix(document.body); } finally { busy = false; } }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  new MutationObserver(function () { if (!busy) run(); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
