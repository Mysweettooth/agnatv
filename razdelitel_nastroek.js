(function () {
    'use strict';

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
    var lastToggle = 0;

    function injectStyles() {
        if ($('#settings-switch-style').length) return;
        $('head').append(
            '<style id="settings-switch-style">' +
                '.settings-mode-switch.focus { background: #fff !important; color: #000 !important; }' +
            '</style>'
        );
    }

    function getLabel() {
        return mode === 'main' ? '⚙ Основные' : '🧩 Расширения';
    }

    function applyFilter(settingsRoot) {
        settingsRoot.find('.settings-folder').each(function () {
            var $item = $(this);
            var comp = $item.data('component');
            var isBase = BASE_COMPONENTS.indexOf(comp) !== -1;

            if ((mode === 'main' && isBase) || (mode === 'plugins' && !isBase)) {
                $item.removeClass('ss-hidden');
                this.style.removeProperty('display');
            } else {
                $item.addClass('ss-hidden');
                this.style.setProperty('display', 'none', 'important');
            }
        });
    }

    function toggleMode(settingsRoot) {
        var now = Date.now();
        if (now - lastToggle < 200) return;
        lastToggle = now;

        mode = mode === 'main' ? 'plugins' : 'main';
        if (switcher) switcher.text(getLabel());

        var content = settingsRoot.find('.settings__content');
        applyFilter(settingsRoot);

        Lampa.Controller.collectionSet(content, false, true);
        if (switcher) Lampa.Controller.collectionFocus(switcher[0], content);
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
                    'background: rgba(255,255,255,0.14);' +
                    'font-size: 0.95em;' +
                    'white-space: nowrap;' +
                    'cursor: pointer;' +
                '"></div>'
            );

            switcher.on('hover:enter click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                toggleMode(settingsRoot);
            });

            switcher.on('hover:hover hover:touch', function () {
                if (typeof Navigator !== 'undefined' && Navigator.focused) {
                    Navigator.focused(switcher[0]);
                }
            });

            head.append(switcher);
        }

        switcher.text(getLabel()).show();
        return switcher;
    }

    function startPlugin() {
        if (window.settings_switch_plugin) return;
        window.settings_switch_plugin = true;

        injectStyles();

        Lampa.Settings.listener.follow('open', function (e) {
            var root = Lampa.Settings.render();

            if (e.name !== 'main') {
                if (switcher) switcher.hide();
                return;
            }

            setTimeout(function () {
                var content = root.find('.settings__content');
                ensureSwitcher(root);
                applyFilter(root);

                Lampa.Controller.collectionSet(content, false, true);

                var firstVisible = root.find('.settings-folder:not(.ss-hidden)').first();
                if (firstVisible.length) {
                    Lampa.Controller.collectionFocus(firstVisible[0], content);
                }
            }, 0);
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
