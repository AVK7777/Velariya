/* VELARIYA · выезжающая плашка «горячее предложение» на главной (24.12.2026)
   Что показывать: поле promo в assets/js/products.js. Сезонные (с датами) идут первыми и сами пропадают после срока.
   Первый раз выезжает через 4 с на первом экране, предложение меняется раз в 9 с.
   Убирается крестиком, клавишей Esc или прокруткой вниз. Потом выезжает снова, пока человек на первом экране:
   6 с после возврата прокруткой, 20 с после крестика. Движение мышки отсчёт не сбивает; щелчок и клавиша начинают его заново.
   Если пришли по ссылке на раздел (#temy), ждёт, пока человек поднимется на первый экран. */
(function () {
  var FIRST = 4000, BACK = 6000, AFTER_CLOSE = 20000, NEXT = 9000;
  var TG = 'https://t.me/viktoriya_knyazeva';
  var now = new Date();
  function live(p) {
    if (!p.promo || p.hidden || p.status !== 'active') return false;
    if (p.promo === true) return true;
    return now >= new Date(p.promo.from + 'T00:00:00') && now <= new Date(p.promo.to + 'T23:59:59');
  }
  var items = (window.VELARIYA_PRODUCTS || []).filter(live).sort(function (a, b) { return (a.promo === true) - (b.promo === true); });
  if (!items.length) return;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  var seen = {}, box = null, cur = 0, waitT = null, nextT = null, held = false, wait = FIRST;

  function slide(p, i) {
    return '<div class="promo-slide' + (i ? '' : ' is-on') + '" data-i="' + i + '"' + (i ? ' inert' : '') + '>' +
      (p.video ? '<video class="promo-video" muted loop playsinline preload="none" data-src="' + esc(p.video) + '" poster="' + esc(p.video.replace(/\.mp4$/, '.jpg')) + '"' + (p.videoPos ? ' style="object-position:' + esc(p.videoPos) + '"' : '') + ' aria-hidden="true"></video>' : '') +
      '<span class="promo-tint" aria-hidden="true"></span>' +
      (p.card ? '<img class="promo-tarot" src="' + esc(p.card) + '"' + (p.deck ? ' data-deck="' + esc(p.deck) + '"' : '') + ' alt="">' : '') +
      '<div class="promo-body"><p class="promo-title">' + esc(p.title) + '</p><p class="promo-tagline">' + esc(p.tagline) + '</p>' +
      (p.when ? '<p class="promo-when">' + esc(p.when) + '</p>' : '') +
      '<p class="promo-price">' + esc(p.price) + '</p>' +
      '<div class="promo-actions"><a class="promo-btn promo-btn--main" href="' + TG + '" target="_blank" rel="noopener">Записаться в Telegram</a>' +
      '<button class="promo-btn" type="button" data-more="' + esc(p.id) + '">Подробнее</button></div></div></div>';
  }
  function show(i) {
    cur = i;
    var img = box.querySelectorAll('.promo-slide')[i].querySelector('.promo-tarot');
    if (img && window.VELARIYA_nextCard) { if (seen[i]) window.VELARIYA_nextCard(img); seen[i] = true; }
    [].forEach.call(box.querySelectorAll('.promo-slide'), function (s, n) {
      var on = n === i, v = s.querySelector('video');
      s.classList.toggle('is-on', on); s.inert = !on;
      if (v) { if (on && !calm) { if (!v.src) v.src = v.getAttribute('data-src'); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause(); }
    });
    [].forEach.call(box.querySelectorAll('.promo-dot'), function (d, n) { d.setAttribute('aria-current', n === i ? 'true' : 'false'); });
    plan();
  }
  function plan() { clearTimeout(nextT); if (items.length > 1 && !calm && !held && box) nextT = setTimeout(function () { show((cur + 1) % items.length); }, NEXT); }
  function close(pause) {
    if (!box) return;
    clearTimeout(nextT); held = false;
    var b = box; box = null; cur = (cur + 1) % items.length;       // в следующий раз начнём с другого предложения
    b.classList.remove('is-open'); b.inert = true; setTimeout(function () { b.remove(); }, 800);
    wait = pause || BACK; arm();
  }
  function onKey(e) { if (e.key === 'Escape' && box) close(AFTER_CLOSE); else touch(); }
  function onScroll() { if (box) { if (scrollY > 120) close(BACK); } else arm(); }
  function touch() { if (!box && wait !== FIRST) arm(); }           // щёлкнул или печатает — не перебиваем
  function busy() { return document.hidden || scrollY > 80 || document.querySelector('.prod-modal.open, .mobile-menu.open'); }
  function arm() { clearTimeout(waitT); if (scrollY > 80) return; waitT = setTimeout(function () { if (busy()) arm(); else open(); }, wait); }
  function open() {
    box = document.createElement('aside'); box.className = 'promo'; box.setAttribute('aria-label', 'Консультации, на которые можно записаться');
    box.innerHTML = '<button class="promo-close" type="button" aria-label="Закрыть">×</button>' + items.map(slide).join('') +
      (items.length > 1 ? '<div class="promo-dots">' + items.map(function (p, i) { return '<button class="promo-dot" type="button" aria-label="' + esc(p.title) + '" data-i="' + i + '"></button>'; }).join('') + '</div>' : '');
    document.body.appendChild(box);
    box.addEventListener('click', function (e) {
      if (e.target.closest('.promo-close')) return close(AFTER_CLOSE);
      var d = e.target.closest('.promo-dot'); if (d) return show(+d.getAttribute('data-i'));
      var m = e.target.closest('[data-more]'); if (!m) return;
      var id = m.getAttribute('data-more'), p = items[cur]; close(AFTER_CLOSE);
      if (p.go) { var c = document.getElementById('cena'); if (c) c.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
      else if (window.VELARIYA_openProduct) window.VELARIYA_openProduct(id);
    });
    // пока мышь или палец на плашке, предложения не сменяются
    ['mouseenter', 'focusin', 'touchstart'].forEach(function (n) { box.addEventListener(n, function () { held = true; clearTimeout(nextT); }, { passive: true }); });
    ['mouseleave', 'focusout'].forEach(function (n) { box.addEventListener(n, function () { held = false; plan(); }); });
    void box.offsetWidth; box.classList.add('is-open'); show(cur);
  }
  addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('keydown', onKey);
  ['touchstart', 'click'].forEach(function (n) { addEventListener(n, touch, { passive: true }); });
  arm();                                                    // не ждём полной загрузки: счётчик или видео могут грузиться долго
})();
