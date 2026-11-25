import "../ui/shell.js";
import { dataService, getConsumption, getHealthStatus } from "../services/api-service.js";
import { escapeHTML } from "../ui/dom.js";

const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });
const rowContainer = document.querySelector("[data-dashboard-pools]");
let feedChart;

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
const today = localDateKey(new Date());

function renderFeedChart(logs) {
  const canvas = document.querySelector("#feed-chart");
  const message = document.querySelector("[data-chart-error]");
  if (!window.Chart) {
    message.hidden = false;
    message.textContent = "Grafik tidak tersedia. Periksa koneksi CDN Chart.js.";
    return;
  }
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return localDateKey(date);
  });
  const sums = days.map((day) => logs.filter((log) => log.date === day).reduce((total, log) => ({
    given: total.given + Number(log.feedGiven),
    left: total.left + Number(log.feedLeft)
  }), { given: 0, left: 0 }));
  const labels = days.map((day) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(new Date(`${day}T00:00:00`)));
  if (feedChart) feedChart.destroy();
  feedChart = new window.Chart(canvas, {
    type: "line",
    data: {
      labels,
      datasets: [
        { label: "Pakan diberikan", data: sums.map((item) => item.given), borderColor: "#0d9488", backgroundColor: "rgba(13,148,136,.12)", fill: true, tension: .35, borderWidth: 2, pointRadius: 3, pointHoverRadius: 5 },
        { label: "Sisa pakan", data: sums.map((item) => item.left), borderColor: "#1e3a8a", backgroundColor: "rgba(30,58,138,.06)", fill: false, tension: .35, borderWidth: 2, pointRadius: 3, pointHoverRadius: 5 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: "index" },
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, border: { display: false }, ticks: { color: "#929bac", font: { family: "Inter", size: 9 } } },
        y: { beginAtZero: true, border: { display: false, dash: [3, 4] }, grid: { color: "#edf0f4" }, ticks: { color: "#929bac", font: { family: "Inter", size: 9 }, callback: (value) => `${value} kg` } }
      }
    }
  });
}

function renderDashboard(pools, logs) {
  const todaysLogs = logs.filter((log) => log.date === today);
  const latestForPool = (pool) => logs.filter((log) => String(log.poolId) === String(pool.id)).sort((a, b) => b.date.localeCompare(a.date))[0];
  const recentStates = pools.map((pool) => ({ pool, log: latestForPool(pool) })).filter(({ log }) => log);
  const counts = { Optimal: 0, Waspada: 0, Kritis: 0 };
  recentStates.forEach(({ log }) => { counts[getHealthStatus(log)] += 1; });

  document.querySelector("[data-total-pools]").textContent = number.format(pools.length);
  document.querySelector("[data-feed-total]").textContent = number.format(todaysLogs.reduce((sum, log) => sum + Number(log.feedGiven), 0));
  const average = todaysLogs.length ? todaysLogs.reduce((sum, log) => sum + getConsumption(log), 0) / todaysLogs.length : 0;
  document.querySelector("[data-consumption]").textContent = number.format(average);
  document.querySelector("[data-alert-count]").textContent = number.format(counts.Waspada + counts.Kritis);
  document.querySelector("[data-optimal-count]").textContent = counts.Optimal;
  document.querySelector("[data-watch-count]").textContent = counts.Waspada;
  document.querySelector("[data-critical-count]").textContent = counts.Kritis;
  document.querySelector("[data-health-percent]").innerHTML = `${recentStates.length ? Math.round((counts.Optimal / recentStates.length) * 100) : 0}<small>%</small>`;

  if (!pools.length) {
    rowContainer.innerHTML = '<tr><td colspan="6" class="empty-cell">Belum ada data kolam. Tambahkan kolam untuk memulai.</td></tr>';
    return;
  }
  rowContainer.innerHTML = pools.slice(0, 6).map((pool) => {
    const log = todaysLogs.find((item) => String(item.poolId) === String(pool.id)) ?? latestForPool(pool);
    const status = log ? getHealthStatus(log) : "Waspada";
    const statusClass = status.toLowerCase();
    return `<tr><td>${escapeHTML(pool.name)}</td><td>${escapeHTML(pool.commodity)}</td><td>${log ? `${number.format(log.feedGiven)} kg` : "Belum dicatat"}</td><td>${log ? `${number.format(getConsumption(log))}%` : "—"}</td><td><span class="status status-${statusClass}">${status}</span></td><td><a class="table-action" href="pencatatan.html">Detail</a></td></tr>`;
  }).join("");
}

async function loadDashboard() {
  try {
    const [pools, logs] = await Promise.all([dataService.getPools(), dataService.getLogs()]);
    renderDashboard(pools, logs);
    renderFeedChart(logs);
  } catch (error) {
    rowContainer.innerHTML = `<tr><td colspan="6" class="empty-cell">Data tidak dapat dimuat: ${escapeHTML(error.message)}</td></tr>`;
  }
}

loadDashboard();
