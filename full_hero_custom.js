(function () {
    'use strict';

    if (window.full_hero_custom_plugin) return;
    window.full_hero_custom_plugin = true;
    window.full_hero_plugin = true;

    var VERSION = '1.1.0';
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

        // Шапка с рейтингом/PG/статусом в правом верхнем углу
        '.full-start-new__head {',
        '    display: flex; align-items: center;',
        '    flex-wrap: wrap; gap: 0.8em;',
        '}',
        '.full-start-new__head .full-start-new__rate-line {',
        '    margin-left: auto;',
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
        '    display: flex;',
        '    flex-wrap: wrap;',
        '    align-items: center;',
        '    margin: -0.35em -0.35em 0.8em -0.35em;',
        '    min-height: 0;',
        '}',
        '.full-start-new__reactions > div {',
        '    padding: 0.35em;',
        '}',
        '.full-start-new__reactions .reaction {',
        '    height: 2.6em;',
        '    box-sizing: border-box;',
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
    var activeObservers = [];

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
            var cubDomain = (Lampa.Manifest && Lampa.Manifest.cub_domain) ? Lampa.Manifest.cub_domain : 'cub.rip';
            badge.style.setProperty('color', Lampa.Storage.get('colored_ratings', true) ? color : 'inherit', 'important');
            badge.style.setProperty('display', 'inline-flex', 'important');
            badge.style.alignItems = 'center';
            badge.style.whiteSpace = 'nowrap';
            badge.style.setProperty('transition', 'none', 'important');
            badge.innerHTML = '<div>' + value.toFixed(1) + '</div><img alt="' + score.emoji + '" style="width:1em;height:1em;object-fit:contain;margin:0 .25em" src="' + Lampa.Utils.protocol() + cubDomain + '/img/reactions/' + score.emoji + '.svg"><div class="source--name">CUB</div>';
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
        box.innerHTML = '';

        var protocol = (window.Lampa && Lampa.Utils && Lampa.Utils.protocol) ? Lampa.Utils.protocol() : 'https://';
        var cubDomain = (window.Lampa && Lampa.Manifest && Lampa.Manifest.cub_domain) ? Lampa.Manifest.cub_domain : 'cub.rip';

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

            icon.style.opacity = '0';
            icon.style.transition = 'opacity 0.2s ease';
            icon.alt = item.type;

            (function (imgEl, typeName) {
                var src = protocol + cubDomain + '/img/reactions/' + typeName + '.svg';
                imgEl.onload = function () { imgEl.style.opacity = '1'; };
                imgEl.onerror = function () {
                    if (cubDomain !== 'cub.rip' && imgEl.src.indexOf('cub.rip') === -1) {
                        imgEl.src = 'https://cub.rip/img/reactions/' + typeName + '.svg';
                    }
                };
                imgEl.src = src;
            })(icon, item.type);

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

        function finish(resultList) {
            var arr = Array.isArray(resultList) ? resultList : [];
            reactionsCache[key] = arr;
            var cbs = reactionsPending[key] || [];
            delete reactionsPending[key];
            for (var i = 0; i < cbs.length; i++) {
                try { cbs[i](arr); } catch (e) {}
            }
        }

        var protocol = (window.Lampa && Lampa.Utils && Lampa.Utils.protocol) ? Lampa.Utils.protocol() : 'https://';
        var cubDomain = (window.Lampa && Lampa.Manifest && Lampa.Manifest.cub_domain) ? Lampa.Manifest.cub_domain : 'cub.rip';
        var primaryUrl = protocol + cubDomain + '/api/reactions/get/' + key;
        var fallbackUrl = 'https://cub.rip/api/reactions/get/' + key;

        function requestUrl(url, onSuccess, onError) {
            if (window.Lampa && typeof Lampa.Reguest === 'function') {
                var net = new Lampa.Reguest();
                net.timeout(5000);
                net.silent(url, onSuccess, onError);
            } else if (window.fetch) {
                fetch(url).then(function (r) { return r.json(); }).then(onSuccess, onError);
            } else {
                onError();
            }
        }

        requestUrl(primaryUrl, function (json) {
            finish(json && json.result);
        }, function () {
            if (primaryUrl !== fallbackUrl) {
                requestUrl(fallbackUrl, function (json) {
                    finish(json && json.result);
                }, function () {
                    finish([]);
                });
            } else {
                finish([]);
            }
        });
    }

    function ensureNativeReactions(fullStart, movie, eventReactions, root) {
        if (!fullStart || !movie || !movie.id) return;

        // Если Lampa сама уже отрендерила .reaction — просто оставляем их видимыми
        var existingBox = fullStart.querySelector('.full-start-new__reactions');
        if (existingBox && existingBox.querySelector('.reaction')) {
            existingBox.classList.remove('fh-reactions-empty');
            return;
        }

        // Если в event.data.reactions уже пришли данные — рисуем сразу без запроса
        if (eventReactions && Array.isArray(eventReactions.result) && eventReactions.result.length) {
            var k = mediaTypeOf(movie) + '_' + movie.id;
            reactionsCache[k] = eventReactions.result;
            renderReactionsList(fullStart, eventReactions.result);
            return;
        }

        // Иначе скрываем пустую заглушку «Реакций пока нет» и догружаем реакции напрямую из CUB API
        // (работает даже при отключённых в Lampac/Lampa настройках card_interfice_reactions / disable_features.reactions)
        var box = ensureReactionsContainer(fullStart);
        if (box) box.classList.add('fh-reactions-empty');

        fetchCubReactionsDirect(mediaTypeOf(movie), movie.id, function (list) {
            if (!document.body.contains(fullStart) || !isSameFullCardOpen(movie)) return;
            renderReactionsList(fullStart, list);
            if (list && list.length) {
                loadCUBRating(movie, { result: list }, root);
            }
        });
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
            setupTorrentButton(fullStart);
            syncTrackersButton(fullStart, event, true);
            ensureNativeReactions(fullStart, movie, event.data.reactions, root);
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
