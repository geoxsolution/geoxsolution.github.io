/* GeoX Spatial Solution: navigation.js
   Floating header state and the full height mobile menu.
   The mobile panel is built from the desktop nav so links live in one place. */
(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");
  var cta = document.querySelector(".nav-shell > .nav-cta");

  /* Scrolled state, throttled through requestAnimationFrame */
  var ticking = false;
  function updateHeader() {
    ticking = false;
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(updateHeader); }
  }, { passive: true });
  updateHeader();

  if (!toggle || !nav) return;

  /* Build the mobile panel */
  var panel = document.createElement("div");
  panel.className = "mobile-menu";
  panel.id = "mobile-menu";
  panel.setAttribute("aria-label", "Site menu");
  panel.setAttribute("hidden", "");

  var list = document.createElement("ul");
  var STEP = 60, MAX = 400;
  var links = nav.querySelectorAll("a");
  links.forEach(function (a, i) {
    var li = document.createElement("li");
    var link = document.createElement("a");
    link.href = a.getAttribute("href");
    link.className = "menu-link" + (a.classList.contains("is-active") ? " is-active" : "");
    if (a.classList.contains("is-active")) link.setAttribute("aria-current", "page");
    link.innerHTML = "<span>" + a.textContent + "</span><i class=\"ph ph-arrow-right\" aria-hidden=\"true\"></i>";
    li.style.transitionDelay = Math.min(i * STEP, MAX) + "ms";
    li.appendChild(link);
    list.appendChild(li);
  });
  panel.appendChild(list);

  if (cta) {
    var ctaWrap = document.createElement("div");
    ctaWrap.className = "mobile-menu-cta";
    ctaWrap.style.transitionDelay = Math.min(links.length * STEP, MAX) + "ms";
    var ctaLink = cta.cloneNode(true);
    ctaLink.classList.remove("nav-cta", "btn-sm");
    ctaLink.classList.add("btn-block", "btn-lg");
    ctaWrap.appendChild(ctaLink);
    panel.appendChild(ctaWrap);
  }
  document.body.appendChild(panel);
  toggle.setAttribute("aria-controls", "mobile-menu");

  var hideTimer;
  function openMenu() {
    clearTimeout(hideTimer);
    panel.removeAttribute("hidden");
    // next frame so the entrance transition runs
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { panel.classList.add("is-open"); });
    });
    toggle.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    document.body.classList.add("menu-open");
  }
  function closeMenu() {
    if (!panel.classList.contains("is-open")) return;
    panel.classList.remove("is-open");
    toggle.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("menu-open");
    hideTimer = setTimeout(function () { panel.setAttribute("hidden", ""); }, 300);
  }

  toggle.addEventListener("click", function () {
    if (panel.classList.contains("is-open")) closeMenu(); else openMenu();
  });
  panel.addEventListener("click", function (e) {
    if (e.target.closest("a")) closeMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("is-open")) { closeMenu(); toggle.focus(); }
  });
  window.matchMedia("(min-width: 961px)").addEventListener("change", function (mq) {
    if (mq.matches) closeMenu();
  });
})();
