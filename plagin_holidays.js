(function () {
    'use strict';

    if (window.plugin_newyear_ready) return;
    window.plugin_newyear_ready = true;

    var CATALOG_URL = 'https://raw.githubusercontent.com/Mysweettooth/askytv/refs/heads/main/catalog_newyear.json';
    var CACHE_KEY = 'newyear_catalog_cache_v2';
    var TMDB_CACHE_KEY = 'newyear_tmdb_cache_v2';

    var FALLBACK_CATALOG = {
        version: 2,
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
            { tmdb_id: 43430, title: 'Ирония судьбы, или С лёгким паром!', year: 1975, vibe: 'company', kind: 'Фильм' },
            { tmdb_id: 41977, title: 'Чародеи', year: 1982, vibe: 'company', kind: 'Фильм' },
            { tmdb_id: 771, title: 'Один дома', year: 1990, vibe: 'family', kind: 'Фильм' },
            { tmdb_id: 508965, title: 'Клаус', year: 2019, vibe: 'family', kind: 'Мультфильм' },
            { tmdb_id: 5255, title: 'Полярный Экспресс', year: 2004, vibe: 'family', kind: 'Мультфильм' },
            { tmdb_id: 360920, title: 'Гринч', year: 2018, vibe: 'family', kind: 'Мультфильм' },
            { tmdb_id: 562, title: 'Крепкий орешек', year: 1988, vibe: 'action', kind: 'Фильм' },
            { tmdb_id: 1581, title: 'Отпуск по обмену', year: 2006, vibe: 'cozy', kind: 'Фильм' }
        ]
    };

    var VIBES = [
        { id: 'all', label: 'Все подборки' },
        { id: 'family', label: 'С детьми' },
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
            '.ny-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1em; margin-bottom: 1.1em; padding: 0.9em 1.2em; border-radius: 0.8em; background: rgba(255,255,255,0.04); border: 1px solid rgba(186,230,253,0.18); }',
            '.ny-head__title { font-size: 1.5em; font-weight: 700; margin-bottom: 0.15em; }',
            '.ny-head__sub { font-size: 0.9em; opacity: 0.72; }',
            '.ny-btn { padding: 0.55em 1em; border-radius: 0.55em; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); font-size: 0.9em; cursor: pointer; }',
            '.ny-btn.focus, .ny-btn:hover { background: rgba(125,211,252,0.24); border-color: #bae6fd; }',
            '.ny-btn--active { background: rgba(56,189,248,0.28); border-color: #7dd3fc; font-weight: 600; }',
            '.ny-filters { display: flex; flex-wrap: wrap; gap: 0.5em; margin-bottom: 1.4em; }',
            '.ny-section { margin-bottom: 2em; }',
            '.ny-section__title { font-size: 1.25em; font-weight: 600; margin-bottom: 0.8em; }',
            '.ny-chips { display: flex; flex-wrap: wrap; gap: 0.5em; margin-bottom: 1em; }',
            '.ny-cards-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(11.5em, 1fr)); gap: 1.1em; }',
            '.ny-ep-grid { grid-template-columns: repeat(auto-fill, minmax(17.5em, 1fr)); }',
            '.ny-ep-grid .card__view { padding-bottom: 56.25% !important; }',
            '.ny-cards-grid .card { width: 100% !important; margin: 0 !important; }',
            '.ny-cards-grid .card__view { border: 1px solid rgba(186, 230, 253, 0.28); }',
            '.ny-cards-grid .card.focus .card__view, .ny-cards-grid .card:hover .card__view { border-color: #bae6fd; }',
            '.ny-ep-badge { position: absolute; top: 0.5em; left: 0.5em; z-index: 3; padding: 0.22em 0.55em; border-radius: 0.35em; background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(186, 230, 253, 0.55); font-family: monospace; font-size: 0.85em; font-weight: 700; color: #e0f2fe; }',
            '.ny-more-wrap { margin-top: 1.2em; display: flex; justify-content: flex-start; }',
            '</style>'
        ].join('\n');

        $('body').append(css);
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
        var activeVibe = 'all';
        var activeSeries = null;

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
            if (discoverLoading) return;
            discoverLoading = true;
            var lang = Lampa.Storage.field('language') || 'ru';
            // 207317 = christmas, 65 = holiday, 1991 = santa claus
            var url = Lampa.TMDB.api('discover/movie?api_key=' + Lampa.TMDB.key() + '&language=' + lang + '&with_keywords=207317|65&sort_by=popularity.desc&page=' + page);
            network.silent(url, function (json) {
                discoverLoading = false;
                if (!inited) return;
                var results = (json && Array.isArray(json.results)) ? json.results : [];
                results.forEach(function (item) {
                    if (!item || !item.id || !item.poster_path) return;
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

        function enqueueEpisodeStill(ep, cardEl) {
            var epKey = 'ep_' + ep.tmdb_id + '_' + ep.season + '_' + ep.episode;
            var cache = getTmdbCache();
            if (cache[epKey] && cache[epKey].still_path) {
                cardEl.find('.card__img').attr('src', Lampa.TMDB.image('t/p/w500' + cache[epKey].still_path));
                return;
            }
            tmdbQueue.push({
                method: 'tv',
                id: ep.tmdb_id + '/season/' + ep.season + '/episode/' + ep.episode,
                cacheKeyOverride: epKey,
                onData: function (epData) {
                    if (epData && epData.still_path) {
                        cardEl.find('.card__img').attr('src', Lampa.TMDB.image('t/p/w500' + epData.still_path));
                    }
                }
            });
            pumpQueue();
        }

        function pumpQueue() {
            if (!inited) return;
            while (activeLoads < 3 && tmdbQueue.length > 0) {
                var job = tmdbQueue.shift();
                (function (item) {
                    activeLoads++;
                    var cacheKey = item.cacheKeyOverride || (item.method + '_' + item.id);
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
                        if (tmdbData && (tmdbData.id || tmdbData.still_path)) saveTmdbCache(cacheKey, tmdbData);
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

        function openEpisode(ep) {
            var code = 'S' + pad(ep.season) + 'E' + pad(ep.episode);
            fetchTmdbCard('tv', ep.tmdb_id, function (card) {
                if (!inited || !card) return;
                card.source = 'tmdb';

                Lampa.Select.show({
                    title: ep.series + ' · ' + code,
                    items: [
                        { title: '▶ Быстрый просмотр (' + code + ')', action: 'quick' },
                        { title: '📄 Открыть карточку сериала', action: 'card' },
                        { title: '📺 Список всех серий', action: 'episodes' }
                    ],
                    onSelect: function (item) {
                        if (item.action === 'quick') launchQuickWatch(card, 'tv', ep);
                        else if (item.action === 'episodes') Lampa.Router.call('episodes', card);
                        else openFullCard(card, 'tv', ep);
                    },
                    onBack: function () {
                        Lampa.Controller.toggle('content');
                    }
                });
            }, function () {
                Lampa.Noty.show('Не удалось загрузить сериал из TMDB');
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
            if (pick.kind === 'episode') openEpisode(pick.data);
            else openMovie(pick.data);
        }

        function bindFocus(el) {
            el.on('hover:focus', function () {
                lastFocus = el[0];
                scroll.update(el, true);
            });
        }

        function applyTmdbToCard(cardEl, tmdbData, fallbackTitle, fallbackYear) {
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
            if (!fallbackYear && dateStr) {
                cardEl.find('.card__age').text(dateStr.slice(0, 4));
            }
        }

        function createNativeCard(opts) {
            var card = $(
                '<div class="card selector layer--visible layer--render">' +
                    '<div class="card__view">' +
                        '<img src="./img/img_load.svg" class="card__img" alt="">' +
                        (opts.badge ? '<div class="ny-ep-badge">' + opts.badge + '</div>' : '') +
                    '</div>' +
                    '<div class="card__title">' + (opts.title || '') + '</div>' +
                    '<div class="card__age">' + (opts.subtitle || '') + '</div>' +
                '</div>'
            );
            return card;
        }

        function renderContent() {
            tmdbQueue = [];
            html.empty();

            var head = $(
                '<div class="ny-head">' +
                    '<div>' +
                        '<div class="ny-head__title">Новогоднее настроение</div>' +
                        '<div class="ny-head__sub">Новогодние серии мультсериалов (DTF), классика и подборка TMDB</div>' +
                    '</div>' +
                    '<div class="ny-actions"></div>' +
                '</div>'
            );

            var randomBtn = $('<div class="ny-btn selector">🎲 Мне повезёт</div>');
            randomBtn.on('hover:enter', pickRandom);
            bindFocus(randomBtn);
            head.find('.ny-actions').append(randomBtn);
            html.append(head);

            var filters = $('<div class="ny-filters"></div>');
            VIBES.forEach(function (v) {
                var btn = $('<div class="ny-btn selector' + (activeVibe === v.id ? ' ny-btn--active' : '') + '">' + v.label + '</div>');
                btn.on('hover:enter', function () {
                    if (activeVibe === v.id) return;
                    activeVibe = v.id;
                    renderContent();
                    Lampa.Controller.collectionSet(scroll.render(true));
                    Lampa.Controller.collectionFocus(false, scroll.render(true));
                });
                bindFocus(btn);
                filters.append(btn);
            });
            html.append(filters);

            // 1. Серии мультсериалов
            var seriesCounts = {};
            catalog.episodes.forEach(function (ep) {
                seriesCounts[ep.series] = (seriesCounts[ep.series] || 0) + 1;
            });

            var epSection = $('<div class="ny-section"><div class="ny-section__title">🎄 Новогодние серии мультсериалов</div><div class="ny-chips"></div><div class="ny-cards-grid ny-ep-grid"></div></div>');
            var chipsWrap = epSection.find('.ny-chips');
            Object.keys(seriesCounts).forEach(function (name) {
                var active = activeSeries === name;
                var chip = $('<div class="ny-btn selector' + (active ? ' ny-btn--active' : '') + '">' + name + ' (' + seriesCounts[name] + ')</div>');
                chip.on('hover:enter', function () {
                    activeSeries = active ? null : name;
                    renderContent();
                    Lampa.Controller.collectionSet(scroll.render(true));
                    Lampa.Controller.collectionFocus(false, scroll.render(true));
                });
                bindFocus(chip);
                chipsWrap.append(chip);
            });

            var filteredEps = catalog.episodes.filter(function (ep) {
                var okVibe = activeVibe === 'all' || ep.vibe === activeVibe;
                var okSeries = !activeSeries || ep.series === activeSeries;
                return okVibe && okSeries;
            });

            var epGrid = epSection.find('.ny-ep-grid');
            filteredEps.forEach(function (ep) {
                var code = 'S' + pad(ep.season) + 'E' + pad(ep.episode);
                var card = createNativeCard({
                    badge: '❄ ' + code,
                    title: ep.title,
                    subtitle: ep.series + (ep.duration ? ' · ' + ep.duration : '')
                });
                enqueueTmdb('tv', ep.tmdb_id, function (tmdbData) {
                    if (tmdbData) {
                        card[0].card_data = tmdbData;
                        var curSrc = card.find('.card__img').attr('src') || '';
                        if (curSrc.indexOf('img_load.svg') !== -1) {
                            var fallbackImg = tmdbData.backdrop_path || tmdbData.poster_path;
                            if (fallbackImg) card.find('.card__img').attr('src', Lampa.TMDB.image('t/p/w500' + fallbackImg));
                        }
                    }
                });
                enqueueEpisodeStill(ep, card);
                card.on('hover:enter', function () { openEpisode(ep); });
                bindFocus(card);
                epGrid.append(card);
            });
            html.append(epSection);

            // 2. Курируемая классика из catalog_newyear.json
            var filteredMovies = catalog.movies.filter(function (m) {
                return activeVibe === 'all' || m.vibe === activeVibe;
            });

            var mvSection = $('<div class="ny-section"><div class="ny-section__title">🥂 Новогодняя классика и хиты</div><div class="ny-cards-grid ny-mv-grid"></div></div>');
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

            // 3. Динамическая подборка из TMDB Discover
            var discSection = $('<div class="ny-section"><div class="ny-section__title">✨ Ещё новогоднее и рождественское из TMDB</div><div class="ny-cards-grid ny-disc-grid"></div><div class="ny-more-wrap"></div></div>');
            var discGrid = discSection.find('.ny-disc-grid');

            discoverMovies.forEach(function (m) {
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

            var moreBtn = $('<div class="ny-btn selector">Загрузить ещё из TMDB</div>');
            moreBtn.on('hover:enter', function () {
                discoverPage++;
                fetchDiscoverChristmas(discoverPage, function () {
                    renderContent();
                    Lampa.Controller.collectionSet(scroll.render(true));
                });
            });
            bindFocus(moreBtn);
            discSection.find('.ny-more-wrap').append(moreBtn);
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
                    renderContent();
                    this.activity.loader(false);
                    this.activity.toggle();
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
            version: '2.0.0',
            name: 'Новый год',
            description: 'Новогодние фильмы и серии мультсериалов',
            component: 'newyear_main'
        };

        Lampa.Manifest.plugins = manifest;
        Lampa.Component.add('newyear_main', NewYearComponent);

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
