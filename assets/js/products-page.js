/* VELARIYA · страница «Консультации»: строит карточки из assets/js/products.js */
(function () {
  var P = (window.VELARIYA_PRODUCTS || []).filter(function (p) { return !p.hidden; }), C = window.VELARIYA_CATEGORIES || [];
  var grid = document.getElementById('prodGrid'), filters = document.getElementById('prodFilters');
  if (!grid) return;
  // На главной (data-skip-go) не показываем консультацию, которая и так на главной
  if (grid.hasAttribute('data-skip-go')) P = P.filter(function (p) { return !p.go; });
  var TG = 'https://t.me/viktoriya_knyazeva', WA = 'https://wa.me/77016327755';
  var catName = {}; C.forEach(function (c) { catName[c.id] = c.name; });
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }

  // Карточки
  grid.innerHTML = P.map(function (p) {
    var soon = p.status === 'soon';
    var price = p.price ? esc(p.price) + (p.priceNote ? '<small>· ' + esc(p.priceNote) + '</small>' : '') : (soon ? '' : '<small style="margin:0">' + esc(p.priceNote || 'цена по запросу') + '</small>');
    return '<div class="prod-card glass reveal-item' + (soon ? ' is-soon' : '') + '" data-cat="' + esc(p.cat) + '" data-id="' + esc(p.id) + '" id="' + esc(p.id) + '"' + (soon ? '' : ' tabindex="0" role="button"') + '>' +
      (p.video ? '<video class="prod-video"' + (p.videoPos ? ' style="object-position:' + esc(p.videoPos) + '"' : '') + ' data-src="' + esc(p.video) + '" muted loop playsinline preload="none" aria-hidden="true"></video>' : '') +
      '<span class="prod-tint" aria-hidden="true"></span>' +
      (p.card ? '<img class="prod-tarot" src="' + esc(p.card) + '" alt="" loading="lazy">' : '') +
      (soon ? '<span class="prod-badge">скоро</span>' : '') +
      '<div class="prod-body">' +
        '<p class="prod-cat">' + esc(catName[p.cat] || '') + '</p>' +
        '<h2 class="prod-title">' + esc(p.title) + (p.draft && !soon ? '<span class="prod-draft">черновик</span>' : '') + '</h2>' +
        '<p class="prod-tagline">' + esc(p.tagline) + '</p>' +
        (p.when ? '<p class="prod-when">' + esc(p.when) + '</p>' : '') +
        (soon ? '' : '<div class="prod-foot"><span class="prod-price">' + price + '</span><span class="prod-more">' + (p.go ? 'Перейти' : 'Подробнее') + '</span></div>') +
      '</div></div>';
  }).join('');

  // Фильтры по категориям (показываем только те, где есть продукты)
  if (filters) {
    var used = {}; P.forEach(function (p) { used[p.cat] = (used[p.cat] || 0) + 1; });
    filters.innerHTML = C.filter(function (c) { return c.id === 'all' || used[c.id]; }).map(function (c, i) {
      return '<button class="prod-chip' + (i === 0 ? ' is-on' : '') + '" data-cat="' + c.id + '">' + esc(c.name) + '<span class="n">' + (c.id === 'all' ? P.length : used[c.id]) + '</span></button>';
    }).join('');
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('.prod-chip'); if (!b) return;
      filters.querySelectorAll('.prod-chip').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      var cat = b.getAttribute('data-cat');
      grid.querySelectorAll('.prod-card').forEach(function (card) { card.hidden = !(cat === 'all' || card.getAttribute('data-cat') === cat); });
    });
  }

  // Плавное появление карточек (общий скрипт страницы запускается раньше, чем карточки созданы)
  var cards = grid.querySelectorAll('.prod-card');
  if ('IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (en, i) { if (en.isIntersecting) { setTimeout(function () { en.target.classList.add('is-visible'); }, i * 80); rio.unobserve(en.target); } });
    }, { threshold: 0.12 });
    cards.forEach(function (c) { rio.observe(c); });
  } else { cards.forEach(function (c) { c.classList.add('is-visible'); }); }

  // Видео: грузим, когда карточка рядом с экраном; играем, когда на экране
  var vids = grid.querySelectorAll('.prod-video');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        var v = en.target, card = v.parentNode;
        if (en.isIntersecting) {
          if (!v.src) v.src = v.getAttribute('data-src');
          var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
          card.classList.add('in-view');
        } else { v.pause(); card.classList.remove('in-view'); }
      });
    }, { rootMargin: '120px 0px', threshold: 0.25 });
    vids.forEach(function (v) { io.observe(v); });
  }

  // Подробно о продукте
  var modal = document.getElementById('prodModal'), box = document.getElementById('prodModalContent');
  function md(x) { return esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  function paras(x, cls) { return String(x || '').split('\n\n').filter(Boolean).map(function (t) { return '<p class="' + cls + '">' + md(t) + '</p>'; }).join(''); }
  function list(arr, tag) { return arr && arr.length ? '<' + tag + '>' + arr.map(function (x) { return '<li>' + md(x) + '</li>'; }).join('') + '</' + tag + '>' : ''; }
  function sections(arr) {
    return (arr || []).map(function (s) {
      return '<h4' + (s.big ? ' class="pm-big"' : '') + '>' + esc(s.h) + '</h4>' + paras(s.p, 'pm-p') + list(s.list, 'ul') + list(s.ol, 'ol') + (s.after ? '<p class="pm-p">' + md(s.after) + '</p>' : '');
    }).join('');
  }
  function priceHtml(p, note) { return '<div class="pm-price">' + (p.price ? '<b>' + esc(p.price) + '</b><span>' + esc(note || '') + '</span>' : '<span>' + esc(note || 'Цена по запросу') + '</span>') + '</div>'; }
  function open(id) {
    var p = P.filter(function (x) { return x.id === id; })[0];
    if (!p || p.status === 'soon') return;
    if (p.go) { location.href = p.go; return; }
    box.innerHTML =
      '<p class="eyebrow" style="margin-bottom:6px">' + esc(catName[p.cat] || '') + '</p>' +
      '<h3 class="gold-gradient-text">' + esc(p.title) + '</h3>' +
      '<p class="pm-tagline">' + esc(p.tagline) + '</p>' +
      (p.draft ? '<p class="pm-when" style="border-color:var(--rose);color:var(--rose)">Черновой текст, ждёт правки Виктории</p>' : '') +
      (p.sections ? priceHtml(p, p.priceNote) : '') +
      '<div class="pm-about">' + paras(p.about, 'pm-p') + '</div>' +
      (p.sections ? sections(p.sections) :
        (p.when ? '<p class="pm-when">Когда: ' + esc(p.when) + '</p>' : '') +
        (p.includes && p.includes.length ? '<h4>Что входит</h4>' + list(p.includes, 'ul') : '') +
        (p.steps && p.steps.length ? '<h4>Как проходит</h4>' + list(p.steps, 'ol') : '')) +
      (p.sections ? '<h4>Стоимость</h4>' : '') + priceHtml(p, p.sections ? p.priceBottom : p.priceNote) +
      '<div class="pm-actions">' +
        '<a href="' + TG + '" target="_blank" rel="noopener" class="btn btn-primary">Записаться в Telegram</a>' +
        '<a href="' + WA + '" target="_blank" rel="noopener" class="btn btn-secondary">WhatsApp</a>' +
        (p.link ? '<a href="' + esc(p.link) + '" class="btn btn-secondary">' + esc(p.linkText || 'Подробнее') + '</a>' : '') +
      '</div>';
    modal.classList.add('open'); document.body.classList.add('modal-open');
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  }
  function close() { modal.classList.remove('open'); document.body.classList.remove('modal-open'); if (history.replaceState) history.replaceState(null, '', location.pathname); }
  window.VELARIYA_openProduct = open; // нужно плашке «горячее предложение»
  grid.addEventListener('click', function (e) { var c = e.target.closest('.prod-card'); if (c) open(c.getAttribute('data-id')); });
  grid.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var c = e.target.closest('.prod-card'); if (c) { e.preventDefault(); open(c.getAttribute('data-id')); } } });
  modal.addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
  if (location.hash.length > 1) open(location.hash.slice(1));
})();
