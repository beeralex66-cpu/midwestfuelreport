// Markets page: daily briefs + EIA weekly retail charts

document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Daily briefs ----------
async function loadBriefs() {
  const el = document.getElementById("brief-list");
  try {
    const res = await fetch("data/briefs.json", { cache: "no-store" });
    if (!res.ok) throw new Error(res.status);
    const briefs = await res.json();
    if (!Array.isArray(briefs) || briefs.length === 0) throw new Error("empty");
    el.innerHTML = briefs
      .slice(0, 5)
      .map(
        (b) => `
      <div class="card brief-card">
        <div class="brief-date">${escapeHtml(b.date)}</div>
        <h3 class="brief-title">${escapeHtml(b.title)}</h3>
        <p class="brief-body">${escapeHtml(b.body)}</p>
      </div>`
      )
      .join("");
  } catch (e) {
    el.innerHTML =
      '<div class="card brief-card"><p class="brief-body">Daily briefs are coming soon. Check back each trading morning for diesel and propane market updates.</p></div>';
  }
}

function escapeHtml(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

loadBriefs();

// ---------- EIA weekly retail charts ----------
function chartFallback(canvasId, message) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const wrap = canvas.parentElement;
  wrap.innerHTML = `<div class="chart-fallback">${message}</div>`;
}

async function loadEiaChart(cfg) {
  if (!EIA_API_KEY) {
    chartFallback(
      cfg.canvas,
      "Chart pending: add a free EIA API key in assets/js/config.js to activate weekly Midwest price data."
    );
    return;
  }
  try {
    const url =
      `https://api.eia.gov/v2/${cfg.route}/data/?api_key=${encodeURIComponent(EIA_API_KEY)}` +
      `&frequency=weekly&data[0]=value&facets[series][]=${cfg.series}` +
      `&sort[0][column]=period&sort[0][direction]=desc&length=156`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`EIA API ${res.status}`);
    const json = await res.json();
    const rows = (json.response?.data ?? [])
      .filter((r) => r.value != null)
      .sort((a, b) => (a.period < b.period ? -1 : 1));
    if (rows.length === 0) throw new Error("no data");

    new Chart(document.getElementById(cfg.canvas), {
      type: "line",
      data: {
        labels: rows.map((r) => r.period),
        datasets: [
          {
            label: cfg.label,
            data: rows.map((r) => Number(r.value)),
            borderColor: cfg.color,
            backgroundColor: cfg.color,
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 5,
            tension: 0.15,
            spanGaps: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` $${ctx.parsed.y.toFixed(3)}/gal`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { maxTicksLimit: 8, color: "#6B7590" }
          },
          y: {
            grid: { color: "#E3E7EE" },
            ticks: {
              color: "#6B7590",
              callback: (v) => `$${Number(v).toFixed(2)}`
            }
          }
        }
      }
    });
  } catch (e) {
    chartFallback(cfg.canvas, "Weekly price data is temporarily unavailable. Please check back later.");
  }
}

if (typeof Chart !== "undefined") {
  Object.values(EIA_SERIES).forEach(loadEiaChart);
} else {
  Object.values(EIA_SERIES).forEach((cfg) =>
    chartFallback(cfg.canvas, "Charting library failed to load.")
  );
}
