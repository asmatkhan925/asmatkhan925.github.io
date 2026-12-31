(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fetchJson(path) {
    return fetch(path, { cache: "no-cache" }).then(function (res) {
      if (!res.ok) throw new Error("Failed to load " + path);
      return res.json();
    });
  }

  function initNavigation() {
    var toggle = document.querySelector("[data-menu-toggle]");
    var nav = document.querySelector("[data-nav-collapse]");
    if (!toggle || !nav) return;

    function closeMenu() {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      nav.classList.toggle("is-open", !expanded);
      toggle.setAttribute("aria-expanded", String(!expanded));
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (nav.classList.contains("is-open") && !nav.contains(event.target) && !toggle.contains(event.target)) {
        closeMenu();
      }
    });
  }

  function initBackToTop() {
    var btn = document.querySelector("[data-back-to-top]");
    if (!btn) return;

    function updateVisibility() {
      btn.classList.toggle("is-visible", window.scrollY > 360);
    }

    window.addEventListener("scroll", updateVisibility, { passive: true });
    updateVisibility();

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function initFadeSections() {
    var sections = document.querySelectorAll(".fade-section");
    if (!sections.length) return;

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      sections.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    sections.forEach(function (el) { observer.observe(el); });
  }

  function renderProjects(container, items) {
    if (!items || !items.length) return;
    container.innerHTML = items.map(function (project) {
      var thumb = project.thumbnail
        ? '<img class="project-thumb" src="' + escapeHtml(project.thumbnail) + '" alt="' + escapeHtml(project.title) + '" loading="lazy">'
        : "";
      var links = [];
      if (project.repoUrl) links.push('<a class="btn btn-secondary" href="' + escapeHtml(project.repoUrl) + '" target="_blank" rel="noopener noreferrer">Repository</a>');
      if (project.paperUrl) links.push('<a class="btn btn-secondary" href="' + escapeHtml(project.paperUrl) + '" target="_blank" rel="noopener noreferrer">Paper</a>');
      if (project.demoUrl) links.push('<a class="btn btn-secondary" href="' + escapeHtml(project.demoUrl) + '" target="_blank" rel="noopener noreferrer">Demo</a>');
      return (
        '<article class="card project-card">' +
          thumb +
          '<div class="pub-meta">' +
            (project.researchArea ? '<span class="tag">' + escapeHtml(project.researchArea) + '</span>' : "") +
            (project.status ? '<span class="tag tag-teal">' + escapeHtml(project.status) + '</span>' : "") +
          '</div>' +
          '<h3>' + escapeHtml(project.title) + '</h3>' +
          '<p>' + escapeHtml(project.description) + '</p>' +
          (links.length ? '<div class="pub-actions">' + links.join("") + '</div>' : "") +
        '</article>'
      );
    }).join("");
  }

  function renderJourney(container, education, experience) {
    var items = [];
    (education || []).forEach(function (ed) {
      items.push({
        kind: "Education",
        date: [ed.startDate, ed.endDate || (ed.status === "in-progress" ? "Present" : "")].filter(Boolean).join(" – "),
        title: [ed.degree, ed.field].filter(Boolean).join(" in "),
        org: [ed.institution, ed.department, ed.location].filter(Boolean).join(" · "),
        notes: (ed.highlights || []).join(" ")
      });
    });
    (experience || []).forEach(function (ex) {
      items.push({
        kind: ex.category ? ex.category.charAt(0).toUpperCase() + ex.category.slice(1) : "Experience",
        date: [ex.startDate, ex.endDate || "Present"].filter(Boolean).join(" – "),
        title: ex.role,
        org: [ex.organization, ex.location].filter(Boolean).join(" · "),
        notes: ex.description || ""
      });
    });
    if (!items.length) return;
    container.innerHTML = '<div class="timeline">' + items.map(function (item) {
      return (
        '<article class="card timeline-item">' +
          '<div class="pub-meta">' +
            '<span class="tag tag-teal">' + escapeHtml(item.kind) + '</span>' +
            (item.date ? '<span class="timeline-date">' + escapeHtml(item.date) + '</span>' : "") +
          '</div>' +
          '<h3>' + escapeHtml(item.title) + '</h3>' +
          '<p><strong>' + escapeHtml(item.org) + '</strong></p>' +
          (item.notes ? '<p>' + escapeHtml(item.notes) + '</p>' : "") +
        '</article>'
      );
    }).join("") + '</div>';
  }

  function renderNews(container, newsItems) {
    if (!newsItems || !newsItems.length) return;
    container.innerHTML = '<div class="timeline">' + newsItems.map(function (item) {
      var heading = item.url
        ? '<a href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(item.title) + '</a>'
        : escapeHtml(item.title);
      return (
        '<article class="card timeline-item">' +
          '<div class="pub-meta">' +
            (item.date ? '<span class="timeline-date">' + escapeHtml(item.date) + '</span>' : "") +
            (item.category ? '<span class="tag">' + escapeHtml(item.category) + '</span>' : "") +
          '</div>' +
          '<h3>' + heading + '</h3>' +
          (item.summary ? '<p>' + escapeHtml(item.summary) + '</p>' : "") +
        '</article>'
      );
    }).join("") + '</div>';
  }

  function renderAwards(container, awards) {
    if (!awards || !awards.length) return;
    container.innerHTML = '<div class="grid-2">' + awards.map(function (award) {
      return (
        '<article class="card">' +
          '<div class="pub-meta">' +
            (award.year ? '<span class="tag tag-teal">' + escapeHtml(award.year) + '</span>' : "") +
            (award.category ? '<span class="tag">' + escapeHtml(award.category) + '</span>' : "") +
          '</div>' +
          '<h3>' + escapeHtml(award.title) + '</h3>' +
          '<p><strong>' + escapeHtml(award.issuer) + '</strong></p>' +
          (award.description ? '<p>' + escapeHtml(award.description) + '</p>' : "") +
        '</article>'
      );
    }).join("") + '</div>';
  }

  function renderSimpleList(container, items, fieldMap) {
    if (!items || !items.length) return;
    container.innerHTML = '<div class="grid-2">' + items.map(function (entry) {
      var title = entry[fieldMap.title] || "";
      var meta = entry[fieldMap.meta] || "";
      var desc = entry[fieldMap.desc] || "";
      var url = entry.url || null;
      return (
        '<article class="card">' +
          (meta ? '<p class="timeline-date">' + escapeHtml(meta) + '</p>' : "") +
          '<h3>' + (url ? '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(title) + '</a>' : escapeHtml(title)) + '</h3>' +
          (desc ? '<p>' + escapeHtml(desc) + '</p>' : "") +
        '</article>'
      );
    }).join("") + '</div>';
  }

  function hydrateDynamicSections() {
    var featuredProjectsEl = document.querySelector("[data-featured-projects]");
    var allProjectsEl = document.querySelector("[data-projects-gallery]");
    if (featuredProjectsEl || allProjectsEl) {
      fetchJson("data/projects.json").then(function (data) {
        var list = Array.isArray(data.projects) ? data.projects : [];
        if (featuredProjectsEl) {
          var featured = list.filter(function (p) { return p.featured; });
          renderProjects(featuredProjectsEl, featured.length ? featured : list.slice(0, 3));
        }
        if (allProjectsEl) {
          renderProjects(allProjectsEl, list);
        }
      }).catch(function () {});
    }

    var journeyEl = document.querySelector("[data-academic-journey]");
    if (journeyEl) {
      Promise.all([
        fetchJson("data/education.json").catch(function () { return { education: [] }; }),
        fetchJson("data/experience.json").catch(function () { return { experience: [] }; })
      ]).then(function (results) {
        renderJourney(journeyEl, results[0].education, results[1].experience);
      });
    }

    var newsEl = document.querySelector("[data-news-list]");
    if (newsEl) {
      fetchJson("data/news.json").then(function (data) {
        renderNews(newsEl, data.news);
      }).catch(function () {});
    }

    var awardsEl = document.querySelector("[data-awards-list]");
    if (awardsEl) {
      fetchJson("data/awards.json").then(function (data) {
        renderAwards(awardsEl, data.awards);
      }).catch(function () {});
    }

    var teachingRoot = document.querySelector("[data-teaching-page]");
    var serviceRoot = document.querySelector("[data-service-page]");
    if (teachingRoot || serviceRoot) {
      fetchJson("data/teaching.json").then(function (data) {
        if (teachingRoot) {
          var c = document.querySelector("[data-courses-list]");
          var l = document.querySelector("[data-lectures-list]");
          var r = document.querySelector("[data-resources-list]");
          if (c) renderSimpleList(c, data.courses, { title: "title", meta: "term", desc: "description" });
          if (l) renderSimpleList(l, data.lecturesAndTutorials, { title: "title", meta: "date", desc: "description" });
          if (r) renderSimpleList(r, data.educationalResources, { title: "title", meta: "type", desc: "description" });
        }
        if (serviceRoot && data.academicService) {
          var svc = data.academicService;
          var p = document.querySelector("[data-service-reviewing]");
          var m = document.querySelector("[data-service-memberships]");
          var conf = document.querySelector("[data-service-conferences]");
          var oth = document.querySelector("[data-service-other]");
          if (p) renderSimpleList(p, svc.peerReviewing, { title: "venue", meta: "year", desc: "role" });
          if (m) renderSimpleList(m, svc.memberships, { title: "organization", meta: "period", desc: "role" });
          if (conf) renderSimpleList(conf, svc.conferenceParticipation, { title: "event", meta: "year", desc: "role" });
          if (oth) renderSimpleList(oth, svc.otherActivities, { title: "title", meta: "period", desc: "description" });
        }
      }).catch(function () {});
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNavigation();
    initBackToTop();
    initFadeSections();
    hydrateDynamicSections();
  });
})();
