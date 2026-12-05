(function () {
    var root = document.documentElement;

    // One scroll listener for the whole site: work runs at most once per frame,
    // and window.__scrolledAt lets other scripts tell a real hover from the page
    // scrolling under a still mouse.
    var scrollJobs = [];
    var scrollQueued = false;
    window.__scrolledAt = 0;
    // While the page is scrolling, an invisible layer sits over it so nothing underneath
    // gets hovered. Otherwise every card passing under a still mouse restyles itself,
    // which was the single biggest cost while scrolling. Showing one element is much
    // cheaper than switching pointer-events on the whole page.
    var shield = document.createElement("div");
    shield.className = "scroll-shield";
    shield.setAttribute("aria-hidden", "true");
    document.body.appendChild(shield);
    var scrollIdle = null;
    var endScroll = function () { scrollIdle = null; shield.style.display = ""; };
    window.addEventListener("scroll", function () {
        window.__scrolledAt = performance.now();
        if (scrollIdle === null) shield.style.display = "block";
        else clearTimeout(scrollIdle);
        scrollIdle = setTimeout(endScroll, 150);
        if (scrollQueued) return;
        scrollQueued = true;
        requestAnimationFrame(function () {
            scrollQueued = false;
            for (var i = 0; i < scrollJobs.length; i++) scrollJobs[i]();
        });
    }, { passive: true });
    var onScroll = function (fn) { scrollJobs.push(fn); };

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
        var stuckTop = 0, canStick = false;
        var measureToolbar = function () {
            var cs = getComputedStyle(toolbar);
            stuckTop = parseFloat(cs.top) || 0;
            canStick = cs.position === "sticky";
            root.style.setProperty("--toolbar-h", toolbar.offsetHeight + "px");
        };
        var checkStuck = function () {
            var stuck = canStick && toolbar.getBoundingClientRect().top <= stuckTop + 1;
            toolbar.classList.toggle("is-stuck", stuck);
            root.classList.toggle("toolbar-stuck", stuck);
        };
        onScroll(checkStuck);
        window.addEventListener("resize", function () { measureToolbar(); checkStuck(); });
        measureToolbar();
        checkStuck();
    }

    var year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();

    var header = document.querySelector(".site-header");
    if (header) {
        var scrolled = null;
        var setScrolled = function () {
            var now = window.scrollY > 8;
            if (now === scrolled) return;
            scrolled = now;
            header.classList.toggle("is-scrolled", now);
        };
        onScroll(setScrolled);
        setScrolled();
    }

    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Browsers with scroll-driven animations do the reveal entirely in CSS, off the
    // main thread (see html.scroll-reveal in style.css). Others use the observer below.
    var scrollDriven = window.CSS && CSS.supports && CSS.supports("animation-timeline: view()");
    if (!calm && scrollDriven) root.classList.add("scroll-reveal");

    if (!calm && !scrollDriven && "IntersectionObserver" in window) {
        var REVEAL = ".home-head, .work, .areas-intro, .area, .home-contact, .contact-card, .skills-panel, .toolbelt, .placeholder";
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
        var TILT = ".card, .work-media, .cert, .area-project, .contact-card:not(.contact-form-card)";
        var MAGNET = ".btn, .small-btn, .icon-btn, .tab";
        var glowEl = null, tiltEl = null, magnetEl = null;

        var release = function (el, prop) {
            if (!el) return;
            el.__rect = null;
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

            // Read every element and size first, then write, so the browser lays out once per frame.
            var g = t && t.closest(GLOW);
            var k = calm ? null : t && t.closest(TILT);
            if (k && k.closest(".modal")) k = null;
            var m = calm ? null : t && t.closest(MAGNET);
            if (m && (m.disabled || m.closest(".modal, .hero-corner"))) m = null;

            if (k && k !== tiltEl) { release(tiltEl, "transform"); tiltEl = null; }
            if (m && m !== magnetEl) { release(magnetEl, "transform"); magnetEl = null; }

            // Measure without the element's own tilt or pull, using the size cached when it was entered.
            var gr = g && (g === tiltEl && tiltEl.__rect ? tiltEl.__rect : g.getBoundingClientRect());
            var kr = k && (k === tiltEl && k.__rect ? k.__rect : k.getBoundingClientRect());
            var mr = m && (m === magnetEl && m.__rect ? m.__rect : m.getBoundingClientRect());

            if (g !== glowEl) { if (glowEl) glowEl.classList.remove("is-lit"); glowEl = g; if (g) g.classList.add("is-lit"); }
            if (g) {
                g.style.setProperty("--mx", (e.clientX - gr.left) + "px");
                g.style.setProperty("--my", (e.clientY - gr.top) + "px");
            }

            if (k !== tiltEl) { release(tiltEl, "transform"); tiltEl = k; }
            if (k) {
                k.__rect = kr;
                var px = (e.clientX - kr.left) / kr.width - 0.5;
                var py = (e.clientY - kr.top) / kr.height - 0.5;
                k.classList.add("is-tilting");
                var big = kr.width > 560;
                k.style.transform = "perspective(900px) rotateX(" + (-py * (big ? 2 : 3)).toFixed(2) + "deg) rotateY(" + (px * (big ? 2.5 : 4)).toFixed(2) + "deg)";
            }

            if (m !== magnetEl) { release(magnetEl, "transform"); magnetEl = m; }
            if (m) {
                m.__rect = mr;
                var dx = e.clientX - (mr.left + mr.width / 2);
                var dy = e.clientY - (mr.top + mr.height / 2);
                m.classList.add("is-pulled");
                m.style.transform = "translate(" + (dx * 0.22).toFixed(1) + "px," + (dy * 0.3).toFixed(1) + "px)";
            }
        }

        // Cached sizes go stale when the page scrolls or resizes.
        var forget = function () {
            if (tiltEl) tiltEl.__rect = null;
            if (magnetEl) magnetEl.__rect = null;
        };
        onScroll(forget);
        window.addEventListener("resize", forget);

        document.documentElement.addEventListener("mouseleave", function () {
            if (glowEl) glowEl.classList.remove("is-lit");
            release(tiltEl, "transform");
            release(magnetEl, "transform");
            glowEl = tiltEl = magnetEl = null;
        });
    }

    if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(forced-colors: active)").matches) return;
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
    var x = -100, y = -100, lastTarget = null;

    function updateState(t) {
        t = t instanceof Element ? t : null;
        var onText = !!(t && t.closest(TEXT));
        var clickable = t && t.closest(CLICKABLE);
        var disabled = clickable && (clickable.disabled || clickable.getAttribute("aria-disabled") === "true");
        cursor.classList.toggle("is-text", onText);
        cursor.classList.toggle("is-link", !onText && !!clickable && !disabled);
    }


    document.addEventListener("mousemove", function (e) {
        x = e.clientX;
        y = e.clientY;
        cursor.style.transform = "translate3d(" + snap(x) + "px," + snap(y) + "px,0)";
        cursor.classList.add("is-visible");
        if (e.target !== lastTarget) { lastTarget = e.target; updateState(e.target); }
    }, { passive: true });

    // Re-check what's under the cursor once scrolling settles, not on every scroll event.
    var settle = null;
    onScroll(function () {
        if (!cursor.classList.contains("is-visible")) return;
        clearTimeout(settle);
        settle = setTimeout(function () { updateState(document.elementFromPoint(x, y)); }, 200);
    });

    document.addEventListener("mousedown", function () { cursor.classList.add("is-down"); });
    document.addEventListener("mouseup", function () { cursor.classList.remove("is-down"); });
    document.documentElement.addEventListener("mouseleave", function () { cursor.classList.remove("is-visible"); });
    window.addEventListener("blur", function () { cursor.classList.remove("is-visible"); });
})();
