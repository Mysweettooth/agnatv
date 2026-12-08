(function () {
    'use strict';

    if (window.plugin_newyear_ready) return;
    window.plugin_newyear_ready = true;

    // Замени на raw-ссылку твоего репозитория на GitHub:
    // Например: https://raw.githubusercontent.com/<user>/<repo>/main/data/catalog.json
    var CATALOG_URL = 'https://raw.githubusercontent.com/Mysweettooth/askytv/refs/heads/main/catalog_newyear.json';
    var CACHE_KEY = 'newyear_catalog_cache_v1';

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

    function pad(n) {
        return n < 10 ? '0' + n : '' + n;
    }

    function injectStyles() {
        if ($('#newyear-plugin-styles').length) return;

        var css = [
            '<style id="newyear-plugin-styles">',
            '.ny-wrap { padding: 1.5em 2em 4em; }',
            '.ny-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1em; margin-bottom: 1.4em; padding: 1.2em 1.4em; border-radius: 0.9em; background: rgba(255,255,255,0.04); border: 1px solid rgba(186,230,253,0.18); }',
            '.ny-head__title { font-size: 1.6em; font-weight: 700; margin-bottom: 0.2em; }',
            '.ny-head__sub { font-size: 0.95em; opacity: 0.72; }',
            '.ny-actions { display: flex; flex-wrap: wrap; gap: 0.6em; align-items: center; }',
            '.ny-btn { padding: 0.65em 1.1em; border-radius: 0.6em; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); font-size: 0.95em; cursor: pointer; transition: transform .15s, border-color .15s, background .15s; }',
            '.ny-btn.focus, .ny-btn:hover { background: rgba(125,211,252,0.22); border-color: rgba(186,230,253,0.85); transform: scale(1.03); }',
            '.ny-btn--active { background: rgba(56,189,248,0.28); border-color: rgba(186,230,253,0.75); font-weight: 600; }',
            '.ny-filters { display: flex; flex-wrap: wrap; gap: 0.55em; margin-bottom: 1.6em; }',
            '.ny-section { margin-bottom: 2em; }',
            '.ny-section__title { font-size: 1.25em; font-weight: 600; margin-bottom: 0.8em; display: flex; align-items: center; gap: 0.5em; }',
            '.ny-grid-episodes { display: grid; grid-template-columns: repeat(auto-fill, minmax(17em, 1fr)); gap: 0.9em; }',
            '.ny-grid-movies { display: grid; grid-template-columns: repeat(auto-fill, minmax(11.5em, 1fr)); gap: 1em; }',
            '.ny-chips { display: flex; flex-wrap: wrap; gap: 0.55em; }',

            /* Мороз только на карточках */
            '.ny-frost-card {',
            '  position: relative; overflow: hidden; border-radius: 0.85em;',
            '  background: rgba(20, 28, 38, 0.72);',
            '  background-image: radial-gradient(circle at 0% 0%, rgba(186,230,253,0.18), transparent 46%), radial-gradient(circle at 100% 100%, rgba(125,211,252,0.16), transparent 50%);',
            '  border: 1px solid rgba(186,230,253,0.24);',
            '  box-shadow: inset 0 1px 0 rgba(224,242,254,0.32), inset 0 0 18px rgba(186,230,253,0.08);',
            '  transition: transform .18s ease, box-shadow .2s ease, border-color .2s ease;',
            '}',
            '.ny-frost-card::before {',
            '  content: ""; position: absolute; inset: 0; pointer-events: none;',
            '  background: linear-gradient(135deg, rgba(224,242,254,0.22) 0%, transparent 26%, transparent 74%, rgba(186,230,253,0.18) 100%);',
            '  opacity: 0.7;',
            '}',
            '.ny-frost-card::after {',
            '  content: "❄"; position: absolute; right: 0.55em; bottom: 0.45em; font-size: 1em;',
            '  opacity: 0.24; pointer-events: none; color: #bae6fd;',
            '}',
            '.ny-frost-card.focus, .ny-frost-card:hover {',
            '  transform: translateY(-3px) scale(1.02);',
            '  border-color: rgba(186,230,253,0.9);',
            '  box-shadow: inset 0 1px 0 rgba(224,242,254,0.6), inset 0 0 24px rgba(186,230,253,0.2), 0 10px 24px -8px rgba(56,189,248,0.42);',
            '}',

            '.ny-ep-card { padding: 1em; display: flex; flex-direction: column; gap: 0.55em; }',
            '.ny-ep-top { display: flex; align-items: center; justify-content: space-between; gap: 0.5em; }',
            '.ny-ep-code { padding: 0.2em 0.55em; border-radius: 0.4em; background: rgba(56,189,248,0.25); border: 1px solid rgba(186,230,253,0.45); font-family: monospace; font-size: 0.9em; font-weight: 700; color: #e0f2fe; }',
            '.ny-ep-dur { font-size: 0.85em; opacity: 0.68; }',
            '.ny-ep-series { font-size: 0.85em; opacity: 0.75; }',
            '.ny-ep-title { font-size: 1.05em; font-weight: 600; line-height: 1.3; }',

            '.ny-mv-card { padding: 0.6em; display: flex; flex-direction: column; gap: 0.55em; }',
            '.ny-mv-poster { position: relative; width: 100%; padding-bottom: 148%; border-radius: 0.55em; overflow: hidden; background: rgba(255,255,255,0.06); }',
            '.ny-mv-poster img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }',
            '.ny-mv-title { font-size: 0.98em; font-weight: 600; line-height: 1.25; }',
            '.ny-mv-meta { font-size: 0.82em; opacity: 0.7; }',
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

        function loadCatalog(done) {
            var cached = Lampa.Storage.get(CACHE_KEY, '');
            if (cached && cached.episodes && cached.movies) {
                catalog = cached;
            }

            if (!CATALOG_URL || CATALOG_URL.indexOf('YOUR_USER') !== -1) {
                done();
                return;
            }

            network.timeout(8000);
            network.silent(CATALOG_URL, function (data) {
                if (!inited) return;
                if (data && data.episodes && data.movies) {
                    catalog = data;
                    Lampa.Storage.set(CACHE_KEY, data);
                }
                done();
            }, function () {
                if (!inited) return;
                done();
            });
        }

        function fetchTmdbCard(method, id, onSuccess, onError) {
            var lang = Lampa.Storage.field('language') || 'ru';
            var url = Lampa.TMDB.api(method + '/' + id + '?api_key=' + Lampa.TMDB.key() + '&language=' + lang);
            network.silent(url, onSuccess, onError || function () {});
        }

        function openEpisode(ep) {
            var code = 'S' + pad(ep.season) + 'E' + pad(ep.episode);
            Lampa.Noty.show('Открываем ' + ep.series + ' · ' + code + ' — ' + ep.title);

            fetchTmdbCard('tv', ep.tmdb_id, function (card) {
                if (!inited) return;
                card.source = 'tmdb';
                Lampa.Activity.push({
                    url: '',
                    component: 'full',
                    id: card.id,
                    method: 'tv',
                    card: card,
                    source: 'tmdb',
                    ny_target_season: ep.season,
                    ny_target_episode: ep.episode
                });
            }, function () {
                Lampa.Noty.show('Не удалось загрузить карточку сериала из TMDB');
            });
        }

        function openMovie(mv) {
            fetchTmdbCard('movie', mv.tmdb_id, function (card) {
                if (!inited) return;
                card.source = 'tmdb';
                Lampa.Activity.push({
                    url: '',
                    component: 'full',
                    id: card.id,
                    method: 'movie',
                    card: card,
                    source: 'tmdb'
                });
            }, function () {
                Lampa.Noty.show('Не удалось загрузить карточку фильма из TMDB');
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

        function renderContent() {
            html.empty();

            // Header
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
            head.find('.ny-actions').append(randomBtn);
            html.append(head);

            // Vibe filters
            var filters = $('<div class="ny-filters"></div>');
            VIBES.forEach(function (v) {
                var btn = $('<div class="ny-btn selector' + (activeVibe === v.id ? ' ny-btn--active' : '') + '">' + v.label + '</div>');
                btn.on('hover:enter', function () {
                    activeVibe = v.id;
                    renderContent();
                    Lampa.Controller.collectionSet(scroll.render(true));
                });
                filters.append(btn);
            });
            html.append(filters);

            // Episodes section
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
                            '<span class="ny-ep-code">' + code + '</span>' +
                            '<span class="ny-ep-dur">' + (ep.duration || '') + '</span>' +
                        '</div>' +
                        '<div class="ny-ep-series">' + ep.series + '</div>' +
                        '<div class="ny-ep-title">' + ep.title + '</div>' +
                    '</div>'
                );
                card.on('hover:enter', function () { openEpisode(ep); });
                card.on('hover:focus', function () { lastFocus = card[0]; });
                epGrid.append(card);
            });
            html.append(epSection);

            // Series chips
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
                });
                chipsWrap.append(chip);
            });
            html.append(chipsSection);

            // Movies section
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

                fetchTmdbCard('movie', mv.tmdb_id, function (tmdbData) {
                    if (!inited || !tmdbData || !tmdbData.poster_path) return;
                    card.find('img').attr('src', Lampa.TMDB.image('t/p/w300' + tmdbData.poster_path));
                });

                card.on('hover:enter', function () { openMovie(mv); });
                card.on('hover:focus', function () { lastFocus = card[0]; });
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
            Lampa.Controller.add('content', {
                toggle: function () {
                    Lampa.Controller.collectionSet(scroll.render(true));
                    Lampa.Controller.collectionFocus(lastFocus || false, scroll.render(true));
                },
                left: function () {
                    if (Navigator.canmove('left')) Navigator.move('left');
                    else Lampa.Controller.toggle('menu');
                },
                right: function () {
                    Navigator.move('right');
                },
                up: function () {
                    if (Navigator.canmove('up')) Navigator.move('up');
                    else Lampa.Controller.toggle('head');
                },
                down: function () {
                    Navigator.move('down');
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
            network.clear();
            scroll.destroy();
            html.remove();
        };
    }

    function startPlugin() {
        injectStyles();

        var manifest = {
            type: 'video',
            version: '1.0.0',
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
