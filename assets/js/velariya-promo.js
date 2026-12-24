/* VELARIYA · выезжающая плашка «горячее предложение» на главной (24.12.2026)
   Что показывать: поле promo в assets/js/products.js. Сезонные (с датами) идут первыми и сами пропадают после срока.
   Появляется через 4 с, если человек стоит на первом экране. Раз в 9 с меняется предложение.
   Убирается крестиком, клавишей Esc или прокруткой вниз. Один раз за визит (проверить ещё раз: адрес сайта + ?promo=1). */
(function () {
  var WAIT = 4000, NEXT = 9000, KEY = 'velariya-promo', test = /[?&]promo=1/.test(location.search);
  var TG = 'https://t.me/viktoriya_knyazeva';
  try { if (sessionStorage.getItem(KEY) && !test) return; } catch (e) {}
  if (location.hash.length > 1) return;                     // пришли по ссылке на конкретный раздел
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
  var box = null, cur = 0, waitT = null, nextT = null, held = false, done = false;

  function slide(p, i) {
    return '<div class="promo-slide' + (i ? '' : ' is-on') + '" data-i="' + i + '"' + (i ? ' inert' : '') + '>' +
      (p.video ? '<video class="promo-video" muted loop playsinline preload="none" data-src="' + esc(p.video) + '" poster="' + esc(p.video.replace(/\.mp4$/, '.jpg')) + '"' + (p.videoPos ? ' style="object-position:' + esc(p.videoPos) + '"' : '') + ' aria-hidden="true"></video>' : '') +
      '<span class="promo-tint" aria-hidden="true"></span>' +
      (p.card ? '<img class="promo-tarot" src="' + esc(p.card) + '" alt="">' : '') +
      '<div class="promo-body"><p class="promo-title">' + esc(p.title) + '</p><p class="promo-tagline">' + esc(p.tagline) + '</p>' +
      (p.when ? '<p class="promo-when">' + esc(p.when) + '</p>' : '') +
      '<p class="promo-price">' + esc(p.price) + '</p>' +
      '<div class="promo-actions"><a class="promo-btn promo-btn--main" href="' + TG + '" target="_blank" rel="noopener">Записаться в Telegram</a>' +
      '<button class="promo-btn" type="button" data-more="' + esc(p.id) + '">Подробнее</button></div></div></div>';
  }
  function show(i) {
    cur = i;
    [].forEach.call(box.querySelectorAll('.promo-slide'), function (s, n) {
      var on = n === i, v = s.querySelector('video');
      s.classList.toggle('is-on', on); s.inert = !on;
      if (v) { if (on && !calm) { if (!v.src) v.src = v.getAttribute('data-src'); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause(); }
    });
    [].forEach.call(box.querySelectorAll('.promo-dot'), function (d, n) { d.setAttribute('aria-current', n === i ? 'true' : 'false'); });
    plan();
  }
  function plan() { clearTimeout(nextT); if (items.length > 1 && !calm && !held && !done) nextT = setTimeout(function () { show((cur + 1) % items.length); }, NEXT); }
  function close() {
    if (done) return; done = true; clearTimeout(waitT); clearTimeout(nextT);
    removeEventListener('scroll', onScroll); document.removeEventListener('keydown', onKey);
    if (box) { box.classList.remove('is-open'); var b = box; setTimeout(function () { b.remove(); }, 500); }
  }
  function onKey(e) { if (e.key === 'Escape' && box) close(); }
  function onScroll() { if (box) { if (scrollY > 120) close(); } else arm(); }
  function busy() { return document.hidden || scrollY > 80 || document.querySelector('.prod-modal.open, .mobile-menu.open'); }
  function arm() { clearTimeout(waitT); waitT = setTimeout(function () { if (busy()) arm(); else open(); }, WAIT); }
  function open() {
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    box = document.createElement('aside'); box.className = 'promo'; box.setAttribute('aria-label', 'Консультации, на которые можно записаться');
    box.innerHTML = '<button class="promo-close" type="button" aria-label="Закрыть">×</button>' + items.map(slide).join('') +
      (items.length > 1 ? '<div class="promo-dots">' + items.map(function (p, i) { return '<button class="promo-dot" type="button" aria-label="' + esc(p.title) + '" data-i="' + i + '"></button>'; }).join('') + '</div>' : '');
    document.body.appendChild(box);
    box.addEventListener('click', function (e) {
      if (e.target.closest('.promo-close')) return close();
      var d = e.target.closest('.promo-dot'); if (d) return show(+d.getAttribute('data-i'));
      var m = e.target.closest('[data-more]'); if (!m) return;
      var id = m.getAttribute('data-more'), p = items[cur]; close();
      if (p.go) { var c = document.getElementById('cena'); if (c) c.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
      else if (window.VELARIYA_openProduct) window.VELARIYA_openProduct(id);
    });
    // пока мышь или палец на плашке, предложения не сменяются
    ['mouseenter', 'focusin', 'touchstart'].forEach(function (n) { box.addEventListener(n, function () { held = true; clearTimeout(nextT); }, { passive: true }); });
    ['mouseleave', 'focusout'].forEach(function (n) { box.addEventListener(n, function () { held = false; plan(); }); });
    void box.offsetWidth; box.classList.add('is-open'); show(0);
  }
  addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('keydown', onKey);
  if (document.readyState === 'complete') arm(); else addEventListener('load', arm);
})();
