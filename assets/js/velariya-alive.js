/* VELARIYA · «живая» страница. Стили: assets/css/velariya-alive.css
   1) Режим завлечения: если человек ничего не делает 6 с, плашки на экране по очереди мягко загораются.
   2) Дыхание кнопок: раз в несколько секунд одна видимая кнопка мягко «вдыхает».
   3) Эффект чтения (только мышь): при наведении слова текста плашки по очереди подсвечиваются. */
(function () {
  /* Анимация оплаты в «Стоимости»: каждый круг меняет счёт 25 000 ↔ 50 000 («Карта моего 2027 года») */
  (function () {
    var bill = document.querySelector('.pp-bill'); if (!bill) return;
    var Q = function (c) { return document.querySelector(c); };
    var V = [['Консультация VELARIYA · одна тема', '25 000 ₸'], ['VELARIYA · Карта моего 2027 года', '50 000 ₸']], k = 0;
    bill.addEventListener('animationiteration', function (e) {
      if (e.target !== bill) return;
      k = 1 - k;
      Q('.pp-for').textContent = V[k][0]; Q('.pp-sum').textContent = V[k][1]; Q('.pp-sum2').textContent = V[k][1];
      var btn = Q('.pp-btn'); if (btn && btn.firstChild && btn.firstChild.nodeType === 3) btn.firstChild.nodeValue = 'Оплатить ' + V[k][1];
    });
  })();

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
  var LURE = '.flip-card-front, .prod-card:not(.is-soon), .result-card, .format-card';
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

  /* 2. Дыхание кнопок: аура расходится кругами, как у «Открыть пример»; по одной кнопке по кругу */
  var BTN = '.header-nav a, .btn, .channel-card, .mobile-float-cta.is-shown .mcta-btn, .topic-link, .review-shot, .prod-chip';
  // Кнопки записи (Telegram / WhatsApp / «Написать») дышат через раз, остальные — между ними.
  // Дыхание идёт и в режиме завлечения.
  var bIdx = 0, cIdx = 0, tick = 0;
  function isCta(b) { var h = b.getAttribute('href') || ''; return /t\.me\/viktoriya|wa\.me/.test(h); }
  setInterval(function () {
    if (document.hidden) return;
    var all = [].filter.call(document.querySelectorAll(BTN), function (b) { return onScreen(b) && !b.matches(':hover'); });
    var cta = all.filter(isCta), rest = all.filter(function (b) { return !isCta(b); });
    var useCta = cta.length && (tick++ % 2 === 0 || !rest.length);
    if (useCta) { cIdx = cIdx % cta.length; pulse(cta[cIdx], 'btn-breathe', 2500); cIdx++; }
    else if (rest.length) { bIdx = bIdx % rest.length; pulse(rest[bIdx], 'btn-breathe', 2500); bIdx++; }
  }, 2600);

  /* 3. Эффект чтения: только компьютер с мышью.
     Любой абзац под мышью: мышь остановилась на тексте → слова по очереди загораются, по кругу,
     пока мышь не остановится на другом абзаце. */
  if (!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches)) return;
  // абзац = ближайший к тексту под мышью «блочный» элемент (p, div, заголовок, кнопка-вопрос…)
  var SKIP = '.promo, a, button:not(.faq-btn), .btn, .channel-card, .mobile-float-cta, .header-nav, input, textarea, select, svg, video, .prod-chip, .review-shot';
  function isInline(el) { var d = getComputedStyle(el).display; return d === 'inline' || d === 'contents'; }
  function blockOf(el) {
    while (el && el !== document.body && el.nodeType === 1 && isInline(el)) el = el.parentElement;
    return el;
  }
  var cur = null, rdT = null, restT = null, mx = -1, my = -1;
  function wrap(p) {
    if (p.rdWords) return p.rdWords;
    var words = [], walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim() && !n.parentNode.closest(SKIP) && blockOf(n.parentNode) === p) nodes.push(n);
    nodes.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
        var s = document.createElement('vl-w'); s.className = 'rd-w'; s.textContent = w;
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
  // надписи-заставки, которые не ловят мышь (финал первого экрана «Та, что за завесой»)
  function overlayAt(x, y) {
    var ps = document.querySelectorAll('.hero-final p');
    for (var i = 0; i < ps.length; i++) {
      var r = ps[i].getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && +getComputedStyle(ps[i].parentNode).opacity > .5) return ps[i];
    }
    return null;
  }
  function blockAt(x, y) {
    var ov = overlayAt(x, y); if (ov) return ov;
    var el = document.elementFromPoint(x, y);
    if (!el || el.closest(SKIP)) return null;
    // мышь именно над текстом этого элемента, а не над пустым местом рядом
    var r = document.caretRangeFromPoint ? document.caretRangeFromPoint(x, y) : null;
    if (r && r.startContainer.nodeType === 3 && el.contains(r.startContainer)) el = r.startContainer.parentNode;
    var b = blockOf(el);
    if (!b || b === document.body || b === document.documentElement) return null;
    // блок должен сам держать текст (а не только вложенные блоки)
    for (var c = b.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3 && c.nodeValue.trim()) return b;
      if (c.nodeType === 1 && isInline(c) && c.textContent.trim() && !c.closest(SKIP)) return b;
    }
    return null;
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
