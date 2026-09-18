/* GeoX Spatial Solution — components.js
   The Data-page Leaflet map. */
(function () {
  "use strict";

  /* ---- Data Repository map ----
     Loaded only on data.html, only if Leaflet is present.
     Uses OpenStreetMap tiles and a handful of category markers over
     Bangladesh as a visual index — not a claim of dataset coverage. */
  var mapEl = document.querySelector("#geox-data-map");
  if (mapEl && window.L) {
    var map = L.map(mapEl, {
      scrollWheelZoom: false,
      attributionControl: true,
    }).setView([23.685, 90.3563], 6.4);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    var accent = "#4fa3d1";
    var markerIcon = L.divIcon({
      className: "geox-map-marker",
      html: '<span style="display:block;width:14px;height:14px;border-radius:50%;background:' + accent + ';box-shadow:0 0 0 4px rgba(79,163,209,0.25);"></span>',
      iconSize: [14, 14],
    });

    var points = [
      { lat: 23.81, lng: 90.41, label: "Bangladesh GIS Data" },
      { lat: 22.36, lng: 91.8, label: "Flood & Environmental Data" },
      { lat: 24.9, lng: 91.87, label: "Remote Sensing Data" },
      { lat: 21.44, lng: 92.0, label: "Research Datasets" },
    ];

    points.forEach(function (p) {
      L.marker([p.lat, p.lng], { icon: markerIcon }).addTo(map).bindPopup(p.label);
    });
  }
})();
