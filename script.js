/* Softgurl — progressive enhancement only.
   Nothing here is required to read the page or place an order.
   Every effect is gated on BOTH `js` and prefers-reduced-motion. */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ── Scroll reveals ─────────────────────────────────────────
     rootMargin with threshold 0, never a percentage threshold: a
     percentage can't be satisfied by a section taller than
     (viewport / threshold), which leaves long sections invisible. */
  var reveals = document.querySelectorAll(".reveal");

  function revealAll() {
    for (var i = 0; i < reveals.length; i++) reveals[i].classList.add("in-view");
  }

  if (reduced.matches || !("IntersectionObserver" in window)) {
    revealAll();
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0, rootMargin: "0px 0px -12% 0px" }
    );
    for (var j = 0; j < reveals.length; j++) revealObserver.observe(reveals[j]);
  }

  /* ── Parallax scene ─────────────────────────────────────────
     One rAF loop, one passive listener, transform only. The layers
     are position:fixed, so this never triggers layout. */
  var layers = [].slice.call(document.querySelectorAll("[data-parallax]"));

  if (layers.length && !reduced.matches) {
    var speeds = layers.map(function (el) {
      return parseFloat(el.getAttribute("data-parallax")) || 0;
    });
    var lastY = -1;
    var ticking = false;

    function paint() {
      ticking = false;
      var y = window.pageYOffset;
      if (y === lastY) return;
      lastY = y;
      for (var i = 0; i < layers.length; i++) {
        layers[i].style.transform =
          "translate3d(0," + (y * speeds[i]).toFixed(2) + "px,0)";
      }
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(paint);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    paint();
  }

  /* ── Pointer tilt ───────────────────────────────────────────
     Delegated per scene, so six cards cost one listener. Touch and
     reduced-motion users get nothing at all. */
  if (finePointer.matches && !reduced.matches) {
    var MAX = 5; // degrees — past ~6 it stops reading as depth and starts
    // reading as a novelty
    var scenes = document.querySelectorAll(".tilt-scene");

    Array.prototype.forEach.call(scenes, function (scene) {
      var active = null;
      var frame = null;
      var px = 0;
      var py = 0;

      function apply() {
        frame = null;
        if (!active) return;
        var r = active.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var cx = (px - r.left) / r.width - 0.5;
        var cy = (py - r.top) / r.height - 0.5;
        active.style.setProperty("--tilt-y", (cx * MAX * 2).toFixed(2) + "deg");
        active.style.setProperty("--tilt-x", (-cy * MAX * 2).toFixed(2) + "deg");
        active.style.setProperty("--tilt-lift", "-4px");
      }

      function clear(el) {
        if (!el) return;
        el.classList.remove("is-tilting");
        el.style.removeProperty("--tilt-x");
        el.style.removeProperty("--tilt-y");
        el.style.removeProperty("--tilt-lift");
      }

      scene.addEventListener(
        "pointermove",
        function (event) {
          if (event.pointerType !== "mouse") return;
          var card = event.target.closest(".tilt");
          if (card !== active) {
            clear(active);
            active = card;
            if (active) active.classList.add("is-tilting");
          }
          if (!active) return;
          px = event.clientX;
          py = event.clientY;
          if (!frame) frame = window.requestAnimationFrame(apply);
        },
        { passive: true }
      );

      scene.addEventListener("pointerleave", function () {
        clear(active);
        active = null;
      });
    });
  }

  /* ── Theme toggle ───────────────────────────────────────────
     The boot script in <head> has already applied any saved theme
     before first paint; this only wires the control and keeps
     aria-pressed and theme-color in sync. Light is the default:
     no attribute means light. */
  var themeBtn = document.getElementById("themeToggle");
  var THEME_KEY = "softgurl-theme";
  var META = { light: "#FFF7FB", dark: "#151020" };

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark"
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    var root = document.documentElement;
    if (theme === "dark") root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");

    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", META[theme]);
  }

  // Reconcile the control with whatever the boot script decided.
  applyTheme(currentTheme());

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        /* storage blocked — the theme still applies for this page view */
      }
    });
  }

  /* ── Mobile navigation ──────────────────────────────────── */
  var header = document.getElementById("siteHeader");
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("primary-nav");
  if (!header || !toggle || !nav) return;

  var desktop = window.matchMedia("(min-width: 1001px)");

  function isOpen() {
    return header.classList.contains("nav-open");
  }

  function setOpen(open) {
    header.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function close(returnFocus) {
    if (!isOpen()) return;
    setOpen(false);
    if (returnFocus) toggle.focus();
  }

  toggle.addEventListener("click", function () {
    var open = !isOpen();
    setOpen(open);
    if (open) {
      var first = nav.querySelector("a");
      if (first) first.focus();
    }
  });

  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) close(false);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") close(true);
  });

  document.addEventListener("click", function (event) {
    if (isOpen() && !header.contains(event.target)) close(false);
  });

  function syncViewport(event) {
    if (event.matches) close(false);
  }

  if (typeof desktop.addEventListener === "function") {
    desktop.addEventListener("change", syncViewport);
  } else if (typeof desktop.addListener === "function") {
    desktop.addListener(syncViewport); // Safari < 14
  }
})();
