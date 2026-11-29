/* GEOX Spatial Solution: verify.js
   Static Certificate Verification Engine backed by data/certificates.json.
   Supports form lookup, ?id=CODE query params, #CODE hashes, LinkedIn credential links,
   digital certificate preview, and Print / Save PDF. */
(function () {
  "use strict";

  var form = document.getElementById("verify-form");
  var input = document.getElementById("cert-id-input");
  var output = document.getElementById("verify-output");
  if (!form || !input || !output) return;

  var dbPromise = null;
  var BASE_VERIFY_URL = "https://geoxsolution.github.io/verify.html";

  var esc = function (val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  var normalizeId = function (raw) {
    return String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
  };

  var loadRegistry = function () {
    if (dbPromise) return dbPromise;
    dbPromise = fetch("data/certificates.json?ts=" + Date.now(), { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("Registry fetch failed");
        return res.json();
      });
    return dbPromise;
  };

  var buildLinkedInUrl = function (rec, verifyUrl) {
    var params = [
      "startTask=CERTIFICATION_NAME",
      "name=" + encodeURIComponent(rec.course || "GEOX Spatial Solution Course"),
      "organizationName=" + encodeURIComponent("GEOX Spatial Solution"),
      "certUrl=" + encodeURIComponent(verifyUrl),
      "certId=" + encodeURIComponent(rec.id || "")
    ];
    if (rec.issuedYear) params.push("issueYear=" + encodeURIComponent(rec.issuedYear));
    if (rec.issuedMonth) params.push("issueMonth=" + encodeURIComponent(rec.issuedMonth));
    return "https://www.linkedin.com/profile/add?" + params.join("&");
  };

  var renderNotFound = function (id) {
    output.innerHTML =
      '<div class="verify-result is-invalid">' +
        '<div style="display:flex;align-items:center;gap:0.5rem;font-weight:700;color:var(--danger);font-size:1.05rem;">' +
          '<i class="ph ph-x-circle" aria-hidden="true" style="font-size:1.4rem;"></i>' +
          '<span>Certificate Code “' + esc(id) + '” Not Found</span>' +
        '</div>' +
        '<p style="margin:0.65rem 0 0;font-size:0.875rem;color:var(--text-secondary);">' +
          'No credential matches that code. Certificate IDs follow the format <code>GEOX-2026-001</code> (or <code>GEOX-2026-DEMO</code> for testing).' +
        '</p>' +
        '<p style="margin:0.45rem 0 0;font-size:0.875rem;color:var(--text-secondary);">' +
          'Need help confirming a certificate? Contact us on <a href="https://wa.me/8801410178198" target="_blank" rel="noopener" style="color:var(--accent);font-weight:600;">WhatsApp (01410178198)</a>.' +
        '</p>' +
      '</div>';
  };

  var renderRecord = function (rec) {
    var statusText = String(rec.status || "Verified Credential");
    var lowerStatus = statusText.toLowerCase();
    var isRevoked = lowerStatus.indexOf("revoked") !== -1;
    var isSample = lowerStatus.indexOf("sample") !== -1;
    var verifyUrl = BASE_VERIFY_URL + "?id=" + encodeURIComponent(rec.id);
    var checkedOn = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    var hasRuhsc = (rec.partner || "").toUpperCase().indexOf("RUHSC") !== -1;

    var statusIcon = isRevoked ? "ph-warning-circle" : "ph-seal-check";
    var cardClass = isRevoked ? "verify-result is-revoked" : "verify-result is-valid";

    var metaFields = [
      ["Certificate Code", rec.id],
      ["Recipient Name", rec.name],
      ["Institution / Affiliation", rec.institution],
      ["Course / Program", rec.course],
      ["Batch", rec.batch],
      ["Duration", rec.duration],
      ["Final Project", rec.project],
      ["Standing / Grade", rec.grade],
      ["Issue Date", rec.issued],
      ["Partner Organization", rec.partner],
      ["Lead Instructor", rec.instructor]
    ];

    var metaHtml = "";
    metaFields.forEach(function (pair) {
      if (pair[1]) {
        metaHtml += '<div><span>' + esc(pair[0]) + '</span><strong>' + esc(pair[1]) + '</strong></div>';
      }
    });

    var skillsHtml = "";
    if (rec.skills && rec.skills.length) {
      skillsHtml = '<div class="cert-skills"><span class="cert-skills-label">Verified Skills Covered</span><div class="tag-row">';
      rec.skills.forEach(function (sk) {
        skillsHtml += '<span class="tag">' + esc(sk) + '</span>';
      });
      skillsHtml += '</div></div>';
    }

    var ruhscImgHtml = hasRuhsc
      ? '<img src="assets/images/partners/ruhsc.png" alt="Rajshahi University Higher Study Club" style="height:2.1rem;">'
      : "";

    var previewHtml = isRevoked ? "" : (
      '<div class="cert-preview">' +
        '<div class="cert-preview-head">' +
          '<div class="cert-preview-logos">' +
            '<img src="assets/logo/geox-logo.png" alt="GEOX Spatial Solution">' +
            ruhscImgHtml +
          '</div>' +
          '<span class="tag" style="background:#fff;font-family:var(--font-mono);font-weight:600;">' + esc(rec.id) + '</span>' +
        '</div>' +
        '<div class="cert-preview-eyebrow">Certificate of Completion</div>' +
        '<p class="cert-preview-presented">This credential verifies that</p>' +
        '<h2 class="cert-preview-name">' + esc(rec.name) + '</h2>' +
        (rec.institution ? '<p class="cert-preview-inst">' + esc(rec.institution) + '</p>' : '') +
        '<p class="cert-preview-course">has successfully completed ' + esc(rec.course) + '</p>' +
        '<p class="cert-preview-sub">' +
          (rec.batch ? esc(rec.batch) : '') +
          (rec.batch && rec.duration ? ' · ' : '') +
          (rec.duration ? esc(rec.duration) : '') +
          (rec.project ? '<br><strong>Capstone Project:</strong> ' + esc(rec.project) : '') +
        '</p>' +
        '<div class="cert-preview-foot">' +
          '<div><span>Lead Instructor</span><strong>' + esc(rec.instructor || "Md. Yeamun Hasan Soumick") + '</strong></div>' +
          (rec.issued ? '<div><span>Issued</span><strong>' + esc(rec.issued) + '</strong></div>' : '') +
          '<div><span>Verification Status</span><strong style="color:var(--green);">' + esc(statusText) + '</strong></div>' +
        '</div>' +
      '</div>'
    );

    var waText = encodeURIComponent(
      "Verified GEOX Spatial Solution Certificate (" + rec.id + ") — " + rec.name + " · " + rec.course + ": " + verifyUrl
    );

    var actionsHtml =
      '<div class="verify-actions">' +
        (!isRevoked ? '<a href="' + esc(buildLinkedInUrl(rec, verifyUrl)) + '" target="_blank" rel="noopener" class="btn btn-sm btn-primary"><i class="ph ph-linkedin-logo" aria-hidden="true"></i>Add to LinkedIn</a>' : '') +
        (!isRevoked ? '<button type="button" class="btn btn-sm btn-outline" id="cert-print-btn"><i class="ph ph-printer" aria-hidden="true"></i>Print / Save PDF</button>' : '') +
        '<button type="button" class="btn btn-sm btn-ghost" id="cert-copy-btn"><i class="ph ph-link" aria-hidden="true"></i><span>Copy Verification Link</span></button>' +
        '<a href="https://wa.me/?text=' + waText + '" target="_blank" rel="noopener" class="btn btn-sm btn-whatsapp"><i class="ph ph-whatsapp-logo" aria-hidden="true"></i>Share on WhatsApp</a>' +
      '</div>';

    output.innerHTML =
      '<div class="' + cardClass + '">' +
        '<div class="cert-status-bar">' +
          '<div class="cert-status-title">' +
            '<i class="ph ' + statusIcon + '" aria-hidden="true" style="font-size:1.45rem;"></i>' +
            '<span>' + esc(statusText) + '</span>' +
            (isSample ? '<span class="badge badge-soon" style="margin:0;"><span class="badge-dot"></span>Demo Record</span>' : '') +
          '</div>' +
          '<div class="cert-status-meta">' +
            '<span>Checked: ' + esc(checkedOn) + '</span>' +
            '<span class="tag" style="background:#fff;font-family:var(--font-mono);">' + esc(rec.id) + '</span>' +
          '</div>' +
        '</div>' +
        previewHtml +
        '<div class="verify-meta-grid">' + metaHtml + '</div>' +
        skillsHtml +
        actionsHtml +
      '</div>';

    var printBtn = document.getElementById("cert-print-btn");
    if (printBtn) {
      printBtn.addEventListener("click", function () { window.print(); });
    }

    var copyBtn = document.getElementById("cert-copy-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var done = function () {
          copyBtn.innerHTML = '<i class="ph ph-check" aria-hidden="true"></i><span>Link Copied!</span>';
          setTimeout(function () {
            copyBtn.innerHTML = '<i class="ph ph-link" aria-hidden="true"></i><span>Copy Verification Link</span>';
          }, 2000);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(verifyUrl).then(done, done);
        } else {
          var ta = document.createElement("textarea");
          ta.value = verifyUrl;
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
    }

    document.title = rec.name + " — Verified Certificate | GEOX Spatial Solution";
  };

  var lookup = function (rawId) {
    var code = normalizeId(rawId);
    if (!code) {
      output.innerHTML = "";
      return;
    }
    input.value = code;
    output.innerHTML = '<div class="verify-result"><p style="margin:0;color:var(--text-secondary);">Checking certificate registry…</p></div>';

    loadRegistry()
      .then(function (db) {
        var rec = db[code];
        if (rec) renderRecord(rec);
        else renderNotFound(code);

        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, "", "?id=" + encodeURIComponent(code));
        }
      })
      .catch(function () {
        output.innerHTML =
          '<div class="verify-result is-invalid">' +
            '<p style="margin:0;">Unable to load certificate registry right now. Please refresh or contact us on WhatsApp: 01410178198.</p>' +
          '</div>';
      });
  };

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    lookup(input.value);
  });

  document.querySelectorAll("[data-sample-id]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-sample-id");
      input.value = id;
      lookup(id);
    });
  });

  var params = new URLSearchParams(window.location.search);
  var initialId = params.get("id") || (window.location.hash ? window.location.hash.slice(1) : "");
  if (initialId) {
    lookup(initialId);
  }
})();
