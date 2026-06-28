/* =========================================================================
   ПОТОК — интерактив лендинга
   Без зависимостей. Лёгкий, легко расширяется при росте сайта.
   ========================================================================= */
(function () {
  'use strict';

  /* =======================================================================
     ЛОГОТИПЫ КЛИЕНТОВ (блок «Нам доверяют»)
     Чтобы добавить логотип: положите файл в папку  /assets/logos/
     и допишите строку в массив ниже. Порядок в массиве = порядок на сайте.
     Пока массив пуст — на сайте показываются текстовые заглушки.
     ===================================================================== */
  var CLIENT_LOGOS = [
    // { src: 'assets/logos/client-1.svg', alt: 'Название клиента 1' },
    // { src: 'assets/logos/client-2.png', alt: 'Название клиента 2' },
  ];

  (function renderLogos() {
    var box = document.getElementById('clientLogos');
    if (!box || !CLIENT_LOGOS.length) return; // нет данных — оставляем заглушки
    box.removeAttribute('data-placeholder');
    box.innerHTML = CLIENT_LOGOS.map(function (l) {
      return '<img src="' + l.src + '" alt="' + (l.alt || '') + '" loading="lazy" />';
    }).join('');
  })();

  /* =======================================================================
     ТИПОГРАФИКА: убираем висячие предлоги/союзы — короткое слово
     приклеивается к следующему неразрывным пробелом. Работает по всему
     тексту страницы, поэтому не нужно расставлять &nbsp; вручную.
     ===================================================================== */
  (function fixWidows() {
    var PREPS = 'а|и|о|у|в|во|с|со|к|ко|об|от|до|из|за|по|на|не|ни|но|то|же|бы|ли|что|как|или|для|под|над|при|без|это|вы|мы|их';
    var RE = new RegExp('(^|[\\s(])(' + PREPS + ')[ \\t]+', 'gi');
    var roots = [document.querySelector('main'), document.querySelector('.footer')];
    roots.forEach(function (root) {
      if (!root) return;
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      var nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (node) {
        if (!/\S/.test(node.nodeValue)) return;
        var t = node.nodeValue, prev;
        do { prev = t; t = t.replace(RE, '$1$2 '); } while (t !== prev);
        if (t !== node.nodeValue) node.nodeValue = t;
      });
    });
  })();

  /* ---- 1. Тень/фон хедера при скролле ---------------------------------- */
  var header = document.querySelector('.header');
  var onScroll = function () {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- 2. Мобильное меню ----------------------------------------------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobileMenu');
  var setMenu = function (open) {
    document.body.classList.toggle('menu-open', open);
    if (burger) burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  if (burger) {
    burger.addEventListener('click', function () {
      setMenu(!document.body.classList.contains('menu-open'));
    });
  }
  if (menu) {
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ---- 3. Появление секций при скролле --------------------------------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- 4. FAQ-аккордеон ------------------------------------------------ */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var btn = item.querySelector('.faq-item__q');
    var ans = item.querySelector('.faq-item__a');
    if (!btn || !ans) return;
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      ans.style.maxHeight = open ? ans.scrollHeight + 'px' : '';
    });
  });
  // Пересчёт высоты открытых ответов при ресайзе
  window.addEventListener('resize', function () {
    document.querySelectorAll('.faq-item.open .faq-item__a').forEach(function (a) {
      a.style.maxHeight = a.scrollHeight + 'px';
    });
  });

  /* ---- 5. Форма заявки (ЗАГЛУШКА) -------------------------------------- */
  // TODO BACKEND: подключить реальную отправку (fetch на ваш endpoint / CRM-вебхук).
  // Сейчас данные никуда не уходят — показываем сообщение об успехе.
  var form = document.getElementById('leadForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('#name');
      var contact = form.querySelector('#contact');
      var ok = true;
      [name, contact].forEach(function (field) {
        if (field && !field.value.trim()) {
          field.style.borderColor = 'var(--danger)';
          ok = false;
        } else if (field) {
          field.style.borderColor = '';
        }
      });
      if (!ok) return;

      // var data = Object.fromEntries(new FormData(form));  // <-- данные для отправки
      form.classList.add('sent');
    });
  }
})();
