(function () {
    'use strict';

    if (window.full_hero_custom_plugin) return;
    window.full_hero_custom_plugin = true;
    window.full_hero_plugin = true;

    var VERSION = '1.2.1';
    var DEBUG = false;

    function log(message, data) {
        if (DEBUG) console.log('[FullHeroCustom] ' + message, data !== undefined ? data : '');
    }

    // =========================================================================
    // Стили
    // =========================================================================

    var style = document.createElement('style');
    style.id = 'fh-custom-styles';
    style.textContent = [
        // Маленький постер слева дублирует большой фон full-карточки — скрываем на широких экранах
        '@media screen and (min-width: 767px) {',
        '    .full-start-new__left { display: none; }',
        '}',

        // Скрываем угловые бейджи на постере (если постер вернут другим плагином)
        '.full-start-new__poster .np-unwatched-progress,',
        '.full-start-new__poster .np-unwatched-remaining,',
        '.full-start-new__poster .np-unwatched-next,',
        '.full-start-new__poster .serial-status__type,',
        '.full-start-new__poster .serial-status__status {',
        '    display: none !important;',
        '}',

        // Год/страна под названием
        '.fh-meta {',
        '    color: rgba(255,255,255,.6); font-size: 1.2em;',
        '    display: flex; align-items: center; flex-wrap: wrap; gap: 0.6em;',
        '    margin: 0 0 0.5em;',
        '}',
        '.fh-meta span { color: #fff; }',

        // Краткое описание под названием (тизер)
        '.fh-descr {',
        '    color: rgba(255,255,255,.75); font-size: 1em; line-height: 1.4;',
        '    margin: 0.6em 0 1em; max-width: 46em;',
        '}',
        '.full-descr__text { display: none; }',
        '.full-descr__left > .full-start-new__details {',
        '    margin-bottom: 0.8em;',
        '}',

        // Шапка с компактными рейтингами (TMDB / IMDb / KP / CUB / PG / статус) в правом верхнем углу
        '.full-start-new__head {',
        '    display: flex; align-items: center;',
        '    flex-wrap: wrap; gap: 0.6em;',
        '}',
        '.full-start-new__head .full-start-new__rate-line {',
        '    margin-left: auto;',
        '    margin-bottom: 0;',
        '    display: flex;',
        '    align-items: center;',
        '    flex-wrap: wrap;',
        '    gap: 0.45em;',
        '}',
        '.full-start-new__head .full-start-new__rate-line > * {',
        '    margin-left: 0 !important;',
        '    margin-right: 0 !important;',
        '}',
        '.full-start-new__head .full-start__rate {',
        '    font-size: 0.88em;',
        '    line-height: 1;',
        '    background: rgba(0,0,0,0.42);',
        '    border-radius: 0.35em;',
        '    display: inline-flex;',
        '    align-items: center;',
        '    overflow: hidden;',
        '    padding: 0;',
        '}',
        '.full-start-new__head .full-start__rate > div:first-child {',
        '    width: auto;',
        '    height: auto;',
        '    padding: 0.28em 0.45em;',
        '    font-weight: 600;',
        '    background: rgba(255,255,255,0.12);',
        '    border-radius: 0;',
        '}',
        '.full-start-new__head .full-start__rate > div:last-child {',
        '    font-size: 0.72em;',
        '    font-weight: 600;',
        '    letter-spacing: 0.03em;',
        '    padding: 0.28em 0.45em;',
        '    opacity: 0.9;',
        '}',
        '.full-start-new__head .fh-cub-rating {',
        '    padding: 0.24em 0.45em;',
        '}',
        '.full-start-new__head .fh-cub-rating > div:first-child,',
        '.full-start-new__head .fh-cub-rating > div:last-child {',
        '    padding: 0;',
        '    background: transparent;',
        '}',
        '.full-start-new__head .full-start__pg,',
        '.full-start-new__head .full-start__status {',
        '    font-size: 0.76em;',
        '    line-height: 1;',
        '    padding: 0.3em 0.46em;',
        '    border-radius: 0.35em;',
        '    border-color: rgba(255,255,255,0.55);',
        '}',
        '.full-start-new__head .fh-rate-wait {',
        '    width: 1.25em;',
        '    height: 1.25em;',
        '    display: inline-flex;',
        '    align-items: center;',
        '    justify-content: center;',
        '    opacity: 0.65;',
        '}',

        // Прижимаем контент к низу экрана на широких экранах
        '@media screen and (min-width: 767px) {',
        '    .full-start-new__body { align-items: stretch; }',
        '    .full-start-new__right { display: flex; flex-direction: column; }',
        '    .full-start-new__title { margin-top: auto; }',
        '}',

        // Полоса прогресса просмотра над кнопками
        '.fh-progress-wrap {',
        '    max-height: 0; margin-top: 0; margin-bottom: 0; opacity: 0; overflow: hidden;',
        '    transition: max-height 0.4s ease, margin 0.4s ease, opacity 0.3s ease;',
        '}',
        '.fh-progress-wrap--show {',
        '    max-height: 6em; margin-top: 1.1em; margin-bottom: 1.1em; opacity: 1;',
        '}',
        '.fh-progress-text {',
        '    color: rgba(255,255,255,.75); font-size: 1em; font-weight: 500; margin-bottom: 0.5em;',
        '    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;',
        '}',
        '.fh-progress-bar {',
        '    position: relative; height: 0.25em; border-radius: 0.25em;',
        '    background: rgba(255,255,255,.15); overflow: hidden;',
        '}',
        '.fh-progress-bar > div {',
        '    position: absolute; left: 0; top: 0; bottom: 0; width: 0;',
        '    background: #fff; border-radius: 0.25em; transition: width 0.4s ease;',
        '}',

        // Гармонизация иконок в ряду кнопок
        '.full-start-new__buttons .np-status-btn svg path,',
        '.full-start-new__buttons .np-status-btn svg circle {',
        '    stroke-width: 2.4;',
        '}',

        // Нейтрализуем перенос кнопок на 2 строки, который добавляет плагин myshows.js
        '.full-start-new__buttons.myshows-btn-series {',
        '    flex-wrap: nowrap !important;',
        '}',
        '.full-start-new__buttons.myshows-btn-series::after {',
        '    display: none !important;',
        '    content: none !important;',
        '}',

        // Скрываем оригинальные кнопки Trakt/MyShows (оставляя их в DOM для живой синхронизации статуса)
        '.full-start-new__buttons .fh-tracker-hidden,',
        '.buttons--container .fh-tracker-hidden,',
        '.buttons--container .fh-torrent-hidden {',
        '    display: none !important;',
        '}',

        // Скрываем кнопку выставления реакций — реакции показываются только для чтения
        '.full-start-new__buttons .button--reaction {',
        '    display: none !important;',
        '}',

        // Штатные реакции Lampa (read-only) — аккуратно в один блок с кнопками
        '.full-start-new__reactions {',
        '    display: flex !important;',
        '    flex-wrap: wrap;',
        '    align-items: center;',
        '    margin: -0.3em -0.3em 0.7em -0.3em;',
        '    min-height: 0;',
        '}',
        '.full-start-new__reactions > div {',
        '    padding: 0.3em;',
        '}',
        '.full-start-new__reactions .reaction {',
        '    display: inline-flex;',
        '    align-items: center;',
        '    height: 2.3em;',
        '    padding: 0.3em 0.65em 0.3em 0.45em;',
        '    background-color: rgba(255,255,255,0.12);',
        '    border-radius: 5em;',
        '    box-sizing: border-box;',
        '}',
        '.full-start-new__reactions .reaction__icon {',
        '    width: 1.35em;',
        '    height: 1.35em;',
        '    object-fit: contain;',
        '    flex-shrink: 0;',
        '}',
        '.full-start-new__reactions .reaction__count {',
        '    padding: 0 0 0 0.4em;',
        '    font-weight: 600;',
        '    font-size: 0.95em;',
        '    line-height: 1;',
        '}',
        '.full-start-new__reactions .reaction__emoji {',
        '    font-size: 1.15em;',
        '    line-height: 1;',
        '    flex-shrink: 0;',
        '}',
        '.full-start-new__reactions.fh-reactions-empty {',
        '    display: none !important;',
        '}',

        // Подсветка иконки кнопки Trakt / MyShows, если на карточке уже выставлен статус/список
        '.full-start-new__buttons .fh-btn-trackers--active svg {',
        '    color: #4CAF50;',
        '}',
        '.full-start-new__buttons .fh-btn-trackers.focus svg {',
        '    color: inherit;',
        '}'
    ].join('\n');
    document.head.appendChild(style);

    // =========================================================================
    // Вспомогательные функции
    // =========================================================================

    var WATCH_THRESHOLD = 90;
    var EVENT_TIMEOUT = 1500;
    var BOTTOM_GAP_REM = 2.4;

    var TRACKERS_ICON = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M4 6H20M4 12H14M4 18H11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M15.5 16.5L17.5 18.5L21.5 14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>';

    var TORRENT_ICON = '<svg><use xlink:href="#sprite-torrent"></use></svg>';

    var reactionsCache = {};
    var reactionsPending = {};
    var workingCubBase = '';
    var activeObservers = [];

    var REACTION_EMOJI_FALLBACK = {
        fire: '\uD83D\uDD25',
        nice: '\uD83D\uDC4D',
        think: '\uD83E\uDD14',
        bore: '\uD83E\uDD71',
        shit: '\uD83D\uDCA9'
    };

    function getCubBases() {
        var protocol = (window.Lampa && Lampa.Utils && Lampa.Utils.protocol) ? Lampa.Utils.protocol() : 'https://';
        var raw = [];

        if (workingCubBase) raw.push(workingCubBase);

        // Встроенный CubProxy в Lampac (если Lampa открыта с собственного сервера Lampac)
        try {
            var origin = window.location && window.location.origin;
            var host = window.location && window.location.hostname;
            if (origin && /^https?:\/\//i.test(origin) && host && host.indexOf('lampa.mx') === -1 && host.indexOf('github.io') === -1) {
                raw.push(origin + '/cub');
            }
        } catch (e) {}

        if (window.Lampa && Lampa.Manifest) {
            if (Lampa.Manifest.cub_alive) raw.push(Lampa.Manifest.cub_alive);
            if (Lampa.Manifest.cub_domain) raw.push(Lampa.Manifest.cub_domain);
            if (Array.isArray(Lampa.Manifest.cub_mirrors)) {
                for (var m = 0; m < Lampa.Manifest.cub_mirrors.length; m++) {
                    raw.push(Lampa.Manifest.cub_mirrors[m]);
                }
            }
        }

        // Актуальные живые зеркала CUB
        var fallbacks = ['cub.black', 'cub.best', 'cubnotrip.top', 'cub.red'];
        for (var f = 0; f < fallbacks.length; f++) raw.push(fallbacks[f]);

        var out = [];
        var seen = {};
        for (var i = 0; i < raw.length; i++) {
            var item = String(raw[i] || '').trim().replace(/\/+$/, '');
            if (!item) continue;
            if (item.indexOf('durex.monster') !== -1) continue;
            if (!/^https?:\/\//i.test(item)) item = protocol + item;
            if (!seen[item]) {
                seen[item] = true;
                out.push(item);
            }
        }
        return out;
    }

    function isTvShow(movie) {
        return !!(movie && (movie.number_of_seasons || movie.seasons || movie.first_air_date || movie.original_name || movie.name));
    }

    function mediaTypeOf(movie) {
        return isTvShow(movie) ? 'tv' : 'movie';
    }

    function cardIdOf(movie) {
        return movie && movie.id ? movie.id + '_tv' : '';
    }

    function isSameFullCardOpen(movie) {
        if (!movie || !movie.id) return true;
        var active = Lampa.Activity && Lampa.Activity.active && Lampa.Activity.active();
        if (!active || active.component !== 'full') return false;
        var openCard = active.card_data || active.card || active.movie;
        if (!openCard || !openCard.id) return true;
        return String(openCard.id) === String(movie.id);
    }

    function getCardRoot(event) {
        try {
            if (event && event.object && event.object.activity && typeof event.object.activity.render === 'function') {
                var rendered = event.object.activity.render();
                if (rendered && rendered.length) return rendered[0];
                if (rendered && rendered.nodeType === 1) return rendered;
            }
        } catch (e) {}
        var active = document.querySelector('.activity--active');
        if (active && active.querySelector('.full-start-new')) return active;
        return document;
    }

    function getFullStart(root) {
        if (!root) root = document;
        if (root.classList && root.classList.contains('full-start-new')) return root;
        return root.querySelector('.full-start-new');
    }

    function triggerElement(el) {
        if (!el) return;
        var dom = el.jquery ? el[0] : el;
        if (!dom) return;

        // Lampa.Utils.trigger диспатчит нативный Event('hover:enter'),
        // который перехватывают И addEventListener (TraktTV.js), И jQuery .on() (torrents.js, myshows.js).
        if (window.Lampa && Lampa.Utils && typeof Lampa.Utils.trigger === 'function') {
            Lampa.Utils.trigger(dom, 'hover:enter');
            return;
        }
        try {
            var ev = document.createEvent('Event');
            ev.initEvent('hover:enter', false, true);
            dom.dispatchEvent(ev);
        } catch (e) {
            if (window.$) $(dom).trigger('hover:enter');
        }
    }

    function removeNode(el) {
        if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    function pad2(n) {
        n = parseInt(n, 10) || 0;
        return n < 10 ? '0' + n : '' + n;
    }

    function shortNumber(num) {
        num = parseInt(num, 10) || 0;
        if (window.Lampa && Lampa.Utils && typeof Lampa.Utils.bigNumberToShort === 'function') {
            return Lampa.Utils.bigNumberToShort(num);
        }
        if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
        return String(num);
    }

    function refreshController(root) {
        if (!window.Lampa || !Lampa.Controller || !window.$) return;
        var fullStart = getFullStart(root);
        if (!fullStart || !document.body.contains(fullStart)) return;

        var enabled = Lampa.Controller.enabled && Lampa.Controller.enabled();
        if (!enabled || enabled.name !== 'full_start') return;

        var btnsWrap = fullStart.querySelector('.full-start-new__buttons');
        var currentFocus = btnsWrap ? btnsWrap.querySelector('.focus') : null;
        var $fullStart = $(fullStart);

        Lampa.Controller.collectionSet($fullStart);

        var target = null;
        if (currentFocus && currentFocus.classList.contains('selector') &&
            !currentFocus.classList.contains('hide') &&
            !currentFocus.classList.contains('fh-tracker-hidden') &&
            !currentFocus.classList.contains('button--reaction')) {
            target = currentFocus;
        } else if (btnsWrap) {
            var candidates = btnsWrap.querySelectorAll('.selector');
            for (var i = 0; i < candidates.length; i++) {
                var c = candidates[i];
                if (!c.classList.contains('hide') &&
                    !c.classList.contains('fh-tracker-hidden') &&
                    !c.classList.contains('button--reaction')) {
                    target = c;
                    break;
                }
            }
        }

        if (target) {
            Lampa.Controller.collectionFocus(target, $fullStart);
        }
    }

    // =========================================================================
    // Прогресс просмотра над кнопками (из full_hero.js)
    // =========================================================================

    function ensureWrap(root) {
        var scope = getFullStart(root) || document;
        var buttons = scope.querySelector('.full-start-new__buttons');
        if (!buttons || !buttons.parentNode) return null;
        var wrap = buttons.parentNode.querySelector('.fh-progress-wrap');
        if (!wrap) {
            wrap = document.createElement('div');
            wrap.className = 'fh-progress-wrap';
            wrap.innerHTML = '<div class="fh-progress-text"></div><div class="fh-progress-bar"><div></div></div>';
            buttons.parentNode.insertBefore(wrap, buttons);
        }
        return wrap;
    }

    function renderProgress(watched, total, remaining, nextEpisode, root) {
        if (!total) return;
        var wrap = ensureWrap(root);
        if (!wrap) return;
        var text = wrap.querySelector('.fh-progress-text');
        var bar = wrap.querySelector('.fh-progress-bar > div');
        var percent = Math.max(0, Math.min(100, Math.round((watched / total) * 100)));

        var parts = [];
        if (nextEpisode) parts.push(nextEpisode.replace('/', ''));
        if (remaining) parts.push('осталось ' + remaining);
        else parts.push('Просмотрено ' + watched + ' из ' + total);
        text.textContent = parts.join(' · ');

        bar.style.width = percent + '%';
        wrap.classList.add('fh-progress-wrap--show');
    }

    function clearProgress(root) {
        var scope = getFullStart(root) || document;
        var wrap = scope.querySelector('.fh-progress-wrap');
        if (wrap) wrap.classList.remove('fh-progress-wrap--show');
    }

    function localFallback(movie, root) {
        if (!window.Lampa || !Lampa.Timeline || !Lampa.Timeline.watchedEpisode) return;
        var seasons = (movie.seasons || []).filter(function (s) {
            return s.season_number > 0 && s.episode_count > 0;
        });
        if (!seasons.length) return;
        seasons.sort(function (a, b) { return a.season_number - b.season_number; });

        var watched = 0, total = 0, nextEp = null;
        for (var i = 0; i < seasons.length; i++) {
            var season = seasons[i];
            for (var ep = 1; ep <= season.episode_count; ep++) {
                total++;
                var percent = 0;
                try { percent = Lampa.Timeline.watchedEpisode(movie, season.season_number, ep) || 0; } catch (e) {}
                if (percent >= WATCH_THRESHOLD) watched++;
                else if (!nextEp) nextEp = 'S' + pad2(season.season_number) + '/E' + pad2(ep);
            }
        }
        if (!watched) return;
        renderProgress(watched, total, total - watched, nextEp, root);
    }

    function formatDuration(seconds) {
        var m = Math.round(seconds / 60);
        if (m < 1) return '';
        if (m < 60) return m + ' мин';
        var h = Math.floor(m / 60), mm = m % 60;
        return h + ' ч' + (mm ? ' ' + mm + ' мин' : '');
    }

    function renderMovieProgress(percent, watchedSeconds, remainingSeconds, root) {
        if (!percent) return;
        var wrap = ensureWrap(root);
        if (!wrap) return;
        var text = wrap.querySelector('.fh-progress-text');
        var bar = wrap.querySelector('.fh-progress-bar > div');
        var p = Math.max(0, Math.min(100, Math.round(percent)));

        var parts = [];
        var watched = formatDuration(watchedSeconds);
        parts.push(watched ? 'Просмотрено ' + watched : 'Просмотрено');
        var left = formatDuration(remainingSeconds);
        if (left) parts.push('осталось ' + left);
        text.textContent = parts.join(' · ');

        bar.style.width = p + '%';
        wrap.classList.add('fh-progress-wrap--show');
    }

    function movieFallback(movie, root) {
        if (!window.Lampa || !Lampa.Timeline || !Lampa.Timeline.watched) return;
        var data;
        try { data = Lampa.Timeline.watched(movie, true); } catch (e) { return; }
        if (!data || !data.percent) return;
        var remaining = (data.duration && data.time) ? (data.duration - data.time) : 0;
        renderMovieProgress(data.percent, data.time, remaining, root);
    }

    var _liveProgressCardId = null;
    function onLiveProgressEvent(e) {
        if (!e.detail || e.detail.card_id !== _liveProgressCardId) return;
        var active = Lampa.Activity && Lampa.Activity.active && Lampa.Activity.active();
        var openCard = active && (active.card_data || active.card || active.movie);
        if (!openCard || cardIdOf(openCard) !== _liveProgressCardId) {
            document.removeEventListener('np-unwatched-progress', onLiveProgressEvent);
            _liveProgressCardId = null;
            return;
        }
        var root = getCardRoot(null);
        if (e.detail.found) {
            renderProgress(e.detail.watched, e.detail.aired, e.detail.remaining, e.detail.next_episode, root);
        } else {
            localFallback(openCard, root);
        }
    }

    function refreshProgress(movie, root) {
        if (!isTvShow(movie)) {
            movieFallback(movie, root);
            return;
        }

        var cardId = cardIdOf(movie);
        var gotAnswer = false;

        if (window.np_unwatched_plugin) {
            if (_liveProgressCardId !== cardId) {
                document.removeEventListener('np-unwatched-progress', onLiveProgressEvent);
                _liveProgressCardId = cardId;
                document.addEventListener('np-unwatched-progress', onLiveProgressEvent);
            }
            var onceHandler = function (e) {
                if (!e.detail || e.detail.card_id !== cardId) return;
                gotAnswer = true;
                document.removeEventListener('np-unwatched-progress', onceHandler);
            };
            document.addEventListener('np-unwatched-progress', onceHandler);
            setTimeout(function () {
                document.removeEventListener('np-unwatched-progress', onceHandler);
                if (gotAnswer || !isSameFullCardOpen(movie)) return;
                localFallback(movie, root);
            }, EVENT_TIMEOUT);
        } else {
            localFallback(movie, root);
        }
    }

    function onFullCardReady(movie, root) {
        clearProgress(root);
        ensureWrap(root);
        refreshProgress(movie, root);
    }

    // =========================================================================
    // Hero-раскладка карточки (из full_hero.js)
    // =========================================================================

    function backdropFallback(movie, root) {
        if (!movie || movie.backdrop_path || !movie.poster_path) return;
        if (!window.Lampa || !Lampa.Api || !Lampa.Api.img) return;
        var container = getFullStart(root);
        if (!container) return;

        var img = container.querySelector('.full-start__background');
        if (!img) {
            img = document.createElement('img');
            img.className = 'full-start__background';
            container.insertBefore(img, container.firstChild);
        }
        img.onload = function () { img.classList.add('loaded'); };
        img.src = Lampa.Api.img(movie.poster_path, 'w1280');
    }

    function moveYearCountryAfterTitle(root) {
        var scope = getFullStart(root) || document;
        var head = scope.querySelector('.full-start-new__head');
        var right = scope.querySelector('.full-start-new__right');
        if (!head || !right) return;
        if (right.querySelector('.fh-meta')) return;

        var meta = document.createElement('div');
        meta.className = 'fh-meta';
        while (head.firstChild) meta.appendChild(head.firstChild);

        var title = right.querySelector('.full-start-new__title');
        if (title) title.parentNode.insertBefore(meta, title.nextSibling);
        else right.insertBefore(meta, right.firstChild);
    }

    function moveRateLineToHead(root) {
        var scope = getFullStart(root) || document;
        var head = scope.querySelector('.full-start-new__head');
        var rateLine = scope.querySelector('.full-start-new__rate-line');
        if (!head || !rateLine) return;
        moveYearCountryAfterTitle(scope);
        head.appendChild(rateLine);
    }

    function decorateDescr(attempt, root) {
        var scope = getFullStart(root) || document;
        var right = scope.querySelector('.full-start-new__right');
        if (!right) return;

        var descrScope = (root && root.nodeType === 1) ? root : document;
        var descrLeft = descrScope.querySelector('.full-descr__left') || document.querySelector('.full-descr__left');
        var descrTextEl = descrScope.querySelector('.full-descr__text') || document.querySelector('.full-descr__text');
        if (!descrLeft || !descrTextEl) {
            if ((attempt || 0) < 20) {
                setTimeout(function () { decorateDescr((attempt || 0) + 1, root); }, 300);
            }
            return;
        }
        if (!document.body.contains(right)) return;

        var old = right.querySelectorAll('.fh-descr');
        for (var i = 0; i < old.length; i++) removeNode(old[i]);

        var tagline = right.querySelector('.full-start-new__tagline');
        var meta = right.querySelector('.fh-meta');
        var title = right.querySelector('.full-start-new__title');
        var anchorAfter = tagline || meta || title;
        var text = descrTextEl.textContent.trim();
        if (anchorAfter && text) {
            var el = document.createElement('div');
            el.className = 'fh-descr';
            el.textContent = text;
            anchorAfter.parentNode.insertBefore(el, anchorAfter.nextSibling);
        }

        var details = right.querySelector('.full-start-new__details');
        if (details) descrLeft.insertBefore(details, descrLeft.firstChild);
    }

    function tightenScrollTop(root) {
        var node = getFullStart(root);
        while (node && (!node.classList || !node.classList.contains('scroll__content'))) {
            node = node.parentElement;
        }
        if (!node) return;
        node.style.paddingTop = '0.5em';

        var scrollEl = node.parentElement;
        if (scrollEl && scrollEl.classList && scrollEl.classList.contains('scroll--mask')) {
            scrollEl.style.webkitMaskImage = 'none';
            scrollEl.style.maskImage = 'none';
        }
    }

    function pinBodyHeight(root) {
        if (window.innerWidth < 767) return;
        var scope = getFullStart(root) || document;
        var body = scope.querySelector('.full-start-new__body');
        if (!body) return;
        var top = body.getBoundingClientRect().top;
        var rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        var bottomGap = BOTTOM_GAP_REM * rootFontSize;
        var h = window.innerHeight - top - bottomGap;
        if (h > 0) body.style.minHeight = h + 'px';
    }

    function loadCUBRating(movie, reactions, root) {
        var calculator = window.CUBRating;
        if (!movie || !movie.id || !calculator) return;
        function draw(score) {
            if (!isSameFullCardOpen(movie)) return;
            if (!score || score.rating === null) return;
            var scope = getFullStart(root) || document;
            var line = scope.querySelector('.full-start-new__rate-line');
            if (!line) return;
            var badge = line.querySelector('.fh-cub-rating');
            if (!badge) {
                badge = document.createElement('div');
                badge.className = 'full-start__rate fh-cub-rating';
            }
            var value = score.rating;
            var color = value <= 3 ? 'red' : value < 6 ? 'orange' : value < 7 ? 'cornflowerblue' : value < 8 ? 'darkmagenta' : 'lawngreen';
            var cubBase = getCubBases()[0] || 'https://cub.black';
            badge.style.setProperty('color', Lampa.Storage.get('colored_ratings', true) ? color : 'inherit', 'important');
            badge.style.setProperty('display', 'inline-flex', 'important');
            badge.style.alignItems = 'center';
            badge.style.whiteSpace = 'nowrap';
            badge.style.setProperty('transition', 'none', 'important');
            badge.innerHTML = '<div>' + value.toFixed(1) + '</div><img alt="' + score.emoji + '" style="width:1em;height:1em;object-fit:contain;margin:0 .25em" src="' + cubBase + '/img/reactions/' + score.emoji + '.svg"><div class="source--name">CUB</div>';
            var tmdb = line.querySelector('.rate--tmdb');
            if (tmdb) tmdb.parentNode.insertBefore(badge, tmdb.nextSibling);
            else line.insertBefore(badge, line.firstChild);
        }
        if (reactions && Array.isArray(reactions.result)) {
            draw(calculator.score(reactions.result, calculator.mediaType(movie)));
        } else {
            calculator.get(movie, draw);
        }
    }

    // =========================================================================
    // 1. Отдельная кнопка «Торренты» + удаление её из меню онлайна («Смотреть»)
    // =========================================================================

    function syncPlayButtonVisibility(fullStart) {
        var playBtn = fullStart.querySelector('.full-start-new__buttons > .button--play');
        var container = fullStart.querySelector('.buttons--container');
        if (!playBtn || !container) return;
        if (playBtn.classList.contains('button--kinopoisk')) return;

        var visibleSources = 0;
        var children = container.children;
        for (var i = 0; i < children.length; i++) {
            var ch = children[i];
            if (ch.classList.contains('full-start__button') &&
                !ch.classList.contains('hide') &&
                !ch.classList.contains('fh-torrent-hidden') &&
                !ch.classList.contains('fh-tracker-hidden')) {
                visibleSources++;
            }
        }

        if (visibleSources > 0) playBtn.classList.remove('hide');
        else playBtn.classList.add('hide');
    }

    function setupTorrentButton(fullStart) {
        if (!fullStart) return false;
        var buttonsRow = fullStart.querySelector('.full-start-new__buttons');
        var container = fullStart.querySelector('.buttons--container');
        if (!buttonsRow || !container) return false;

        var origTorrent = container.querySelector('.view--torrent');
        if (!origTorrent) return false;

        var changed = false;

        // Запоминаем исходную доступность торрентов до того, как скроем кнопку из меню онлайна
        if (!origTorrent.hasAttribute('data-fh-torrent-init')) {
            var isEnabled = !origTorrent.classList.contains('hide');
            origTorrent.setAttribute('data-fh-torrent-init', '1');
            origTorrent.setAttribute('data-fh-torrent-enabled', isEnabled ? '1' : '0');
        }

        // Оставляем оригинальный .view--torrent ВНУТРИ .buttons--container как якорь
        // (Lampac Online и др. онлайн-плагины делают render.find('.view--torrent').after(btn)),
        // но помечаем .hide — тогда Lampa onWatch() (.not('.hide')) не включает торренты в меню «Смотреть».
        if (!origTorrent.classList.contains('hide') || origTorrent.classList.contains('selector')) {
            origTorrent.classList.add('hide');
            origTorrent.classList.add('fh-torrent-hidden');
            origTorrent.classList.remove('selector');
            changed = true;
        }

        // Убираем возможный дубль из button--priority, если ранее торренты были закреплены долгим нажатием
        var priorityBtns = buttonsRow.querySelectorAll('.button--priority');
        for (var p = 0; p < priorityBtns.length; p++) {
            var pBtn = priorityBtns[p];
            if (pBtn.innerHTML.indexOf('#sprite-torrent') !== -1) {
                removeNode(pBtn);
                changed = true;
            }
        }

        var enabled = origTorrent.getAttribute('data-fh-torrent-enabled') === '1';
        var customBtn = buttonsRow.querySelector('.fh-btn-torrent');

        if (enabled && !customBtn) {
            var spanEl = origTorrent.querySelector('span');
            var label = (spanEl && spanEl.textContent.trim()) ||
                (window.Lampa && Lampa.Lang ? Lampa.Lang.translate('full_torrents') : 'Торренты');

            customBtn = document.createElement('div');
            customBtn.className = 'full-start__button selector fh-btn-torrent';
            customBtn.innerHTML = TORRENT_ICON + '<span></span>';
            customBtn.querySelector('span').textContent = label;

            customBtn.addEventListener('hover:enter', function () {
                triggerElement(origTorrent);
            });

            var playBtn = buttonsRow.querySelector('.button--play');
            if (playBtn && playBtn.parentNode === buttonsRow) {
                buttonsRow.insertBefore(customBtn, playBtn.nextSibling);
            } else {
                buttonsRow.insertBefore(customBtn, buttonsRow.firstChild);
            }
            changed = true;
        }

        syncPlayButtonVisibility(fullStart);
        return changed;
    }

    // =========================================================================
    // 2. Отдельная кнопка для Trakt и MyShows (кнопка «Закладки» остаётся)
    // =========================================================================

    function isNativeOrCustomButton(el) {
        if (!el || !el.classList) return true;
        return el.classList.contains('button--play') ||
            el.classList.contains('button--book') ||
            el.classList.contains('button--reaction') ||
            el.classList.contains('button--subscribe') ||
            el.classList.contains('button--options') ||
            el.classList.contains('button--priority') ||
            el.classList.contains('button--kinopoisk') ||
            el.classList.contains('view--torrent') ||
            el.classList.contains('view--trailer') ||
            el.classList.contains('view--online') ||
            el.classList.contains('lampac--button') ||
            el.classList.contains('fh-btn-torrent') ||
            el.classList.contains('fh-btn-trackers');
    }

    function detectTrackerGroup(el) {
        if (!el || !el.classList || !el.classList.contains('full-start__button')) return null;
        if (isNativeOrCustomButton(el)) return null;

        var cls = (el.className || '').toLowerCase();
        if (cls.indexOf('myshows') !== -1) return 'myshows';
        if (cls.indexOf('trakt') !== -1 || cls.indexOf('watchlist-button') !== -1) return 'trakt';

        var sub = (el.getAttribute('data-subtitle') || '').toLowerCase();
        var text = (el.textContent || '').toLowerCase();
        if (sub.indexOf('myshows') !== -1 || /\bmyshows\b/.test(text)) return 'myshows';
        if (sub.indexOf('trakt') !== -1 || /\btrakt\b/.test(text)) return 'trakt';

        return null;
    }

    function isTrackerOptionItem(item) {
        if (!item) return null;
        var haystack = [
            item.title || '',
            item.subtitle || '',
            item.id || '',
            item.name || '',
            item.plugin || ''
        ].join(' ').toLowerCase();
        if (haystack.indexOf('myshows') !== -1) return 'myshows';
        if (haystack.indexOf('trakt') !== -1) return 'trakt';
        return null;
    }

    function isTrackerButtonActive(el) {
        if (!el || !el.classList) return false;
        return el.classList.contains('myshows-active') ||
            el.classList.contains('trakt-active') ||
            el.classList.contains('in-watchlist') ||
            el.classList.contains('active');
    }

    function probeTrackerOptions(fullEvent) {
        var found = [];
        if (!fullEvent || !fullEvent.object || !window.Lampa || !Lampa.Listener) return found;
        try {
            var probed = [];
            Lampa.Listener.send('full', {
                fh_probe: true,
                link: fullEvent.object,
                type: 'options',
                props: fullEvent.object.props,
                options: probed
            });
            for (var i = 0; i < probed.length; i++) {
                var item = probed[i];
                var group = isTrackerOptionItem(item);
                if (group) {
                    found.push({
                        group: group,
                        option: item
                    });
                }
            }
        } catch (e) {
            log('probe options error', e);
        }
        return found;
    }

    function collectTrackerButtons(fullStart) {
        var result = [];
        if (!fullStart) return result;

        var containers = [
            fullStart.querySelector('.full-start-new__buttons'),
            fullStart.querySelector('.buttons--container')
        ];

        for (var c = 0; c < containers.length; c++) {
            var wrap = containers[c];
            if (!wrap) continue;
            var children = wrap.children;
            for (var i = 0; i < children.length; i++) {
                var el = children[i];
                var group = detectTrackerGroup(el);
                if (group) {
                    result.push({
                        group: group,
                        el: el,
                        inHiddenContainer: c === 1
                    });
                }
            }
        }
        return result;
    }

    function getButtonLabel(el, fallback) {
        var span = el.querySelector('span');
        var text = span ? span.textContent.trim() : el.textContent.trim();
        return text || fallback;
    }

    function getButtonIconHtml(el) {
        var svg = el.querySelector('svg');
        if (svg) return svg.outerHTML;
        var img = el.querySelector('img');
        if (img) return img.outerHTML;
        return '';
    }

    function openTrackersMenu(fullStart, fullEvent) {
        var domItems = collectTrackerButtons(fullStart);
        var optItems = probeTrackerOptions(fullEvent);

        var traktEntries = [];
        var myshowsEntries = [];

        for (var i = 0; i < domItems.length; i++) {
            var entry = domItems[i];
            var icon = getButtonIconHtml(entry.el);
            var active = isTrackerButtonActive(entry.el);
            var sub = entry.el.getAttribute('data-subtitle') || '';
            if (active && !sub) sub = 'Активен';

            var menuItem = {
                title: getButtonLabel(entry.el, entry.group === 'trakt' ? 'Trakt' : 'MyShows'),
                subtitle: sub || undefined,
                template: icon ? 'selectbox_icon' : 'selectbox_item',
                icon: icon || undefined,
                picked: active,
                _btn: entry.el
            };

            if (entry.group === 'trakt') traktEntries.push(menuItem);
            else myshowsEntries.push(menuItem);
        }

        for (var j = 0; j < optItems.length; j++) {
            var optEntry = optItems[j];
            var opt = optEntry.option;
            var optMenuItem = {
                title: opt.title || (optEntry.group === 'trakt' ? 'Trakt' : 'MyShows'),
                subtitle: opt.subtitle || undefined,
                template: opt.icon ? 'selectbox_icon' : 'selectbox_item',
                icon: opt.icon || undefined,
                picked: !!(opt.picked || opt.selected),
                _option: opt
            };
            if (optEntry.group === 'trakt') traktEntries.push(optMenuItem);
            else myshowsEntries.push(optMenuItem);
        }

        var totalCount = traktEntries.length + myshowsEntries.length;
        if (totalCount === 0) return;

        // Если всего 1 действие — запускаем сразу без лишнего меню
        if (totalCount === 1) {
            var single = traktEntries[0] || myshowsEntries[0];
            if (single._btn) {
                triggerElement(single._btn);
            } else if (single._option && typeof single._option.onSelect === 'function') {
                single._option.onSelect();
            }
            return;
        }

        var selectItems = [];
        var hasBoth = traktEntries.length > 0 && myshowsEntries.length > 0;

        if (traktEntries.length > 0) {
            if (hasBoth) {
                selectItems.push({ title: 'Trakt', separator: true });
            }
            for (var t = 0; t < traktEntries.length; t++) selectItems.push(traktEntries[t]);
        }

        if (myshowsEntries.length > 0) {
            if (hasBoth) {
                selectItems.push({ title: 'MyShows', separator: true });
            }
            for (var m = 0; m < myshowsEntries.length; m++) selectItems.push(myshowsEntries[m]);
        }

        var menuTitle = hasBoth ? 'Trakt / MyShows' : (traktEntries.length ? 'Trakt' : 'MyShows');

        Lampa.Select.show({
            title: menuTitle,
            items: selectItems,
            onSelect: function (item) {
                if (Lampa.Select && typeof Lampa.Select.close === 'function') {
                    Lampa.Select.close();
                }
                Lampa.Controller.toggle('content');

                // Вызываем действие после закрытия нашего Select, чтобы подменю (например Trakt)
                // корректно получило фокус контроллера.
                setTimeout(function () {
                    if (item._btn) {
                        triggerElement(item._btn);
                    } else if (item._option && typeof item._option.onSelect === 'function') {
                        item._option.onSelect();
                    }
                }, 40);
            },
            onBack: function () {
                Lampa.Controller.toggle('content');
            }
        });
    }

    function syncTrackersButton(fullStart, fullEvent, allowProbe) {
        if (!fullStart) return false;
        var buttonsRow = fullStart.querySelector('.full-start-new__buttons');
        if (!buttonsRow) return false;

        var changed = false;

        // Всегда убираем .selector с кнопки реакций (кнопка скрыта CSS, чтобы пульт её пропускал)
        var reactBtn = buttonsRow.querySelector('.button--reaction');
        if (reactBtn && reactBtn.classList.contains('selector')) {
            reactBtn.classList.remove('selector');
            changed = true;
        }

        var domItems = collectTrackerButtons(fullStart);
        var hasTrakt = false;
        var hasMyShows = false;
        var hasActive = false;

        for (var i = 0; i < domItems.length; i++) {
            var item = domItems[i];
            var el = item.el;
            if (item.group === 'trakt') hasTrakt = true;
            if (item.group === 'myshows') hasMyShows = true;
            if (isTrackerButtonActive(el)) hasActive = true;

            if (!el.classList.contains('fh-tracker-hidden')) {
                el.classList.add('fh-tracker-hidden');
                changed = true;
            }
            if (el.classList.contains('selector')) {
                el.classList.remove('selector');
                changed = true;
            }
            if (el.classList.contains('focus')) {
                el.classList.remove('focus');
                changed = true;
            }
            if (item.inHiddenContainer && !el.classList.contains('hide')) {
                el.classList.add('hide');
                changed = true;
            }
        }

        // Проверяем пункты из options-меню только при явном запросе (complite),
        // чтобы не дёргать Listener.send на каждую мутацию DOM.
        var optItems = [];
        if (allowProbe) {
            optItems = probeTrackerOptions(fullEvent);
            fullStart._fhOptCache = optItems;
        } else if (fullStart._fhOptCache) {
            optItems = fullStart._fhOptCache;
        }
        for (var j = 0; j < optItems.length; j++) {
            if (optItems[j].group === 'trakt') hasTrakt = true;
            if (optItems[j].group === 'myshows') hasMyShows = true;
            if (optItems[j].option && (optItems[j].option.picked || optItems[j].option.selected)) hasActive = true;
        }

        var hasAny = hasTrakt || hasMyShows;
        var trackersBtn = buttonsRow.querySelector('.fh-btn-trackers');

        if (hasAny) {
            var label = (hasTrakt && hasMyShows) ? 'Trakt / MyShows' : (hasTrakt ? 'Trakt' : 'MyShows');

            if (!trackersBtn) {
                trackersBtn = document.createElement('div');
                trackersBtn.className = 'full-start__button selector fh-btn-trackers';
                trackersBtn.innerHTML = TRACKERS_ICON + '<span></span>';
                trackersBtn.addEventListener('hover:enter', function () {
                    openTrackersMenu(fullStart, fullEvent);
                });

                // Вставляем сразу после кнопки «Закладки» (.button--book), оставляя закладки на месте
                var bookBtn = buttonsRow.querySelector('.button--book');
                var torrentBtn = buttonsRow.querySelector('.fh-btn-torrent');
                var playBtn = buttonsRow.querySelector('.button--play');
                var anchor = bookBtn || torrentBtn || playBtn;

                if (anchor && anchor.parentNode === buttonsRow) {
                    buttonsRow.insertBefore(trackersBtn, anchor.nextSibling);
                } else {
                    buttonsRow.appendChild(trackersBtn);
                }
                changed = true;
            }

            var span = trackersBtn.querySelector('span');
            if (span && span.textContent !== label) {
                span.textContent = label;
            }
            if (hasActive) trackersBtn.classList.add('fh-btn-trackers--active');
            else trackersBtn.classList.remove('fh-btn-trackers--active');
        } else if (trackersBtn) {
            removeNode(trackersBtn);
            changed = true;
        }

        if (changed) {
            syncPlayButtonVisibility(fullStart);
        }
        return changed;
    }

    // Убираем дубликаты Trakt/MyShows из штатного меню «...» (.button--options)
    // независимо от порядка загрузки плагинов (фильтруем и уже добавленные, и последующие push)
    Lampa.Listener.follow('full', function (event) {
        if (event.type !== 'options' || event.fh_probe || !Array.isArray(event.options)) return;
        var opts = event.options;
        for (var i = opts.length - 1; i >= 0; i--) {
            if (isTrackerOptionItem(opts[i])) {
                opts.splice(i, 1);
            }
        }
        if (!opts._fhFiltered) {
            opts._fhFiltered = true;
            var origPush = opts.push;
            opts.push = function () {
                var kept = [];
                for (var k = 0; k < arguments.length; k++) {
                    if (!isTrackerOptionItem(arguments[k])) {
                        kept.push(arguments[k]);
                    }
                }
                return kept.length ? origPush.apply(this, kept) : this.length;
            };
        }
    });

    // =========================================================================
    // 3. Штатные реакции Lampa (только просмотр рейтинга других пользователей)
    // =========================================================================

    function ensureReactionsContainer(fullStart) {
        if (!fullStart) return null;
        var right = fullStart.querySelector('.full-start-new__right');
        if (!right) return null;

        var box = right.querySelector('.full-start-new__reactions');
        if (!box) {
            box = document.createElement('div');
            box.className = 'full-start-new__reactions fh-reactions-empty';
            var progress = right.querySelector('.fh-progress-wrap');
            var buttons = right.querySelector('.full-start-new__buttons');
            var beforeEl = progress || buttons;
            if (beforeEl && beforeEl.parentNode === right) {
                right.insertBefore(box, beforeEl);
            } else {
                right.appendChild(box);
            }
        }
        return box;
    }

    function renderReactionsList(fullStart, list) {
        var box = ensureReactionsContainer(fullStart);
        if (!box) return;

        var valid = [];
        if (Array.isArray(list)) {
            for (var i = 0; i < list.length; i++) {
                var r = list[i];
                var cnt = r ? parseInt(r.counter, 10) : 0;
                if (r && r.type && cnt > 0) {
                    valid.push({ type: r.type, counter: cnt });
                }
            }
        }

        if (!valid.length) {
            box.classList.add('fh-reactions-empty');
            return;
        }

        valid.sort(function (a, b) {
            return b.counter - a.counter;
        });

        box.classList.remove('fh-reactions-empty');
        box.classList.remove('hide');
        box.style.display = '';
        box.innerHTML = '';

        var bases = getCubBases();

        for (var j = 0; j < valid.length; j++) {
            var item = valid[j];
            var wrap = document.createElement('div');
            var reaction = document.createElement('div');
            var icon = document.createElement('img');
            var count = document.createElement('div');

            reaction.className = 'reaction reaction--' + item.type;
            icon.className = 'reaction__icon';
            count.className = 'reaction__count';
            count.textContent = shortNumber(item.counter);

            icon.alt = item.type;

            (function (imgEl, reactEl, countEl, typeName, mirrorList) {
                var idx = 0;
                function tryNext() {
                    if (idx >= mirrorList.length) {
                        var emoji = document.createElement('span');
                        emoji.className = 'reaction__emoji';
                        emoji.textContent = REACTION_EMOJI_FALLBACK[typeName] || '';
                        if (imgEl.parentNode === reactEl) {
                            reactEl.insertBefore(emoji, countEl);
                            removeNode(imgEl);
                        }
                        return;
                    }
                    var base = mirrorList[idx++];
                    imgEl.src = base + '/img/reactions/' + typeName + '.svg';
                }
                imgEl.onerror = tryNext;
                tryNext();
            })(icon, reaction, count, item.type, bases);

            reaction.appendChild(icon);
            reaction.appendChild(count);
            wrap.appendChild(reaction);
            box.appendChild(wrap);
        }
    }

    function fetchCubReactionsDirect(method, id, callback) {
        var key = method + '_' + id;
        if (Object.prototype.hasOwnProperty.call(reactionsCache, key)) {
            callback(reactionsCache[key]);
            return;
        }
        if (reactionsPending[key]) {
            reactionsPending[key].push(callback);
            return;
        }
        reactionsPending[key] = [callback];

        function finish(resultList, ok) {
            var arr = Array.isArray(resultList) ? resultList : [];
            if (ok) reactionsCache[key] = arr;
            var cbs = reactionsPending[key] || [];
            delete reactionsPending[key];
            for (var i = 0; i < cbs.length; i++) {
                try { cbs[i](arr); } catch (e) {}
            }
        }

        var bases = getCubBases();
        if (!bases.length) {
            finish([], false);
            return;
        }

        function parseReactionsPayload(raw) {
            var data = raw;
            if (typeof data === 'string') {
                try { data = JSON.parse(data); } catch (e) { return null; }
            }
            if (data && Array.isArray(data.result)) return data.result;
            return null;
        }

        function probeXhr(url, onSuccess, onError) {
            var done = false;
            function fail() {
                if (done) return;
                done = true;
                onError();
            }
            try {
                var xhr = new XMLHttpRequest();
                xhr.open('GET', url, true);
                xhr.timeout = 4500;
                xhr.onreadystatechange = function () {
                    if (xhr.readyState !== 4 || done) return;
                    if (xhr.status >= 200 && xhr.status < 300) {
                        var parsed = parseReactionsPayload(xhr.responseText);
                        if (parsed) {
                            done = true;
                            onSuccess(parsed);
                            return;
                        }
                    }
                    fail();
                };
                xhr.onerror = fail;
                xhr.ontimeout = fail;
                xhr.send();
            } catch (e) {
                fail();
            }
        }

        function probeReguestNative(url, onSuccess, onError) {
            if (!window.Lampa || typeof Lampa.Reguest !== 'function') {
                onError();
                return;
            }
            try {
                var net = new Lampa.Reguest();
                net.timeout(4500);
                var fn = typeof net['native'] === 'function' ? net['native'] : net.silent;
                fn.call(net, url, function (raw) {
                    var parsed = parseReactionsPayload(raw);
                    if (parsed) onSuccess(parsed);
                    else onError();
                }, onError, false, { dataType: 'text', timeout: 4500 });
            } catch (e) {
                onError();
            }
        }

        var settled = false;
        var isAndroid = !!(window.Lampa && Lampa.Platform && typeof Lampa.Platform.is === 'function' && Lampa.Platform.is('android'));

        // Запускаем опрос всех живых зеркал и Lampac CubProxy ПАРАЛЛЕЛЬНО —
        // первый ответивший побеждает за ~200 мс вместо последовательного ожидания таймаутов.
        var tasks = [];
        for (var i = 0; i < bases.length; i++) {
            tasks.push({ base: bases[i], useNative: isAndroid });
            if (isAndroid) tasks.push({ base: bases[i], useNative: false });
        }
        // Если Lampa.Api.sources.cub.reactionsGet доступен и не отключён, тоже пробуем его
        var canUseApi = !!(window.Lampa && Lampa.Api && Lampa.Api.sources && Lampa.Api.sources.cub &&
            typeof Lampa.Api.sources.cub.reactionsGet === 'function' &&
            !(window.lampa_settings && window.lampa_settings.disable_features && window.lampa_settings.disable_features.reactions));

        var remaining = tasks.length + (canUseApi ? 1 : 0);
        var fallbackEmpty = false;

        function onAttemptFail() {
            remaining--;
            if (!settled && remaining <= 0) {
                settled = true;
                finish([], fallbackEmpty);
            }
        }

        function onAttemptSuccess(base, list) {
            if (settled) return;
            if (list.length > 0) {
                settled = true;
                if (base) workingCubBase = base;
                finish(list, true);
            } else {
                // Сервер ответил 200 OK с пустым списком — запоминаем, но даём шанс другим зеркалам если это был прокси-заглушка
                fallbackEmpty = true;
                if (base && !workingCubBase) workingCubBase = base;
                onAttemptFail();
            }
        }

        if (canUseApi) {
            try {
                Lampa.Api.sources.cub.reactionsGet({ method: method, id: id }, function (res) {
                    var parsed = parseReactionsPayload(res);
                    if (parsed) onAttemptSuccess('', parsed);
                    else onAttemptFail();
                });
            } catch (e) {
                onAttemptFail();
            }
        }

        for (var t = 0; t < tasks.length; t++) {
            (function (task) {
                var url = task.base + '/api/reactions/get/' + key;
                var runner = task.useNative ? probeReguestNative : probeXhr;
                runner(url, function (list) {
                    onAttemptSuccess(task.base, list);
                }, onAttemptFail);
            })(tasks[t]);
        }
    }

    function ensureNativeReactions(fullStart, movie, eventReactions, root, methodOverride) {
        if (!fullStart || !movie || !movie.id) return;

        var method = (methodOverride === 'tv' || methodOverride === 'movie')
            ? methodOverride
            : mediaTypeOf(movie);

        // Если Lampa сама уже отрендерила .reaction — убеждаемся, что контейнер видим и иконки не залипли
        var existingBox = fullStart.querySelector('.full-start-new__reactions');
        if (existingBox && existingBox.querySelector('.reaction')) {
            existingBox.classList.remove('fh-reactions-empty');
            existingBox.classList.remove('hide');
            existingBox.style.display = '';
            var imgs = existingBox.querySelectorAll('.reaction__icon');
            var fallbackBases = getCubBases();
            for (var i = 0; i < imgs.length; i++) {
                var img = imgs[i];
                if (img.complete && img.naturalWidth > 0) {
                    img.style.opacity = '1';
                } else if (img.src && img.src.indexOf('cub.rip') !== -1 && fallbackBases.length) {
                    img.src = img.src.replace(/^https?:\/\/[^/]+/, fallbackBases[0]);
                }
            }
            return;
        }

        // Если в event.data.reactions уже пришли данные — рисуем сразу без запроса
        if (eventReactions && Array.isArray(eventReactions.result) && eventReactions.result.length) {
            var k = method + '_' + movie.id;
            reactionsCache[k] = eventReactions.result;
            renderReactionsList(fullStart, eventReactions.result);
            return;
        }

        // Иначе скрываем пустую заглушку «Реакций пока нет» и догружаем реакции напрямую с живых зеркал CUB / Lampac CubProxy
        var box = ensureReactionsContainer(fullStart);
        if (box) box.classList.add('fh-reactions-empty');

        fetchCubReactionsDirect(method, movie.id, function (list) {
            if (!document.body.contains(fullStart)) return;
            renderReactionsList(fullStart, list);
            if (list && list.length) {
                loadCUBRating(movie, { result: list }, root);
            }
        });
    }

    // =========================================================================
    // 4. Встроенный рейтинг Кинопоиск + IMDb (на базе nb557/plugins/rating.js)
    // =========================================================================

    var fhRatingOwnInit = !window.rating_plugin;
    if (fhRatingOwnInit) {
        window.rating_plugin = true;
    }

    function fhRatingSalt(input) {
        var str = (input || '') + '';
        var hash = 0;
        for (var i = 0; i < str.length; i++) {
            var c = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + c;
            hash = hash & hash;
        }
        var result = '';
        for (var _i = 0, j = 29; j >= 0; _i += 3, j -= 3) {
            var x = (((hash >>> _i) & 7) << 3) + ((hash >>> j) & 7);
            result += String.fromCharCode(x < 26 ? 97 + x : x < 52 ? 39 + x : x - 4);
        }
        return result;
    }

    function fhRatingDecodeSecret(input, password) {
        var result = '';
        password = (password || '') + '';
        if (input && password) {
            var hash = fhRatingSalt('123456789' + password);
            while (hash.length < input.length) hash += hash;
            for (var i = 0; i < input.length; i++) {
                result += String.fromCharCode(input[i] ^ hash.charCodeAt(i));
            }
        }
        return result;
    }

    function loadKpImdbRating(card, fullStart) {
        if (!fhRatingOwnInit || !card || !card.id || !fullStart) return;
        if (!window.Lampa || typeof Lampa.Reguest !== 'function') return;

        var kpEl = fullStart.querySelector('.rate--kp');
        if (!kpEl || !kpEl.classList.contains('hide')) return;

        var rateLine = fullStart.querySelector('.full-start-new__rate-line');
        if (!rateLine || rateLine.querySelector('.fh-rate-wait')) return;

        var waitEl = document.createElement('div');
        waitEl.className = 'fh-rate-wait wait_rating';
        waitEl.innerHTML = '<div class="broadcast__scan"><div></div></div>';
        rateLine.appendChild(waitEl);

        var network = new Lampa.Reguest();
        var title = card.title || card.name || '';
        var orig = card.original_title || card.original_name || '';
        var imdbId = card.imdb_id || (card.external_ids && card.external_ids.imdb_id) || '';
        var search_date = card.release_date || card.first_air_date || card.last_air_date || '0000';
        var search_year = parseInt((search_date + '').slice(0, 4), 10);

        var params = {
            id: card.id,
            url: 'https://kinopoiskapiunofficial.tech/',
            rating_url: 'https://rating.kinopoisk.ru/',
            headers: {
                'X-API-KEY': fhRatingDecodeSecret(
                    [85, 4, 115, 118, 107, 125, 10, 70, 85, 67, 82, 14, 32, 110, 102, 43, 9, 19, 85, 73, 4, 83, 33, 110, 52, 44, 92, 21, 72, 22, 87, 1, 118, 32, 100, 127],
                    atob('X0tQM3Bhc3N3b3Jk')
                )
            },
            cache_time: 60 * 60 * 24 * 1000
        };

        function cleanTitle(str) {
            return String(str || '').replace(/[\s.,:;’'`!?]+/g, ' ').trim();
        }

        function kpCleanTitle(str) {
            return cleanTitle(str)
                .replace(/^[ \/\\]+/, '')
                .replace(/[ \/\\]+$/, '')
                .replace(/\+( *[+\/\\])+/g, '+')
                .replace(/([+\/\\] *)+\+/g, '+')
                .replace(/( *[\/\\]+ *)+/g, '+');
        }

        function normalizeTitle(str) {
            return cleanTitle(String(str || '').toLowerCase()
                .replace(/[\-\u2010-\u2015\u2E3A\u2E3B\uFE58\uFE63\uFF0D]+/g, '-')
                .replace(/ё/g, 'е'));
        }

        function equalTitle(t1, t2) {
            return typeof t1 === 'string' && typeof t2 === 'string' && normalizeTitle(t1) === normalizeTitle(t2);
        }

        function containsTitle(str, t) {
            return typeof str === 'string' && typeof t === 'string' && normalizeTitle(str).indexOf(normalizeTitle(t)) !== -1;
        }

        function _getCache(movieId) {
            if (!Lampa.Storage || typeof Lampa.Storage.cache !== 'function') return false;
            var timestamp = new Date().getTime();
            var cache = Lampa.Storage.cache('kp_rating', 500, {});
            if (cache[movieId]) {
                if ((timestamp - cache[movieId].timestamp) > params.cache_time) {
                    delete cache[movieId];
                    Lampa.Storage.set('kp_rating', cache);
                    return false;
                }
                return cache;
            }
            return false;
        }

        function _setCache(movieId, data) {
            if (!Lampa.Storage || typeof Lampa.Storage.cache !== 'function') return data;
            var timestamp = new Date().getTime();
            var cache = Lampa.Storage.cache('kp_rating', 500, {});
            if (!cache[movieId]) {
                cache[movieId] = data;
                Lampa.Storage.set('kp_rating', cache);
            } else if ((timestamp - cache[movieId].timestamp) > params.cache_time) {
                data.timestamp = timestamp;
                cache[movieId] = data;
                Lampa.Storage.set('kp_rating', cache);
            } else {
                data = cache[movieId];
            }
            return data;
        }

        function _showRating(data) {
            removeNode(waitEl);
            if (!data || !document.body.contains(fullStart)) return;

            var kpVal = (!isNaN(data.kp) && data.kp !== null) ? parseFloat(data.kp) : 0;
            var imdbVal = (!isNaN(data.imdb) && data.imdb !== null) ? parseFloat(data.imdb) : 0;

            var imdbNode = fullStart.querySelector('.rate--imdb');
            var kpNode = fullStart.querySelector('.rate--kp');

            if (imdbNode && imdbVal > 0) {
                imdbNode.classList.remove('hide');
                var imdbNum = imdbNode.querySelector('div');
                if (imdbNum) imdbNum.textContent = imdbVal.toFixed(1);
            }
            if (kpNode && kpVal > 0) {
                kpNode.classList.remove('hide');
                var kpNum = kpNode.querySelector('div');
                if (kpNum) kpNum.textContent = kpVal.toFixed(1);
            }
        }

        function onNetError(a, c) {
            removeNode(waitEl);
            log('KP rating error', network.errorDecode ? network.errorDecode(a, c) : a);
        }

        function chooseFilm(items) {
            if (items && items.length) {
                var is_sure = false;
                var is_imdb = false;
                for (var idx = 0; idx < items.length; idx++) {
                    var c = items[idx];
                    var yr = c.start_date || c.year || '0000';
                    c.tmp_year = parseInt((yr + '').slice(0, 4), 10);
                }
                if (imdbId) {
                    var tmp = items.filter(function (elem) {
                        return (elem.imdb_id || elem.imdbId) == imdbId;
                    });
                    if (tmp.length) {
                        items = tmp;
                        is_sure = true;
                        is_imdb = true;
                    }
                }
                var cards = items;
                if (cards.length) {
                    if (orig) {
                        var _tmp = cards.filter(function (elem) {
                            return containsTitle(elem.orig_title || elem.nameOriginal, orig) ||
                                containsTitle(elem.en_title || elem.nameEn, orig) ||
                                containsTitle(elem.title || elem.ru_title || elem.nameRu, orig);
                        });
                        if (_tmp.length) {
                            cards = _tmp;
                            is_sure = true;
                        }
                    }
                    if (title) {
                        var _tmp2 = cards.filter(function (elem) {
                            return containsTitle(elem.title || elem.ru_title || elem.nameRu, title) ||
                                containsTitle(elem.en_title || elem.nameEn, title) ||
                                containsTitle(elem.orig_title || elem.nameOriginal, title);
                        });
                        if (_tmp2.length) {
                            cards = _tmp2;
                            is_sure = true;
                        }
                    }
                    if (cards.length > 1 && search_year) {
                        var _tmp3 = cards.filter(function (c) { return c.tmp_year == search_year; });
                        if (!_tmp3.length) {
                            _tmp3 = cards.filter(function (c) {
                                return c.tmp_year && c.tmp_year > search_year - 2 && c.tmp_year < search_year + 2;
                            });
                        }
                        if (_tmp3.length) cards = _tmp3;
                    }
                }
                if (cards.length == 1 && is_sure && !is_imdb) {
                    if (search_year && cards[0].tmp_year) {
                        is_sure = cards[0].tmp_year > search_year - 2 && cards[0].tmp_year < search_year + 2;
                    }
                    if (is_sure) {
                        is_sure = false;
                        if (orig) {
                            is_sure |= equalTitle(cards[0].orig_title || cards[0].nameOriginal, orig) ||
                                equalTitle(cards[0].en_title || cards[0].nameEn, orig) ||
                                equalTitle(cards[0].title || cards[0].ru_title || cards[0].nameRu, orig);
                        }
                        if (title) {
                            is_sure |= equalTitle(cards[0].title || cards[0].ru_title || cards[0].nameRu, title) ||
                                equalTitle(cards[0].en_title || cards[0].nameEn, title) ||
                                equalTitle(cards[0].orig_title || cards[0].nameOriginal, title);
                        }
                    }
                }
                if (cards.length == 1 && is_sure) {
                    var kpId = cards[0].kp_id || cards[0].kinopoisk_id || cards[0].kinopoiskId || cards[0].filmId;
                    var base_search = function () {
                        network.clear();
                        network.timeout(15000);
                        network.silent(params.url + 'api/v2.2/films/' + kpId, function (data) {
                            var movieRating = _setCache(params.id, {
                                kp: data.ratingKinopoisk,
                                imdb: data.ratingImdb,
                                timestamp: new Date().getTime()
                            });
                            _showRating(movieRating);
                        }, onNetError, false, { headers: params.headers });
                    };
                    network.clear();
                    network.timeout(5000);
                    network['native'](params.rating_url + kpId + '.xml', function (str) {
                        if (str && str.indexOf('<rating>') >= 0) {
                            try {
                                var ratingKinopoisk = 0;
                                var ratingImdb = 0;
                                var kpMatch = str.match(/<kp_rating[^>]*>([\d.]+)<\/kp_rating>/i);
                                var imdbMatch = str.match(/<imdb_rating[^>]*>([\d.]+)<\/imdb_rating>/i);
                                if (kpMatch) ratingKinopoisk = parseFloat(kpMatch[1]);
                                if (imdbMatch) ratingImdb = parseFloat(imdbMatch[1]);
                                var movieRating = _setCache(params.id, {
                                    kp: ratingKinopoisk,
                                    imdb: ratingImdb,
                                    timestamp: new Date().getTime()
                                });
                                _showRating(movieRating);
                                return;
                            } catch (ex) {}
                        }
                        base_search();
                    }, function () {
                        base_search();
                    }, false, { dataType: 'text' });
                } else {
                    _showRating(_setCache(params.id, { kp: 0, imdb: 0, timestamp: new Date().getTime() }));
                }
            } else {
                _showRating(_setCache(params.id, { kp: 0, imdb: 0, timestamp: new Date().getTime() }));
            }
        }

        function searchFilm() {
            var clean_title = kpCleanTitle(title);
            var url_by_title = Lampa.Utils.addUrlComponent(
                params.url + 'api/v2.1/films/search-by-keyword',
                'keyword=' + encodeURIComponent(clean_title)
            );
            var url = imdbId
                ? Lampa.Utils.addUrlComponent(params.url + 'api/v2.2/films', 'imdbId=' + encodeURIComponent(imdbId))
                : url_by_title;

            network.clear();
            network.timeout(15000);
            network.silent(url, function (json) {
                if (json && json.items && json.items.length) chooseFilm(json.items);
                else if (json && json.films && json.films.length) chooseFilm(json.films);
                else if (url !== url_by_title) {
                    network.clear();
                    network.timeout(15000);
                    network.silent(url_by_title, function (json2) {
                        if (json2 && json2.items && json2.items.length) chooseFilm(json2.items);
                        else if (json2 && json2.films && json2.films.length) chooseFilm(json2.films);
                        else chooseFilm([]);
                    }, onNetError, false, { headers: params.headers });
                } else {
                    chooseFilm([]);
                }
            }, onNetError, false, { headers: params.headers });
        }

        var cached = _getCache(params.id);
        if (cached) {
            _showRating(cached[params.id]);
        } else {
            searchFilm();
        }
    }

    // =========================================================================
    // Наблюдатель за динамическими кнопками (асинхронные плагины Trakt/MyShows/Online)
    // =========================================================================

    function cleanupDetachedObservers() {
        for (var i = activeObservers.length - 1; i >= 0; i--) {
            var item = activeObservers[i];
            if (!item.node || !document.body.contains(item.node)) {
                try { item.observer.disconnect(); } catch (e) {}
                activeObservers.splice(i, 1);
            }
        }
    }

    function watchCardButtons(fullStart, fullEvent, root) {
        if (!fullStart || typeof MutationObserver === 'undefined') return;
        if (fullStart.getAttribute('data-fh-observed') === '1') return;
        fullStart.setAttribute('data-fh-observed', '1');

        cleanupDetachedObservers();

        var scheduled = false;
        function syncAll() {
            scheduled = false;
            if (!document.body.contains(fullStart)) return;
            var changedTorrent = setupTorrentButton(fullStart);
            var changedTrackers = syncTrackersButton(fullStart, fullEvent, false);
            syncPlayButtonVisibility(fullStart);
            if (changedTorrent || changedTrackers) {
                refreshController(root);
            }
        }

        function scheduleSync() {
            if (scheduled) return;
            scheduled = true;
            setTimeout(syncAll, 30);
        }

        var buttonsRow = fullStart.querySelector('.full-start-new__buttons');
        var hiddenContainer = fullStart.querySelector('.buttons--container');

        var observer = new MutationObserver(function (mutations) {
            var relevant = false;
            for (var i = 0; i < mutations.length; i++) {
                var m = mutations[i];
                if (m.type === 'childList') {
                    relevant = true;
                    break;
                }
                if (m.type === 'attributes' && m.target) {
                    var t = m.target;
                    if ((hiddenContainer && hiddenContainer.contains(t)) ||
                        detectTrackerGroup(t) ||
                        (t.classList && (t.classList.contains('view--torrent') || t.classList.contains('button--reaction')))) {
                        relevant = true;
                        break;
                    }
                }
            }
            if (relevant) scheduleSync();
        });

        if (buttonsRow) {
            observer.observe(buttonsRow, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['class']
            });
        }
        if (hiddenContainer) {
            observer.observe(hiddenContainer, {
                childList: true,
                attributes: true,
                subtree: true,
                attributeFilter: ['class']
            });
        }

        activeObservers.push({ node: fullStart, observer: observer });
    }

    // =========================================================================
    // Подписки на события Lampa
    // =========================================================================

    Lampa.Listener.follow('activity', function (event) {
        if (event.type === 'destroy') {
            cleanupDetachedObservers();
            return;
        }
        if (event.type !== 'archive' || event.component !== 'full') return;
        var movie = event.object && event.object.card;
        if (!movie) return;
        setTimeout(function () {
            if (!isSameFullCardOpen(movie)) return;
            refreshProgress(movie, getCardRoot(null));
        }, 1500);
    });

    Lampa.Listener.follow('full', function (event) {
        if (event.type !== 'complite' || !event.data || !event.data.movie) return;

        var root = getCardRoot(event);
        var fullStart = getFullStart(root);
        var movie = event.data.movie;

        tightenScrollTop(root);
        pinBodyHeight(root);
        backdropFallback(movie, root);
        moveRateLineToHead(root);
        decorateDescr(0, root);
        onFullCardReady(movie, root);
        loadCUBRating(movie, event.data.reactions, root);

        if (fullStart) {
            var methodOverride = event.object && event.object.method;
            setupTorrentButton(fullStart);
            syncTrackersButton(fullStart, event, true);
            ensureNativeReactions(fullStart, movie, event.data.reactions, root, methodOverride);
            loadKpImdbRating(movie, fullStart);
            watchCardButtons(fullStart, event, root);

            // Повторный проход после того, как отработают остальные слушатели full:complite
            setTimeout(function () {
                if (!document.body.contains(fullStart)) return;
                var c1 = setupTorrentButton(fullStart);
                var c2 = syncTrackersButton(fullStart, event, true);
                syncPlayButtonVisibility(fullStart);
                if (c1 || c2) refreshController(root);
            }, 80);
        }
    });

    log('started', VERSION);
})();
