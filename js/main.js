/* GEOX Spatial Solution: main.js
   Scroll reveals, tagline word reveal, code tabs, partner logo line, back to top, footer year.
   Every scroll handler is throttled through requestAnimationFrame. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Section reveals (once, never replayed) ----------
     Content is visible by default. Only when motion is allowed and the
     observer exists does the page opt in to hiding sections until they
     scroll into view, so a script failure never hides content. */
  var revealEls = document.querySelectorAll(".reveal");
  if (!reduceMotion && "IntersectionObserver" in window && revealEls.length) {
    document.documentElement.classList.add("reveal-ready");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -24px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Tagline: words light up one at a time ---------- */
  var tagline = document.querySelector("[data-word-reveal]");
  if (tagline) {
    // Wrap each word, keeping any inline elements (like the accent span)
    var wrapWords = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement("span");
            s.className = "w";
            s.textContent = part;
            frag.appendChild(s);
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== "BR") {
          wrapWords(child);
        }
      });
    };
    wrapWords(tagline);
    var words = tagline.querySelectorAll(".w");

    if (reduceMotion) {
      words.forEach(function (w) { w.classList.add("is-lit"); });
    } else {
      var pending = false;
      var lit = 0;
      var updateWords = function () {
        pending = false;
        // Progress runs from the block's top crossing 85% of the viewport
        // to its bottom crossing 50%, and lights words in reading order.
        var rect = tagline.getBoundingClientRect();
        var vh = window.innerHeight;
        var startY = vh * 0.85, endY = vh * 0.5;
        var total = (startY - endY) + rect.height;
        var p = Math.max(0, Math.min(1, (startY - rect.top) / total));
        var count = Math.round(p * words.length);
        for (var i = 0; i < words.length; i++) {
          words[i].classList.toggle("is-lit", i < count);
        }
        lit = count;
        if (lit === words.length) {
          // all lit: stop listening so it never replays
          window.removeEventListener("scroll", onScroll);
        }
      };
      var onScroll = function () {
        if (!pending) { pending = true; window.requestAnimationFrame(updateWords); }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      updateWords();
    }
  }

  /* ---------- Code window tabs (ArcPy / PyQGIS / AI prompt) ---------- */
  document.querySelectorAll("[data-tabs]").forEach(function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") next = tabs[0];
        if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  });

  /* ---------- Partner logos: one continuous line ----------
     The list holds only the real partners. Here it is repeated until one set
     is wider than the visible strip, then the whole set is copied once more,
     so moving the track by exactly half loops without a gap. Copies are hidden
     from screen readers. Under reduced motion the static row is kept. */
  document.querySelectorAll("[data-marquee]").forEach(function (box) {
    var track = box.querySelector(".partner-track");
    var toggle = box.parentElement.querySelector(".marquee-toggle");  // stays hidden unless the line scrolls
    if (!track || reduceMotion) return;
    var originals = Array.prototype.slice.call(track.children);
    // One or two partners: show them once, still. The scrolling line starts
    // when there are enough different logos that nothing has to be repeated
    // to fill the strip.
    if (originals.length < 3) return;

    var copyOf = function (li) {
      var c = li.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      c.querySelectorAll("img").forEach(function (img) { img.alt = ""; img.loading = "eager"; });
      return c;
    };

    var build = function () {
      track.textContent = "";
      originals.forEach(function (li) { track.appendChild(li); });
      box.classList.add("marquee-ready");                 // single line, so widths can be measured
      var guard = 0;
      while (track.scrollWidth < box.clientWidth && guard < 60) {
        originals.forEach(function (li) { track.appendChild(copyOf(li)); });
        guard++;
      }
      Array.prototype.slice.call(track.children).forEach(function (li) { track.appendChild(copyOf(li)); });
      var setWidth = track.scrollWidth / 2;
      track.style.setProperty("--marquee-duration", Math.max(18, setWidth / 40) + "s");   // about 40px per second
    };
    build();

    var lastWidth = box.clientWidth, resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (Math.abs(box.clientWidth - lastWidth) > 40) { lastWidth = box.clientWidth; build(); }
      }, 200);
    });

    if (toggle) {
      toggle.hidden = false;
      toggle.addEventListener("click", function () {
        var paused = box.classList.toggle("is-paused");
        toggle.setAttribute("aria-pressed", paused ? "true" : "false");
        toggle.querySelector("span").textContent = paused ? "Play logos" : "Pause logos";
        toggle.querySelector(".ph").className = "ph " + (paused ? "ph-play" : "ph-pause");
      });
    }
  });

  /* ---------- Back to top ---------- */
  var backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    var btPending = false;
    var updateBT = function () {
      btPending = false;
      backToTop.classList.toggle("is-visible", window.scrollY > 600);
    };
    window.addEventListener("scroll", function () {
      if (!btPending) { btPending = true; window.requestAnimationFrame(updateBT); }
    }, { passive: true });
    backToTop.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      var main = document.getElementById("main-content");
      if (main) { main.setAttribute("tabindex", "-1"); main.focus({ preventScroll: true }); }
    });
  }

  /* ---------- Floating WhatsApp button (follows scrolling on every page) ---------- */
  if (!document.querySelector(".whatsapp-float")) {
    var waFloat = document.createElement("a");
    waFloat.href = "https://wa.me/8801410178198";
    waFloat.target = "_blank";
    waFloat.rel = "noopener";
    waFloat.className = "whatsapp-float";
    waFloat.setAttribute("aria-label", "WhatsApp us");
    waFloat.innerHTML = '<i class="ph ph-whatsapp-logo" aria-hidden="true"></i><span>WhatsApp us</span>';
    document.body.appendChild(waFloat);
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-current-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
