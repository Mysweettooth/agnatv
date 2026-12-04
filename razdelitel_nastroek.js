(function () {
    'use strict';

    // Штатные разделы самой Lampa
    var BASE_COMPONENTS = [
        'account',
        'interface',
        'player',
        'parser',
        'server',
        'tmdb',
        'plugins',
        'parental_control',
        'more',
        'appletv',
        'shots'
    ];

    var mode = 'main'; // 'main' | 'plugins'
    var switcher = null;

    function getLabel() {
        return mode === 'main' ? '⚙ Основные' : '🧩 Расширения';
    }

    function applyFilter(content) {
        content.find('.settings__body .settings-folder').each(function () {
            var $item = $(this);
            var comp = $item.data('component');
            var isBase = BASE_COMPONENTS.indexOf(comp) !== -1;

            if ((mode === 'main' && isBase) || (mode === 'plugins' && !isBase)) {
                $item.show();
            } else {
                $item.hide();
            }
        });
    }

    function ensureSwitcher(settingsRoot) {
        var head = settingsRoot.find('.settings__head');
        if (!head.length) return null;

        head.css({
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1em'
        });

        if (!switcher || !head.find(switcher).length) {
            switcher = $(
                '<div class="selector settings-mode-switch" style="' +
                    'padding: 0.45em 0.9em;' +
                    'border-radius: 0.5em;' +
                    'background: rgba(255,255,255,0.12);' +
                    'font-size: 0.95em;' +
                    'white-space: nowrap;' +
                    'cursor: pointer;' +
                '"></div>'
            );

            switcher.on('hover:enter', function () {
                mode = mode === 'main' ? 'plugins' : 'main';
                switcher.text(getLabel());

                var content = settingsRoot.find('.settings__content');
                applyFilter(content);

                Lampa.Controller.collectionSet(content);
                Lampa.Controller.collectionFocus(switcher[0], content);
            });

            switcher.on('hover:hover hover:touch', function () {
                Lampa.Navigator.focused(switcher[0]);
            });

            head.append(switcher);
        }

        switcher.text(getLabel()).show();
        return switcher;
    }

    function startPlugin() {
        if (window.settings_switch_plugin) return;
        window.settings_switch_plugin = true;

        var mainObj = Lampa.Settings.main && Lampa.Settings.main();
        if (mainObj && mainObj.active) {
            var origActive = mainObj.active;
            mainObj.active = function () {
                origActive.call(this);

                var root = Lampa.Settings.render();
                var content = root.find('.settings__content');

                ensureSwitcher(root);
                applyFilter(content);

                // Передаём .settings__content вместо .settings__body,
                // чтобы пульт мог подниматься на кликер в шапке
                Lampa.Controller.collectionSet(content);

                var firstVisible = content.find('.settings__body .settings-folder:visible').first();
                if (firstVisible.length) {
                    Lampa.Controller.collectionFocus(firstVisible[0], content);
                }
            };
        }

        // Скрываем кликер, когда проваливаемся внутрь конкретного раздела настроек
        Lampa.Settings.listener.follow('open', function (e) {
            var root = Lampa.Settings.render();
            if (e.name !== 'main' && switcher) {
                switcher.hide();
            } else if (e.name === 'main') {
                ensureSwitcher(root);
            }
        });
    }

    if (window.appready) {
        startPlugin();
    } else {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') startPlugin();
        });
    }
})();
