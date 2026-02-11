const DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

let metrics = [];
let activeId = null;
let chart = null;

const body = document.getElementById("metrics-body");

/* ───────── helpers ───────── */

function fmt(n) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function pct(p) {
  if (p === 0) return "0%";
  return p > 0 ? `+${p}%` : `${p}%`;
}

function clsYesterday(p) {
  if (p > 0) return ["bg-green", "text-green"];
  if (p < 0) return ["bg-red", "text-red"];
  return ["bg-gray", "text-muted"];
}

function clsWeekday(c, w) {
  if (c > w) return "bg-green text-green";
  if (c < w) return "bg-red text-red";
  return "bg-gray text-muted";
}

/* ───────── data loading ───────── */

async function loadData() {
  try {
    const res = await fetch("data/mock.json");
    if (!res.ok) throw new Error("Не удалось загрузить mock.json");

    const json = await res.json();
    metrics = json.metrics;

    if (!metrics.length) return;

    activeId = metrics[0].id;
    render();
  } catch (err) {
    console.error(err);
    body.innerHTML = `
      <tr>
        <td colspan="4" style="padding:16px;color:red">
          Ошибка загрузки данных
        </td>
      </tr>
    `;
  }
}

/* ───────── render table ───────── */

function render() {
  body.innerHTML = "";

  metrics.forEach((m, i) => {
    const tr = document.createElement("tr");
    if (m.id === activeId) tr.classList.add("metric-active");

    const [bg, text] = clsYesterday(m.change_pct);

    tr.innerHTML = `
      <td class="metric-name">${m.label}</td>

      <td class="num blue-cell">${fmt(m.current)}</td>

      <td class="${bg}">
        <div class="cell">
          <span class="${text}">${fmt(m.yesterday)}</span>
          <span class="pct ${m.change_pct >= 0 ? "text-green" : "text-red"}">
            ${pct(m.change_pct)}
          </span>
        </div>
      </td>

      <td class="num ${clsWeekday(m.current, m.weekday_total)}">
        ${fmt(m.weekday_total)}
      </td>
    `;

    tr.onclick = () => {
      activeId = m.id;
      render();
    };

    body.appendChild(tr);

    /* ── после первой строки вставляем график ── */
    if (i === 0) insertChart();
  });
}

/* ───────── chart ───────── */

function insertChart() {
  const active = metrics.find((m) => m.id === activeId);

  const tr = document.createElement("tr");
  tr.className = "chart-row";

  tr.innerHTML = `
    <td colspan="4">
      <div class="chart-head">
        <span>${active.label}</span>
        <span>За неделю</span>
      </div>
      <div class="chart">
        <canvas id="chart"></canvas>
      </div>
    </td>
  `;

  body.appendChild(tr);
  drawChart(active);
}

function drawChart(metric) {
  const ctx = document.getElementById("chart");

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: metric.series.map((_, i) => DAYS[i] || `D${i + 1}`),
      datasets: [
        {
          data: metric.series,
          borderColor: "#16a34a",
          backgroundColor: "rgba(22,163,74,.06)",
          fill: true,
          tension: 0.3,
          pointRadius: 5,
          pointBackgroundColor: "#16a34a",
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false } },
        y: { grid: { color: "#f3f4f6" } },
      },
    },
  });
}

/* ───────── init ───────── */

loadData();
