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

  /* ── Collapsible copy (mobile only) ─────────────────────────
     Long lists and card grids get a "show more" toggle on small
     screens only. Two rules keep it from becoming fiddly:
       1. it never runs above the phone breakpoint, and
       2. it never appears unless it actually hides 2+ things.
     Content stays in the DOM either way, so nothing is lost without
     JS and search engines still index all of it. */
  var collapseMQ = window.matchMedia("(max-width: 700px)");
  var collapsibles = document.querySelectorAll("[data-collapse]");
  var collapseSeq = 0;

  function realChildren(box) {
    return Array.prototype.filter.call(box.children, function (el) {
      return !el.classList.contains("collapse-toggle");
    });
  }

  function renderCollapse(box) {
    var items = realChildren(box);
    var show = parseInt(box.getAttribute("data-collapse-show"), 10) || 3;
    var buried = items.length - show;
    var btn = box.collapseBtn;
    var expanded = box.getAttribute("data-expanded") === "true";

    // Desktop, or too little hidden to be worth a tap: show everything.
    if (!collapseMQ.matches || buried < 2) {
      items.forEach(function (el) {
        el.classList.remove("is-collapsed-item");
      });
      if (btn) btn.hidden = true;
      return;
    }

    if (!btn) {
      if (!box.id) box.id = "collapse-" + ++collapseSeq;
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "collapse-toggle";
      btn.setAttribute("aria-controls", box.id);
      btn.addEventListener("click", function () {
        var next = box.getAttribute("data-expanded") !== "true";
        box.setAttribute("data-expanded", next ? "true" : "false");
        renderCollapse(box);
        if (!next) {
          // Collapsing out from under the keyboard would strand focus.
          btn.focus();
        }
      });
      box.parentNode.insertBefore(btn, box.nextSibling);
      box.collapseBtn = btn;
    }

    btn.hidden = false;
    btn.setAttribute("aria-expanded", expanded ? "true" : "false");

    var tpl = expanded
      ? box.getAttribute("data-collapse-label-less") || "Show less"
      : box.getAttribute("data-collapse-label") || "Show {n} more";
    btn.textContent = tpl
      .replace("{n}", buried)
      .replace("{total}", items.length);

    items.forEach(function (el, i) {
      el.classList.toggle("is-collapsed-item", !expanded && i >= show);
    });
  }

  if (collapsibles.length) {
    Array.prototype.forEach.call(collapsibles, function (box) {
      box.setAttribute("data-expanded", "false");
      renderCollapse(box);
    });

    var onBreakpoint = function () {
      Array.prototype.forEach.call(collapsibles, renderCollapse);
    };
    if (typeof collapseMQ.addEventListener === "function") {
      collapseMQ.addEventListener("change", onBreakpoint);
    } else if (typeof collapseMQ.addListener === "function") {
      collapseMQ.addListener(onBreakpoint); // Safari < 14
    }
  }

  /* ── Order form ─────────────────────────────────────────────
     Posts to Web3Forms. Without JS the form still submits as a normal
     HTML POST and the browser enforces `required`, so this layer only
     adds inline errors and an in-page result. */
  var form = document.getElementById("orderForm");

  if (form) {
    var KEY_PLACEHOLDER = "PASTE-YOUR-WEB3FORMS-ACCESS-KEY-HERE";
    var statusEl = document.getElementById("orderStatus");
    var submitBtn = document.getElementById("orderSubmit");
    var keyEl = document.getElementById("accessKey");
    var WA_LINK =
      '<a href="https://wa.me/2348109118487" target="_blank" rel="noopener noreferrer">order on WhatsApp</a>';

    // We validate ourselves from here, so turn off the native bubbles.
    form.setAttribute("novalidate", "");

    function setStatus(state, html) {
      statusEl.hidden = false;
      statusEl.setAttribute("data-state", state);
      statusEl.innerHTML = html;
    }

    function fieldError(input, show) {
      var id = input.getAttribute("aria-describedby");
      var msg = id ? document.getElementById(id) : null;
      if (msg) msg.hidden = !show;
      if (show) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }

    function validate() {
      var bad = [];
      var required = form.querySelectorAll("[required]");
      Array.prototype.forEach.call(required, function (input) {
        var value = (input.value || "").trim();
        var ok = value !== "";
        if (ok && input.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
        // Nigerian numbers arrive in many shapes; just insist on enough digits.
        if (ok && input.type === "tel") ok = (value.match(/\d/g) || []).length >= 7;
        fieldError(input, !ok);
        if (!ok) bad.push(input);
      });
      return bad;
    }

    // Clear a field's error as soon as the person fixes it.
    form.addEventListener("input", function (event) {
      if (event.target.getAttribute("aria-invalid") === "true") {
        fieldError(event.target, false);
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var bad = validate();
      if (bad.length) {
        setStatus("error", "Please check the highlighted fields and try again.");
        bad[0].focus();
        return;
      }

      if (!keyEl || keyEl.value === KEY_PLACEHOLDER || !keyEl.value) {
        // Better a clear redirect than an order that vanishes.
        setStatus(
          "error",
          "Online ordering isn't switched on yet — please " + WA_LINK +
            " and we'll sort you out right away."
        );
        return;
      }

      submitBtn.setAttribute("aria-busy", "true");
      submitBtn.disabled = true;
      setStatus("pending", "Sending your order…");

      var payload = {};
      new FormData(form).forEach(function (value, key) {
        payload[key] = value;
      });

      fetch(form.action, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().catch(function () {
            return { success: res.ok };
          });
        })
        .then(function (data) {
          if (!data.success) throw new Error(data.message || "Failed");
          form.reset();
          setStatus(
            "success",
            "Thank you — your order is in. We'll confirm the total and your delivery shortly."
          );
        })
        .catch(function () {
          setStatus(
            "error",
            "That didn't send — please check your connection and try again, or " +
              WA_LINK + "."
          );
        })
        .then(function () {
          submitBtn.removeAttribute("aria-busy");
          submitBtn.disabled = false;
        });
    });

    /* Pre-select the box or plan the visitor actually clicked. */
    var boxField = document.getElementById("f-box");
    var monthly = document.getElementById("f-monthly");

    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-box], [data-plan]");
      if (!trigger) return;
      var box = trigger.getAttribute("data-box");
      if (box && boxField) {
        boxField.value = box;
        fieldError(boxField, false);
      }
      if (trigger.getAttribute("data-plan") && monthly) monthly.checked = true;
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
