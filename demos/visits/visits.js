(function () {
  "use strict";

  var REFRESH_MS = 5 * 60 * 1000;
  var VIEW_W = 720;
  var VIEW_H = 280;
  var PAD = { top: 18, right: 16, bottom: 42, left: 48 };

  var statusEl = document.getElementById("visits-status");
  var totalsEl = document.getElementById("visits-totals");
  var totalVisitsEl = document.getElementById("visits-total-visits");
  var totalViewsEl = document.getElementById("visits-total-views");
  var chartWrap = document.getElementById("visits-chart-wrap");
  var chart = document.getElementById("visits-chart");
  var unavailableEl = document.getElementById("visits-unavailable");
  var tableWrap = document.getElementById("visits-table-wrap");
  var tableBody = document.getElementById("visits-table-body");
  var rangeButtons = Array.prototype.slice.call(
    document.querySelectorAll(".visits-range")
  );

  var currentDays = 30;
  var refreshTimer = 0;
  var loadId = 0;

  function formatNumber(value) {
    return Number(value).toLocaleString("en-US");
  }

  function formatDay(iso) {
    var date = new Date(iso + "T00:00:00Z");
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  }

  function niceMax(value) {
    if (value <= 0) {
      return 1;
    }
    var exp = Math.pow(10, Math.floor(Math.log10(value)));
    var scaled = value / exp;
    var nice = scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 5 ? 5 : 10;
    return nice * exp;
  }

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function showUnavailable() {
    totalsEl.hidden = true;
    chartWrap.hidden = true;
    tableWrap.hidden = true;
    unavailableEl.hidden = false;
    setStatus("Visit data is unavailable.");
  }

  function hideUnavailable() {
    unavailableEl.hidden = true;
  }

  function svgEl(name, attrs) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(attrs || {}).forEach(function (key) {
      el.setAttribute(key, attrs[key]);
    });
    return el;
  }

  function linePath(points) {
    return points
      .map(function (point, index) {
        return (index === 0 ? "M" : "L") + point.x.toFixed(1) + " " + point.y.toFixed(1);
      })
      .join(" ");
  }

  function renderChart(series) {
    while (chart.firstChild) {
      chart.removeChild(chart.firstChild);
    }

    var innerW = VIEW_W - PAD.left - PAD.right;
    var innerH = VIEW_H - PAD.top - PAD.bottom;
    var maxValue = 0;
    series.forEach(function (row) {
      if (row.visits > maxValue) maxValue = row.visits;
      if (row.pageViews > maxValue) maxValue = row.pageViews;
    });
    var yMax = niceMax(maxValue);
    var lastIndex = Math.max(series.length - 1, 1);

    function xAt(index) {
      return PAD.left + (index / lastIndex) * innerW;
    }

    function yAt(value) {
      return PAD.top + innerH - (value / yMax) * innerH;
    }

    var ticks = 4;
    for (var t = 0; t <= ticks; t += 1) {
      var tickValue = (yMax / ticks) * t;
      var y = yAt(tickValue);
      chart.appendChild(
        svgEl("line", {
          x1: PAD.left,
          y1: y,
          x2: VIEW_W - PAD.right,
          y2: y,
          stroke: "#2c3440",
          "stroke-width": "1",
        })
      );
      var label = svgEl("text", {
        x: PAD.left - 8,
        y: y + 4,
        fill: "#9aabba",
        "font-size": "11",
        "text-anchor": "end",
        "font-family": "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
      });
      label.textContent = formatNumber(Math.round(tickValue));
      chart.appendChild(label);
    }

    var visitPoints = series.map(function (row, index) {
      return { x: xAt(index), y: yAt(row.visits) };
    });
    var viewPoints = series.map(function (row, index) {
      return { x: xAt(index), y: yAt(row.pageViews) };
    });

    chart.appendChild(
      svgEl("path", {
        d: linePath(viewPoints),
        fill: "none",
        stroke: "#8fb4d4",
        "stroke-width": "2",
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
      })
    );
    chart.appendChild(
      svgEl("path", {
        d: linePath(visitPoints),
        fill: "none",
        stroke: "#e4a85c",
        "stroke-width": "2.4",
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
      })
    );

    series.forEach(function (row, index) {
      chart.appendChild(
        svgEl("circle", {
          cx: visitPoints[index].x,
          cy: visitPoints[index].y,
          r: series.length > 40 ? 0 : 3,
          fill: "#e4a85c",
        })
      );
    });

    var labelEvery = series.length > 45 ? 14 : series.length > 20 ? 7 : series.length > 10 ? 4 : 1;
    var lastIndexForLabel = series.length - 1;
    series.forEach(function (row, index) {
      var isEnd = index === 0 || index === lastIndexForLabel;
      if (!isEnd && index % labelEvery !== 0) {
        return;
      }
      // Keep the last date from colliding with the previous tick.
      if (!isEnd && lastIndexForLabel - index < Math.ceil(labelEvery / 2) + 1) {
        return;
      }
      var text = svgEl("text", {
        x: xAt(index),
        y: VIEW_H - 16,
        fill: "#9aabba",
        "font-size": "11",
        "text-anchor": index === 0 ? "start" : index === lastIndexForLabel ? "end" : "middle",
        "font-family": "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
      });
      text.textContent = formatDay(row.date);
      chart.appendChild(text);
    });
  }

  function renderTable(series) {
    tableBody.replaceChildren();
    series.forEach(function (row) {
      var tr = document.createElement("tr");
      var date = document.createElement("td");
      var visits = document.createElement("td");
      var views = document.createElement("td");
      date.textContent = row.date;
      visits.textContent = formatNumber(row.visits);
      views.textContent = formatNumber(row.pageViews);
      tr.appendChild(date);
      tr.appendChild(visits);
      tr.appendChild(views);
      tableBody.appendChild(tr);
    });
  }

  function renderData(payload) {
    hideUnavailable();
    totalsEl.hidden = false;
    chartWrap.hidden = false;
    tableWrap.hidden = false;
    totalVisitsEl.textContent = formatNumber(payload.totals.visits);
    totalViewsEl.textContent = formatNumber(payload.totals.pageViews);
    renderChart(payload.series);
    renderTable(payload.series);

    var start = payload.range && payload.range.start;
    var end = payload.range && payload.range.end;
    var stamp = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    setStatus(
      (start && end ? start + " to " + end + " UTC. " : "") +
        "Updated " +
        stamp +
        "."
    );
  }

  function setActiveRange(days) {
    currentDays = days;
    rangeButtons.forEach(function (button) {
      var active = Number(button.getAttribute("data-days")) === days;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function load() {
    var thisLoad = ++loadId;
    setStatus("Loading visit data…");
    attemptLoad(thisLoad, 1);
  }

  function failLoad(thisLoad, attempt) {
    if (thisLoad !== loadId) {
      return;
    }
    if (attempt < 2) {
      window.setTimeout(function () {
        attemptLoad(thisLoad, attempt + 1);
      }, 1500);
      return;
    }
    showUnavailable();
  }

  function attemptLoad(thisLoad, attempt) {

    fetch("/api/visits?days=" + currentDays, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    })
      .then(function (response) {
        return response.json().then(function (body) {
          return { okHttp: response.ok, body: body };
        });
      })
      .then(function (result) {
        if (thisLoad !== loadId) {
          return;
        }
        var body = result.body;
        if (
          !result.okHttp ||
          !body ||
          body.ok !== true ||
          !Array.isArray(body.series) ||
          !body.totals
        ) {
          failLoad(thisLoad, attempt);
          return;
        }
        renderData(body);
      })
      .catch(function () {
        failLoad(thisLoad, attempt);
      });
  }

  rangeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      setActiveRange(Number(button.getAttribute("data-days")));
      load();
    });
  });

  load();
  refreshTimer = window.setInterval(load, REFRESH_MS);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") {
      load();
    }
  });
})();
