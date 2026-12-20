/* ==========================================================================
   Dashboard Penetrasi Internet ASEAN-9 (2000–2024)
   Visualisasi: Bar Chart, Pie Chart (4-2-3 pada 2024), dan Line Chart
   ========================================================================== */

const CSV_PATH = "data/asean9_internet_2000_2024.csv";

// Metadata 9 negara ASEAN (mapping ISO-3 -> label Bahasa Indonesia & warna garis editorial)
const COUNTRY_META = {
  MYS: { name: "Malaysia", color: "#0D9488" },
  BRN: { name: "Brunei Darussalam", color: "#0284C7" },
  SGP: { name: "Singapura", color: "#6366F1" },
  THA: { name: "Thailand", color: "#16A34A" },
  VNM: { name: "Vietnam", color: "#EA580C" },
  IDN: { name: "Indonesia", color: "#2563EB" },
  KHM: { name: "Kamboja", color: "#D97706" },
  PHL: { name: "Filipina", color: "#DB2777" },
  LAO: { name: "Laos", color: "#7C3AED" }
};

const COUNTRY_CODES = Object.keys(COUNTRY_META);

// State aplikasi
const state = {
  rows: [],
  years: [],
  selectedYear: 2024,
  activeLineCodes: new Set(COUNTRY_CODES),
  showRegionalAvg: true,
  charts: {
    bar: null,
    pie: null,
    line: null
  }
};

// Format angka standar Indonesia (contoh: 98,02%)
const idNumber = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const idOneDecimal = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});

function formatPct(value) {
  return `${idNumber.format(value)}%`;
}

function getCssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

// Klasifikasi 4-2-3 (pada 2024): >=90% | 70-89,9% | <70%
function getAdoptionTier(value) {
  if (value >= 90) {
    return {
      key: "high",
      label: "Sangat Tinggi (≥ 90%)",
      shortLabel: "Sangat Tinggi",
      badgeClass: "tier-high",
      colorVar: "--emerald"
    };
  }
  if (value >= 70) {
    return {
      key: "mid",
      label: "Menengah-Tinggi (70–89,9%)",
      shortLabel: "Menengah-Tinggi",
      badgeClass: "tier-mid",
      colorVar: "--cobalt"
    };
  }
  return {
    key: "dev",
    label: "Berkembang (< 70%)",
    shortLabel: "Berkembang",
    badgeClass: "tier-dev",
    colorVar: "--amber"
  };
}

// Parser CSV ringan tanpa library tambahan
function parseCSV(csvText) {
  const lines = csvText.trim().split(/\r?\n/);
  const headers = lines[0].split(",").map((h) => h.trim());
  const valueKey = headers[3];

  return lines
    .slice(1)
    .filter((line) => line.trim().length > 0)
    .map((line) => {
      const cols = line.split(",");
      const code = cols[1].trim();
      const year = Number(cols[2].trim());
      const value = Number(cols[3].trim());
      return {
        entity: cols[0].trim(),
        code,
        name: COUNTRY_META[code] ? COUNTRY_META[code].name : cols[0].trim(),
        year,
        value,
        sourceColumn: valueKey
      };
    })
    .filter((row) => COUNTRY_META[row.code] && !Number.isNaN(row.year) && !Number.isNaN(row.value));
}

function getRowsByYear(year) {
  return state.rows
    .filter((r) => r.year === year)
    .sort((a, b) => b.value - a.value);
}

/* ==========================================================================
   KPI Cards & Summary Table
   ========================================================================== */
function updateKPIs() {
  const year = state.selectedYear;
  const currentRows = getRowsByYear(year);
  const year2000Rows = getRowsByYear(2000);

  const avg = currentRows.reduce((sum, r) => sum + r.value, 0) / currentRows.length;
  const avg2000 = year2000Rows.reduce((sum, r) => sum + r.value, 0) / year2000Rows.length;
  const highest = currentRows[0];
  const lowest = currentRows[currentRows.length - 1];

  const idnIndex = currentRows.findIndex((r) => r.code === "IDN");
  const idnCurrent = currentRows[idnIndex];
  const idn2000 = year2000Rows.find((r) => r.code === "IDN");

  document.getElementById("kpiYearBadge").textContent = year;
  document.getElementById("kpiAverage").textContent = formatPct(avg);

  const avgDelta = avg - avg2000;
  document.getElementById("kpiAverageMeta").textContent =
    year === 2000
      ? "Titik awal observasi (rata-rata antarnegara)"
      : `+${idNumber.format(avgDelta)} pp sejak 2000 (tanpa bobot populasi)`;

  document.getElementById("kpiHighest").textContent = formatPct(highest.value);
  document.getElementById("kpiHighestMeta").textContent = `${highest.name} (${highest.code}) pada ${year}`;

  document.getElementById("kpiLowest").textContent = formatPct(lowest.value);
  document.getElementById("kpiLowestMeta").textContent = `${lowest.name} (${lowest.code}) pada ${year}`;

  document.getElementById("kpiIdnRank").textContent = `Peringkat #${idnIndex + 1} dari 9`;
  document.getElementById("kpiIndonesia").textContent = formatPct(idnCurrent.value);
  const idnDelta = idnCurrent.value - idn2000.value;
  document.getElementById("kpiIndonesiaMeta").textContent =
    year === 2000
      ? "Titik awal observasi Indonesia"
      : `+${idNumber.format(idnDelta)} pp sejak tahun 2000 (${formatPct(idn2000.value)})`;
}

function updateSummaryTable() {
  const year = state.selectedYear;
  const currentRows = getRowsByYear(year);
  const map2000 = new Map(getRowsByYear(2000).map((r) => [r.code, r.value]));

  document.getElementById("tableTitle").textContent = `Ringkasan Komparasi: Tahun 2000 vs ${year}`;
  document.getElementById("thSelectedYear").textContent = `Tahun ${year}`;

  const tbody = document.getElementById("summaryTableBody");
  tbody.innerHTML = currentRows
    .map((row, idx) => {
      const val2000 = map2000.get(row.code) ?? 0;
      const diff = row.value - val2000;
      const diffSign = diff >= 0 ? "+" : "";
      const tier = getAdoptionTier(row.value);
      const isIdn = row.code === "IDN";

      return `
        <tr class="${isIdn ? "row-indonesia" : ""}">
          <td><span class="rank-pill">${idx + 1}</span></td>
          <td class="country-name-cell">
            ${row.name}
            <span class="country-code">${row.code}</span>
          </td>
          <td class="num">${formatPct(val2000)}</td>
          <td class="num"><strong>${formatPct(row.value)}</strong></td>
          <td class="num">${diffSign}${idNumber.format(diff)} pp</td>
          <td><span class="tier-badge ${tier.badgeClass}">${tier.shortLabel}</span></td>
        </tr>
      `;
    })
    .join("");
}

/* ==========================================================================
   Chart 1: Bar Chart (Perbandingan Antar Negara)
   ========================================================================== */
function renderBarChart() {
  const year = state.selectedYear;
  const rows = getRowsByYear(year);

  document.getElementById("barChartTitle").textContent =
    `Perbandingan Penetrasi Internet per Negara (${year})`;

  const labels = rows.map((r) => r.name);
  const values = rows.map((r) => r.value);
  const colors = rows.map((r) => getCssVar(getAdoptionTier(r.value).colorVar));

  const gridColor = getCssVar("--chart-grid");
  const tickColor = getCssVar("--chart-tick");
  const tooltipBg = getCssVar("--chart-tooltip-bg");
  const tooltipText = getCssVar("--chart-tooltip-text");

  const ctx = document.getElementById("barChart").getContext("2d");

  if (state.charts.bar) {
    state.charts.bar.destroy();
  }

  state.charts.bar = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: `Penetrasi Internet (${year})`,
          data: values,
          backgroundColor: colors,
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 32
        }
      ]
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 420 },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: tooltipBg,
          titleColor: tooltipText,
          bodyColor: tooltipText,
          padding: 11,
          cornerRadius: 10,
          callbacks: {
            label: (context) => {
              const row = rows[context.dataIndex];
              const tier = getAdoptionTier(row.value);
              return ` ${formatPct(row.value)} · ${tier.shortLabel}`;
            }
          }
        }
      },
      scales: {
        x: {
          min: 0,
          max: 100,
          grid: { color: gridColor },
          border: { display: false },
          ticks: {
            color: tickColor,
            font: { family: "JetBrains Mono", size: 11 },
            callback: (val) => `${val}%`
          }
        },
        y: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: tickColor,
            font: { family: "Plus Jakarta Sans", size: 12, weight: 600 }
          }
        }
      }
    }
  });
}

/* ==========================================================================
   Chart 2: Pie Chart (Proporsi Kategori 4-2-3 pada 2024)
   ========================================================================== */
function renderPieChart() {
  const year = state.selectedYear;
  const rows = getRowsByYear(year);

  document.getElementById("pieChartTitle").textContent =
    `Komposisi Kategori Adopsi (${year})`;

  const buckets = {
    high: {
      label: "Sangat Tinggi (≥ 90%)",
      dotClass: "dot-emerald",
      color: getCssVar("--emerald"),
      countries: []
    },
    mid: {
      label: "Menengah-Tinggi (70–89,9%)",
      dotClass: "dot-cobalt",
      color: getCssVar("--cobalt"),
      countries: []
    },
    dev: {
      label: "Berkembang (< 70%)",
      dotClass: "dot-amber",
      color: getCssVar("--amber"),
      countries: []
    }
  };

  rows.forEach((r) => {
    const tier = getAdoptionTier(r.value);
    buckets[tier.key].countries.push(r.name);
  });

  const ordered = [buckets.high, buckets.mid, buckets.dev];
  const counts = ordered.map((b) => b.countries.length);
  const total = rows.length;

  const tooltipBg = getCssVar("--chart-tooltip-bg");
  const tooltipText = getCssVar("--chart-tooltip-text");
  const pieBorder = getCssVar("--pie-border");

  const ctx = document.getElementById("pieChart").getContext("2d");

  if (state.charts.pie) {
    state.charts.pie.destroy();
  }

  state.charts.pie = new Chart(ctx, {
    type: "pie",
    data: {
      labels: ordered.map((b) => b.label),
      datasets: [
        {
          data: counts,
          backgroundColor: ordered.map((b) => b.color),
          borderColor: pieBorder,
          borderWidth: 3,
          hoverOffset: 8
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 420 },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: tooltipBg,
          titleColor: tooltipText,
          bodyColor: tooltipText,
          padding: 11,
          cornerRadius: 10,
          callbacks: {
            label: (context) => {
              const bucket = ordered[context.dataIndex];
              const count = bucket.countries.length;
              const pct = idOneDecimal.format((count / total) * 100);
              return ` ${count} negara (${pct}%)`;
            },
            afterLabel: (context) => {
              const list = ordered[context.dataIndex].countries;
              return list.length ? ` Negara: ${list.join(", ")}` : " Tidak ada negara";
            }
          }
        }
      }
    }
  });

  // Render daftar rincian kategori di bawah Pie Chart
  const breakdownEl = document.getElementById("tierBreakdown");
  breakdownEl.innerHTML = ordered
    .map((b) => {
      const count = b.countries.length;
      const pct = idOneDecimal.format((count / total) * 100);
      const listText = count > 0 ? b.countries.join(", ") : "Tidak ada negara pada kategori ini";
      return `
        <li class="tier-row">
          <div class="tier-top">
            <span class="tier-label-wrap">
              <i class="dot ${b.dotClass}"></i>
              <span>${b.label}</span>
            </span>
            <span class="tier-stat">${count} negara (${pct}%)</span>
          </div>
          <span class="tier-countries">${listText}</span>
        </li>
      `;
    })
    .join("");
}

/* ==========================================================================
   Chart 3: Line Chart (Tren 2000–2024)
   ========================================================================== */
function renderLineChart() {
  const years = state.years;
  const gridColor = getCssVar("--chart-grid");
  const tickColor = getCssVar("--chart-tick");
  const tooltipBg = getCssVar("--chart-tooltip-bg");
  const tooltipText = getCssVar("--chart-tooltip-text");
  const primaryText = getCssVar("--text-primary");

  const datasets = [];

  // Garis tiap negara yang aktif
  COUNTRY_CODES.forEach((code) => {
    if (!state.activeLineCodes.has(code)) return;

    const meta = COUNTRY_META[code];
    const yearMap = new Map(
      state.rows.filter((r) => r.code === code).map((r) => [r.year, r.value])
    );
    const isIndonesia = code === "IDN";

    datasets.push({
      label: meta.name,
      data: years.map((y) => yearMap.get(y) ?? null),
      borderColor: meta.color,
      backgroundColor: meta.color,
      borderWidth: isIndonesia ? 3 : 2,
      pointRadius: 0,
      pointHoverRadius: 5,
      tension: 0.25,
      fill: false
    });
  });

  // Garis referensi Rata-rata ASEAN-9
  if (state.showRegionalAvg) {
    const avgSeries = years.map((y) => {
      const subset = state.rows.filter((r) => r.year === y);
      return subset.reduce((acc, r) => acc + r.value, 0) / subset.length;
    });

    datasets.push({
      label: "Rata-rata ASEAN-9",
      data: avgSeries,
      borderColor: primaryText,
      backgroundColor: primaryText,
      borderWidth: 2,
      borderDash: [6, 5],
      pointRadius: 0,
      pointHoverRadius: 4,
      tension: 0.25,
      fill: false
    });
  }

  const ctx = document.getElementById("lineChart").getContext("2d");

  if (state.charts.line) {
    state.charts.line.destroy();
  }

  state.charts.line = new Chart(ctx, {
    type: "line",
    data: {
      labels: years,
      datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 360 },
      interaction: {
        mode: "index",
        intersect: false
      },
      plugins: {
        legend: {
          display: true,
          position: "bottom",
          labels: {
            color: tickColor,
            usePointStyle: true,
            pointStyle: "circle",
            boxWidth: 8,
            padding: 16,
            font: { family: "Plus Jakarta Sans", size: 12, weight: 600 }
          }
        },
        tooltip: {
          backgroundColor: tooltipBg,
          titleColor: tooltipText,
          bodyColor: tooltipText,
          padding: 12,
          cornerRadius: 10,
          itemSort: (a, b) => b.parsed.y - a.parsed.y,
          callbacks: {
            title: (items) => `Tahun ${items[0].label}`,
            label: (context) => ` ${context.dataset.label}: ${formatPct(context.parsed.y)}`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: tickColor,
            maxTicksLimit: 13,
            font: { family: "JetBrains Mono", size: 11 }
          }
        },
        y: {
          min: 0,
          max: 100,
          grid: { color: gridColor },
          border: { display: false },
          ticks: {
            color: tickColor,
            font: { family: "JetBrains Mono", size: 11 },
            callback: (val) => `${val}%`
          }
        }
      }
    }
  });
}

/* ==========================================================================
   Kontrol Interaktif: Filter Tahun, Chips Negara, Preset, & Tema
   ========================================================================== */
function populateYearSelector() {
  const select = document.getElementById("yearSelect");
  const descYears = [...state.years].reverse();

  select.innerHTML = descYears
    .map((y) => `<option value="${y}">${y}</option>`)
    .join("");
  select.value = String(state.selectedYear);

  select.addEventListener("change", (e) => {
    state.selectedYear = Number(e.target.value);
    updateKPIs();
    renderBarChart();
    renderPieChart();
    updateSummaryTable();
  });
}

function renderCountryChips() {
  const container = document.getElementById("countryChips");

  const chipsHtml = COUNTRY_CODES.map((code) => {
    const meta = COUNTRY_META[code];
    const active = state.activeLineCodes.has(code);
    return `
      <button
        type="button"
        class="country-chip ${active ? "active" : ""}"
        data-code="${code}"
        aria-pressed="${active}"
      >
        <span class="chip-swatch" style="background:${meta.color}"></span>
        <span>${meta.name}</span>
      </button>
    `;
  }).join("");

  const avgChipHtml = `
    <button
      type="button"
      class="country-chip ${state.showRegionalAvg ? "active" : ""}"
      data-code="AVG"
      aria-pressed="${state.showRegionalAvg}"
    >
      <span class="chip-swatch" style="background: var(--text-primary)"></span>
      <span>Rata-rata ASEAN-9</span>
    </button>
  `;

  container.innerHTML = chipsHtml + avgChipHtml;

  container.querySelectorAll(".country-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.dataset.code;
      if (code === "AVG") {
        state.showRegionalAvg = !state.showRegionalAvg;
      } else if (state.activeLineCodes.has(code)) {
        // Pastikan minimal 1 garis tetap aktif
        if (state.activeLineCodes.size > 1 || state.showRegionalAvg) {
          state.activeLineCodes.delete(code);
        }
      } else {
        state.activeLineCodes.add(code);
      }

      clearActivePresets();
      renderCountryChips();
      renderLineChart();
    });
  });
}

function clearActivePresets() {
  document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
}

function setupPresets() {
  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      clearActivePresets();
      btn.classList.add("active");

      const preset = btn.dataset.preset;
      if (preset === "all") {
        state.activeLineCodes = new Set(COUNTRY_CODES);
        state.showRegionalAvg = true;
      } else if (preset === "top5") {
        state.activeLineCodes = new Set(["MYS", "BRN", "SGP", "THA", "IDN"]);
        state.showRegionalAvg = false;
      } else if (preset === "idn-compare") {
        state.activeLineCodes = new Set(["IDN"]);
        state.showRegionalAvg = true;
      }

      renderCountryChips();
      renderLineChart();
    });
  });
}

function setupThemeToggle() {
  const btn = document.getElementById("themeToggle");
  const icon = document.getElementById("themeIcon");
  const label = document.getElementById("themeLabel");

  const applyTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("asean-dashboard-theme", theme);
    if (theme === "dark") {
      icon.textContent = "☀";
      label.textContent = "Mode Terang";
    } else {
      icon.textContent = "☾";
      label.textContent = "Mode Gelap";
    }
  };

  const saved = localStorage.getItem("asean-dashboard-theme") || "light";
  applyTheme(saved);

  btn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    if (state.rows.length > 0) {
      renderBarChart();
      renderPieChart();
      renderLineChart();
    }
  });
}

/* ==========================================================================
   Inisialisasi Aplikasi
   ========================================================================== */
async function initDashboard() {
  setupThemeToggle();
  setupPresets();

  try {
    const response = await fetch(CSV_PATH);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const csvText = await response.text();
    state.rows = parseCSV(csvText);
    state.years = [...new Set(state.rows.map((r) => r.year))].sort((a, b) => a - b);
    state.selectedYear = state.years[state.years.length - 1];

    populateYearSelector();
    renderCountryChips();
    updateKPIs();
    renderBarChart();
    renderPieChart();
    renderLineChart();
    updateSummaryTable();
  } catch (err) {
    console.error("Gagal memuat dataset:", err);
    document.getElementById("errorBanner").hidden = false;
  }
}

document.addEventListener("DOMContentLoaded", initDashboard);