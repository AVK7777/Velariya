/* Подсказки с примером в форме заявки: всплывают над полем рядом с мышкой.
   Тексты лежат в index.html: data-hint (что сделать) и data-hint-ex (пример). */
(function () {
  'use strict';
  var form = document.getElementById('requestForm');
  if (!form || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var tip = document.createElement('div');
  tip.className = 'form-hint';
  tip.id = 'formHint';
  tip.setAttribute('role', 'tooltip');
  var what = document.createElement('span');
  var ex = document.createElement('span');
  ex.className = 'form-hint-ex';
  tip.append(what, ex);
  document.body.appendChild(tip);

  var current = null;

  function place(x) {
    var r = current.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, gap = 12;
    var left = Math.max(12, Math.min(x - w / 2, document.documentElement.clientWidth - w - 12));
    var below = r.top - h - gap < 70;          // сверху шапка сайта, места нет
    tip.classList.toggle('is-below', below);
    tip.style.left = left + 'px';
    tip.style.top = (below ? r.bottom + gap : r.top - h - gap) + 'px';
    tip.style.setProperty('--arrow', Math.max(18, Math.min(x - left, w - 18)) + 'px');
  }
  function show(el, x) {
    if (current && current !== el) current.removeAttribute('aria-describedby');
    current = el;
    what.textContent = el.dataset.hint;
    ex.textContent = el.dataset.hintEx ? 'Например: ' + el.dataset.hintEx : '';
    ex.hidden = !el.dataset.hintEx;
    el.setAttribute('aria-describedby', 'formHint');
    place(x);
    tip.classList.add('is-on');
  }
  function hide() {
    if (current) current.removeAttribute('aria-describedby');
    current = null;
    tip.classList.remove('is-on');
  }

  form.querySelectorAll('[data-hint]').forEach(function (el) {
    el.addEventListener('mouseenter', function (e) { show(el, e.clientX); });
    el.addEventListener('mousemove', function (e) { if (current === el) place(e.clientX); });
    el.addEventListener('mouseleave', hide);
    el.addEventListener('focusin', function (e) {
      if (!e.target.matches(':focus-visible') || el.matches(':hover')) return;
      var r = el.getBoundingClientRect();
      show(el, r.left + Math.min(r.width / 2, 160));
    });
    el.addEventListener('focusout', hide);
    // начали печатать или открыли список — подсказка больше не мешает
    el.addEventListener('input', hide);
    if (el.tagName === 'SELECT') el.addEventListener('mousedown', hide);
  });
  window.addEventListener('scroll', hide, { passive: true });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
})();
