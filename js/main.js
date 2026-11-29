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

  /* ---------- Live countdown timers ---------- */
  document.querySelectorAll("[data-countdown]").forEach(function (box) {
    var primaryMs = Date.parse(box.getAttribute("data-countdown"));
    var fallbackAttr = box.getAttribute("data-countdown-fallback");
    var fallbackMs = fallbackAttr ? Date.parse(fallbackAttr) : NaN;
    var fallbackLabel = box.getAttribute("data-countdown-fallback-label");
    var endedText = box.getAttribute("data-countdown-ended") || "Ended";
    var labelEl = box.querySelector("[data-cd-label]");
    var gridEl = box.querySelector(".countdown-grid");
    var daysEl = box.querySelector("[data-cd-days]");
    var hoursEl = box.querySelector("[data-cd-hours]");
    var minsEl = box.querySelector("[data-cd-mins]");
    var secsEl = box.querySelector("[data-cd-secs]");
    if (isNaN(primaryMs) || !daysEl || !hoursEl || !minsEl || !secsEl) return;

    var pad2 = function (n) { return n < 10 ? "0" + n : String(n); };
    var switched = false;
    var timerId = null;

    var tick = function () {
      var now = Date.now();
      var target = primaryMs;
      if (now >= primaryMs && !isNaN(fallbackMs)) {
        target = fallbackMs;
        if (!switched) {
          switched = true;
          if (labelEl && fallbackLabel) labelEl.textContent = fallbackLabel;
        }
      }
      var diff = target - now;
      if (diff <= 0) {
        if (gridEl) gridEl.style.display = "none";
        if (labelEl) {
          labelEl.textContent = endedText;
          labelEl.classList.add("countdown-ended");
        }
        if (timerId) clearInterval(timerId);
        return;
      }
      var totalSec = Math.floor(diff / 1000);
      var days = Math.floor(totalSec / 86400);
      var hours = Math.floor((totalSec % 86400) / 3600);
      var mins = Math.floor((totalSec % 3600) / 60);
      var secs = totalSec % 60;
      daysEl.textContent = pad2(days);
      hoursEl.textContent = pad2(hours);
      minsEl.textContent = pad2(mins);
      secsEl.textContent = pad2(secs);
    };

    tick();
    timerId = setInterval(tick, 1000);
  });

  /* ---------- One-tap clipboard copy ---------- */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    var origHtml = btn.innerHTML;
    var timer = null;
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy") || "";
      var copiedLabel = btn.getAttribute("data-copied-label") || "Copied!";
      var done = function () {
        btn.classList.add("is-copied");
        btn.innerHTML = '<i class="ph ph-check" aria-hidden="true"></i><span>' + copiedLabel + "</span>";
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () {
          btn.classList.remove("is-copied");
          btn.innerHTML = origHtml;
        }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); } catch (e) {}
          document.body.removeChild(ta);
          done();
        });
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
  });

  /* ---------- Expand/Collapse all curriculum days ---------- */
  document.querySelectorAll("[data-accordion-toggle]").forEach(function (btn) {
    var selector = btn.getAttribute("data-accordion-toggle");
    var items = Array.prototype.slice.call(document.querySelectorAll(selector));
    if (!items.length) return;
    var syncLabel = function () {
      var allOpen = items.every(function (d) { return d.open; });
      btn.textContent = allOpen ? "Collapse all days" : "Expand all days";
      btn.setAttribute("aria-expanded", allOpen ? "true" : "false");
    };
    syncLabel();
    btn.addEventListener("click", function () {
      var anyClosed = items.some(function (d) { return !d.open; });
      items.forEach(function (d, idx) { d.open = anyClosed ? true : idx === 0; });
      syncLabel();
    });
    items.forEach(function (d) {
      d.addEventListener("toggle", syncLabel);
    });
  });

  /* ---------- Courses section filter ---------- */
  document.querySelectorAll("[data-course-filter]").forEach(function (bar) {
    var buttons = Array.prototype.slice.call(bar.querySelectorAll(".filter-btn"));
    var groups = Array.prototype.slice.call(document.querySelectorAll("[data-course-group]"));
    var dividers = Array.prototype.slice.call(document.querySelectorAll("[data-course-divider]"));
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-filter") || "all";
        buttons.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        groups.forEach(function (el) {
          var tokens = (el.getAttribute("data-course-group") || "").split(/\s+/);
          var show = filter === "all" || tokens.indexOf(filter) !== -1;
          el.style.display = show ? "" : "none";
        });
        dividers.forEach(function (div) {
          div.style.display = filter === "all" ? "" : "none";
        });
      });
    });
  });

  /* ---------- Lightweight YouTube playlist preview modal ---------- */
  var ytTriggers = document.querySelectorAll("[data-yt-preview]");
  if (ytTriggers.length) {
    var ytModal = null;
    var ytFrame = null;
    var ytTitleEl = null;
    var ytCloseBtn = null;
    var lastTrigger = null;

    var closeYtModal = function () {
      if (!ytModal) return;
      ytModal.classList.remove("is-open");
      ytModal.setAttribute("aria-hidden", "true");
      if (ytFrame) ytFrame.src = "";
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
    };

    var ensureYtModal = function () {
      if (ytModal) return;
      ytModal = document.createElement("div");
      ytModal.id = "yt-preview-modal";
      ytModal.className = "yt-modal";
      ytModal.setAttribute("role", "dialog");
      ytModal.setAttribute("aria-modal", "true");
      ytModal.setAttribute("aria-hidden", "true");
      ytModal.setAttribute("aria-labelledby", "yt-modal-title");
      ytModal.innerHTML =
        '<div class="yt-modal-dialog">' +
          '<div class="yt-modal-head">' +
            '<h3 id="yt-modal-title">Course Preview</h3>' +
            '<button type="button" class="yt-modal-close" aria-label="Close video preview"><i class="ph ph-x" aria-hidden="true"></i></button>' +
          '</div>' +
          '<div class="yt-modal-frame"><iframe allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen title="Course video preview"></iframe></div>' +
        '</div>';
      document.body.appendChild(ytModal);
      ytFrame = ytModal.querySelector("iframe");
      ytTitleEl = ytModal.querySelector("#yt-modal-title");
      ytCloseBtn = ytModal.querySelector(".yt-modal-close");
      ytCloseBtn.addEventListener("click", closeYtModal);
      ytModal.addEventListener("click", function (e) {
        if (e.target === ytModal) closeYtModal();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && ytModal.classList.contains("is-open")) closeYtModal();
      });
    };

    ytTriggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        ensureYtModal();
        lastTrigger = trigger;
        var listId = trigger.getAttribute("data-yt-preview");
        var title = trigger.getAttribute("data-yt-title") || "Course Preview";
        ytTitleEl.textContent = title;
        ytFrame.src = "https://www.youtube-nocookie.com/embed/videoseries?list=" + encodeURIComponent(listId) + "&autoplay=1";
        ytModal.classList.add("is-open");
        ytModal.setAttribute("aria-hidden", "false");
        ytCloseBtn.focus();
      });
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-current-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
