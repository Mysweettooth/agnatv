(function () {
  'use strict';

  /* ============================================================
     Glass TV v11 — лёгкая тема для Lampa
     Модули: верхняя панель + часы · боковое меню (сдвигает
     контент) · hero-баннер (только постеры) · карточки ·
     страница фильма в стиле Apple TV + встроенный full_hero
     (мета-строка, описание под заголовком, прогресс просмотра,
     CUB-рейтинг, интеграция np_unwatched).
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
    /* стекло как в оригинальном agnative */
    var PANEL = 'rgba(22,24,30,.28)';
    var PANEL_BORDER = 'rgba(255,255,255,.10)';
    var PANEL_SHADOW = 'inset 0 1px 0 rgba(255,255,255,.10), 0 8px 18px rgba(0,0,0,.12)';
    var GLASS = 'backdrop-filter: blur(18px) saturate(140%); -webkit-backdrop-filter: blur(18px) saturate(140%);';
    var GLASS_BIG = 'backdrop-filter: blur(22px) saturate(140%) !important; -webkit-backdrop-filter: blur(22px) saturate(140%) !important;';
    return [
      /* --- базовый фон и прозрачные шапки --- */
      B + ' .head, ' + B + ' .head__body, ' + B + ' .head__wrapper, ' + B + ' .head__layer {',
      '  background: transparent !important; box-shadow: none !important; border: none !important;',
      '  backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }',
      B + ' .head__body { position: relative !important; z-index: 12 !important;',
      '  height: auto !important; min-height: 0 !important; padding: .46em 1.1em !important;',
      '  display: flex !important; align-items: center; gap: .6em; overflow: visible !important; }',

      /* --- штатные элементы шапки прячем всё, кроме бургера, стрелки и наших панелей --- */
      B + ' .head__body > *:not(.head__back-icon):not(.head__back):not(.head__menu-icon):not(.glasstv-topnav):not(.glasstv-clock) { display: none !important; }',
      B + ' .head__menu-icon, ' + B + ' .head__back-icon, ' + B + ' .head__back {',
      '  width: 2.6em; height: 2.6em; min-width: 2.6em; border-radius: 50%; box-sizing: border-box;',
      '  display: inline-flex; align-items: center; justify-content: center; overflow: hidden;',
      '  background: rgba(12,14,20,.55) !important; border: 1px solid rgba(255,255,255,.14) !important;',
      '  margin: 0 0 0 .15em !important; flex: 0 0 auto;',
      '  backdrop-filter: blur(10px) saturate(140%); -webkit-backdrop-filter: blur(10px) saturate(140%);',
      '  box-shadow: inset 0 1px 0 rgba(255,255,255,.10), 0 6px 14px rgba(0,0,0,.18) !important; }',
      B + ' .head__menu-icon svg, ' + B + ' .head__back-icon svg, ' + B + ' .head__back svg {',
      '  width: 1.15em; height: 1.15em; flex: 0 0 auto; }',

      B + ' .wrap__content, ' + B + ' .layer--height, ' + B + ' .layer--width,',
      B + ' .wrap__content > *, ' + B + ' .layer--height > *, ' + B + ' .layer--width > * {',
      '  background: transparent !important; background-image: none !important; box-shadow: none !important;',
      '  backdrop-filter: none !important; -webkit-backdrop-filter: none !important;',
      '  mask-image: none !important; -webkit-mask-image: none !important; }',
      B + ' .wrap__content { transition: margin-left .28s cubic-bezier(.22,.61,.36,1) !important; }',

      /* --- живой фон Lampa оставляем, только чуть затемняем страницу --- */
      'body.' + BODY_CLASS + ' { background: #0d0f13 !important; }',
      B + ' .background { opacity: .85; }',

      /* --- без тёмной полосы под шапкой: стеклу нужен живой фон --- */
      B + ' .head__body { z-index: 12 !important; }',

      /* --- панели поверх (настройки, модалки, селекты): непрозрачные и выше --- */
      B + ' .settings__content, ' + B + ' .modal__content, ' + B + ' .selectbox__content {',
      '  background: rgba(16,18,24,.48) !important; box-shadow: 0 14px 36px rgba(0,0,0,.35) !important;',
      '  border: 1px solid ' + PANEL_BORDER + ' !important; border-radius: 1.2em !important; ' + GLASS_BIG + ' }',
      /* внутренние слои — прозрачные, иначе двойная рамка */
      B + ' .settings__body, ' + B + ' .modal__body, ' + B + ' .selectbox__body {',
      '  background: transparent !important; border: none !important; box-shadow: none !important; }',
      /* пункты настроек — плитки, как в agnative */
      B + ' .settings__content .settings__item { background: rgba(255,255,255,.07) !important;',
      '  border-radius: .9em !important; margin-bottom: .45em !important; }',
      B + ' .settings__content .settings__item.focus, ' + B + ' .settings__content .settings__item.hover {',
      '  background: rgba(255,255,255,.16) !important; }',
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
      '  background: rgba(22,24,30,.42); border: 1px solid ' + PANEL_BORDER + '; border-radius: 1.2em;',
      '  backdrop-filter: blur(22px) saturate(140%); -webkit-backdrop-filter: blur(22px) saturate(140%);',
      '  box-shadow: inset 0 1px 0 rgba(255,255,255,.10), 0 14px 36px rgba(0,0,0,.3);',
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

      /* --- верхняя панель: центральная пилюля (пуленепробиваемое центрирование) --- */
      B + ' .glasstv-topnav { position: absolute; left: 0; right: 0; top: .46em; margin: 0 auto;',
      '  z-index: 20; width: max-content; max-width: calc(100vw - 9em); height: 2.6em;',
      '  display: inline-flex; align-items: center; gap: .1em; padding: 0 .45em; box-sizing: border-box;',
      '  background: ' + PANEL + '; border: 1px solid ' + PANEL_BORDER + '; border-radius: 999px; ' + GLASS,
      '  box-shadow: ' + PANEL_SHADOW + '; }',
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
      '  background: ' + PANEL + '; border: 1px solid ' + PANEL_BORDER + '; border-radius: 999px; ' + GLASS,
      '  box-shadow: ' + PANEL_SHADOW + ';',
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

      /* --- карточки: горизонтальные, стиль agnative --- */
      B + '.glasstv-backdrop .items-line .card, ' + B + '.glasstv-backdrop .category-full .card { width: 19em !important; }',
      B + '.glasstv-backdrop .items-line .card__view, ' + B + '.glasstv-backdrop .category-full .card__view {',
      '  padding-bottom: 52% !important; height: 0 !important; }',
      B + '.glasstv-backdrop .items-line .card__img, ' + B + '.glasstv-backdrop .category-full .card__img {',
      '  position: absolute !important; top: 0; left: 0; right: 0; bottom: 0;',
      '  padding-bottom: 0 !important; height: 100% !important; }',
      B + ' .card { transition: transform .22s ease; }',
      B + ' .card.focus, ' + B + ' .card.hover { transform: scale(1.045); z-index: 5; box-shadow: none !important; }',
      /* скругление и мягкая тень */
      B + ' .card .card__view { border-radius: 1.05em !important; overflow: hidden !important;',
      '  box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 6px 14px rgba(0,0,0,.14), 0 12px 28px rgba(0,0,0,.16) !important; }',
      B + ' .card .card__img { border-radius: 1.05em !important; }',
      /* штатную толстую рамку фокуса выключаем совсем */
      B + ' .card .card__view:after, ' + B + ' .card.focus:after { display: none !important; content: none !important;',
      '  border: none !important; box-shadow: none !important; }',
      /* мягкое полупрозрачное свечение фокуса, как у agnative */
      B + ' .card.focus .card__view { box-shadow: inset 0 1px 0 rgba(255,255,255,.22),',
      '  0 0 0 2px rgba(120,160,255,.75), 0 18px 42px rgba(0,0,0,.3) !important; }',
      /* градиент снизу карточки под текст */
      B + ' .card .card__view:before { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 62%;',
      '  z-index: 1; pointer-events: none; border-radius: 0 0 1.05em 1.05em;',
      '  background: linear-gradient(to top, rgba(8,10,14,.82) 0%, rgba(8,10,14,.35) 55%, rgba(8,10,14,0) 100%); }',
      /* штатный бейдж рейтинга в стиле пилюли */
      B + ' .card__vote { position: absolute !important; top: .5em !important; right: .5em !important;',
      '  left: auto !important; bottom: auto !important; z-index: 3;',
      '  padding: .12em .55em !important; border-radius: 999px !important;',
      '  font-size: .85em !important; font-weight: 800 !important; color: #fff !important;',
      '  background: rgba(12,14,20,.6) !important; line-height: 1.5 !important; }',
      /* название и мета поверх картинки (наш оверлей из JS), штатный текст под карточкой прячем */
      B + ' .card > .card__title, ' + B + ' .card > .card__age { display: none !important; }',
      B + ' .card__gtv-overlay { position: absolute; left: 0; right: 0; bottom: 0; z-index: 2; pointer-events: none;',
      '  padding: 1.6em .95em .7em; border-radius: 0 0 1.05em 1.05em; box-sizing: border-box; }',
      B + ' .card__gtv-title { color: #fff; font-size: .98em; font-weight: 800; line-height: 1.15;',
      '  text-shadow: 0 1px 2px rgba(0,0,0,.95), 0 2px 8px rgba(0,0,0,.85);',
      '  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }',
      B + ' .card__gtv-meta { color: rgba(255,255,255,.9); font-size: .76em; margin-top: .25em; line-height: 1.25;',
      '  text-shadow: 0 1px 2px rgba(0,0,0,.95), 0 2px 6px rgba(0,0,0,.85); }',
      /* бейдж типа слева сверху, как nfx-card-logo у agnative */
      B + ' .card__gtv-badge { position: absolute; top: .6em; left: .7em; z-index: 4; pointer-events: none;',
      '  padding: .3em .8em; border-radius: .9em; background: rgba(12,14,20,.62);',
      '  border: 1px solid rgba(255,255,255,.12); color: rgba(255,255,255,.96);',
      '  font-size: .72em; font-weight: 800; letter-spacing: .05em;',
      '  backdrop-filter: blur(10px) saturate(140%); -webkit-backdrop-filter: blur(10px) saturate(140%); }',

      /* --- страница фильма в стиле snack/Apple TV --- */
      B + ' .full-start { background: #0d0f13; }',
      B + ' .full-start__background { left: 0 !important; top: 0 !important; width: 100% !important;',
      '  height: 100vh !important; object-fit: cover !important; -webkit-mask-image: none !important;',
      '  mask-image: none !important; }',
      /* вуаль на весь экран сразу при открытии: низ картинки уходит в цвет фона, */
      /* сверху лёгкое затемнение под верхнюю панель, слева под текст */
      B + ' .full-start:after { content: ""; position: absolute; left: 0; top: 0; width: 100%; height: 100vh;',
      '  pointer-events: none; z-index: 0;',
      '  background: linear-gradient(to bottom, rgba(13,15,19,.55) 0%, rgba(13,15,19,0) 16%),',
      '  linear-gradient(to top, #0d0f13 2%, rgba(13,15,19,.62) 32%, rgba(13,15,19,.2) 55%, rgba(13,15,19,0) 78%),',
      '  linear-gradient(to right, rgba(13,15,19,.45) 0%, rgba(13,15,19,0) 55%); }',
      B + ' .full-start-new__left { display: none !important; }',
      B + ' .full-start-new__right { margin: 0 !important; padding: 0 !important; background: none !important;',
      '  border-radius: 0 !important; box-shadow: none !important; width: 100% !important; max-width: none !important;',
      '  backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }',
      B + ' .full-start-new { padding: 0 3.5em 2em !important; }',
      B + ' .full-start-new__body { min-height: 62vh; display: flex; align-items: stretch;',
      '  position: relative; z-index: 1; }',
      B + ' .full-start-new__tagline { display: none !important; }',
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
      /* кнопки — штатные полупрозрачные, как в оригинальном full_hero */
      B + ' .full-start-new__buttons .full-start__button.focus { transform: scale(1.06); }',

      /* --- описание переносится наверх встроенным модулем full_hero, оригинал прячем --- */
      B + ' .full-descr__text { display: none !important; }'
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

    /* штатное меню перенаправляем в нашу панель; повторный бургер — закрывает её */
    Lampa.Controller.add('menu', {
      toggle: function () {
        var cur = null;
        try { var en = Lampa.Controller.enabled && Lampa.Controller.enabled(); cur = en && en.name; } catch (e) { }
        if (cur === 'glasstv_sidebar') { try { Lampa.Controller.toggle('content'); } catch (e) { } }
        else { try { Lampa.Controller.toggle('glasstv_sidebar'); } catch (e) { } }
      },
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

  /* навигация у hero — штатная: кнопка «Смотреть» обычный .selector внутри
     контента, Lampa сама доводит до неё фокус и крутит страницу вверх/вниз */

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
      /* бейдж типа + оверлей с названием поверх картинки, как у agnative */
      var view = qs('.card__view', card);
      if (view) {
        var badge = document.createElement('div');
        badge.className = 'card__gtv-badge';
        badge.textContent = itemType(data) === 'tv' ? 'СЕРИАЛ' : 'ФИЛЬМ';
        view.appendChild(badge);
        var year = (data.release_date || data.first_air_date || '').slice(0, 4);
        var genres = (data.genres || []).map(function (g) { return g && g.name; }).filter(Boolean).slice(0, 2).join(', ');
        var ov = document.createElement('div');
        ov.className = 'card__gtv-overlay';
        ov.innerHTML = '<div class="card__gtv-title"></div><div class="card__gtv-meta"></div>';
        qs('.card__gtv-title', ov).textContent = data.title || data.name || '';
        qs('.card__gtv-meta', ov).textContent = [year, genres].filter(Boolean).join('  ·  ');
        view.appendChild(ov);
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

    /* если Lampa перерисует шапку (страница фильма и т.п.) — возвращаем пилюлю и часы */
    var headEl = qs('.head__body') || qs('.head');
    if (headEl && typeof MutationObserver === 'function') {
      var headTimer = null;
      var ho = new MutationObserver(function () {
        if (headTimer) return;
        headTimer = setTimeout(function () {
          headTimer = null;
          var h = qs('.head__body') || qs('.head');
          if (h && !qs('.glasstv-topnav', h)) buildTopnav();
        }, 250);
      });
      ho.observe(headEl, { childList: true, subtree: false });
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


/* ============================================================
   Встроенный плагин full_hero (igorek1986) — код без изменений.
   Страница фильма: мета-строка и описание под заголовком,
   прогресс просмотра (Timeline / np_unwatched), CUB-рейтинг.
   ============================================================ */
!function(){"use strict";window.full_hero_plugin=!0;var e=document.createElement("style");e.textContent=["@media screen and (min-width: 767px) {","    .full-start-new__left { display: none; }","}",".full-start-new__poster .np-unwatched-progress,",".full-start-new__poster .np-unwatched-remaining,",".full-start-new__poster .np-unwatched-next,",".full-start-new__poster .serial-status__type,",".full-start-new__poster .serial-status__status {","    display: none !important;","}",".fh-meta {","    color: rgba(255,255,255,.6); font-size: 1.2em;","    display: flex; align-items: center; flex-wrap: wrap; gap: 0.6em;","    margin: 0 0 0.5em;","}",".fh-meta span { color: #fff; }",".fh-descr {","    color: rgba(255,255,255,.75); font-size: 1em; line-height: 1.4;","    margin: 0.6em 0 1em; max-width: 46em;","}",".full-descr__text { display: none; }",".full-descr__left > .full-start-new__details {","    margin-bottom: 0.8em;","}",".full-start-new__head {","    display: flex; align-items: center;","    flex-wrap: wrap; gap: 0.8em;","}",".full-start-new__head .full-start-new__rate-line {","    margin-left: auto;","}","@media screen and (min-width: 767px) {","    .full-start-new__body { align-items: stretch; }","    .full-start-new__right { display: flex; flex-direction: column; }","    .full-start-new__title { margin-top: auto; }","}",".fh-progress-wrap {","    max-height: 0; margin-top: 0; margin-bottom: 0; opacity: 0; overflow: hidden;","    transition: max-height 0.4s ease, margin 0.4s ease, opacity 0.3s ease;","}",".fh-progress-wrap--show {","    max-height: 6em; margin-top: 1.1em; margin-bottom: 1.1em; opacity: 1;","}",".fh-progress-text {","    color: rgba(255,255,255,.75); font-size: 1em; font-weight: 500; margin-bottom: 0.5em;","    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;","}",".fh-progress-bar {","    position: relative; height: 0.25em; border-radius: 0.25em;","    background: rgba(255,255,255,.15); overflow: hidden;","}",".fh-progress-bar > div {","    position: absolute; left: 0; top: 0; bottom: 0; width: 0;","    background: #fff; border-radius: 0.25em; transition: width 0.4s ease;","}",".full-start-new__buttons .np-status-btn svg path,",".full-start-new__buttons .np-status-btn svg circle {","    stroke-width: 2.4;","}",".full-start-new__reactions .reaction {","    height: 2.6em; box-sizing: border-box;","}"].join("\n"),document.head.appendChild(e);function t(e){return e&&e.id?e.id+"_tv":""}function r(e){if(!e||!e.id)return!0;var t=Lampa.Activity.active&&Lampa.Activity.active();if(!t||"full"!==t.component)return!1;var r=t.card_data||t.card||t.movie;return!r||!r.id||String(r.id)===String(e.id)}function n(e){return(e=parseInt(e,10)||0)<10?"0"+e:""+e}function a(){var e=document.querySelector(".full-start-new__buttons");if(!e||!e.parentNode)return null;var t=e.parentNode.querySelector(".fh-progress-wrap");return t||((t=document.createElement("div")).className="fh-progress-wrap",t.innerHTML='<div class="fh-progress-text"></div><div class="fh-progress-bar"><div></div></div>',e.parentNode.insertBefore(t,e)),t}function i(e,t,r,n){if(t){var i=a();if(i){var o=i.querySelector(".fh-progress-text"),s=i.querySelector(".fh-progress-bar > div"),l=Math.max(0,Math.min(100,Math.round(e/t*100))),u=[];n&&u.push(n.replace("/","")),r?u.push("осталось "+r):u.push("Просмотрено "+e+" из "+t),o.textContent=u.join(" · "),s.style.width=l+"%",i.classList.add("fh-progress-wrap--show")}}}function o(e){if(window.Lampa&&Lampa.Timeline&&Lampa.Timeline.watchedEpisode){var t=(e.seasons||[]).filter(function(e){return e.season_number>0&&e.episode_count>0});if(t.length){t.sort(function(e,t){return e.season_number-t.season_number});for(var r=0,a=0,o=null,s=0;s<t.length;s++)for(var l=t[s],u=1;u<=l.episode_count;u++){a++;var c=0;try{c=Lampa.Timeline.watchedEpisode(e,l.season_number,u)||0}catch(e){}c>=90?r++:o||(o="S"+n(l.season_number)+"/E"+n(u))}r&&i(r,a,a-r,o)}}}function s(e){var t=Math.round(e/60);if(t<1)return"";if(t<60)return t+" мин";var r=t%60;return Math.floor(t/60)+" ч"+(r?" "+r+" мин":"")}function l(e){if(window.Lampa&&Lampa.Timeline&&Lampa.Timeline.watched){var t;try{t=Lampa.Timeline.watched(e,!0)}catch(e){return}if(t&&t.percent){var r=t.duration&&t.time?t.duration-t.time:0;!function(e,t,r){if(e){var n=a();if(n){var i=n.querySelector(".fh-progress-text"),o=n.querySelector(".fh-progress-bar > div"),l=Math.max(0,Math.min(100,Math.round(e))),u=[],c=s(t);u.push(c?"Просмотрено "+c:"Просмотрено");var d=s(r);d&&u.push("осталось "+d),i.textContent=u.join(" · "),o.style.width=l+"%",n.classList.add("fh-progress-wrap--show")}}}(t.percent,t.time,r)}}}var u=null;function c(e){if(e.detail&&e.detail.card_id===u){var r=Lampa.Activity.active&&Lampa.Activity.active(),n=r&&(r.card_data||r.card||r.movie);if(!n||t(n)!==u)return document.removeEventListener("np-unwatched-progress",c),void(u=null);e.detail.found?i(e.detail.watched,e.detail.aired,e.detail.remaining,e.detail.next_episode):o(n)}}function d(e){if(function(e){return!(!e||!(e.number_of_seasons||e.seasons||e.first_air_date||e.original_name))}(e)){var n=t(e),a=!1;if(window.np_unwatched_plugin){u!==n&&(document.removeEventListener("np-unwatched-progress",c),u=n,document.addEventListener("np-unwatched-progress",c));var i=function(e){e.detail&&e.detail.card_id===n&&(a=!0,document.removeEventListener("np-unwatched-progress",i))};document.addEventListener("np-unwatched-progress",i),setTimeout(function(){document.removeEventListener("np-unwatched-progress",i),!a&&r(e)&&o(e)},1500)}else o(e)}else l(e)}function f(e){var t;(t=document.querySelector(".fh-progress-wrap"))&&t.classList.remove("fh-progress-wrap--show"),a(),d(e)}function m(){var e=document.querySelector(".full-start-new__head"),t=document.querySelector(".full-start-new__rate-line");e&&t&&(!function(){var e=document.querySelector(".full-start-new__head"),t=document.querySelector(".full-start-new__right");if(e&&t&&!t.querySelector(".fh-meta")){var r=document.createElement("div");for(r.className="fh-meta";e.firstChild;)r.appendChild(e.firstChild);var n=t.querySelector(".full-start-new__title");n?n.parentNode.insertBefore(r,n.nextSibling):t.insertBefore(r,t.firstChild)}}(),e.appendChild(t))}function p(e){var t=document.querySelector(".full-start-new__right");if(t){var r=document.querySelector(".full-descr__left"),n=document.querySelector(".full-descr__text");if(r&&n){if(document.querySelector(".full-start-new__right")===t){for(var a=document.querySelectorAll(".fh-descr"),i=0;i<a.length;i++)a[i].remove();var o=t.querySelector(".full-start-new__tagline"),s=t.querySelector(".fh-meta"),l=t.querySelector(".full-start-new__title"),u=o||s||l,c=n.textContent.trim();if(u&&c){var d=document.createElement("div");d.className="fh-descr",d.textContent=c,u.parentNode.insertBefore(d,u.nextSibling)}var f=t.querySelector(".full-start-new__details");f&&r.insertBefore(f,r.firstChild)}}else e<20&&setTimeout(function(){p((e||0)+1)},300)}}Lampa.Listener.follow("activity",function(e){if("archive"===e.type&&"full"===e.component){var t=e.object&&e.object.card;t&&setTimeout(function(){r(t)&&d(t)},1500)}});Lampa.Listener.follow("full",function(e){"complite"===e.type&&e.data&&e.data.movie&&(function(){for(var e=document.querySelector(".full-start-new");e&&(!e.classList||!e.classList.contains("scroll__content"));)e=e.parentElement;if(e){e.style.paddingTop="0.5em";var t=e.parentElement;t&&t.classList&&t.classList.contains("scroll--mask")&&(t.style.webkitMaskImage="none",t.style.maskImage="none")}}(),function(){if(!(window.innerWidth<767)){var e=document.querySelector(".full-start-new__body");if(e){var t=e.getBoundingClientRect().top,r=2.4*(parseFloat(getComputedStyle(document.documentElement).fontSize)||16),n=window.innerHeight-t-r;n>0&&(e.style.minHeight=n+"px")}}}(),function(e){if(e&&!e.backdrop_path&&e.poster_path&&window.Lampa&&Lampa.Api&&Lampa.Api.img){var t=document.querySelector(".full-start-new");if(t){var r=t.querySelector(".full-start__background");r||((r=document.createElement("img")).className="full-start__background",t.insertBefore(r,t.firstChild)),r.onload=function(){r.classList.add("loaded")},r.src=Lampa.Api.img(e.poster_path,"w1280")}}}(e.data.movie),m(),p(0),f(e.data.movie),function(e,t){var n=window.CUBRating;if(!e||!e.id||!n)return;function a(t){if(r(e)&&t&&null!==t.rating){var n=document.querySelector(".full-start-new__rate-line");if(n){var a=n.querySelector(".fh-cub-rating");a||((a=document.createElement("div")).className="full-start__rate fh-cub-rating");var i=t.rating,o=i<=3?"red":i<6?"orange":i<7?"cornflowerblue":i<8?"darkmagenta":"lawngreen";a.style.setProperty("color",Lampa.Storage.get("colored_ratings",!0)?o:"inherit","important"),a.style.setProperty("display","inline-flex","important"),a.style.alignItems="center",a.style.whiteSpace="nowrap",a.style.setProperty("transition","none","important"),a.innerHTML="<div>"+i.toFixed(1)+'</div><img alt="'+t.emoji+'" style="width:1em;height:1em;object-fit:contain;margin:0 .25em" src="'+Lampa.Utils.protocol()+Lampa.Manifest.cub_domain+"/img/reactions/"+t.emoji+'.svg"><div class="source--name">CUB</div>';var s=n.querySelector(".rate--tmdb");s?s.parentNode.insertBefore(a,s.nextSibling):n.insertBefore(a,n.firstChild)}}}t&&Array.isArray(t.result)?a(n.score(t.result,n.mediaType(e))):n.get(e,a)}(e.data.movie,e.data.reactions))})}();
