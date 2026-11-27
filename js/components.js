/* GEOX Spatial Solution: components.js
   The Data page Leaflet map. */
(function () {
  "use strict";

  /* ---- Data Repository map ----
     Loaded only on data.html, only if Leaflet is present.
     Uses OpenStreetMap tiles (ODbL, attribution shown) framed on
     Bangladesh. It is a base map only, not a claim of dataset coverage. */
  var mapEl = document.querySelector("#geox-data-map");
  if (mapEl && window.L) {
    var mapFrame = mapEl.closest(".map-frame");
    var isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

    var map = L.map(mapEl, {
      scrollWheelZoom: false,
      dragging: !isTouch,
      tap: !isTouch,
      attributionControl: true,
    }).setView([23.685, 90.3563], 6.4);

    /* On touch devices, a single-finger drag on an active map steals the
       page-scroll gesture. Keep the map inert until the user explicitly
       taps to activate it. */
    if (isTouch && mapFrame) {
      var hint = mapFrame.querySelector(".map-touch-hint");
      var activate = function () {
        map.dragging.enable();
        if (map.tap) map.tap.enable();
        mapFrame.classList.add("is-active");
      };
      if (hint) hint.addEventListener("click", activate);
      else mapEl.addEventListener("touchstart", activate, { once: true, passive: true });
    }

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    /* No markers yet: pins are added only for datasets that are actually
       published, with their real footprint (see the UX spec, section 06). */
  }
})();
