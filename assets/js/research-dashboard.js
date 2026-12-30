(function () {
  "use strict";

  function formatMetric(value) {
    if (value === null || value === undefined || value === "") {
      return "—";
    }
    return typeof value === "number" ? value.toLocaleString() : String(value);
  }

  function renderCitationChart(container, series) {
    if (!container || !Array.isArray(series) || !series.length) return;

    var maxVal = Math.max.apply(null, series.map(function (d) { return Number(d.citations) || 0; }).concat([1]));
    var width = 640;
    var height = 200;
    var padX = 36;
    var padTop = 20;
    var padBottom = 34;
    var plotW = width - padX * 2;
    var plotH = height - padTop - padBottom;
    var gap = 12;
    var barW = Math.max(16, (plotW - gap * (series.length - 1)) / series.length);

    var bars = series.map(function (item, idx) {
      var val = Number(item.citations) || 0;
      var barH = Math.round((val / maxVal) * plotH);
      var x = padX + idx * (barW + gap);
      var y = padTop + (plotH - barH);
      return (
        '<g>' +
          '<rect x="' + x + '" y="' + y + '" width="' + barW + '" height="' + barH + '" rx="4" fill="var(--accent-primary)"></rect>' +
          '<text x="' + (x + barW / 2) + '" y="' + (y - 6) + '" text-anchor="middle" font-size="11" fill="var(--text-secondary)">' + val + '</text>' +
          '<text x="' + (x + barW / 2) + '" y="' + (height - 12) + '" text-anchor="middle" font-size="11" fill="var(--text-secondary)">' + String(item.year) + '</text>' +
        '</g>'
      );
    }).join("");

    container.innerHTML =
      '<svg viewBox="0 0 ' + width + ' ' + height + '" width="100%" height="200" role="img" aria-label="Citations by year chart">' +
        '<line x1="' + padX + '" y1="' + (padTop + plotH) + '" x2="' + (width - padX) + '" y2="' + (padTop + plotH) + '" stroke="var(--border-strong)" stroke-width="1"></line>' +
        bars +
      '</svg>';
  }

  document.addEventListener("DOMContentLoaded", function () {
    var metricNodes = document.querySelectorAll("[data-metric]");
    var chartNode = document.querySelector("[data-citation-chart]");
    var metaNode = document.querySelector("[data-metrics-meta]");

    if (!metricNodes.length && !chartNode) return;

    fetch("data/metrics.json", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("Unable to load metrics.json");
        return res.json();
      })
      .then(function (data) {
        metricNodes.forEach(function (node) {
          var key = node.getAttribute("data-metric");
          node.textContent = formatMetric(data[key]);
        });

        if (metaNode && (data.source || data.lastUpdated)) {
          var parts = [];
          if (data.source) parts.push("Source: " + data.source);
          if (data.lastUpdated) parts.push("Updated: " + data.lastUpdated);
          metaNode.textContent = parts.join(" · ");
        }

        if (chartNode && Array.isArray(data.citationsByYear) && data.citationsByYear.length) {
          renderCitationChart(chartNode, data.citationsByYear);
        }
      })
      .catch(function () {
        metricNodes.forEach(function (node) {
          node.textContent = "—";
        });
      });
  });
})();
