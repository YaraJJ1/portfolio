(function () {
    var root = document.documentElement;

    var themeBtn = document.getElementById("themeToggle");
    function updateThemeButton() {
        if (!themeBtn) return;
        var label = root.dataset.theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
        themeBtn.setAttribute("aria-label", label);
        themeBtn.title = label;
    }
    if (themeBtn) {
        themeBtn.addEventListener("click", function () {
            var next = root.dataset.theme === "dark" ? "light" : "dark";
            root.dataset.theme = next;
            try { localStorage.setItem("theme", next); } catch (e) {}
            updateThemeButton();
        });
        updateThemeButton();
    }

    var menuToggle = document.getElementById("menuToggle");
    var siteNav = document.getElementById("siteNav");
    if (menuToggle && siteNav) {
        var setMenu = function (open) {
            siteNav.classList.toggle("open", open);
            menuToggle.setAttribute("aria-expanded", String(open));
            menuToggle.textContent = open ? "Close" : "Menu";
        };
        menuToggle.addEventListener("click", function () {
            setMenu(!siteNav.classList.contains("open"));
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && siteNav.classList.contains("open")) {
                setMenu(false);
                menuToggle.focus();
            }
        });
    }

    var toolbar = document.querySelector(".toolbar");
    if (toolbar) {
        var checkStuck = function () {
            var top = parseFloat(getComputedStyle(toolbar).top) || 0;
            toolbar.classList.toggle("is-stuck", getComputedStyle(toolbar).position === "sticky" && toolbar.getBoundingClientRect().top <= top + 1);
        };
        window.addEventListener("scroll", checkStuck, { passive: true });
        window.addEventListener("resize", checkStuck);
        checkStuck();
    }

    var year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();

    var header = document.querySelector(".site-header");
    if (header) {
        var setScrolled = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
        window.addEventListener("scroll", setScrolled, { passive: true });
        setScrolled();
    }

    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!calm && "IntersectionObserver" in window) {
        var REVEAL = ".home-head, .work, .areas-intro, .area, .home-contact, .card, .cert, .contact-card, .skills-panel, .toolbelt, .placeholder";
        root.classList.add("can-reveal");
        var batch = 0;
        var io = new IntersectionObserver(function (entries) {
            batch = 0;
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                el.style.transitionDelay = Math.min(batch++, 5) * 70 + "ms";
                el.classList.add("is-revealed");
                io.unobserve(el);
                setTimeout(function () { el.style.transitionDelay = ""; el.removeAttribute("data-reveal"); el.classList.remove("is-revealed"); }, 1300);
            });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
        var seen = new WeakSet();
        var initial = true;
        var mark = function (el) {
            if (seen.has(el)) return;
            seen.add(el);
            if (initial && el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
            el.setAttribute("data-reveal", "");
            io.observe(el);
        };
        var watch = function (scope) {
            if (scope.matches && scope.matches(REVEAL)) mark(scope);
            if (scope.querySelectorAll) scope.querySelectorAll(REVEAL).forEach(mark);
        };
        var main = document.querySelector("main");
        if (main) {
            watch(main);
            initial = false;
            new MutationObserver(function (list) {
                list.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) watch(n); }); });
            }).observe(main, { childList: true, subtree: true });
        }
    }

    if (window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        var GLOW = ".card, .cert, .area-project, .contact-card, .work-media";
        var TILT = ".card, .work-media";
        var MAGNET = ".btn, .small-btn";
        var glowEl = null, tiltEl = null, magnetEl = null;

        var release = function (el, prop) {
            if (!el) return;
            el.style[prop] = "";
            if (prop === "transform") el.classList.remove("is-tilting", "is-pulled");
        };

        var pending = null;
        document.addEventListener("pointermove", function (e) {
            if (e.pointerType !== "mouse") return;
            if (!pending) requestAnimationFrame(applyPointer);
            pending = e;
        }, { passive: true });

        function applyPointer() {
            var e = pending;
            pending = null;
            if (!e) return;
            var t = e.target instanceof Element ? e.target : null;

            var g = t && t.closest(GLOW);
            if (g !== glowEl) { if (glowEl) glowEl.classList.remove("is-lit"); glowEl = g; if (g) g.classList.add("is-lit"); }
            if (g) {
                var gr = g.getBoundingClientRect();
                g.style.setProperty("--mx", (e.clientX - gr.left) + "px");
                g.style.setProperty("--my", (e.clientY - gr.top) + "px");
            }

            if (calm) return;

            var k = t && t.closest(TILT);
            if (k && k.closest(".modal")) k = null;
            if (k !== tiltEl) { release(tiltEl, "transform"); tiltEl = k; }
            if (k) {
                var kr = k.getBoundingClientRect();
                var px = (e.clientX - kr.left) / kr.width - 0.5;
                var py = (e.clientY - kr.top) / kr.height - 0.5;
                k.classList.add("is-tilting");
                var big = k.classList.contains("work-media");
                k.style.transform = "perspective(900px) rotateX(" + (-py * (big ? 2 : 3)).toFixed(2) + "deg) rotateY(" + (px * (big ? 2.5 : 4)).toFixed(2) + "deg)";
            }

            var m = t && t.closest(MAGNET);
            if (m && (m.disabled || m.closest(".modal, .hero-corner"))) m = null;
            if (m !== magnetEl) { release(magnetEl, "transform"); magnetEl = m; }
            if (m) {
                var mr = m.getBoundingClientRect();
                var dx = e.clientX - (mr.left + mr.width / 2);
                var dy = e.clientY - (mr.top + mr.height / 2);
                m.classList.add("is-pulled");
                m.style.transform = "translate(" + (dx * 0.22).toFixed(1) + "px," + (dy * 0.3).toFixed(1) + "px)";
            }
        }

        document.documentElement.addEventListener("mouseleave", function () {
            if (glowEl) glowEl.classList.remove("is-lit");
            release(tiltEl, "transform");
            release(magnetEl, "transform");
            glowEl = tiltEl = magnetEl = null;
        });
    }

    if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(forced-colors: active)").matches) return;
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var cursor = document.createElement("div");
    cursor.className = "custom-cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.innerHTML = '<svg class="custom-cursor-dot" viewBox="0 0 40 40" aria-hidden="true">' +
        '<circle class="cursor-outline" cx="20" cy="20" r="7.5"/>' +
        '<circle class="cursor-ring" cx="20" cy="20" r="7.5"/></svg>';
    var snap = function (v) { var dpr = window.devicePixelRatio || 1; return Math.round(v * dpr) / dpr; };
    document.body.appendChild(cursor);
    root.classList.add("has-custom-cursor");

    var CLICKABLE = 'a, button, select, summary, label[for], [role="button"], [role="tab"], .card, .tab, .work-media, .focus-seg, .dd-item, .dd-option, .swiper-button-prev, .swiper-button-next, .swiper-pagination-bullet';
    var TEXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, [contenteditable="true"]';
    var x = -100, y = -100, cx = -100, cy = -100, moving = false, lastTarget = null;

    function updateState(t) {
        t = t instanceof Element ? t : null;
        var onText = !!(t && t.closest(TEXT));
        var clickable = t && t.closest(CLICKABLE);
        var disabled = clickable && (clickable.disabled || clickable.getAttribute("aria-disabled") === "true");
        cursor.classList.toggle("is-text", onText);
        cursor.classList.toggle("is-link", !onText && !!clickable && !disabled);
    }

    function frame() {
        cx += (x - cx) * 0.35;
        cy += (y - cy) * 0.35;
        cursor.style.transform = "translate3d(" + snap(cx) + "px," + snap(cy) + "px,0)";
        if (Math.abs(x - cx) > 0.1 || Math.abs(y - cy) > 0.1) requestAnimationFrame(frame);
        else moving = false;
    }

    document.addEventListener("mousemove", function (e) {
        x = e.clientX;
        y = e.clientY;
        if (!cursor.classList.contains("is-visible")) { cx = x; cy = y; }
        cursor.classList.add("is-visible");
        if (still) {
            cx = x; cy = y;
            cursor.style.transform = "translate3d(" + x + "px," + y + "px,0)";
        } else if (!moving) {
            moving = true;
            requestAnimationFrame(frame);
        }
        if (e.target !== lastTarget) { lastTarget = e.target; updateState(e.target); }
    }, { passive: true });

    window.addEventListener("scroll", function () {
        if (cursor.classList.contains("is-visible")) updateState(document.elementFromPoint(x, y));
    }, { passive: true });

    document.addEventListener("mousedown", function () { cursor.classList.add("is-down"); });
    document.addEventListener("mouseup", function () { cursor.classList.remove("is-down"); });
    document.documentElement.addEventListener("mouseleave", function () { cursor.classList.remove("is-visible"); });
    window.addEventListener("blur", function () { cursor.classList.remove("is-visible"); });
})();
