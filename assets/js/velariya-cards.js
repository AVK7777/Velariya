/* VELARIYA · карта Таро на плашках меняется сама (25.12.2026)
   Колоды: VELARIYA_DECKS в products.js, плашка берёт колоду из поля deck.
   Каждая плашка меняет карту раз в 12 с в своё время, только пока её видно.
   Карты идут вперемешку и не повторяются, пока колода не кончится. */
(function () {
  var EVERY = 12000, FADE = 500;
  var queue = {};
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function draw(name, now) {
    var deck = (window.VELARIYA_DECKS || {})[name];
    if (!deck || !deck.length) return '';
    var q = queue[name];
    if (!q || !q.length) {
      q = queue[name] = deck.slice();
      for (var i = q.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = q[i]; q[i] = q[j]; q[j] = t; }
    }
    var src = q.pop();
    return src === now && deck.length > 1 ? draw(name, now) : src;
  }

  function next(img) {
    if (img.getAttribute('data-busy')) return;
    var src = draw(img.getAttribute('data-deck'), img.getAttribute('src'));
    if (!src) return;
    img.setAttribute('data-busy', '1'); img._at = Date.now();
    var pre = new Image();
    pre.onload = function () {
      if (!calm) img.style.opacity = 0;
      setTimeout(function () { img.src = src; img.style.opacity = ''; img.removeAttribute('data-busy'); }, calm ? 0 : FADE);
    };
    pre.onerror = function () { img.removeAttribute('data-busy'); };
    pre.src = src;
  }
  window.VELARIYA_nextCard = next;
  window.VELARIYA_drawCard = draw;          // для трёх карт на первом экране

  function seen(img) {
    if (!img.offsetParent || img.closest('[inert]')) return false;
    var r = img.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  }
  setInterval(function () {
    if (document.hidden) return;
    var now = Date.now();
    [].forEach.call(document.querySelectorAll('img[data-deck]'), function (img, n) {
      if (!seen(img)) return;
      if (!img._at) img._at = now - EVERY + 5000 + (n % 3) * 3500;   // первая смена через 5–12 с
      if (now - img._at >= EVERY) next(img);
    });
  }, 500);
})();
