(function () {
    'use strict';

    if (window.plugin_newyear_ready) return;
    window.plugin_newyear_ready = true;

    // Замени на raw-ссылку твоего репозитория на GitHub:
    var CATALOG_URL = 'https://raw.githubusercontent.com/Mysweettooth/askytv/refs/heads/main/catalog_newyear.json';
    var CACHE_KEY = 'newyear_catalog_cache_v1';
    var TMDB_CACHE_KEY = 'newyear_tmdb_cache_v1';

    var FALLBACK_CATALOG = {
        version: 1,
        episodes: [
            { tmdb_id: 38472, series: 'Смешарики', season: 1, episode: 18, title: 'Операция «Дед Мороз»', vibe: 'family', duration: '6 мин' },
            { tmdb_id: 38472, series: 'Смешарики', season: 1, episode: 52, title: 'Куда уходит Старый год?', vibe: 'family', duration: '6 мин' },
            { tmdb_id: 456, series: 'Симпсоны', season: 1, episode: 1, title: 'Simpsons Roasting on an Open Fire', vibe: 'cozy', duration: '23 мин' },
            { tmdb_id: 456, series: 'Симпсоны', season: 7, episode: 11, title: 'Marge Be Not Proud', vibe: 'cozy', duration: '22 мин' },
            { tmdb_id: 1877, series: 'Финес и Ферб', season: 2, episode: 22, title: 'Рождественские каникулы', vibe: 'family', duration: '44 мин' },
            { tmdb_id: 615, series: 'Футурама', season: 2, episode: 4, title: 'Xmas Story', vibe: 'company', duration: '22 мин' },
            { tmdb_id: 60625, series: 'Рик и Морти', season: 1, episode: 3, title: 'Анатомический парк', vibe: 'company', duration: '22 мин' },
            { tmdb_id: 2190, series: 'Южный Парк', season: 1, episode: 9, title: 'Мистер Хэнки, рождественская какашка', vibe: 'action', duration: '22 мин' }
        ],
        movies: [
            { tmdb_id: 25151, title: 'Ирония судьбы, или С лёгким паром!', year: 1975, vibe: 'company', kind: 'Фильм' },
            { tmdb_id: 771, title: 'Один дома', year: 1990, vibe: 'family', kind: 'Фильм' },
            { tmdb_id: 508965, title: 'Клаус', year: 2019, vibe: 'family', kind: 'Мультфильм' },
            { tmdb_id: 5255, title: 'Полярный экспресс', year: 2004, vibe: 'family', kind: 'Мультфильм' },
            { tmdb_id: 360920, title: 'Гринч', year: 2018, vibe: 'family', kind: 'Мультфильм' },
            { tmdb_id: 562, title: 'Крепкий орешек', year: 1988, vibe: 'action', kind: 'Фильм' },
            { tmdb_id: 1581, title: 'Отпуск по обмену', year: 2006, vibe: 'cozy', kind: 'Фильм' },
            { tmdb_id: 64377, title: 'Чародеи', year: 1982, vibe: 'company', kind: 'Фильм' }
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

        // Облегчённый морозный стиль без тяжёлых box-shadow/blur/scale для плавной работы на ТВ
        var css = [
            '<style id="newyear-plugin-styles">',
            '.ny-wrap { padding: 1.4em 2em 4em; }',
            '.ny-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1em; margin-bottom: 1.2em; padding: 1em 1.3em; border-radius: 0.8em; background: rgba(255,255,255,0.04); border: 1px solid rgba(186,230,253,0.18); }',
            '.ny-head__title { font-size: 1.55em; font-weight: 700; margin-bottom: 0.15em; }',
            '.ny-head__sub { font-size: 0.92em; opacity: 0.72; }',
            '.ny-actions { display: flex; flex-wrap: wrap; gap: 0.6em; align-items: center; }',
            '.ny-btn { padding: 0.6em 1.05em; border-radius: 0.55em; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); font-size: 0.92em; cursor: pointer; }',
            '.ny-btn.focus, .ny-btn:hover { background: rgba(125,211,252,0.24); border-color: #bae6fd; }',
            '.ny-btn--active { background: rgba(56,189,248,0.28); border-color: #7dd3fc; font-weight: 600; }',
            '.ny-filters { display: flex; flex-wrap: wrap; gap: 0.5em; margin-bottom: 1.4em; }',
            '.ny-section { margin-bottom: 1.8em; }',
            '.ny-section__title { font-size: 1.2em; font-weight: 600; margin-bottom: 0.75em; }',
            '.ny-grid-episodes { display: grid; grid-template-columns: repeat(auto-fill, minmax(16.5em, 1fr)); gap: 0.85em; }',
            '.ny-grid-movies { display: grid; grid-template-columns: repeat(auto-fill, minmax(11.2em, 1fr)); gap: 0.9em; }',
            '.ny-chips { display: flex; flex-wrap: wrap; gap: 0.5em; }',

            '.ny-frost-card {',
            '  position: relative; border-radius: 0.75em;',
            '  background: rgba(24, 34, 48, 0.8);',
            '  border: 1px solid rgba(186, 230, 253, 0.22);',
            '  cursor: pointer;',
            '}',
            '.ny-frost-card.focus, .ny-frost-card:hover {',
            '  background: rgba(34, 52, 74, 0.94);',
            '  border-color: #bae6fd;',
            '}',

            '.ny-ep-card { padding: 0.95em; display: flex; flex-direction: column; gap: 0.5em; }',
            '.ny-ep-top { display: flex; align-items: center; justify-content: space-between; gap: 0.5em; }',
            '.ny-ep-code { padding: 0.18em 0.55em; border-radius: 0.35em; background: rgba(56,189,248,0.24); border: 1px solid rgba(186,230,253,0.4); font-family: monospace; font-size: 0.88em; font-weight: 700; color: #e0f2fe; }',
            '.ny-ep-dur { font-size: 0.84em; opacity: 0.68; }',
            '.ny-ep-series { font-size: 0.85em; opacity: 0.76; }',
            '.ny-ep-title { font-size: 1.02em; font-weight: 600; line-height: 1.3; }',

            '.ny-mv-card { padding: 0.55em; display: flex; flex-direction: column; gap: 0.5em; }',
            '.ny-mv-poster { position: relative; width: 100%; padding-bottom: 148%; border-radius: 0.5em; overflow: hidden; background: rgba(255,255,255,0.06); }',
            '.ny-mv-poster img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }',
            '.ny-mv-title { font-size: 0.95em; font-weight: 600; line-height: 1.25; }',
            '.ny-mv-meta { font-size: 0.8em; opacity: 0.7; }',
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
        var activeVibe = 'all';
        var activeSeries = null;

        // Очередь подгрузки постеров (по 2 одновременно, чтобы не вешать сеть и UI)
        var posterQueue = [];
        var activePosterLoads = 0;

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

        function pumpPosterQueue() {
            if (!inited) return;
            while (activePosterLoads < 2 && posterQueue.length > 0) {
                var job = posterQueue.shift();
                (function (item) {
                    activePosterLoads++;
                    fetchTmdbCard('movie', item.id, function (tmdbData) {
                        activePosterLoads--;
                        if (inited && tmdbData && tmdbData.poster_path && item.img && item.img.length) {
                            item.img.attr('src', Lampa.TMDB.image('t/p/w300' + tmdbData.poster_path));
                        }
                        pumpPosterQueue();
                    }, function () {
                        activePosterLoads--;
                        pumpPosterQueue();
                    });
                })(job);
            }
        }

        function enqueuePoster(id, imgEl) {
            var cache = getTmdbCache();
            var cached = cache['movie_' + id];
            if (cached && cached.poster_path) {
                imgEl.attr('src', Lampa.TMDB.image('t/p/w300' + cached.poster_path));
                return;
            }
            posterQueue.push({ id: id, img: imgEl });
            pumpPosterQueue();
        }

        function findOnlineComponent() {
            var candidates = ['online', 'online_mod', 'lampac', 'online_prestige'];
            for (var i = 0; i < candidates.length; i++) {
                if (Lampa.Component && typeof Lampa.Component.get === 'function' && Lampa.Component.get(candidates[i])) {
                    return candidates[i];
                }
            }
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

            // Fallback: открываем карточку и автоматически жмём кнопку «Смотреть»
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

        function openMovie(mv) {
            fetchTmdbCard('movie', mv.tmdb_id, function (card) {
                if (!inited || !card) return;
                card.source = 'tmdb';

                Lampa.Select.show({
                    title: mv.title,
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
            if (!pool.length) return;
            var pick = pool[Math.floor(Math.random() * pool.length)];
            if (pick.kind === 'episode') openEpisode(pick.data);
            else openMovie(pick.data);
        }

        function bindCardFocus(el) {
            el.on('hover:focus', function () {
                lastFocus = el[0];
                scroll.update(el, true);
            });
        }

        function renderContent() {
            posterQueue = [];
            html.empty();

            var head = $(
                '<div class="ny-head">' +
                    '<div>' +
                        '<div class="ny-head__title">Новогоднее настроение</div>' +
                        '<div class="ny-head__sub">Новогодние фильмы и точные серии мультсериалов</div>' +
                    '</div>' +
                    '<div class="ny-actions"></div>' +
                '</div>'
            );

            var randomBtn = $('<div class="ny-btn selector">🎲 Мне повезёт</div>');
            randomBtn.on('hover:enter', pickRandom);
            bindCardFocus(randomBtn);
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
                bindCardFocus(btn);
                filters.append(btn);
            });
            html.append(filters);

            var filteredEps = catalog.episodes.filter(function (ep) {
                var okVibe = activeVibe === 'all' || ep.vibe === activeVibe;
                var okSeries = !activeSeries || ep.series === activeSeries;
                return okVibe && okSeries;
            });

            var epSection = $('<div class="ny-section"><div class="ny-section__title">🎄 Новогодние серии мультсериалов</div><div class="ny-grid-episodes"></div></div>');
            var epGrid = epSection.find('.ny-grid-episodes');

            filteredEps.forEach(function (ep) {
                var code = 'S' + pad(ep.season) + 'E' + pad(ep.episode);
                var card = $(
                    '<div class="ny-frost-card ny-ep-card selector">' +
                        '<div class="ny-ep-top">' +
                            '<span class="ny-ep-code">❄ ' + code + '</span>' +
                            '<span class="ny-ep-dur">' + (ep.duration || '') + '</span>' +
                        '</div>' +
                        '<div class="ny-ep-series">' + ep.series + '</div>' +
                        '<div class="ny-ep-title">' + ep.title + '</div>' +
                    '</div>'
                );
                card.on('hover:enter', function () { openEpisode(ep); });
                bindCardFocus(card);
                epGrid.append(card);
            });
            html.append(epSection);

            var seriesCounts = {};
            catalog.episodes.forEach(function (ep) {
                seriesCounts[ep.series] = (seriesCounts[ep.series] || 0) + 1;
            });

            var chipsSection = $('<div class="ny-section"><div class="ny-section__title">📺 По мультсериалам</div><div class="ny-chips"></div></div>');
            var chipsWrap = chipsSection.find('.ny-chips');
            Object.keys(seriesCounts).forEach(function (name) {
                var active = activeSeries === name;
                var chip = $('<div class="ny-btn selector' + (active ? ' ny-btn--active' : '') + '">' + name + ' (' + seriesCounts[name] + ')</div>');
                chip.on('hover:enter', function () {
                    activeSeries = active ? null : name;
                    renderContent();
                    Lampa.Controller.collectionSet(scroll.render(true));
                    Lampa.Controller.collectionFocus(false, scroll.render(true));
                });
                bindCardFocus(chip);
                chipsWrap.append(chip);
            });
            html.append(chipsSection);

            var filteredMovies = catalog.movies.filter(function (m) {
                return activeVibe === 'all' || m.vibe === activeVibe;
            });

            var mvSection = $('<div class="ny-section"><div class="ny-section__title">🎬 Новогодние фильмы и полнометражки</div><div class="ny-grid-movies"></div></div>');
            var mvGrid = mvSection.find('.ny-grid-movies');

            filteredMovies.forEach(function (mv) {
                var card = $(
                    '<div class="ny-frost-card ny-mv-card selector">' +
                        '<div class="ny-mv-poster"><img src="./img/img_load.svg" alt=""></div>' +
                        '<div class="ny-mv-title">' + mv.title + '</div>' +
                        '<div class="ny-mv-meta">' + (mv.kind || 'Фильм') + ' · ' + (mv.year || '') + '</div>' +
                    '</div>'
                );

                enqueuePoster(mv.tmdb_id, card.find('img'));

                card.on('hover:enter', function () { openMovie(mv); });
                bindCardFocus(card);
                mvGrid.append(card);
            });
            html.append(mvSection);
        }

        this.create = function () {
            inited = true;
            this.activity.loader(true);
            scroll.minus();
            scroll.append(html);

            loadCatalog(function () {
                if (!inited) return;
                renderContent();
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
            posterQueue = [];
            network.clear();
            scroll.destroy();
            html.remove();
        };
    }

    function startPlugin() {
        injectStyles();

        var manifest = {
            type: 'video',
            version: '1.1.0',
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
