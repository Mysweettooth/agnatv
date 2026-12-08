(function () {
    'use strict';

    if (window.plugin_newyear_ready) return;
    window.plugin_newyear_ready = true;

    var CATALOG_URL = 'https://raw.githubusercontent.com/Mysweettooth/askytv/refs/heads/main/catalog_newyear.json';
    var CACHE_KEY = 'newyear_catalog_cache_v5';
    var TMDB_CACHE_KEY = 'newyear_tmdb_cache_v2';

    var FALLBACK_CATALOG = {
        version: 4,
        episodes: [
            { tmdb_id: 6589, series: 'Смешарики', season: 1, episode: 18, title: 'Операция «Дед Мороз»', vibe: 'family', duration: '6 мин' },
            { tmdb_id: 6589, series: 'Смешарики', season: 1, episode: 52, title: 'Куда уходит Старый год?', vibe: 'family', duration: '6 мин' },
            { tmdb_id: 456, series: 'Симпсоны', season: 1, episode: 1, title: 'Симпсонов жарят на открытом огне', vibe: 'cozy', duration: '23 мин' },
            { tmdb_id: 456, series: 'Симпсоны', season: 7, episode: 11, title: 'Мардж не гордится', vibe: 'cozy', duration: '22 мин' },
            { tmdb_id: 1434, series: 'Гриффины', season: 3, episode: 16, title: 'Весьма необычное Рождество Гриффинов', vibe: 'company', duration: '22 мин' },
            { tmdb_id: 615, series: 'Футурама', season: 2, episode: 4, title: 'Рождественская история (Xmas Story)', vibe: 'company', duration: '22 мин' },
            { tmdb_id: 60625, series: 'Рик и Морти', season: 1, episode: 3, title: 'Анатомический парк', vibe: 'company', duration: '22 мин' },
            { tmdb_id: 2190, series: 'Южный Парк', season: 1, episode: 9, title: 'Мистер Хэнки, рождественская какашка', vibe: 'action', duration: '22 мин' }
        ],
        movies: [
            { tmdb_id: 771, title: 'Один дома', year: 1990, vibe: 'family', kind: 'Фильм' },
            { tmdb_id: 508965, title: 'Клаус', year: 2019, vibe: 'family', kind: 'Мультфильм' },
            { tmdb_id: 5255, title: 'Полярный Экспресс', year: 2004, vibe: 'family', kind: 'Мультфильм' },
            { tmdb_id: 360920, title: 'Гринч', year: 2018, vibe: 'family', kind: 'Мультфильм' },
            { tmdb_id: 562, title: 'Крепкий орешек', year: 1988, vibe: 'action', kind: 'Фильм' },
            { tmdb_id: 1581, title: 'Отпуск по обмену', year: 2006, vibe: 'cozy', kind: 'Фильм' }
        ]
    };

    var TABS = [
        { id: 'all', label: 'Все' },
        { id: 'popular', label: '🔥 Популярное' },
        { id: 'company', label: 'Для компании' },
        { id: 'cozy', label: 'Под пледом' },
        { id: 'action', label: 'Неочевидное' }
    ];

    var memTmdbCache = null;

    function getTmdbCache() {
        if (!memTmdbCache) {
            var stored = Lampa.Storage.get(TMDB_CACHE_KEY, '{}');
            memTmdbCache = (stored && typeof stored === 'object') ? stored : {};
        }
        return memTmdbCache;
    }

    function saveTmdbCache(key, data) {
        var cache = getTmdbCache();
        cache[key] = data;
        Lampa.Storage.set(TMDB_CACHE_KEY, cache);
    }

    function pad(n) {
        return n < 10 ? '0' + n : '' + n;
    }

    function injectStyles() {
        if ($('#newyear-plugin-styles').length) return;

        var css = [
            '<style id="newyear-plugin-styles">',
            '.ny-wrap { padding: 1.2em 2em 4em; }',

            /* Сегментированная панель с разделителями */
            '.ny-topbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1em; margin-bottom: 1.5em; padding: 0.7em 1em; border-radius: 0.9em; background: rgba(255,255,255,0.04); border: 1px solid rgba(186,230,253,0.16); }',
            '.ny-segbar { display: flex; flex-wrap: wrap; align-items: center; }',
            '.ny-segbar__item { position: relative; padding: 0.45em 0.95em; font-size: 0.95em; font-weight: 500; opacity: 0.72; cursor: pointer; border-radius: 0.45em; }',
            '.ny-segbar__item + .ny-segbar__item { margin-left: 0.25em; }',
            '.ny-segbar__item + .ny-segbar__item::before { content: ""; position: absolute; left: -0.15em; top: 22%; height: 56%; width: 1px; background: rgba(255,255,255,0.16); }',
            '.ny-segbar__item.is-active { opacity: 1; font-weight: 700; color: #e0f2fe; background: rgba(56,189,248,0.18); }',
            '.ny-segbar__item.focus, .ny-segbar__item:hover { opacity: 1; background: rgba(186,230,253,0.22); }',

            '.ny-btn { padding: 0.55em 1em; border-radius: 0.55em; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); font-size: 0.9em; cursor: pointer; }',
            '.ny-btn.focus, .ny-btn:hover { background: rgba(125,211,252,0.24); border-color: #bae6fd; }',

            '.ny-section { margin-bottom: 2.2em; }',
            '.ny-section__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.8em; margin-bottom: 0.9em; }',
            '.ny-section__title { font-size: 1.25em; font-weight: 600; }',

            /* Hero-баннеры для сериалов с 3+ сериями */
            '.ny-hero-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(21em, 1fr)); gap: 1.1em; }',
            '.ny-hero-card { position: relative; border-radius: 0.9em; overflow: hidden; padding-bottom: 54%; background: rgba(20, 28, 38, 0.85); border: 1px solid rgba(186, 230, 253, 0.24); cursor: pointer; }',
            '.ny-hero-card.focus, .ny-hero-card:hover { border-color: #bae6fd; }',
            '.ny-hero-card__img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }',
            '.ny-hero-card__grad { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(10,15,24,0.12) 0%, rgba(10,15,24,0.88) 100%); }',
            '.ny-hero-card__top { position: absolute; top: 0.7em; left: 0.75em; right: 0.75em; display: flex; justify-content: space-between; align-items: center; }',
            '.ny-hero-card__badge { padding: 0.25em 0.65em; border-radius: 0.4em; background: rgba(15,23,42,0.84); border: 1px solid rgba(186,230,253,0.45); font-size: 0.85em; font-weight: 600; color: #e0f2fe; }',
            '.ny-hero-card__body { position: absolute; left: 0.9em; right: 0.9em; bottom: 0.8em; }',
            '.ny-hero-card__title { font-size: 1.25em; font-weight: 700; line-height: 1.2; color: #fff; }',
            '.ny-hero-card__meta { font-size: 0.86em; opacity: 0.82; margin-top: 0.25em; }',

            /* Горизонтальные ленты как на главной Lampa */
            '.ny-hrow { display: flex; flex-direction: row; gap: 1.1em; overflow-x: auto; overflow-y: hidden; padding: 0.25em 0.2em 0.7em; scrollbar-width: none; }',
            '.ny-hrow::-webkit-scrollbar { display: none; }',
            '.ny-hrow .card { flex: 0 0 18.5em !important; width: 18.5em !important; margin: 0 !important; }',
            '.ny-hrow .card__view { border: 1px solid rgba(186, 230, 253, 0.26); }',
            '.ny-hrow .card.focus .card__view, .ny-hrow .card:hover .card__view { border-color: #bae6fd; }',
            '.ny-series-count { position: absolute; right: 0.5em; bottom: 0.5em; z-index: 3; padding: 0.2em 0.55em; border-radius: 0.35em; background: rgba(15,23,42,0.86); border: 1px solid rgba(186,230,253,0.45); font-size: 0.82em; font-weight: 600; color: #e0f2fe; }',
            '.ny-more-btn { padding: 0.3em 0.8em; border-radius: 1em; background: rgba(255,255,255,0.08); font-size: 0.88em; opacity: 0.85; cursor: pointer; }',
            '.ny-more-btn.focus, .ny-more-btn:hover { opacity: 1; background: rgba(186,230,253,0.24); }',

            /* Отдельная страница сериала: шапка + список серий с превью и описанием */
            '.ny-series-hero { display: flex; flex-wrap: wrap; gap: 1.4em; align-items: center; padding: 1.2em 1.4em; border-radius: 0.9em; background: rgba(255,255,255,0.04); border: 1px solid rgba(186,230,253,0.2); margin-bottom: 1.6em; }',
            '.ny-series-hero__poster { width: 7.5em; border-radius: 0.6em; overflow: hidden; flex-shrink: 0; border: 1px solid rgba(186,230,253,0.25); }',
            '.ny-series-hero__poster img { width: 100%; display: block; }',
            '.ny-series-hero__info { flex: 1; min-width: 16em; }',
            '.ny-series-hero__title { font-size: 1.65em; font-weight: 700; margin-bottom: 0.3em; }',
            '.ny-series-hero__desc { font-size: 0.95em; opacity: 0.8; line-height: 1.4; margin-bottom: 0.8em; max-width: 55em; }',
            '.ny-series-hero__actions { display: flex; flex-wrap: wrap; gap: 0.6em; }',

            '.ny-ep-list { display: flex; flex-direction: column; gap: 0.85em; }',
            '.ny-ep-row { display: flex; flex-wrap: wrap; gap: 1.1em; align-items: center; padding: 0.75em; border-radius: 0.8em; background: rgba(24, 34, 48, 0.72); border: 1px solid rgba(186, 230, 253, 0.2); cursor: pointer; }',
            '.ny-ep-row.focus, .ny-ep-row:hover { background: rgba(34, 52, 74, 0.92); border-color: #bae6fd; }',
            '.ny-ep-row__thumb { position: relative; width: 15em; aspect-ratio: 16 / 9; border-radius: 0.55em; overflow: hidden; background: rgba(255,255,255,0.06); flex-shrink: 0; }',
            '.ny-ep-row__thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }',
            '.ny-ep-row__body { flex: 1; min-width: 16em; }',
            '.ny-ep-row__code { display: inline-block; padding: 0.18em 0.55em; border-radius: 0.35em; background: rgba(56,189,248,0.24); border: 1px solid rgba(186,230,253,0.45); font-family: monospace; font-size: 0.88em; font-weight: 700; color: #e0f2fe; margin-bottom: 0.4em; }',
            '.ny-ep-row__title { font-size: 1.15em; font-weight: 700; margin-bottom: 0.3em; }',
            '.ny-ep-row__desc { font-size: 0.92em; opacity: 0.78; line-height: 1.4; }',
            '</style>'
        ].join('\n');

        $('body').append(css);
    }

    function findOnlineComponent() {
        var candidates = ['lampac', 'online_prestige', 'online_mod', 'online', 'bwa', 'modss_online'];
        for (var i = 0; i < candidates.length; i++) {
            if (Lampa.Component && typeof Lampa.Component.get === 'function' && Lampa.Component.get(candidates[i])) {
                return candidates[i];
            }
        }
        try {
            var plugins = (Lampa.Manifest && Array.isArray(Lampa.Manifest.plugins)) ? Lampa.Manifest.plugins : [];
            for (var j = 0; j < plugins.length; j++) {
                var p = plugins[j];
                if (p && p.component && (p.type === 'online' || /online|lampac|bwa/i.test(p.component))) {
                    if (Lampa.Component.get(p.component)) return p.component;
                }
            }
        } catch (e) {}
        return '';
    }

    function launchQuickWatch(card, method, ep) {
        if (ep) {
            Lampa.Noty.show('🎄 Включай: ' + ep.series + ' · S' + pad(ep.season) + 'E' + pad(ep.episode) + ' — ' + ep.title);
        }

        var onlineComp = findOnlineComponent();
        var title = card.title || card.name || '';
        var origTitle = card.original_title || card.original_name || title;

        if (onlineComp) {
            Lampa.Activity.push({
                url: '',
                title: title,
                component: onlineComp,
                search: title,
                search_one: title,
                search_two: origTitle,
                movie: card,
                page: 1
            });
            return;
        }

        var waitingAutoPlay = true;
        function onFullComplete(e) {
            if (!waitingAutoPlay) return;
            if (e.type === 'complite' && e.object && e.object.id === card.id) {
                waitingAutoPlay = false;
                setTimeout(function () {
                    try {
                        var render = e.object.activity.render();
                        var playBtn = render.find('.button--play').not('.hide').first();
                        if (!playBtn.length) playBtn = render.find('.view--online, .view--torrent').first();
                        if (playBtn.length) playBtn.trigger('hover:enter');
                    } catch (err) {}
                }, 120);
            }
        }

        Lampa.Listener.follow('full', onFullComplete);
        setTimeout(function () { waitingAutoPlay = false; }, 6000);

        Lampa.Activity.push({
            url: '',
            component: 'full',
            id: card.id,
            method: method,
            card: card,
            source: 'tmdb'
        });
    }

    function openFullCard(card, method, ep) {
        if (ep) {
            Lampa.Noty.show('🎄 ' + ep.series + ' · S' + pad(ep.season) + 'E' + pad(ep.episode));
        }
        Lampa.Activity.push({
            url: '',
            component: 'full',
            id: card.id,
            method: method,
            card: card,
            source: 'tmdb'
        });
    }

    /* Страница конкретного мультсериала со списком новогодних серий (превью + краткое описание) */
    function NewYearSeriesComponent(object) {
        var scroll = new Lampa.Scroll({ mask: true, over: true });
        var network = new Lampa.Reguest();
        var html = $('<div class="ny-wrap"></div>');
        var inited = false;
        var lastFocus = null;

        var tmdbId = object.tmdb_id;
        var seriesName = object.series_name || 'Сериал';
        var episodes = object.episodes || [];
        var showCard = getTmdbCache()['tv_' + tmdbId] || null;

        var epQueue = [];
        var activeEpLoads = 0;

        function bindFocus(el) {
            el.on('hover:focus', function () {
                lastFocus = el[0];
                scroll.update(el, true);
                try {
                    var row = el.closest('.ny-hrow')[0];
                    if (row && el[0].scrollIntoView) {
                        el[0].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                    }
                } catch (e) {}
            });
        }

        function fetchShowCard(done) {
            if (showCard) {
                done();
                return;
            }
            var lang = Lampa.Storage.field('language') || 'ru';
            var url = Lampa.TMDB.api('tv/' + tmdbId + '?api_key=' + Lampa.TMDB.key() + '&language=' + lang);
            network.silent(url, function (data) {
                if (!inited) return;
                if (data && data.id) {
                    data.source = 'tmdb';
                    showCard = data;
                    saveTmdbCache('tv_' + tmdbId, data);
                }
                done();
            }, function () {
                if (!inited) return;
                done();
            });
        }

        function pumpEpQueue() {
            if (!inited) return;
            while (activeEpLoads < 3 && epQueue.length > 0) {
                var job = epQueue.shift();
                (function (item) {
                    var epKey = 'ep_' + item.ep.tmdb_id + '_' + item.ep.season + '_' + item.ep.episode;
                    var cached = getTmdbCache()[epKey];
                    if (cached) {
                        applyEpData(cached, item.row);
                        pumpEpQueue();
                        return;
                    }
                    activeEpLoads++;
                    var lang = Lampa.Storage.field('language') || 'ru';
                    var url = Lampa.TMDB.api('tv/' + item.ep.tmdb_id + '/season/' + item.ep.season + '/episode/' + item.ep.episode + '?api_key=' + Lampa.TMDB.key() + '&language=' + lang);
                    network.silent(url, function (epData) {
                        activeEpLoads--;
                        if (epData && (epData.still_path || epData.overview || epData.name)) {
                            saveTmdbCache(epKey, epData);
                        }
                        if (inited && epData) applyEpData(epData, item.row);
                        pumpEpQueue();
                    }, function () {
                        activeEpLoads--;
                        pumpEpQueue();
                    });
                })(job);
            }
        }

        function applyEpData(epData, row) {
            if (epData.still_path) {
                row.find('.ny-ep-row__thumb img').attr('src', Lampa.TMDB.image('t/p/w500' + epData.still_path));
            }
            if (epData.overview) {
                row.find('.ny-ep-row__desc').text(epData.overview);
            }
        }

        function openEpAction(ep) {
            var code = 'S' + pad(ep.season) + 'E' + pad(ep.episode);
            if (!showCard) {
                Lampa.Noty.show('Загружаем данные сериала...');
                return;
            }
            showCard.source = 'tmdb';

            Lampa.Select.show({
                title: seriesName + ' · ' + code,
                items: [
                    { title: '▶ Быстрый просмотр (' + code + ')', action: 'quick' },
                    { title: '📄 Открыть карточку сериала', action: 'card' },
                    { title: '📺 Все сезоны и серии', action: 'episodes' }
                ],
                onSelect: function (item) {
                    if (item.action === 'quick') launchQuickWatch(showCard, 'tv', ep);
                    else if (item.action === 'episodes') Lampa.Router.call('episodes', showCard);
                    else openFullCard(showCard, 'tv', ep);
                },
                onBack: function () {
                    Lampa.Controller.toggle('content');
                }
            });
        }

        function renderPage() {
            html.empty();

            var posterImg = (showCard && showCard.poster_path)
                ? Lampa.TMDB.image('t/p/w300' + showCard.poster_path)
                : './img/img_load.svg';
            var fallbackThumb = (showCard && (showCard.backdrop_path || showCard.poster_path))
                ? Lampa.TMDB.image('t/p/w500' + (showCard.backdrop_path || showCard.poster_path))
                : './img/img_load.svg';

            var hero = $(
                '<div class="ny-series-hero">' +
                    '<div class="ny-series-hero__poster"><img src="' + posterImg + '" alt=""></div>' +
                    '<div class="ny-series-hero__info">' +
                        '<div class="ny-series-hero__title">' + seriesName + '</div>' +
                        '<div class="ny-series-hero__desc">' + ((showCard && showCard.overview) ? showCard.overview : ('Новогодние и рождественские серии (' + episodes.length + ' шт.)')) + '</div>' +
                        '<div class="ny-series-hero__actions"></div>' +
                    '</div>' +
                '</div>'
            );

            var cardBtn = $('<div class="ny-btn selector">📄 Карточка сериала</div>');
            cardBtn.on('hover:enter', function () {
                if (showCard) openFullCard(showCard, 'tv', null);
            });
            bindFocus(cardBtn);

            var allBtn = $('<div class="ny-btn selector">📺 Все сезоны</div>');
            allBtn.on('hover:enter', function () {
                if (showCard) Lampa.Router.call('episodes', showCard);
            });
            bindFocus(allBtn);

            hero.find('.ny-series-hero__actions').append(cardBtn, allBtn);
            html.append(hero);

            var listTitle = $('<div class="ny-section__title" style="margin-bottom:0.85em;">🎄 Новогодние серии (' + episodes.length + ')</div>');
            html.append(listTitle);

            var list = $('<div class="ny-ep-list"></div>');
            episodes.forEach(function (ep) {
                var code = 'S' + pad(ep.season) + 'E' + pad(ep.episode);
                var row = $(
                    '<div class="ny-ep-row selector">' +
                        '<div class="ny-ep-row__thumb"><img src="' + fallbackThumb + '" alt=""></div>' +
                        '<div class="ny-ep-row__body">' +
                            '<div class="ny-ep-row__code">❄ ' + code + (ep.duration ? ' · ' + ep.duration : '') + '</div>' +
                            '<div class="ny-ep-row__title">' + ep.title + '</div>' +
                            '<div class="ny-ep-row__desc">Загружаем описание серии...</div>' +
                        '</div>' +
                    '</div>'
                );

                row.on('hover:enter', function () { openEpAction(ep); });
                bindFocus(row);
                list.append(row);

                epQueue.push({ ep: ep, row: row });
            });
            html.append(list);
            pumpEpQueue();
        }

        this.create = function () {
            inited = true;
            this.activity.loader(true);
            scroll.minus();
            scroll.append(html);

            fetchShowCard(function () {
                if (!inited) return;
                renderPage();
                this.activity.loader(false);
                this.activity.toggle();
            }.bind(this));

            return this.render();
        }.bind(this);

        this.start = function () {
            var nav = window.Navigator || (window.Lampa && Lampa.Navigator);
            Lampa.Controller.add('content', {
                toggle: function () {
                    Lampa.Controller.collectionSet(scroll.render(true));
                    Lampa.Controller.collectionFocus(lastFocus || false, scroll.render(true));
                },
                left: function () {
                    if (nav && nav.canmove('left')) nav.move('left');
                    else Lampa.Controller.toggle('menu');
                },
                right: function () {
                    if (nav) nav.move('right');
                },
                up: function () {
                    if (nav && nav.canmove('up')) nav.move('up');
                    else Lampa.Controller.toggle('head');
                },
                down: function () {
                    if (nav) nav.move('down');
                },
                back: function () {
                    Lampa.Activity.backward();
                }
            });

            Lampa.Controller.toggle('content');
        };

        this.pause = function () {};
        this.stop = function () {};
        this.render = function () { return scroll.render(); };
        this.destroy = function () {
            inited = false;
            epQueue = [];
            network.clear();
            scroll.destroy();
            html.remove();
        };
    }

    function NewYearComponent(object) {
        var scroll = new Lampa.Scroll({ mask: true, over: true });
        var network = new Lampa.Reguest();
        var html = $('<div class="ny-wrap"></div>');
        var inited = false;
        var lastFocus = null;

        var catalog = FALLBACK_CATALOG;
        var discoverMovies = [];
        var discoverPage = 1;
        var discoverLoading = false;
        var activeTab = 'all';

        var tmdbQueue = [];
        var activeLoads = 0;

        function loadCatalog(done) {
            var cached = Lampa.Storage.get(CACHE_KEY, '');
            if (cached && cached.episodes && cached.movies) {
                catalog = cached;
            }

            if (!CATALOG_URL || CATALOG_URL.indexOf('YOUR_USER') !== -1) {
                done();
                return;
            }

            network.timeout(6000);
            network.silent(CATALOG_URL, function (data) {
                if (!inited) return;
                if (typeof data === 'string') {
                    try { data = JSON.parse(data); } catch (e) { data = null; }
                }
                if (data && data.episodes && data.movies) {
                    catalog = data;
                    Lampa.Storage.set(CACHE_KEY, data);
                }
                done();
            }, function () {
                if (!inited) return;
                done();
            }, false, { dataType: 'json' });
        }

        function fetchTmdbCard(method, id, onSuccess, onError) {
            var cacheKey = method + '_' + id;
            var cache = getTmdbCache();
            if (cache[cacheKey]) {
                onSuccess(cache[cacheKey]);
                return;
            }

            var lang = Lampa.Storage.field('language') || 'ru';
            var url = Lampa.TMDB.api(method + '/' + id + '?api_key=' + Lampa.TMDB.key() + '&language=' + lang);
            network.silent(url, function (data) {
                if (data && data.id) saveTmdbCache(cacheKey, data);
                onSuccess(data);
            }, onError || function () {});
        }

        function fetchDiscoverChristmas(page, done) {
            if (discoverLoading) {
                if (done) done();
                return;
            }
            discoverLoading = true;
            var lang = Lampa.Storage.field('language') || 'ru';
            var url = Lampa.TMDB.api('discover/movie?api_key=' + Lampa.TMDB.key() + '&language=' + lang + '&with_keywords=207317|65&sort_by=popularity.desc&page=' + page);
            network.silent(url, function (json) {
                discoverLoading = false;
                if (!inited) return;
                var curatedIds = {};
                catalog.movies.forEach(function (m) { curatedIds[m.tmdb_id] = true; });
                var seenIds = {};
                discoverMovies.forEach(function (m) { seenIds[m.id] = true; });

                var results = (json && Array.isArray(json.results)) ? json.results : [];
                results.forEach(function (item) {
                    if (!item || !item.id || !item.poster_path) return;
                    if (curatedIds[item.id] || seenIds[item.id]) return;
                    seenIds[item.id] = true;
                    item.source = 'tmdb';
                    saveTmdbCache('movie_' + item.id, item);
                    discoverMovies.push(item);
                });
                if (done) done();
            }, function () {
                discoverLoading = false;
                if (done) done();
            });
        }

        function pumpQueue() {
            if (!inited) return;
            while (activeLoads < 3 && tmdbQueue.length > 0) {
                var job = tmdbQueue.shift();
                (function (item) {
                    activeLoads++;
                    var cacheKey = item.method + '_' + item.id;
                    var cache = getTmdbCache();
                    if (cache[cacheKey]) {
                        activeLoads--;
                        if (inited) item.onData(cache[cacheKey]);
                        pumpQueue();
                        return;
                    }
                    var lang = Lampa.Storage.field('language') || 'ru';
                    var url = Lampa.TMDB.api(item.method + '/' + item.id + '?api_key=' + Lampa.TMDB.key() + '&language=' + lang);
                    network.silent(url, function (tmdbData) {
                        activeLoads--;
                        if (tmdbData && tmdbData.id) saveTmdbCache(cacheKey, tmdbData);
                        if (inited && tmdbData) item.onData(tmdbData);
                        pumpQueue();
                    }, function () {
                        activeLoads--;
                        pumpQueue();
                    });
                })(job);
            }
        }

        function enqueueTmdb(method, id, onData) {
            var cache = getTmdbCache();
            var cached = cache[method + '_' + id];
            if (cached) {
                onData(cached);
                return;
            }
            tmdbQueue.push({ method: method, id: id, onData: onData });
            pumpQueue();
        }

        function openSeriesPage(seriesObj) {
            Lampa.Activity.push({
                url: '',
                title: seriesObj.name,
                component: 'newyear_series',
                tmdb_id: seriesObj.tmdb_id,
                series_name: seriesObj.name,
                episodes: seriesObj.episodes,
                page: 1
            });
        }

        function openMovie(mvOrCard) {
            var id = mvOrCard.tmdb_id || mvOrCard.id;
            var title = mvOrCard.title || mvOrCard.name || '';
            fetchTmdbCard('movie', id, function (card) {
                if (!inited || !card) return;
                card.source = 'tmdb';

                Lampa.Select.show({
                    title: card.title || title,
                    items: [
                        { title: '▶ Быстрый просмотр', action: 'quick' },
                        { title: '📄 Открыть карточку фильма', action: 'card' }
                    ],
                    onSelect: function (item) {
                        if (item.action === 'quick') launchQuickWatch(card, 'movie', null);
                        else openFullCard(card, 'movie', null);
                    },
                    onBack: function () {
                        Lampa.Controller.toggle('content');
                    }
                });
            }, function () {
                Lampa.Noty.show('Не удалось загрузить фильм из TMDB');
            });
        }

        function pickRandom() {
            var pool = [];
            catalog.episodes.forEach(function (e) { pool.push({ kind: 'episode', data: e }); });
            catalog.movies.forEach(function (m) { pool.push({ kind: 'movie', data: m }); });
            discoverMovies.forEach(function (m) { pool.push({ kind: 'movie', data: m }); });
            if (!pool.length) return;
            var pick = pool[Math.floor(Math.random() * pool.length)];
            if (pick.kind === 'episode') {
                var ep = pick.data;
                fetchTmdbCard('tv', ep.tmdb_id, function (card) {
                    if (!inited || !card) return;
                    card.source = 'tmdb';
                    launchQuickWatch(card, 'tv', ep);
                });
            } else {
                openMovie(pick.data);
            }
        }

        function bindFocus(el) {
            el.on('hover:focus', function () {
                lastFocus = el[0];
                scroll.update(el, true);
                try {
                    var row = el.closest('.ny-hrow')[0];
                    if (row && el[0].scrollIntoView) {
                        el[0].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                    }
                } catch (e) {}
            });
        }

        function applyTmdbToCard(cardEl, tmdbData, fallbackTitle, fallbackSub) {
            if (!tmdbData) return;
            cardEl[0].card_data = tmdbData;
            var imgPath = tmdbData.poster_path || tmdbData.backdrop_path;
            if (imgPath) {
                cardEl.find('.card__img').attr('src', Lampa.TMDB.image('t/p/w300' + imgPath));
            }
            if (!fallbackTitle && (tmdbData.title || tmdbData.name)) {
                cardEl.find('.card__title').text(tmdbData.title || tmdbData.name);
            }
            var dateStr = tmdbData.release_date || tmdbData.first_air_date || '';
            if (!fallbackSub && dateStr) {
                cardEl.find('.card__age').text(dateStr.slice(0, 4));
            }
        }

        function createNativeCard(opts) {
            return $(
                '<div class="card selector layer--visible layer--render">' +
                    '<div class="card__view">' +
                        '<img src="./img/img_load.svg" class="card__img" alt="">' +
                        (opts.countBadge ? '<div class="ny-series-count">' + opts.countBadge + '</div>' : '') +
                    '</div>' +
                    '<div class="card__title">' + (opts.title || '') + '</div>' +
                    '<div class="card__age">' + (opts.subtitle || '') + '</div>' +
                '</div>'
            );
        }

        function getPopularity(method, id) {
            var c = getTmdbCache()[method + '_' + id];
            return c && typeof c.popularity === 'number' ? c.popularity : 0;
        }

        function renderContent() {
            tmdbQueue = [];
            html.empty();

            // Сегментированная панель разделов с разделителями
            var topbar = $('<div class="ny-topbar"><div class="ny-segbar"></div><div class="ny-actions"></div></div>');
            var segbar = topbar.find('.ny-segbar');

            TABS.forEach(function (tab) {
                var item = $('<div class="ny-segbar__item selector' + (activeTab === tab.id ? ' is-active' : '') + '">' + tab.label + '</div>');
                item.on('hover:enter', function () {
                    if (activeTab === tab.id) return;
                    activeTab = tab.id;
                    renderContent();
                    Lampa.Controller.collectionSet(scroll.render(true));
                    Lampa.Controller.collectionFocus(false, scroll.render(true));
                });
                bindFocus(item);
                segbar.append(item);
            });

            var randomBtn = $('<div class="ny-btn selector">🎲 Мне повезёт</div>');
            randomBtn.on('hover:enter', pickRandom);
            bindFocus(randomBtn);
            topbar.find('.ny-actions').append(randomBtn);
            html.append(topbar);

            // Фильтруем и группируем серии по мультсериалам
            var tabEpisodes = catalog.episodes.filter(function (ep) {
                if (activeTab === 'all' || activeTab === 'popular') return true;
                return ep.vibe === activeTab;
            });

            var seriesMap = {};
            tabEpisodes.forEach(function (ep) {
                if (!seriesMap[ep.tmdb_id]) {
                    seriesMap[ep.tmdb_id] = { tmdb_id: ep.tmdb_id, name: ep.series, count: 0, episodes: [] };
                }
                seriesMap[ep.tmdb_id].count++;
                seriesMap[ep.tmdb_id].episodes.push(ep);
            });

            var allSeriesList = Object.keys(seriesMap).map(function (k) { return seriesMap[k]; });
            if (activeTab === 'popular') {
                allSeriesList.sort(function (a, b) {
                    var pa = getPopularity('tv', a.tmdb_id);
                    var pb = getPopularity('tv', b.tmdb_id);
                    if (pb !== pa) return pb - pa;
                    return b.count - a.count;
                });
            } else {
                allSeriesList.sort(function (a, b) { return b.count - a.count; });
            }

            // Разделяем БЕЗ дублирования: 3+ серий -> Hero-баннеры, 1-2 серии -> визуальные карточки ниже
            var heroSeries = allSeriesList.filter(function (s) { return s.count >= 3; });
            var otherSeries = allSeriesList.filter(function (s) { return s.count < 3; });

            if (heroSeries.length) {
                var heroSection = $(
                    '<div class="ny-section">' +
                        '<div class="ny-section__head"><div class="ny-section__title">🎄 Главные новогодние мультсериалы</div></div>' +
                        '<div class="ny-hero-grid"></div>' +
                    '</div>'
                );

                var heroGrid = heroSection.find('.ny-hero-grid');
                heroSeries.forEach(function (s) {
                    var hCard = $(
                        '<div class="ny-hero-card selector">' +
                            '<img src="./img/img_load.svg" class="ny-hero-card__img" alt="">' +
                            '<div class="ny-hero-card__grad"></div>' +
                            '<div class="ny-hero-card__top">' +
                                '<span class="ny-hero-card__badge">❄ ' + s.count + ' серий</span>' +
                                '<span class="ny-hero-card__badge ny-hero-rating" style="display:none;"></span>' +
                            '</div>' +
                            '<div class="ny-hero-card__body">' +
                                '<div class="ny-hero-card__title">' + s.name + '</div>' +
                                '<div class="ny-hero-card__meta">Открыть список серий с описанием</div>' +
                            '</div>' +
                        '</div>'
                    );

                    enqueueTmdb('tv', s.tmdb_id, function (tmdbData) {
                        if (!tmdbData) return;
                        var imgPath = tmdbData.backdrop_path || tmdbData.poster_path;
                        if (imgPath) hCard.find('.ny-hero-card__img').attr('src', Lampa.TMDB.image('t/p/w780' + imgPath));
                        if (tmdbData.vote_average) {
                            hCard.find('.ny-hero-rating').text('★ ' + Number(tmdbData.vote_average).toFixed(1)).show();
                        }
                    });

                    hCard.on('hover:enter', function () { openSeriesPage(s); });
                    bindFocus(hCard);
                    heroGrid.append(hCard);
                });

                html.append(heroSection);
            }

            if (otherSeries.length) {
                var otherSection = $(
                    '<div class="ny-section">' +
                        '<div class="ny-section__head"><div class="ny-section__title">📺 Другие мультсериалы с новогодними сериями</div></div>' +
                        '<div class="ny-hrow ny-other-series-grid"></div>' +
                    '</div>'
                );

                var otherGrid = otherSection.find('.ny-other-series-grid');
                otherSeries.forEach(function (s) {
                    var card = createNativeCard({
                        title: s.name,
                        subtitle: s.count === 1 ? '1 новогодняя серия' : (s.count + ' новогодние серии'),
                        countBadge: '❄ ' + s.count
                    });

                    enqueueTmdb('tv', s.tmdb_id, function (tmdbData) {
                        applyTmdbToCard(card, tmdbData, s.name, s.count + ' сер.');
                    });

                    card.on('hover:enter', function () { openSeriesPage(s); });
                    bindFocus(card);
                    otherGrid.append(card);
                });

                html.append(otherSection);
            }

            // Курируемые фильмы
            var filteredMovies = catalog.movies.filter(function (m) {
                if (activeTab === 'all' || activeTab === 'popular') return true;
                return m.vibe === activeTab;
            });

            if (activeTab === 'popular') {
                filteredMovies = filteredMovies.slice().sort(function (a, b) {
                    return getPopularity('movie', b.tmdb_id) - getPopularity('movie', a.tmdb_id);
                });
            }

            if (filteredMovies.length) {
                var mvSection = $('<div class="ny-section"><div class="ny-section__head"><div class="ny-section__title">' + (activeTab === 'popular' ? '🔥 Популярные новогодние фильмы' : '🥂 Новогодние фильмы и полнометражки') + '</div></div><div class="ny-hrow ny-mv-grid"></div></div>');
                var mvGrid = mvSection.find('.ny-mv-grid');
                filteredMovies.forEach(function (mv) {
                    var card = createNativeCard({
                        title: mv.title,
                        subtitle: (mv.kind || 'Фильм') + ' · ' + (mv.year || '')
                    });
                    enqueueTmdb('movie', mv.tmdb_id, function (tmdbData) {
                        applyTmdbToCard(card, tmdbData, mv.title, mv.year);
                    });
                    card.on('hover:enter', function () { openMovie(mv); });
                    bindFocus(card);
                    mvGrid.append(card);
                });
                html.append(mvSection);
            }

            // Живая подборка TMDB Discover
            var discSection = $(
                '<div class="ny-section">' +
                    '<div class="ny-section__head">' +
                        '<div class="ny-section__title">✨ Популярное новогоднее из TMDB</div>' +
                        '<div class="ny-more-btn selector">Ещё</div>' +
                    '</div>' +
                    '<div class="ny-hrow ny-disc-grid"></div>' +
                '</div>'
            );
            var discGrid = discSection.find('.ny-disc-grid');

            var sortedDiscover = activeTab === 'popular'
                ? discoverMovies.slice().sort(function (a, b) { return (b.popularity || 0) - (a.popularity || 0); })
                : discoverMovies;

            sortedDiscover.forEach(function (m) {
                var yr = (m.release_date || '').slice(0, 4);
                var card = createNativeCard({
                    title: m.title || m.original_title,
                    subtitle: yr
                });
                applyTmdbToCard(card, m, m.title, yr);
                card.on('hover:enter', function () { openMovie(m); });
                bindFocus(card);
                discGrid.append(card);
            });

            var moreBtn = discSection.find('.ny-more-btn');
            moreBtn.on('hover:enter', function () {
                discoverPage++;
                fetchDiscoverChristmas(discoverPage, function () {
                    renderContent();
                    Lampa.Controller.collectionSet(scroll.render(true));
                });
            });
            bindFocus(moreBtn);
            html.append(discSection);
        }

        this.create = function () {
            inited = true;
            this.activity.loader(true);
            scroll.minus();
            scroll.append(html);

            loadCatalog(function () {
                if (!inited) return;
                fetchDiscoverChristmas(1, function () {
                    if (!inited) return;
                    discoverPage = 2;
                    fetchDiscoverChristmas(2, function () {
                        if (!inited) return;
                        renderContent();
                        this.activity.loader(false);
                        this.activity.toggle();
                    }.bind(this));
                }.bind(this));
            }.bind(this));

            return this.render();
        }.bind(this);

        this.start = function () {
            var nav = window.Navigator || (window.Lampa && Lampa.Navigator);
            Lampa.Controller.add('content', {
                toggle: function () {
                    Lampa.Controller.collectionSet(scroll.render(true));
                    Lampa.Controller.collectionFocus(lastFocus || false, scroll.render(true));
                },
                left: function () {
                    if (nav && nav.canmove('left')) nav.move('left');
                    else Lampa.Controller.toggle('menu');
                },
                right: function () {
                    if (nav) nav.move('right');
                },
                up: function () {
                    if (nav && nav.canmove('up')) nav.move('up');
                    else Lampa.Controller.toggle('head');
                },
                down: function () {
                    if (nav) nav.move('down');
                },
                back: function () {
                    Lampa.Activity.backward();
                }
            });

            Lampa.Controller.toggle('content');
        };

        this.pause = function () {};
        this.stop = function () {};
        this.render = function () { return scroll.render(); };
        this.destroy = function () {
            inited = false;
            tmdbQueue = [];
            network.clear();
            scroll.destroy();
            html.remove();
        };
    }

    function startPlugin() {
        injectStyles();

        var manifest = {
            type: 'video',
            version: '3.0.0',
            name: 'Новый год',
            description: 'Новогодние фильмы и серии мультсериалов',
            component: 'newyear_main'
        };

        Lampa.Manifest.plugins = manifest;
        Lampa.Component.add('newyear_main', NewYearComponent);
        Lampa.Component.add('newyear_series', NewYearSeriesComponent);

        function addMenuButton() {
            var button = $(
                '<li class="menu__item selector">' +
                    '<div class="menu__ico">' +
                        '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
                            '<path d="M12 2L14.5 7.5H13L16.5 13H14.5L18.5 19H5.5L9.5 13H7.5L11 7.5H9.5L12 2Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' +
                            '<path d="M12 19V22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
                        '</svg>' +
                    '</div>' +
                    '<div class="menu__text">' + manifest.name + '</div>' +
                '</li>'
            );

            button.on('hover:enter', function () {
                Lampa.Activity.push({
                    url: '',
                    title: manifest.name,
                    component: 'newyear_main',
                    page: 1
                });
            });

            $('.menu .menu__list').eq(0).append(button);
        }

        if (window.appready) addMenuButton();
        else {
            Lampa.Listener.follow('app', function (e) {
                if (e.type == 'ready') addMenuButton();
            });
        }
    }

    startPlugin();
})();
