(function () {
  'use strict';

  /* ============================================================
     Glass TV v5 — лёгкая тема для Lampa
     Модули: верхняя панель + часы · боковое меню (сдвигает
     контент) · hero-баннер (только постеры) · карточки ·
     страница фильма в стиле Apple TV.
     ============================================================ */

  if (window.__GLASS_TV_READY__) return;
  window.__GLASS_TV_READY__ = true;

  var PLUGIN_ID   = 'glass-tv';
  var BODY_CLASS  = 'glass-tv';
  var TMDB_KEY    = '4ef0d7355d9ffb5151e987764708ce96';

  /* ---------------- storage keys ---------------- */
  var K = {
    enable:    'glasstv_enable',
    hero:      'glasstv_hero',
    interval:  'glasstv_hero_interval',
    backdrop:  'glasstv_backdrop_cards',
    clock:     'glasstv_clock',
    rating:    'glasstv_rating'
  };

  function store(key, def) {
    try {
      if (!window.Lampa || !Lampa.Storage) return def;
      var v = Lampa.Storage.get(key, def);
      return (v === undefined || v === null || v === '') ? def : v;
    } catch (e) { return def; }
  }
  function flagOn(key, def) {
    var v = store(key, def || 'on');
    return !(v === false || v === 'false' || v === 'off');
  }

  /* ---------------- helpers ---------------- */
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function tmdbImg(size, path) {
    try { return Lampa.TMDB.image('t/p/' + size + path); } catch (e) { return ''; }
  }
  function tr(key, fallback) {
    try { var v = Lampa.Lang.translate(key); return v || fallback; } catch (e) { return fallback; }
  }

  /* ============================================================
     CSS
     ============================================================ */
  function buildCss() {
    var B = 'body.' + BODY_CLASS;
    var PANEL = '#14161c';          /* непрозрачная панель, как у snack */
    var PANEL_BORDER = 'rgba(255,255,255,.07)';
    return [
      /* --- базовый фон и прозрачные шапки --- */
      B + ' .head, ' + B + ' .head__body, ' + B + ' .head__wrapper, ' + B + ' .head__layer {',
      '  background: transparent !important; box-shadow: none !important; border: none !important;',
      '  backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }',
      B + ' .head__body { position: relative !important; z-index: 12 !important;',
      '  height: auto !important; min-height: 0 !important; padding: .46em 1.1em !important;',
      '  display: flex !important; align-items: center; gap: .6em; overflow: visible !important; }',

      /* --- штатные иконки шапки прячем: их заменяют наши панели --- */
      B + ' .head__actions, ' + B + ' .head__time, ' + B + ' .head__title, ' + B + ' .head__logo-icon,',
      B + ' .head__split { display: none !important; }',
      B + ' .head__menu-icon, ' + B + ' .head__back-icon {',
      '  width: 2.6em; height: 2.6em; min-width: 2.6em; border-radius: 50%; box-sizing: border-box;',
      '  display: inline-flex; align-items: center; justify-content: center; overflow: hidden;',
      '  background: ' + PANEL + '; border: 1px solid ' + PANEL_BORDER + '; }',
      B + ' .head__menu-icon svg, ' + B + ' .head__back-icon svg { width: 1.15em; height: 1.15em; flex: 0 0 auto; }',

      B + ' .wrap__content, ' + B + ' .layer--height, ' + B + ' .layer--width,',
      B + ' .wrap__content > *, ' + B + ' .layer--height > *, ' + B + ' .layer--width > * {',
      '  background: transparent !important; background-image: none !important; box-shadow: none !important;',
      '  backdrop-filter: none !important; -webkit-backdrop-filter: none !important;',
      '  mask-image: none !important; -webkit-mask-image: none !important; }',
      B + ' .wrap__content { transition: margin-left .28s cubic-bezier(.22,.61,.36,1) !important; }',

      /* --- живой фон Lampa оставляем, только чуть затемняем страницу --- */
      'body.' + BODY_CLASS + ' { background: #0d0f13 !important; }',
      B + ' .background { opacity: .85; }',

      /* --- аккуратная тёмная полоса под верхнюю панель --- */
      B + ' .head:after { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 6em;',
      '  background: linear-gradient(to bottom, rgba(0,0,0,.72), rgba(0,0,0,0));',
      '  pointer-events: none; z-index: 11; }',
      B + ' .head__body { z-index: 12 !important; }',

      /* --- панели поверх (настройки, модалки, селекты): непрозрачные и выше --- */
      B + ' .settings__content, ' + B + ' .modal__content, ' + B + ' .selectbox__content,',
      B + ' .settings__body, ' + B + ' .modal__body, ' + B + ' .selectbox__body {',
      '  background: #14161c !important; box-shadow: 0 14px 36px rgba(0,0,0,.4) !important; }',
      B + ' .settings, ' + B + ' .modal, ' + B + ' .selectbox { z-index: 60 !important; }',
      B + ' .settings__head, ' + B + ' .modal__head { background: transparent !important; }',

      /* --- штатное меню прячем: его заменяет наша панель --- */
      B + ' .wrap__left, ' + B + ' .menu, ' + B + ' .menu__content, ' + B + ' .menu .menu__list {',
      '  width: 0 !important; min-width: 0 !important; max-width: 0 !important; padding: 0 !important;',
      '  margin: 0 !important; border: 0 !important; overflow: hidden !important;',
      '  visibility: hidden !important; opacity: 0 !important; pointer-events: none !important;',
      '  background: transparent !important; }',

      /* --- боковая панель: непрозрачная, скруглённая, как у snack --- */
      B + ' .glasstv-sidebar { position: fixed; left: .9em; top: 4.4em; bottom: .9em; width: 15em; z-index: 25;',
      '  display: flex; flex-direction: column; padding: .8em .6em; box-sizing: border-box;',
      '  background: ' + PANEL + '; border: 1px solid ' + PANEL_BORDER + '; border-radius: 1.2em;',
      '  box-shadow: 0 14px 36px rgba(0,0,0,.4);',
      '  transform: translateX(-115%); transition: transform .28s cubic-bezier(.22,.61,.36,1);',
      '  overflow-y: auto; }',
      B + ' .glasstv-sidebar.is-open { transform: translateX(0); }',
      B + '.glasstv-nav-open .wrap__content { margin-left: 16.6em !important; }',
      B + ' .glasstv-sidebar__item { appearance: none; border: 0; background: none; cursor: pointer;',
      '  color: rgba(255,255,255,.92); display: flex; align-items: center; gap: .5em;',
      '  min-height: 2.7em; padding: .4em 1em; border-radius: .8em;',
      '  font-size: 1em; font-weight: 700; line-height: 1.1; white-space: nowrap;',
      '  transition: background .18s ease; }',
      B + ' .glasstv-sidebar__item.focus, ' + B + ' .glasstv-sidebar__item.hover,',
      B + ' .glasstv-sidebar__item.is-active { background: rgba(255,255,255,.12) !important; }',
      B + ' .glasstv-sidebar__split { height: 1px; margin: .4em 1em; background: rgba(255,255,255,.08); }',
      B + ' .glasstv-sidebar .menu__ico { width: 1.5em; height: 1.5em; min-width: 1.5em;',
      '  display: inline-flex; align-items: center; justify-content: center; }',
      B + ' .glasstv-sidebar .menu__ico svg { width: 1.5em; height: 1.5em; }',

      /* --- верхняя панель: центральная пилюля --- */
      B + ' .glasstv-topnav { position: absolute; left: 50%; top: .46em; transform: translateX(-50%);',
      '  z-index: 20; width: max-content; max-width: calc(100vw - 26em); height: 2.6em;',
      '  display: inline-flex; align-items: center; gap: .1em; padding: 0 .45em; box-sizing: border-box;',
      '  background: ' + PANEL + '; border: 1px solid ' + PANEL_BORDER + '; border-radius: 999px;',
      '  box-shadow: 0 6px 18px rgba(0,0,0,.28); }',
      B + ' .glasstv-topnav__item { appearance: none; border: 0; background: none; cursor: pointer;',
      '  color: rgba(255,255,255,.85); padding: .34em .85em; border-radius: 999px;',
      '  font-size: .95em; font-weight: 700; line-height: 1.1; white-space: nowrap;',
      '  transition: background .18s ease; }',
      B + ' .glasstv-topnav__item.focus, ' + B + ' .glasstv-topnav__item.hover {',
      '  background: rgba(255,255,255,.14) !important; color: #fff; }',
      B + ' .glasstv-topnav__item.is-active { background: rgba(255,255,255,.22) !important; color: #fff; }',
      B + ' .glasstv-topnav__item--icon { padding: .3em .55em; display: inline-flex; align-items: center; }',
      B + ' .glasstv-topnav__item--icon svg { width: 1.25em; height: 1.25em; }',

      /* --- часы: такая же непрозрачная пилюля справа --- */
      B + ' .glasstv-clock { position: absolute; right: 1.1em; top: .46em; z-index: 20;',
      '  height: 2.6em; display: inline-flex; align-items: center; padding: 0 .9em; box-sizing: border-box;',
      '  background: ' + PANEL + '; border: 1px solid ' + PANEL_BORDER + '; border-radius: 999px;',
      '  box-shadow: 0 6px 18px rgba(0,0,0,.28);',
      '  color: #fff; font-size: 1em; font-weight: 700; font-variant-numeric: tabular-nums; }',

      /* --- hero-баннер --- */
      B + ' .glasstv-hero { position: relative; margin: .6em 2.5em 1.4em; height: 52vh; min-height: 380px;',
      '  overflow: hidden; border-radius: 1.4em; z-index: 8; flex-shrink: 0;',
      '  box-shadow: 0 14px 36px rgba(0,0,0,.30); }',
      B + ' .glasstv-hero__bg { position: absolute; inset: 0; width: 100%; height: 100%;',
      '  object-fit: cover; object-position: center top; opacity: 0; transition: opacity .5s ease; }',
      B + ' .glasstv-hero__bg.is-loaded { opacity: 1; }',
      B + ' .glasstv-hero__scrim { position: absolute; inset: 0; pointer-events: none;',
      '  background: linear-gradient(90deg, rgba(10,12,16,.78) 0%, rgba(10,12,16,.38) 45%, rgba(10,12,16,0) 75%),',
      '  linear-gradient(0deg, rgba(10,12,16,.55) 0%, rgba(10,12,16,0) 40%); }',
      B + ' .glasstv-hero__content { position: absolute; left: 2.2em; bottom: 1.9em; right: 40%; z-index: 2;',
      '  display: flex; flex-direction: column; align-items: flex-start; gap: .45em; }',
      B + ' .glasstv-hero__badge { padding: .18em .7em; border-radius: 999px; font-size: .8em; font-weight: 800;',
      '  letter-spacing: .06em; color: #fff; background: rgba(255,255,255,.16); }',
      B + ' .glasstv-hero__logo { max-height: 5.2em; max-width: 60%; object-fit: contain; object-position: left; }',
      B + ' .glasstv-hero__title { font-size: 2.3em; font-weight: 800; line-height: 1.08; color: #fff;',
      '  text-shadow: 0 2px 14px rgba(0,0,0,.45); }',
      B + ' .glasstv-hero__meta { font-size: 1.02em; font-weight: 600; color: rgba(255,255,255,.78);',
      '  text-shadow: 0 1px 2px rgba(0,0,0,.45); }',
      B + ' .glasstv-hero__overview { font-size: .95em; line-height: 1.4; color: rgba(255,255,255,.7);',
      '  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;',
      '  text-shadow: 0 1px 2px rgba(0,0,0,.45); }',
      B + ' .glasstv-hero__play { margin-top: .5em; padding: .55em 1.6em; border-radius: 999px;',
      '  background: #fff; color: #000; font-size: 1.05em; font-weight: 800; cursor: pointer;',
      '  transition: transform .16s ease, box-shadow .16s ease; }',
      B + ' .glasstv-hero__play.focus, ' + B + ' .glasstv-hero__play.hover {',
      '  transform: scale(1.05); box-shadow: 0 6px 20px rgba(255,255,255,.25); }',
      B + ' .glasstv-hero__dots { position: absolute; right: 1.6em; bottom: 1.4em; z-index: 2;',
      '  display: flex; gap: .45em; }',
      B + ' .glasstv-hero__dot { width: .5em; height: .5em; border-radius: 50%;',
      '  background: rgba(255,255,255,.35); transition: background .2s ease; }',
      B + ' .glasstv-hero__dot.is-on { background: #fff; }',

      /* --- карточки: горизонтальный режим, фокус, штатный рейтинг --- */
      B + '.glasstv-backdrop .items-line .card, ' + B + '.glasstv-backdrop .category-full .card { width: 19em !important; }',
      B + '.glasstv-backdrop .items-line .card__view, ' + B + '.glasstv-backdrop .category-full .card__view {',
      '  padding-bottom: 56.25% !important; height: 0 !important; }',
      B + '.glasstv-backdrop .items-line .card__img, ' + B + '.glasstv-backdrop .category-full .card__img {',
      '  position: absolute !important; top: 0; left: 0; right: 0; bottom: 0;',
      '  padding-bottom: 0 !important; height: 100% !important; }',
      B + ' .card { transition: transform .18s ease; }',
      B + ' .card.focus, ' + B + ' .card.hover { transform: scale(1.05); z-index: 5; box-shadow: none !important; }',
      B + ' .card .card__img { border-radius: .55em; }',
      /* штатная белая рамка фокуса — скругляем под картинку, тень вокруг неё */
      B + ' .card.focus .card__view:after, ' + B + ' .card.hover .card__view:after {',
      '  border-radius: .55em !important; box-shadow: 0 10px 28px rgba(0,0,0,.45) !important; }',
      /* штатный бейдж рейтинга в стиле пилюли */
      B + ' .card__vote { position: absolute !important; top: .5em !important; right: .5em !important;',
      '  left: auto !important; bottom: auto !important; z-index: 3;',
      '  padding: .12em .55em !important; border-radius: 999px !important;',
      '  font-size: .85em !important; font-weight: 800 !important; color: #fff !important;',
      '  background: rgba(12,14,20,.6) !important; line-height: 1.5 !important; }',

      /* --- страница фильма в стиле snack/Apple TV --- */
      B + ' .full-start { background: #000; }',
      B + ' .full-start__background { left: 0 !important; top: 0 !important; width: 100% !important;',
      '  height: 100% !important; object-fit: cover !important; -webkit-mask-image: none !important;',
      '  mask-image: none !important; }',
      /* затемнение снизу и слева, чтобы текст читался */
      B + ' .full-start:after { content: ""; position: absolute; left: 0; top: 0; width: 100%; height: 100%;',
      '  pointer-events: none; z-index: 0;',
      '  background: linear-gradient(to top, #000 0%, rgba(0,0,0,.55) 28%, rgba(0,0,0,0) 60%),',
      '  linear-gradient(to right, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 58%); }',
      B + ' .full-start-new__left { display: none !important; }',
      B + ' .full-start-new__right { margin: 0 !important; padding: 0 !important; background: none !important;',
      '  border-radius: 0 !important; box-shadow: none !important; width: 100% !important; max-width: none !important;',
      '  backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }',
      B + ' .full-start-new { padding: 0 3.5em 2em !important; }',
      B + ' .full-start-new__body { min-height: 62vh; display: flex; align-items: flex-end;',
      '  position: relative; z-index: 1; }',
      B + ' .full-start-new__head, ' + B + ' .full-start-new__details, ' + B + ' .full-start-new__tagline {',
      '  display: none !important; }',
      B + ' .full-start-new__title { font-size: 3.4em !important; line-height: 1.05 !important;',
      '  font-weight: 800 !important; letter-spacing: -.02em; margin-bottom: .25em !important;',
      '  max-width: 65%; text-shadow: 0 2px 16px rgba(0,0,0,.5);',
      '  display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }',
      B + ' .full-start-new__description { font-size: 1.05em; line-height: 1.45; color: rgba(235,235,245,.88);',
      '  max-width: 46em; text-shadow: 0 1px 2px rgba(0,0,0,.45); }',
      B + ' .full-start-new__rate-line { display: flex; flex-wrap: wrap; align-items: center; gap: .8em;',
      '  margin-bottom: .4em; }',
      B + ' .full-start__rate { background: none !important; border: 0 !important; padding: 0 !important;',
      '  font-weight: 700; color: #fff; }',
      /* кнопки: «Смотреть» белой пилюлей, остальные тёмные с белым текстом */
      B + ' .full-start-new__buttons .full-start__button { border-radius: 999px !important;',
      '  background: rgba(28,30,38,.85) !important; color: #fff !important; box-shadow: none !important; }',
      B + ' .full-start-new__buttons .full-start__button svg { fill: currentColor !important;',
      '  stroke: currentColor !important; }',
      B + ' .full-start-new__buttons .button--play { background: #fff !important; color: #000 !important; }',
      B + ' .full-start-new__buttons .button--play svg { fill: #000 !important; stroke: #000 !important; }',
      B + ' .full-start-new__buttons .full-start__button.focus { transform: scale(1.05); }'
    ].join('\n');
  }

  function injectStyle() {
    var style = document.getElementById(PLUGIN_ID + '-style');
    if (!style) {
      style = document.createElement('style');
      style.id = PLUGIN_ID + '-style';
      (document.head || document.body).appendChild(style);
    }
    style.textContent = buildCss();
  }

  /* ============================================================
     Действия через штатное (скрытое) меню Lampa
     ============================================================ */
  function clickNode(node) {
    if (!node) return;
    try {
      if (typeof node.click === 'function') node.click();
      else node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    } catch (e) { }
  }
  function triggerNative(node) {
    if (!node) return false;
    if (window.$) {
      try { $(node).trigger('hover:enter'); return true; } catch (e) { }
    }
    clickNode(node);
    return true;
  }
  function menuItem(action) {
    return qs('.menu .menu__item.selector[data-action="' + action + '"]');
  }
  function openAction(action, sourceNode) {
    if (sourceNode && triggerNative(sourceNode)) return;
    var item = menuItem(action);
    if (item) { triggerNative(item); return; }
    try {
      var S = Lampa.Storage, source = S.field('source');
      if (action === 'movie' || action === 'tv' || action === 'anime') {
        Lampa.Activity.push({
          url: action,
          title: (action === 'movie' ? tr('menu_movies', 'Фильмы') : action === 'anime' ? tr('menu_anime', 'Аниме') : tr('menu_tv', 'Сериалы')) + ' - ' + source.toUpperCase(),
          component: 'category',
          source: action === 'anime' ? 'cub' : source,
          page: 1
        });
      } else if (action === 'main') {
        Lampa.Activity.push({ url: '', title: tr('menu_main', 'Главная'), component: 'main', source: source, page: 1 });
      }
    } catch (e) { }
  }

  function bindAction(btn, fn) {
    if (!btn) return;
    var busy = false;
    function run(e) {
      if (busy) return false;
      busy = true;
      setTimeout(function () { busy = false; }, 180);
      if (e && e.preventDefault) e.preventDefault();
      if (e && e.stopPropagation) e.stopPropagation();
      fn();
      return false;
    }
    btn.addEventListener('click', run);
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') run(e);
    });
    if (window.$) {
      try {
        $(btn).on('hover:enter', run);
        $(btn).on('hover:focus hover:hover', function () { btn.classList.add('focus'); });
        $(btn).on('hover:blur hover:out', function () { btn.classList.remove('focus'); });
      } catch (e) { }
    }
  }

  /* ============================================================
     Боковая панель (замена штатного меню)
     ============================================================ */
  function buildSidebar() {
    var menu = qs('.menu');
    if (!menu) return false;

    var bar = qs('.glasstv-sidebar');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'glasstv-sidebar';
      document.body.appendChild(bar);
    }
    bar.innerHTML = '';

    var added = 0;
    Array.prototype.slice.call(menu.children).forEach(function (child) {
      if (!child || !child.classList) return;
      if (child.classList.contains('menu__case')) {
        qsa('.menu__item.selector', child).forEach(function (item) {
          if (item.classList.contains('hidden')) return;
          var btn = document.createElement('div');
          btn.className = 'glasstv-sidebar__item selector';
          btn.setAttribute('tabindex', '0');
          var action = item.getAttribute('data-action');
          if (action) btn.setAttribute('data-action', action);
          btn.innerHTML = item.innerHTML;
          (function (src) { bindAction(btn, function () { triggerNative(src); }); })(item);
          bar.appendChild(btn);
          added++;
        });
      } else if (child.classList.contains('menu__split')) {
        var split = document.createElement('div');
        split.className = 'glasstv-sidebar__split';
        bar.appendChild(split);
      }
    });

    syncSidebarActive();
    return added > 0;
  }

  function syncSidebarActive() {
    var bar = qs('.glasstv-sidebar');
    if (!bar) return;
    qsa('.glasstv-sidebar__item[data-action]', bar).forEach(function (btn) {
      btn.classList.remove('is-active');
      var src = menuItem(btn.getAttribute('data-action'));
      if (src && (src.classList.contains('active') || src.classList.contains('focus') || src.classList.contains('hover'))) {
        btn.classList.add('is-active');
      }
    });
  }

  function showSidebar() {
    var bar = qs('.glasstv-sidebar');
    if (!bar && !buildSidebar()) return;
    bar = qs('.glasstv-sidebar');
    if (!bar) return;
    bar.classList.add('is-open');
    document.body.classList.add('glasstv-nav-open');
    syncSidebarActive();
  }
  function hideSidebar() {
    var bar = qs('.glasstv-sidebar');
    if (bar) bar.classList.remove('is-open');
    if (document.body) document.body.classList.remove('glasstv-nav-open');
  }

  function registerSidebarController() {
    if (!window.Lampa || !Lampa.Controller || !window.$) return;

    Lampa.Controller.add('glasstv_sidebar', {
      toggle: function () {
        var bar = qs('.glasstv-sidebar');
        if (!bar) return;
        showSidebar();
        var view = $(bar);
        var current = qs('.glasstv-sidebar__item.is-active', bar) || qs('.glasstv-sidebar__item.selector', bar);
        Lampa.Controller.collectionSet(view);
        Lampa.Controller.collectionFocus(current || false, view, true);
      },
      update: function () { },
      gone: function () { hideSidebar(); },
      up: function () { if (window.Navigator && Navigator.move) Navigator.move('up'); },
      down: function () { if (window.Navigator && Navigator.move) Navigator.move('down'); },
      left: function () { },
      right: function () { try { Lampa.Controller.toggle('content'); } catch (e) { } },
      back: function () { try { Lampa.Controller.toggle('content'); } catch (e) { } }
    });

    /* штатное меню перенаправляем в нашу панель */
    Lampa.Controller.add('menu', {
      toggle: function () { try { Lampa.Controller.toggle('glasstv_sidebar'); } catch (e) { } },
      update: function () { },
      left: function () { try { Lampa.Controller.toggle('glasstv_sidebar'); } catch (e) { } },
      right: function () { try { Lampa.Controller.toggle('content'); } catch (e) { } },
      up: function () { try { Lampa.Controller.toggle('glasstv_sidebar'); } catch (e) { } },
      down: function () { try { Lampa.Controller.toggle('content'); } catch (e) { } },
      back: function () { try { Lampa.Controller.toggle('content'); } catch (e) { } }
    });

    /* прячем панель, когда включается любой другой контроллер */
    var origToggle = Lampa.Controller.toggle.bind(Lampa.Controller);
    Lampa.Controller.toggle = function (name) {
      if (name && name !== 'glasstv_sidebar') hideSidebar();
      return origToggle(name);
    };
  }

  /* ============================================================
     Верхняя панель + часы
     ============================================================ */
  var TOPNAV_ITEMS = [
    { action: 'main',     label: 'Главная' },
    { action: 'movie',    label: 'Фильмы' },
    { action: 'tv',       label: 'Сериалы' },
    { action: 'cartoon',  label: 'Мультфильмы' },
    { action: 'favorite', label: 'Избранное' },
    { action: 'history',  label: 'История' }
  ];

  var ICONS = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>'
  };

  var clockTimer = null;

  function updateClock() {
    var el = qs('.glasstv-clock');
    if (!el) return;
    var d = new Date();
    el.textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  function buildTopnav() {
    var head = qs('.head__body') || qs('.head');
    if (!head) return false;

    var nav = qs('.glasstv-topnav', head);
    if (!nav) {
      nav = document.createElement('div');
      nav.className = 'glasstv-topnav';
      head.insertBefore(nav, head.firstChild);
    }
    nav.innerHTML = '';

    TOPNAV_ITEMS.forEach(function (def) {
      var src = menuItem(def.action);
      if (!src || src.classList.contains('hidden')) return;
      var btn = document.createElement('div');
      btn.className = 'glasstv-topnav__item selector';
      btn.setAttribute('tabindex', '0');
      btn.setAttribute('data-action', def.action);
      btn.textContent = def.label;
      bindAction(btn, function () { openAction(def.action, src); });
      nav.appendChild(btn);
    });

    function iconBtn(role, handler) {
      var btn = document.createElement('div');
      btn.className = 'glasstv-topnav__item glasstv-topnav__item--icon selector';
      btn.setAttribute('tabindex', '0');
      btn.innerHTML = ICONS[role];
      bindAction(btn, handler);
      nav.appendChild(btn);
    }
    iconBtn('search', function () {
      var s = qs('.head__search.selector') || qs('.head__search') || menuItem('search');
      if (s) triggerNative(s);
    });
    iconBtn('settings', function () {
      var s = menuItem('settings');
      if (s) triggerNative(s);
      else try { Lampa.Activity.push({ component: 'settings' }); } catch (e) { }
    });

    var old = qs('.glasstv-clock', head);
    if (old) old.remove();
    if (flagOn(K.clock)) {
      var clock = document.createElement('div');
      clock.className = 'glasstv-clock';
      head.appendChild(clock);
      updateClock();
      if (!clockTimer) clockTimer = setInterval(updateClock, 20000);
    }

    syncTopnavActive();
    return true;
  }

  function syncTopnavActive() {
    var nav = qs('.glasstv-topnav');
    if (!nav) return;
    qsa('.glasstv-topnav__item[data-action]', nav).forEach(function (btn) {
      btn.classList.remove('is-active');
      var src = menuItem(btn.getAttribute('data-action'));
      if (src && (src.classList.contains('active') || src.classList.contains('focus') || src.classList.contains('hover'))) {
        btn.classList.add('is-active');
      }
    });
  }

  function registerHeadController() {
    if (!window.Lampa || !Lampa.Controller || !window.$) return;
    Lampa.Controller.add('head', {
      toggle: function () {
        var headEl = qs('.head__body') || qs('.head');
        if (!headEl) return;
        var view = $(headEl);
        var first = qs('.glasstv-topnav__item.selector', headEl) || qs('.selector', headEl);
        Lampa.Controller.collectionSet(view);
        Lampa.Controller.collectionFocus(first || false, view, true);
      },
      update: function () { },
      left: function () {
        if (window.Navigator && Navigator.canmove && !Navigator.canmove('left')) {
          try { Lampa.Controller.toggle('glasstv_sidebar'); } catch (e) { }
          return;
        }
        if (window.Navigator && Navigator.move) Navigator.move('left');
      },
      right: function () { if (window.Navigator && Navigator.move) Navigator.move('right'); },
      up: function () { },
      down: function () {
        if (window.Navigator && Navigator.canmove && Navigator.canmove('down')) { Navigator.move('down'); return; }
        try { Lampa.Controller.toggle('content'); } catch (e) { }
      },
      back: function () { try { Lampa.Controller.toggle('glasstv_sidebar'); } catch (e) { } }
    });
  }

  /* ============================================================
     Hero-баннер (только постеры)
     ============================================================ */
  var heroItems = [];
  var heroIndex = 0;
  var heroTimer = null;
  var logoCache = {};
  var heroControllerPatched = false;

  function isOnMainPage() {
    try {
      if (window.Lampa && Lampa.Activity) {
        var a = Lampa.Activity.active();
        if (a && a.component) return a.component === 'main';
      }
    } catch (e) { }
    return false;
  }

  function heroIntervalMs() {
    var v = parseInt(store(K.interval, '8'), 10);
    return (v >= 4 && v <= 60 ? v : 8) * 1000;
  }

  function cardData(el) {
    if (!el) return null;
    try { if (el.card_data) return el.card_data; } catch (e) { }
    return null;
  }

  function itemType(item) {
    if (item.media_type === 'tv' || item.media_type === 'movie') return item.media_type;
    if (item.number_of_seasons || item.seasons || item.first_air_date) return 'tv';
    return 'movie';
  }

  function fetchLogo(id, type, cb) {
    var key = type + '/' + id;
    if (key in logoCache) return cb(logoCache[key]);
    var url = 'https://api.themoviedb.org/3/' + type + '/' + id +
      '/images?api_key=' + TMDB_KEY + '&include_image_language=ru,en,null';
    try {
      fetch(url).then(function (r) { return r.json(); }).then(function (data) {
        var logo = null;
        if (data && data.logos && data.logos.length) {
          var ru = data.logos.filter(function (l) { return l.iso_639_1 === 'ru'; });
          var en = data.logos.filter(function (l) { return l.iso_639_1 === 'en'; });
          logo = ru[0] || en[0] || data.logos[0];
        }
        logoCache[key] = logo;
        cb(logo);
      }, function () { logoCache[key] = null; cb(null); });
    } catch (e) { cb(null); }
  }

  function collectHeroItems() {
    heroItems = [];
    var scope = qs('.activity--active .scroll__content') || qs('.scroll__content');
    if (!scope) return;
    /* берём кандидатов из первых строк, пока не наберём 5 с бекдропами */
    var lines = qsa('.items-line', scope).slice(0, 4);
    for (var l = 0; l < lines.length && heroItems.length < 5; l++) {
      var cards = qsa('.card', lines[l]);
      for (var i = 0; i < cards.length && heroItems.length < 5; i++) {
        var data = cardData(cards[i]);
        if (data && data.id && data.backdrop_path) heroItems.push(data);
      }
    }
  }

  function buildHero() {
    if (!flagOn(K.hero)) return;
    if (!isOnMainPage()) return;
    if (qs('.glasstv-hero')) return;

    collectHeroItems();
    if (!heroItems.length) return;

    var scope = qs('.activity--active .scroll__content') || qs('.scroll__content');
    var line = qs('.items-line', scope);
    if (!line) return;

    var hero = document.createElement('div');
    hero.className = 'glasstv-hero';
    hero.innerHTML =
      '<img class="glasstv-hero__bg" alt="">' +
      '<div class="glasstv-hero__scrim"></div>' +
      '<div class="glasstv-hero__content">' +
      '  <div class="glasstv-hero__badge"></div>' +
      '  <img class="glasstv-hero__logo" alt="" style="display:none">' +
      '  <div class="glasstv-hero__title"></div>' +
      '  <div class="glasstv-hero__meta"></div>' +
      '  <div class="glasstv-hero__overview"></div>' +
      '  <div class="glasstv-hero__play selector" tabindex="0">Смотреть</div>' +
      '</div>' +
      '<div class="glasstv-hero__dots"></div>';

    line.parentNode.insertBefore(hero, line);

    bindAction(qs('.glasstv-hero__play', hero), function () {
      var item = heroItems[heroIndex];
      if (!item) return;
      try {
        Lampa.Activity.push({
          url: '', title: item.title || item.name || '', component: 'full',
          id: item.id, method: itemType(item),
          source: Lampa.Storage.field('source'), card: item
        });
      } catch (e) { }
    });

    renderHeroSlide(0);
    startHeroRotation();
    patchHeroRouting();
  }

  function renderHeroSlide(idx) {
    var hero = qs('.glasstv-hero');
    if (!hero || !heroItems.length) return;
    heroIndex = ((idx % heroItems.length) + heroItems.length) % heroItems.length;
    var item = heroItems[heroIndex];
    var myId = item.id;

    var bg = qs('.glasstv-hero__bg', hero);
    var src = tmdbImg('w1280', item.backdrop_path);
    if (bg.getAttribute('src') !== src) {
      bg.classList.remove('is-loaded');
      bg.onload = function () { bg.classList.add('is-loaded'); };
      bg.src = src;
    }

    qs('.glasstv-hero__badge', hero).textContent = itemType(item) === 'tv' ? 'Сериал' : 'Фильм';
    var year = (item.release_date || item.first_air_date || '').slice(0, 4);
    var genres = (item.genres || []).map(function (g) { return g && g.name; }).filter(Boolean).slice(0, 3);
    qs('.glasstv-hero__meta', hero).textContent = [year, genres.join(' · ')].filter(Boolean).join(' · ');
    qs('.glasstv-hero__overview', hero).textContent = item.overview || '';

    var titleEl = qs('.glasstv-hero__title', hero);
    var logoEl = qs('.glasstv-hero__logo', hero);
    titleEl.textContent = item.title || item.name || '';
    titleEl.style.display = '';
    logoEl.style.display = 'none';

    fetchLogo(myId, itemType(item), function (logo) {
      if (!heroItems[heroIndex] || heroItems[heroIndex].id !== myId) return;
      if (logo && logo.path) {
        logoEl.src = tmdbImg('w500', logo.path);
        logoEl.style.display = '';
        titleEl.style.display = 'none';
      }
    });

    var dots = qs('.glasstv-hero__dots', hero);
    dots.innerHTML = '';
    for (var i = 0; i < heroItems.length; i++) {
      var d = document.createElement('div');
      d.className = 'glasstv-hero__dot' + (i === heroIndex ? ' is-on' : '');
      dots.appendChild(d);
    }
  }

  function startHeroRotation() {
    stopHeroRotation();
    if (heroItems.length < 2) return;
    heroTimer = setInterval(function () {
      if (!qs('.glasstv-hero')) { stopHeroRotation(); return; }
      renderHeroSlide(heroIndex + 1);
    }, heroIntervalMs());
  }
  function stopHeroRotation() {
    if (heroTimer) { clearInterval(heroTimer); heroTimer = null; }
  }

  function removeHero() {
    stopHeroRotation();
    var hero = qs('.glasstv-hero');
    if (hero) hero.remove();
    heroItems = [];
    heroIndex = 0;
  }

  /* навигация пультом: head <-> hero <-> контент */
  function patchHeroRouting() {
    if (heroControllerPatched) return;
    if (!window.Lampa || !Lampa.Controller || !window.$) return;
    heroControllerPatched = true;

    Lampa.Controller.add('glasstv_hero', {
      toggle: function () {
        var hero = qs('.glasstv-hero');
        var btn = qs('.glasstv-hero__play', hero || document);
        if (!hero || !btn) { try { Lampa.Controller.toggle('content'); } catch (e) { } return; }
        Lampa.Controller.collectionSet($(hero));
        Lampa.Controller.collectionFocus(btn, $(hero));
      },
      update: function () { },
      up: function () {
        if (window.Navigator && Navigator.canmove && Navigator.canmove('up')) { Navigator.move('up'); return; }
        try { Lampa.Controller.toggle('head'); } catch (e) { }
      },
      down: function () {
        if (window.Navigator && Navigator.canmove && Navigator.canmove('down')) { Navigator.move('down'); return; }
        try { Lampa.Controller.toggle('content'); } catch (e) { }
      },
      left: function () {
        if (heroItems.length > 1 && heroIndex > 0) { renderHeroSlide(heroIndex - 1); startHeroRotation(); return; }
        try { Lampa.Controller.toggle('glasstv_sidebar'); } catch (e) { }
      },
      right: function () {
        if (heroItems.length > 1) { renderHeroSlide(heroIndex + 1); startHeroRotation(); }
      },
      back: function () { try { Lampa.Controller.toggle('content'); } catch (e) { } }
    });

    /* подменяем маршрутизацию head <-> content, когда hero на месте */
    var origToggle2 = Lampa.Controller.toggle.bind(Lampa.Controller);
    Lampa.Controller.toggle = function (name) {
      try {
        if (name && qs('.glasstv-hero')) {
          var en = Lampa.Controller.enabled && Lampa.Controller.enabled();
          var cur = en && en.name;
          if (name === 'head' && (cur === 'items_line' || cur === 'content')) name = 'glasstv_hero';
          else if (name === 'content' && cur === 'head') name = 'glasstv_hero';
        }
      } catch (e) { }
      return origToggle2(name);
    };
  }

  /* ============================================================
     Карточки: только подмена картинки на бекдроп
     (рейтинг стилизуем CSS — штатный бейдж уже есть)
     ============================================================ */
  function processCards(root) {
    if (!flagOn(K.backdrop, 'on')) return;
    qsa('.card:not([data-glasstv])', root).forEach(function (card) {
      card.setAttribute('data-glasstv', '1');
      var data = cardData(card);
      if (!data || !data.backdrop_path) return;
      var img = qs('.card__img', card);
      if (img) {
        var url = tmdbImg('w780', data.backdrop_path);
        if (img.tagName === 'IMG') img.src = url;
        else img.style.backgroundImage = 'url(' + url + ')';
      }
    });
  }

  var cardObserver = null;
  function observeCards() {
    if (cardObserver || typeof MutationObserver !== 'function') return;
    var scheduled = false;
    cardObserver = new MutationObserver(function () {
      if (scheduled) return;
      scheduled = true;
      setTimeout(function () {
        scheduled = false;
        processCards(document.body);
      }, 250);
    });
    cardObserver.observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     Настройки
     ============================================================ */
  function registerSettings() {
    if (!window.Lampa || !Lampa.SettingsApi) return;
    try { Lampa.Template.add('settings_' + PLUGIN_ID, '<div></div>'); } catch (e) { }

    Lampa.SettingsApi.addComponent({
      component: PLUGIN_ID,
      name: 'Glass TV',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>'
    });

    function param(name, type, values, def, title, descr) {
      var p = {
        component: PLUGIN_ID,
        param: { name: name, type: type, default: def },
        field: { name: title, description: descr },
        onChange: function () { }
      };
      if (values) p.param.values = values;
      Lampa.SettingsApi.addParam(p);
    }

    param(K.enable, 'trigger', null, 'on', 'Включить тему', 'Применяется после перезапуска Lampa');
    param(K.hero, 'trigger', null, 'on', 'Hero-баннер', 'Баннер с ротацией постеров на главной');
    param(K.interval, 'select', { '5': '5 сек', '8': '8 сек', '12': '12 сек', '20': '20 сек' }, '8',
      'Скорость ротации', 'Пауза между слайдами баннера');
    param(K.backdrop, 'trigger', null, 'on', 'Горизонтальные карточки', 'Бекдропы вместо вертикальных постеров');
    param(K.clock, 'trigger', null, 'on', 'Часы', 'Часы в правом верхнем углу');
  }

  /* ============================================================
     Запуск
     ============================================================ */
  function applyFlags() {
    if (!document.body) return;
    document.body.classList.toggle('glasstv-backdrop', flagOn(K.backdrop, 'on'));
  }

  function startPlugin() {
    if (!flagOn(K.enable)) return;
    injectStyle();
    if (document.body) document.body.classList.add(BODY_CLASS);
    applyFlags();
    registerSettings();
    registerSidebarController();
    registerHeadController();
    buildSidebar();
    buildTopnav();
    observeCards();
    processCards(document.body);

    /* hero: контент главной подгружается асинхронно — пробуем 30 секунд */
    var attempts = 0;
    var poll = setInterval(function () {
      attempts++;
      if (attempts > 30 || qs('.glasstv-hero') || !isOnMainPage()) { clearInterval(poll); }
      else buildHero();
    }, 1000);

    /* перестройка при смене активности */
    try {
      Lampa.Listener.follow('activity', function (e) {
        if (e.type === 'start' || e.type === 'resume') {
          setTimeout(function () {
            buildSidebar();
            buildTopnav();
            if (isOnMainPage() && !qs('.glasstv-hero')) buildHero();
            if (!isOnMainPage()) removeHero();
            processCards(document.body);
          }, 400);
        }
      });
    } catch (e) { }

    /* если Lampa пересоберёт меню — пересобираем панель */
    var menu = qs('.menu');
    if (menu && typeof MutationObserver === 'function') {
      var mo = new MutationObserver(function () {
        setTimeout(function () { buildSidebar(); buildTopnav(); }, 300);
      });
      mo.observe(menu, { childList: true, subtree: true });
    }
  }

  function boot() {
    if (!flagOn(K.enable)) { registerSettings(); return; }
    startPlugin();
  }

  if (window.appready) boot();
  else {
    try {
      Lampa.Listener.follow('app', function (e) {
        if (e.type === 'ready') boot();
      });
    } catch (e) {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
      else boot();
    }
  }

})();
