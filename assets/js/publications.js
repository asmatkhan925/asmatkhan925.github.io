(function () {
  "use strict";

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderPublicationCard(pub, index) {
    var idPrefix = "pub-" + (pub.id ? String(pub.id).replace(/[^a-zA-Z0-9_-]/g, "") : index);
    var authorsText = Array.isArray(pub.authors) ? pub.authors.join(", ") : (pub.authors || "");
    var topics = Array.isArray(pub.topics) ? pub.topics : [];
    var actionButtons = [];

    if (pub.abstract) {
      actionButtons.push(
        '<button type="button" class="btn btn-secondary" data-toggle-panel="' + idPrefix + '-abstract" aria-expanded="false" aria-controls="' + idPrefix + '-abstract">Abstract</button>'
      );
    }
    if (pub.paperUrl) {
      actionButtons.push('<a class="btn btn-secondary" href="' + escapeHtml(pub.paperUrl) + '" target="_blank" rel="noopener noreferrer">Paper</a>');
    }
    if (pub.doi) {
      var doiHref = pub.doi.indexOf("http") === 0 ? pub.doi : "https://doi.org/" + pub.doi;
      actionButtons.push('<a class="btn btn-secondary" href="' + escapeHtml(doiHref) + '" target="_blank" rel="noopener noreferrer">DOI</a>');
    }
    if (pub.codeUrl) {
      actionButtons.push('<a class="btn btn-secondary" href="' + escapeHtml(pub.codeUrl) + '" target="_blank" rel="noopener noreferrer">Code</a>');
    }
    if (pub.bibtex) {
      actionButtons.push(
        '<button type="button" class="btn btn-secondary" data-toggle-panel="' + idPrefix + '-bibtex" aria-expanded="false" aria-controls="' + idPrefix + '-bibtex">BibTeX</button>' +
        '<button type="button" class="btn btn-ghost" data-copy-bibtex="' + idPrefix + '-bibtex-code">Copy BibTeX</button>'
      );
    }

    return (
      '<article class="card pub-item">' +
        '<div class="pub-meta">' +
          (pub.year ? '<span class="tag tag-teal">' + escapeHtml(pub.year) + '</span>' : "") +
          (pub.type ? '<span class="tag">' + escapeHtml(pub.type) + '</span>' : "") +
          (pub.venue ? '<span>' + escapeHtml(pub.venue) + '</span>' : "") +
        '</div>' +
        '<h3>' + escapeHtml(pub.title) + '</h3>' +
        (authorsText ? '<p class="pub-authors">' + escapeHtml(authorsText) + '</p>' : "") +
        (topics.length ? '<div class="pub-meta">' + topics.map(function (t) { return '<span class="tag">' + escapeHtml(t) + '</span>'; }).join("") + '</div>' : "") +
        (actionButtons.length ? '<div class="pub-actions">' + actionButtons.join("") + '</div>' : "") +
        (pub.abstract ? '<div id="' + idPrefix + '-abstract" class="pub-panel" hidden><p>' + escapeHtml(pub.abstract) + '</p></div>' : "") +
        (pub.bibtex ? '<div id="' + idPrefix + '-bibtex" class="pub-panel" hidden><pre id="' + idPrefix + '-bibtex-code">' + escapeHtml(pub.bibtex) + '</pre></div>' : "") +
      '</article>'
    );
  }

  function bindCardInteractions(container) {
    container.addEventListener("click", function (event) {
      var toggleBtn = event.target.closest("[data-toggle-panel]");
      if (toggleBtn) {
        var panelId = toggleBtn.getAttribute("data-toggle-panel");
        var panel = document.getElementById(panelId);
        if (panel) {
          var isHidden = panel.hasAttribute("hidden");
          if (isHidden) {
            panel.removeAttribute("hidden");
          } else {
            panel.setAttribute("hidden", "");
          }
          toggleBtn.setAttribute("aria-expanded", String(isHidden));
        }
        return;
      }

      var copyBtn = event.target.closest("[data-copy-bibtex]");
      if (copyBtn) {
        var codeId = copyBtn.getAttribute("data-copy-bibtex");
        var codeEl = document.getElementById(codeId);
        if (!codeEl) return;
        var text = codeEl.textContent || "";
        var originalLabel = copyBtn.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            copyBtn.textContent = "Copied!";
            setTimeout(function () { copyBtn.textContent = originalLabel; }, 1800);
          }).catch(function () {
            copyBtn.textContent = "Select BibTeX to copy";
          });
        }
      }
    });
  }

  function initSelectedPublications(publications) {
    var container = document.querySelector("[data-selected-publications]");
    if (!container || !publications.length) return;
    var featured = publications.filter(function (p) { return p.featured; });
    var toShow = featured.length ? featured : publications.slice(0, 5);
    container.innerHTML = '<div class="pub-list">' + toShow.map(renderPublicationCard).join("") + '</div>';
    bindCardInteractions(container);
  }

  function initPublicationsPage(publications) {
    var app = document.querySelector("[data-publications-app]");
    if (!app) return;

    var searchInput = app.querySelector("[data-pub-search]");
    var yearSelect = app.querySelector("[data-pub-year]");
    var typeSelect = app.querySelector("[data-pub-type]");
    var topicSelect = app.querySelector("[data-pub-topic]");
    var sortSelect = app.querySelector("[data-pub-sort]");
    var resetBtn = app.querySelector("[data-pub-reset]");
    var countEl = app.querySelector("[data-pub-count]");
    var listEl = app.querySelector("[data-pub-list]");

    var years = Array.from(new Set(publications.map(function (p) { return p.year; }).filter(Boolean))).sort(function (a, b) { return b - a; });
    var topics = Array.from(new Set(publications.reduce(function (acc, p) {
      return acc.concat(Array.isArray(p.topics) ? p.topics : []);
    }, []))).sort();

    years.forEach(function (yr) {
      var opt = document.createElement("option");
      opt.value = String(yr);
      opt.textContent = String(yr);
      yearSelect.appendChild(opt);
    });

    topics.forEach(function (topic) {
      var opt = document.createElement("option");
      opt.value = topic;
      opt.textContent = topic;
      topicSelect.appendChild(opt);
    });

    function updateList() {
      var query = (searchInput.value || "").trim().toLowerCase();
      var yearVal = yearSelect.value;
      var typeVal = typeSelect.value;
      var topicVal = topicSelect.value;
      var sortVal = sortSelect.value;

      var filtered = publications.filter(function (pub) {
        if (yearVal !== "all" && String(pub.year) !== yearVal) return false;
        if (typeVal !== "all" && String(pub.type || "").toLowerCase() !== typeVal) return false;
        if (topicVal !== "all") {
          var pubTopics = Array.isArray(pub.topics) ? pub.topics : [];
          if (pubTopics.indexOf(topicVal) === -1) return false;
        }
        if (query) {
          var haystack = [
            pub.title,
            Array.isArray(pub.authors) ? pub.authors.join(" ") : pub.authors,
            pub.venue,
            pub.abstract,
            pub.doi,
            Array.isArray(pub.topics) ? pub.topics.join(" ") : ""
          ].join(" ").toLowerCase();
          if (haystack.indexOf(query) === -1) return false;
        }
        return true;
      });

      filtered.sort(function (a, b) {
        if (sortVal === "year-asc") return (a.year || 0) - (b.year || 0);
        if (sortVal === "title-asc") return String(a.title || "").localeCompare(String(b.title || ""));
        if (sortVal === "title-desc") return String(b.title || "").localeCompare(String(a.title || ""));
        return (b.year || 0) - (a.year || 0);
      });

      if (!publications.length) {
        countEl.textContent = "0 verified publications listed";
        return;
      }

      countEl.textContent = "Showing " + filtered.length + " of " + publications.length + " publication" + (publications.length === 1 ? "" : "s");

      if (!filtered.length) {
        listEl.innerHTML =
          '<div class="empty-state">' +
            '<h3>No matching publications</h3>' +
            '<p>Try clearing your search terms or adjusting the year, type, or topic filters.</p>' +
          '</div>';
        return;
      }

      listEl.innerHTML = '<div class="pub-list">' + filtered.map(renderPublicationCard).join("") + '</div>';
    }

    [searchInput, yearSelect, typeSelect, topicSelect, sortSelect].forEach(function (ctrl) {
      if (ctrl) ctrl.addEventListener("input", updateList);
      if (ctrl) ctrl.addEventListener("change", updateList);
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        searchInput.value = "";
        yearSelect.value = "all";
        typeSelect.value = "all";
        topicSelect.value = "all";
        sortSelect.value = "year-desc";
        updateList();
      });
    }

    bindCardInteractions(listEl);
    updateList();
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!document.querySelector("[data-selected-publications]") && !document.querySelector("[data-publications-app]")) {
      return;
    }

    fetch("data/publications.json", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("Unable to load publications.json");
        return res.json();
      })
      .then(function (data) {
        var publications = Array.isArray(data.publications) ? data.publications : [];
        initSelectedPublications(publications);
        initPublicationsPage(publications);
      })
      .catch(function () {
        /* Preserve static HTML empty-state fallback */
      });
  });
})();
