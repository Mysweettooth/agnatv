(function () {
    'use strict';

    if (window.plugin_agnative_hero_snow_ready) return;
    window.plugin_agnative_hero_snow_ready = true;

    var STYLE_ID = 'agnative-hero-snow-style';
    var BG_CANVAS_ID = 'agnative-bg-snow-canvas';
    var DECORATED_ATTR = 'data-hero-festive-mounted';
    var SETTINGS_COMPONENT = 'agnative_winter';

    var KEY_MODE = 'agnative_winter_mode';
    var KEY_DENSITY = 'agnative_winter_snow_density';
    var KEY_HERO_GARLAND = 'agnative_winter_hero_garland';
    var KEY_TOPNAV_GARLAND = 'agnative_winter_topnav_garland';

    var COLORS = [
        { core: '#fff2f6', glow: '#ff4d79' }, // ruby / pink-red
        { core: '#ebfcff', glow: '#38e8ff' }, // ice cyan
        { core: '#fffbe6', glow: '#ffd24c' }, // warm gold
        { core: '#ebfff4', glow: '#4dff9a' }  // emerald green
    ];

    var snowController = null;

    function getField(key, fallback) {
        try {
            if (window.Lampa && Lampa.Storage) {
                var val = Lampa.Storage.get(key, fallback);
                return val === undefined || val === null ? fallback : val;
            }
        } catch (e) {}
        return fallback;
    }

    function isWinterActive() {
        var mode = String(getField(KEY_MODE, 'on'));
        if (mode === 'off') return false;
        if (mode === 'auto') {
            var month = new Date().getMonth(); // 0 = Jan, 11 = Dec
            return month === 11 || month === 0;
        }
        return true;
    }

    function getSnowDensity() {
        var d = String(getField(KEY_DENSITY, 'medium'));
        if (d === 'off') return 0;
        if (d === 'light') return 0.55;
        if (d === 'heavy') return 1.65;
        return 1.0;
    }

    function isHeroGarlandEnabled() {
        return !!getField(KEY_HERO_GARLAND, true);
    }

    function isTopnavGarlandEnabled() {
        return !!getField(KEY_TOPNAV_GARLAND, false);
    }

    function injectStyles() {
        if (document.getElementById(STYLE_ID)) return;

        var css = [
            '.agnative-bg-snow__canvas {',
            '  position: fixed;',
            '  inset: 0;',
            '  width: 100%;',
            '  height: 100%;',
            '  pointer-events: none;',
            '  z-index: 2;',
            '  display: block;',
            '}',
            '.agnative-hero-frost {',
            '  position: absolute;',
            '  inset: 0;',
            '  border-radius: inherit;',
            '  pointer-events: none;',
            '  z-index: 4;',
            '  background: linear-gradient(180deg, rgba(220, 242, 255, 0.20) 0%, rgba(190, 228, 255, 0.07) 9%, rgba(190, 228, 255, 0) 24%);',
            '  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.42), inset 0 0 24px rgba(185, 225, 255, 0.14);',
            '}',
            '.agnative-hero-frost__svg {',
            '  position: absolute;',
            '  top: 0;',
            '  left: 0;',
            '  width: 100%;',
            '  height: 72px;',
            '  display: block;',
            '  pointer-events: none;',
            '}',
            '.agnative-hero-garland {',
            '  position: absolute;',
            '  top: 0;',
            '  left: 0;',
            '  right: 0;',
            '  height: 56px;',
            '  pointer-events: none;',
            '  z-index: 5;',
            '  overflow: visible;',
            '}',
            '.agnative-hero-garland svg {',
            '  display: block;',
            '  width: 100%;',
            '  height: 100%;',
            '  overflow: visible;',
            '}',
            '.agnative-hero-garland__bulb {',
            '  transform-box: fill-box;',
            '  transform-origin: center;',
            '  will-change: opacity, transform;',
            '}',
            '.agnative-hero-garland__bulb--a { animation: agnative-garland-twinkle 2.8s ease-in-out infinite; }',
            '.agnative-hero-garland__bulb--b { animation: agnative-garland-twinkle 3.4s ease-in-out infinite; }',
            '.agnative-hero-garland__bulb--c { animation: agnative-garland-twinkle 4.1s ease-in-out infinite; }',
            '@keyframes agnative-garland-twinkle {',
            '  0%, 100% { opacity: 0.98; transform: scale(1); }',
            '  50% { opacity: 0.46; transform: scale(0.84); }',
            '}',
            '.agnative-hero.agnative-hero--hidden .agnative-hero-frost,',
            '.agnative-hero.agnative-hero--hidden .agnative-hero-garland {',
            '  opacity: 0;',
            '  transition: opacity .3s ease;',
            '}'
        ].join('\n');

        var style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = css;
        document.head.appendChild(style);
    }

    function createSnowflakeSprite(size) {
        var c = document.createElement('canvas');
        var pad = 4;
        var full = size + pad * 2;
        c.width = full;
        c.height = full;

        var ctx = c.getContext('2d');
        var cx = full / 2;
        var cy = full / 2;
        var r = size / 2;

        ctx.translate(cx, cy);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(1, size * 0.09);
        ctx.shadowColor = 'rgba(210, 235, 255, 0.85)';
        ctx.shadowBlur = 3;

        for (var i = 0; i < 6; i++) {
            ctx.save();
            ctx.rotate((Math.PI / 3) * i);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -r);
            ctx.moveTo(0, -r * 0.48);
            ctx.lineTo(-r * 0.24, -r * 0.68);
            ctx.moveTo(0, -r * 0.48);
            ctx.lineTo(r * 0.24, -r * 0.68);
            ctx.stroke();
            ctx.restore();
        }

        return c;
    }

    function mountBackgroundSnow() {
        if (snowController || !document.body) return;

        var canvas = document.createElement('canvas');
        canvas.id = BG_CANVAS_ID;
        canvas.className = 'agnative-bg-snow__canvas';
        document.body.appendChild(canvas);

        var ctx = canvas.getContext('2d');
        if (!ctx) return;

        var sprite = createSnowflakeSprite(20);
        var particles = [];
        var width = 0;
        var height = 0;
        var dpr = 1;
        var lastTime = 0;
        var rafId = null;

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            width = window.innerWidth || 1280;
            height = window.innerHeight || 720;
            canvas.width = Math.max(1, Math.floor(width * dpr));
            canvas.height = Math.max(1, Math.floor(height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function createParticle(randomY) {
            var isFlake = Math.random() < 0.28;
            var size = isFlake ? (10 + Math.random() * 11) : (1.3 + Math.random() * 2.5);
            return {
                x: Math.random() * (width || 1280),
                y: randomY ? Math.random() * (height || 720) : -24,
                isFlake: isFlake,
                size: size,
                vy: (isFlake ? 24 : 18) + Math.random() * 30,
                vx: (Math.random() - 0.5) * 12,
                driftAmp: 8 + Math.random() * 16,
                driftFreq: 0.5 + Math.random() * 1.0,
                phase: Math.random() * Math.PI * 2,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.8,
                alpha: isFlake ? (0.35 + Math.random() * 0.48) : (0.3 + Math.random() * 0.58)
            };
        }

        function rebuildParticles() {
            var mult = isWinterActive() ? getSnowDensity() : 0;
            if (mult <= 0) {
                particles = [];
                ctx.clearRect(0, 0, width, height);
                canvas.style.display = 'none';
                return;
            }
            canvas.style.display = 'block';
            var baseCount = Math.max(55, Math.min(110, Math.round((width * height) / 14000)));
            var targetCount = Math.round(baseCount * mult);
            particles = [];
            for (var i = 0; i < targetCount; i++) {
                particles.push(createParticle(true));
            }
        }

        resize();
        rebuildParticles();

        var resizeTimer = null;
        window.addEventListener('resize', function () {
            if (resizeTimer) clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function () {
                resize();
                rebuildParticles();
            }, 150);
        });

        function tick(now) {
            rafId = window.requestAnimationFrame(tick);

            if (!particles.length || document.hidden || document.querySelector('.player')) {
                lastTime = now;
                return;
            }

            if (!lastTime) lastTime = now;
            var dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;

            ctx.clearRect(0, 0, width, height);
            var t = now / 1000;

            for (var i = 0; i < particles.length; i++) {
                var p = particles[i];
                p.y += p.vy * dt;
                p.x += (p.vx + Math.sin(t * p.driftFreq + p.phase) * p.driftAmp) * dt;
                p.rot += p.rotSpeed * dt;

                if (p.y > height + 24) {
                    particles[i] = createParticle(false);
                    continue;
                }
                if (p.x < -24) p.x = width + 20;
                if (p.x > width + 24) p.x = -20;

                ctx.save();
                ctx.globalAlpha = p.alpha;

                if (p.isFlake) {
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rot);
                    ctx.drawImage(sprite, -p.size / 2, -p.size / 2, p.size, p.size);
                } else {
                    ctx.fillStyle = '#ffffff';
                    ctx.shadowColor = 'rgba(215, 240, 255, 0.85)';
                    ctx.shadowBlur = p.size * 2.4;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.restore();
            }
        }

        rafId = window.requestAnimationFrame(tick);

        snowController = {
            refresh: rebuildParticles
        };
    }

    function buildFrostSVG(frostEl, target) {
        var width = target.clientWidth || 960;
        var height = 72;
        var svgNS = 'http://www.w3.org/2000/svg';

        var svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('class', 'agnative-hero-frost__svg');
        svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
        svg.setAttribute('preserveAspectRatio', 'none');

        var defs = document.createElementNS(svgNS, 'defs');

        var leftCorner = document.createElementNS(svgNS, 'radialGradient');
        leftCorner.setAttribute('id', 'agnative-frost-corner-l');
        leftCorner.setAttribute('cx', '0%');
        leftCorner.setAttribute('cy', '0%');
        leftCorner.setAttribute('r', '100%');
        leftCorner.innerHTML = '<stop offset="0%" stop-color="#e4f4ff" stop-opacity="0.30"/><stop offset="45%" stop-color="#cbe8ff" stop-opacity="0.10"/><stop offset="100%" stop-color="#cbe8ff" stop-opacity="0"/>';

        var rightCorner = document.createElementNS(svgNS, 'radialGradient');
        rightCorner.setAttribute('id', 'agnative-frost-corner-r');
        rightCorner.setAttribute('cx', '100%');
        rightCorner.setAttribute('cy', '0%');
        rightCorner.setAttribute('r', '100%');
        rightCorner.innerHTML = '<stop offset="0%" stop-color="#e4f4ff" stop-opacity="0.30"/><stop offset="45%" stop-color="#cbe8ff" stop-opacity="0.10"/><stop offset="100%" stop-color="#cbe8ff" stop-opacity="0"/>';

        defs.appendChild(leftCorner);
        defs.appendChild(rightCorner);
        svg.appendChild(defs);

        var rectL = document.createElementNS(svgNS, 'rect');
        rectL.setAttribute('x', '0');
        rectL.setAttribute('y', '0');
        rectL.setAttribute('width', String(Math.min(180, width * 0.25)));
        rectL.setAttribute('height', String(height));
        rectL.setAttribute('fill', 'url(#agnative-frost-corner-l)');
        svg.appendChild(rectL);

        var rectR = document.createElementNS(svgNS, 'rect');
        var rw = Math.min(180, width * 0.25);
        rectR.setAttribute('x', String(width - rw));
        rectR.setAttribute('y', '0');
        rectR.setAttribute('width', String(rw));
        rectR.setAttribute('height', String(height));
        rectR.setAttribute('fill', 'url(#agnative-frost-corner-r)');
        svg.appendChild(rectR);

        var sparkleCount = Math.max(14, Math.round(width / 60));
        for (var i = 0; i < sparkleCount; i++) {
            var sx = (width * (i + 0.5)) / sparkleCount + (Math.sin(i * 4.3) * 14);
            var sy = 4 + ((i * 7) % 16);
            var sr = (i % 3 === 0) ? 1.5 : 1.0;

            var dot = document.createElementNS(svgNS, 'circle');
            dot.setAttribute('cx', sx.toFixed(1));
            dot.setAttribute('cy', sy.toFixed(1));
            dot.setAttribute('r', String(sr));
            dot.setAttribute('fill', '#eef8ff');
            dot.setAttribute('opacity', (0.25 + (i % 4) * 0.12).toFixed(2));
            svg.appendChild(dot);
        }

        frostEl.innerHTML = '';
        frostEl.appendChild(svg);
    }

    function buildGarlandSVG(container, target, compact) {
        var width = target.clientWidth || 960;
        var cs = window.getComputedStyle(target);
        var radius = parseFloat(cs.borderTopLeftRadius) || (compact ? 18 : 24);
        radius = Math.max(10, Math.min(radius, 48));

        var height = Math.max(38, Math.ceil(radius + 16));
        container.style.height = height + 'px';

        var inset = 2.5;
        var r = Math.max(8, radius - inset);
        var leftX = inset;
        var rightX = width - inset;
        var topY = inset;
        var arcBottomY = topY + r;

        var svgNS = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
        svg.setAttribute('preserveAspectRatio', 'none');

        var defs = document.createElementNS(svgNS, 'defs');
        COLORS.forEach(function (col, idx) {
            var grad = document.createElementNS(svgNS, 'radialGradient');
            grad.setAttribute('id', 'agnative-bulb-glow-' + idx);
            grad.setAttribute('cx', '50%');
            grad.setAttribute('cy', '50%');
            grad.setAttribute('r', '50%');

            var s1 = document.createElementNS(svgNS, 'stop');
            s1.setAttribute('offset', '0%');
            s1.setAttribute('stop-color', col.core);
            s1.setAttribute('stop-opacity', '1');

            var s2 = document.createElementNS(svgNS, 'stop');
            s2.setAttribute('offset', '32%');
            s2.setAttribute('stop-color', col.glow);
            s2.setAttribute('stop-opacity', '0.85');

            var s3 = document.createElementNS(svgNS, 'stop');
            s3.setAttribute('offset', '100%');
            s3.setAttribute('stop-color', col.glow);
            s3.setAttribute('stop-opacity', '0');

            grad.appendChild(s1);
            grad.appendChild(s2);
            grad.appendChild(s3);
            defs.appendChild(grad);
        });
        svg.appendChild(defs);

        var wireD = [
            'M', leftX, arcBottomY + 4,
            'L', leftX, arcBottomY,
            'A', r, r, 0, 0, 1, leftX + r, topY,
            'L', rightX - r, topY,
            'A', r, r, 0, 0, 1, rightX, arcBottomY,
            'L', rightX, arcBottomY + 4
        ].join(' ');

        var wire = document.createElementNS(svgNS, 'path');
        wire.setAttribute('d', wireD);
        wire.setAttribute('fill', 'none');
        wire.setAttribute('stroke', 'rgba(255, 255, 255, 0.24)');
        wire.setAttribute('stroke-width', '1.1');
        svg.appendChild(wire);

        var points = [];
        var arcSteps = 2;
        var i, t, angle;

        for (i = 0; i < arcSteps; i++) {
            t = i / arcSteps;
            angle = Math.PI + t * (Math.PI / 2);
            points.push({
                x: (leftX + r) + Math.cos(angle) * r,
                y: (topY + r) + Math.sin(angle) * r
            });
        }

        var span = (rightX - r) - (leftX + r);
        var spacing = compact ? 28 : 34;
        var count = Math.max(6, Math.round(span / spacing));
        for (i = 0; i <= count; i++) {
            var frac = i / count;
            var sag = Math.sin(frac * Math.PI) * (compact ? 1.0 : 1.5);
            points.push({
                x: (leftX + r) + span * frac,
                y: topY + sag
            });
        }

        for (i = 1; i <= arcSteps; i++) {
            t = i / arcSteps;
            angle = -Math.PI / 2 + t * (Math.PI / 2);
            points.push({
                x: (rightX - r) + Math.cos(angle) * r,
                y: (topY + r) + Math.sin(angle) * r
            });
        }

        var variants = ['a', 'b', 'c'];
        points.forEach(function (pt, idx) {
            var colorIdx = idx % COLORS.length;
            var col = COLORS[colorIdx];
            var variant = variants[idx % variants.length];
            var delay = ((idx * 0.37) % 3.2).toFixed(2) + 's';

            var g = document.createElementNS(svgNS, 'g');
            g.setAttribute('class', 'agnative-hero-garland__bulb agnative-hero-garland__bulb--' + variant);
            g.style.animationDelay = delay;

            var halo = document.createElementNS(svgNS, 'circle');
            halo.setAttribute('cx', pt.x.toFixed(1));
            halo.setAttribute('cy', pt.y.toFixed(1));
            halo.setAttribute('r', compact ? '7.5' : '9.5');
            halo.setAttribute('fill', 'url(#agnative-bulb-glow-' + colorIdx + ')');

            var core = document.createElementNS(svgNS, 'circle');
            core.setAttribute('cx', pt.x.toFixed(1));
            core.setAttribute('cy', pt.y.toFixed(1));
            core.setAttribute('r', compact ? '1.8' : '2.1');
            core.setAttribute('fill', col.core);

            g.appendChild(halo);
            g.appendChild(core);
            svg.appendChild(g);
        });

        container.innerHTML = '';
        container.appendChild(svg);
    }

    function undecorateTarget(target) {
        if (!target) return;
        target.removeAttribute(DECORATED_ATTR);
        var oldFrost = target.querySelectorAll('.agnative-hero-frost');
        var oldGarland = target.querySelectorAll('.agnative-hero-garland');
        for (var i = 0; i < oldFrost.length; i++) oldFrost[i].remove();
        for (var j = 0; j < oldGarland.length; j++) oldGarland[j].remove();
    }

    function decorateTarget(target, withFrost, compact) {
        if (!target || target.getAttribute(DECORATED_ATTR) === '1') return;
        target.setAttribute(DECORATED_ATTR, '1');

        var frost = null;
        if (withFrost) {
            frost = document.createElement('div');
            frost.className = 'agnative-hero-frost';
            target.appendChild(frost);
            buildFrostSVG(frost, target);
        }

        var garland = document.createElement('div');
        garland.className = 'agnative-hero-garland';
        target.appendChild(garland);
        buildGarlandSVG(garland, target, compact);

        var resizeTimer = null;
        function handleResize() {
            if (!document.body.contains(target) || target.getAttribute(DECORATED_ATTR) !== '1') return;
            if (resizeTimer) clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function () {
                if (frost) buildFrostSVG(frost, target);
                buildGarlandSVG(garland, target, compact);
            }, 120);
        }

        if (window.ResizeObserver) {
            var ro = new window.ResizeObserver(handleResize);
            ro.observe(target);
        } else {
            window.addEventListener('resize', handleResize);
        }
    }

    function syncDecorations() {
        var active = isWinterActive();
        var heroOn = active && isHeroGarlandEnabled();
        var topnavOn = active && isTopnavGarlandEnabled();

        var heroes = document.querySelectorAll('.agnative-hero');
        for (var i = 0; i < heroes.length; i++) {
            if (heroOn) decorateTarget(heroes[i], true, false);
            else undecorateTarget(heroes[i]);
        }

        var topnavs = document.querySelectorAll('.agnative-topnav-shell__inner');
        for (var j = 0; j < topnavs.length; j++) {
            if (topnavOn) decorateTarget(topnavs[j], false, true);
            else undecorateTarget(topnavs[j]);
        }

        if (snowController) snowController.refresh();
    }

    function registerSettings() {
        if (!window.Lampa || !Lampa.SettingsApi) return;

        Lampa.SettingsApi.addComponent({
            component: SETTINGS_COMPONENT,
            name: 'Зимний эффект',
            icon: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.9" y1="4.9" x2="19.1" y2="19.1"/><line x1="19.1" y1="4.9" x2="4.9" y2="19.1"/></svg>'
        });

        Lampa.SettingsApi.addParam({
            component: SETTINGS_COMPONENT,
            param: {
                name: KEY_MODE,
                type: 'select',
                values: {
                    on: 'Включён',
                    auto: 'Авто (декабрь–январь)',
                    off: 'Выключен'
                },
                default: 'on'
            },
            field: {
                name: 'Режим работы',
                description: 'Включить всегда, автоматически зимой или отключить'
            },
            onChange: syncDecorations
        });

        Lampa.SettingsApi.addParam({
            component: SETTINGS_COMPONENT,
            param: {
                name: KEY_DENSITY,
                type: 'select',
                values: {
                    light: 'Лёгкий',
                    medium: 'Средний',
                    heavy: 'Снегопад',
                    off: 'Без снега'
                },
                default: 'medium'
            },
            field: {
                name: 'Плотность снега за баннером',
                description: 'Количество снежинок и боке на заднем плане'
            },
            onChange: syncDecorations
        });

        Lampa.SettingsApi.addParam({
            component: SETTINGS_COMPONENT,
            param: {
                name: KEY_HERO_GARLAND,
                type: 'trigger',
                default: true
            },
            field: {
                name: 'Гирлянда и иней на Hero-баннере',
                description: 'Светящиеся огоньки и морозная кайма на главном баннере'
            },
            onChange: syncDecorations
        });

        Lampa.SettingsApi.addParam({
            component: SETTINGS_COMPONENT,
            param: {
                name: KEY_TOPNAV_GARLAND,
                type: 'trigger',
                default: false
            },
            field: {
                name: 'Гирлянда на верхней панели',
                description: 'Добавить гирляндочку на верхнюю пилюлю навигации'
            },
            onChange: syncDecorations
        });
    }

    function init() {
        injectStyles();
        registerSettings();
        mountBackgroundSnow();
        syncDecorations();

        if (window.MutationObserver && document.body) {
            var checkQueued = false;
            var observer = new window.MutationObserver(function (mutations) {
                if (checkQueued) return;
                for (var i = 0; i < mutations.length; i++) {
                    if (mutations[i].addedNodes && mutations[i].addedNodes.length) {
                        checkQueued = true;
                        window.requestAnimationFrame(function () {
                            checkQueued = false;
                            syncDecorations();
                        });
                        break;
                    }
                }
            });
            observer.observe(document.body, { childList: true, subtree: true });
        }

        if (window.Lampa && Lampa.Listener) {
            Lampa.Listener.follow('activity', function (e) {
                if (e.type === 'start' || e.type === 'ready') {
                    setTimeout(syncDecorations, 150);
                }
            });
        }
    }

    if (window.appready) {
        init();
    } else if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') init();
        });
    } else {
        document.addEventListener('DOMContentLoaded', init);
    }
})();
