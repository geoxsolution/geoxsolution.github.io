/* GeoX Spatial Solution — filters.js
   Generic category filter used on Projects, Blog, Data and Courses pages.
   Markup contract:
     <button class="filter-btn" data-filter="flood">Flood</button>
     <article class="media-card" data-category="flood gis">...</article> */
(function () {
  "use strict";

  document.querySelectorAll("[data-filter-group]").forEach(function (group) {
    var buttons = group.querySelectorAll(".filter-btn");
    var targetSelector = group.getAttribute("data-filter-group");
    var items = document.querySelectorAll(targetSelector);

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");

        var filter = btn.getAttribute("data-filter");
        items.forEach(function (item) {
          var cats = (item.getAttribute("data-category") || "").split(" ");
          var show = filter === "all" || cats.indexOf(filter) !== -1;
          item.style.display = show ? "" : "none";
        });
      });
    });
  });
})();
