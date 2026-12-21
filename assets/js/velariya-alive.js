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

  /* 3. Эффект чтения: только компьютер с мышью */
  if (!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches)) return;
  var READ = [
    // карта темы: лицом — описание, перевёрнута (по нажатию) — вопрос
    ['.flip-card', function (c) { return c.querySelector(c.classList.contains('flipped') ? '.topic-question' : '.topic-desc'); }],
    ['.prod-card', '.prod-tagline'],
    ['.result-card', '.result-text']
  ];
  function start(card, p, delay) {
    var words = wrap(p); if (!words.length) return;
    stop(card);
    card.rdT = setTimeout(function () { run(card, words, 0); }, delay);
  }
  function wrap(p) {
    if (p.rdDone) return p.rdWords;
    p.rdDone = true; p.rdWords = [];
    for (var i = 0; i < p.childNodes.length; i++) if (p.childNodes[i].nodeType !== 3) return p.rdWords; // только чистый текст
    var parts = p.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
    parts.forEach(function (t) {
      if (!t) return;
      if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
      var s = document.createElement('span'); s.className = 'rd-w'; s.textContent = t;
      frag.appendChild(s); p.rdWords.push(s);
    });
    p.textContent = ''; p.appendChild(frag);
    return p.rdWords;
  }
  function stop(card) {
    clearTimeout(card.rdT);
    if (card.rdCur) card.rdCur.classList.remove('rd-on');
    card.rdCur = null;
  }
  function run(card, words, i) {
    if (card.rdCur) card.rdCur.classList.remove('rd-on');
    if (i >= words.length) { card.rdCur = null; return; }
    var w = words[i]; w.classList.add('rd-on'); card.rdCur = w;
    // ~ скорость чтения: короткое слово ~0,2 с, длинное ~0,4 с
    card.rdT = setTimeout(function () { run(card, words, i + 1); }, 140 + 22 * w.textContent.length);
  }
  READ.forEach(function (r) {
    document.addEventListener('mouseover', function (e) {
      var card = e.target.closest && e.target.closest(r[0]);
      if (!card || card.rdActive || (e.relatedTarget && card.contains(e.relatedTarget))) return;
      var p = typeof r[1] === 'function' ? r[1](card) : card.querySelector(r[1]); if (!p) return;
      card.rdActive = true; start(card, p, 150);
    });
    document.addEventListener('mouseout', function (e) {
      var card = e.target.closest && e.target.closest(r[0]);
      if (!card || (e.relatedTarget && card.contains(e.relatedTarget))) return;
      card.rdActive = false; stop(card);
    });
  });
  // карту темы перевернули нажатием — читаем вопрос на обороте (после поворота)
  document.addEventListener('click', function (e) {
    var card = e.target.closest && e.target.closest('.flip-card');
    if (!card || !card.rdActive) return;
    setTimeout(function () { if (card.rdActive) start(card, READ[0][1](card), 0); }, 550);
  });
})();
