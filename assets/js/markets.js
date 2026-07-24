// Cedar Energy — market data: daily commentary, EIA charts, regional basis tiles.
// Each block activates only when its target element exists on the page.

function escapeHtml(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

// ---------- Daily market commentary (data/briefs.json) ----------
async function loadBriefs() {
  const listEl = document.getElementById("brief-list");
  const latestEl = document.getElementById("latest-brief");
  if (!listEl && !latestEl) return;
  let briefs = [];
  try {
    const res = await fetch("data/briefs.json", { cache: "no-store" });
    if (res.ok) briefs = await res.json();
  } catch (e) { /* fall through to empty state */ }

  const entry = (b) => `
    <div class="brief-entry">
      <div class="date">${escapeHtml(b.date)}</div>
      <h3>${escapeHtml(b.title)}</h3>
      <p>${escapeHtml(b.body)}</p>
    </div>`;

  if (latestEl) {
    latestEl.innerHTML = briefs.length
      ? entry(briefs[0])
      : '<p style="color:var(--muted)">Today’s commentary will publish shortly.</p>';
  }
  if (listEl) {
    listEl.innerHTML = briefs.length
      ? briefs.map(entry).join("")
      : '<p style="color:var(--muted)">Daily reports will appear here each trading day.</p>';
  }
}
loadBriefs();

// ---------- Weekly outlook (data/outlook.json) ----------
async function loadOutlook() {
  const el = document.getElementById("weekly-outlook");
  if (!el) return;
  try {
    const res = await fetch("data/outlook.json", { cache: "no-store" });
    if (!res.ok) throw new Error(res.status);
    const o = await res.json();
    el.innerHTML = `
      <div class="date" style="font-size:0.8rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:var(--muted);margin-bottom:6px">Week of ${escapeHtml(o.week)}</div>
      <h3 style="margin-bottom:10px">${escapeHtml(o.title)}</h3>
      <p style="color:var(--ink-2);margin:0">${escapeHtml(o.summary)}</p>`;
  } catch (e) {
    el.innerHTML = '<p style="color:var(--muted);margin:0">The weekly outlook publishes every Monday.</p>';
  }
}
loadOutlook();

// ---------- EIA helpers ----------
async function fetchEiaSeries(route, series, length = 156) {
  const url =
    `https://api.eia.gov/v2/${route}/data/?api_key=${encodeURIComponent(EIA_API_KEY)}` +
    `&frequency=weekly&data[0]=value&facets[series][]=${series}` +
    `&sort[0][column]=period&sort[0][direction]=desc&length=${length}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`EIA API ${res.status}`);
  const json = await res.json();
  return (json.response?.data ?? [])
    .filter((r) => r.value != null)
    .sort((a, b) => (a.period < b.period ? -1 : 1));
}

function chartFallback(canvasId, message) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  canvas.parentElement.innerHTML = `<div class="chart-fallback">${message}</div>`;
}

// ---------- Weekly retail charts ----------
async function loadEiaChart(cfg) {
  if (!document.getElementById(cfg.canvas)) return;
  if (!EIA_API_KEY) return chartFallback(cfg.canvas, "Chart pending data configuration.");
  try {
    const rows = await fetchEiaSeries(cfg.route, cfg.series);
    if (!rows.length) throw new Error("no data");
    new Chart(document.getElementById(cfg.canvas), {
      type: "line",
      data: {
        labels: rows.map((r) => r.period),
        datasets: [{
          label: cfg.label,
          data: rows.map((r) => Number(r.value)),
          borderColor: cfg.color,
          backgroundColor: cfg.color,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 5,
          tension: 0.15
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => ` $${ctx.parsed.y.toFixed(3)}/gal` } }
        },
        scales: {
          x: { grid: { display: false }, ticks: { maxTicksLimit: 8, color: "#6B7686" } },
          y: { grid: { color: "#E4E7E2" }, ticks: { color: "#6B7686", callback: (v) => `$${Number(v).toFixed(2)}` } }
        }
      }
    });
  } catch (e) {
    chartFallback(cfg.canvas, "Weekly price data is temporarily unavailable.");
  }
}

if (typeof EIA_SERIES !== "undefined" && typeof Chart !== "undefined") {
  Object.values(EIA_SERIES).forEach(loadEiaChart);
}

// ---------- Regional basis tiles ----------
async function loadBasisTile(pair) {
  const el = document.getElementById(pair.id);
  if (!el) return;
  try {
    const [reg, nat] = await Promise.all([
      fetchEiaSeries(pair.route, pair.regional, 6),
      fetchEiaSeries(pair.route, pair.national, 6)
    ]);
    const common = reg.filter((r) => nat.some((n) => n.period === r.period));
    const latest = common[common.length - 1];
    const natLatest = nat.find((n) => n.period === latest.period);
    const diff = (Number(latest.value) - Number(natLatest.value)) * 100; // cents/gal
    const sign = diff >= 0 ? "+" : "−";
    const cls = diff >= 0 ? "up" : "down";
    el.innerHTML = `
      <div class="label">${escapeHtml(pair.name)}</div>
      <div class="value">${sign}${Math.abs(diff).toFixed(1)}¢</div>
      <div class="delta ${cls}">Midwest vs. U.S. average · $${Number(latest.value).toFixed(3)} regional</div>
      <div class="asof">Week of ${escapeHtml(latest.period)} · EIA weekly retail</div>`;
  } catch (e) {
    el.innerHTML = `
      <div class="label">${escapeHtml(pair.name)}</div>
      <div class="value" style="font-size:1.1rem;color:var(--muted)">Off-season / unavailable</div>
      <div class="asof">EIA weekly retail</div>`;
  }
}

if (typeof BASIS_PAIRS !== "undefined") {
  BASIS_PAIRS.forEach(loadBasisTile);
}
