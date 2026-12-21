/* VELARIYA · «живая» страница. Стили: assets/css/velariya-alive.css
   1) Режим завлечения: если человек ничего не делает 6 с, плашки на экране по очереди мягко загораются.
   2) Дыхание кнопок: раз в несколько секунд одна видимая кнопка мягко «вдыхает».
   3) Эффект чтения (только мышь): при наведении слова текста плашки по очереди подсвечиваются. */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function onScreen(el) {
    if (!el.offsetParent && el.getClientRects().length === 0) return false;
    var r = el.getBoundingClientRect();
    return r.bottom > 40 && r.top < innerHeight - 40 && r.width > 0;
  }
  function pulse(el, cls, ms) {
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, ms);
  }

  /* 1. Режим завлечения */
  var LURE = '.header-nav a, .flip-card-front, .prod-card:not(.is-soon), .result-card, .format-card';
  var IDLE_MS = 6000, STEP_MS = 2800, idleT = null, stepT = null, idx = 0, luring = false;
  function lureStep() {
    if (document.hidden) return;
    var list = [].filter.call(document.querySelectorAll(LURE), function (el) {
      return onScreen(el) && !el.closest('.flip-card:hover');
    });
    if (list.length) { idx = idx % list.length; pulse(list[idx], 'lure-glow', 2700); idx++; }
  }
  function startLure() { luring = true; idx = 0; lureStep(); stepT = setInterval(lureStep, STEP_MS); }
  function wake() {
    if (luring) {
      luring = false; clearInterval(stepT);
      [].forEach.call(document.querySelectorAll('.lure-glow'), function (el) { el.classList.remove('lure-glow'); });
    }
    clearTimeout(idleT); idleT = setTimeout(startLure, IDLE_MS);
  }
  ['mousemove', 'scroll', 'touchstart', 'keydown', 'wheel', 'click'].forEach(function (ev) {
    addEventListener(ev, wake, { passive: true });
  });
  wake();

  /* 2. Дыхание кнопок: по одной, по кругу среди видимых */
  var bIdx = 0;
  setInterval(function () {
    if (document.hidden || luring) return;
    var btns = [].filter.call(document.querySelectorAll('.btn-primary, .btn-secondary'), function (b) {
      return onScreen(b) && !b.matches(':hover');
    });
    if (!btns.length) return;
    bIdx = bIdx % btns.length; pulse(btns[bIdx], 'btn-breathe', 2500); bIdx++;
  }, 4200);

  /* 3. Эффект чтения: только компьютер с мышью.
     Любой абзац под мышью: мышь остановилась на тексте → слова по очереди загораются, по кругу,
     пока мышь не остановится на другом абзаце. */
  if (!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches)) return;
  var BLOCK = 'p, li, blockquote, h4, dd, .topic-question';
  var SKIP = 'a, button, nav, label, input, textarea, select, .btn, .site-header, header';
  var cur = null, rdT = null, restT = null, mx = -1, my = -1;
  function wrap(p) {
    if (p.rdWords) return p.rdWords;
    var words = [], walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim() && !(n.parentNode.closest && n.parentNode.closest(SKIP))) nodes.push(n);
    nodes.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
        var s = document.createElement('span'); s.className = 'rd-w'; s.textContent = w;
        frag.appendChild(s); words.push(s);
      });
      t.parentNode.replaceChild(frag, t);
    });
    p.rdWords = words; return words;
  }
  function stop() {
    clearTimeout(rdT);
    if (cur) [].forEach.call(cur.querySelectorAll('.rd-on'), function (w) { w.classList.remove('rd-on'); });
    cur = null;
  }
  function run(words, i) {
    if (i > 0) words[i - 1].classList.remove('rd-on');
    if (i >= words.length) { rdT = setTimeout(function () { run(words, 0); }, 1200); return; } // по кругу
    var w = words[i]; w.classList.add('rd-on');
    // ~ скорость чтения: короткое слово ~0,2 с, длинное ~0,4 с
    rdT = setTimeout(function () { run(words, i + 1); }, 140 + 22 * w.textContent.length);
  }
  function blockAt(x, y) {
    var el = document.elementFromPoint(x, y);
    var b = el && el.closest && el.closest(BLOCK);
    if (!b || b.closest(SKIP) || !b.textContent.trim()) return null;
    return b;
  }
  function rest() {
    if (mx < 0) return;
    var b = blockAt(mx, my);
    if (b === cur) return;
    stop();
    if (!b) return;
    var words = wrap(b); if (!words.length) return;
    cur = b; run(words, 0);
  }
  function moved() { clearTimeout(restT); restT = setTimeout(rest, 280); }
  document.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; moved(); }, { passive: true });
  addEventListener('scroll', moved, { passive: true });
  document.addEventListener('mouseleave', function () { mx = -1; stop(); });
  document.addEventListener('click', function () { setTimeout(rest, 650); }); // карта перевернулась / открылось окно
})();
