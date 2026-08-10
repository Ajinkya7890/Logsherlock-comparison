const comparisonData = JSON.parse(
  document.getElementById("comparison-data").textContent
);

const featureColors = {
  native: "#34d399",
  partial: "#fbbf24",
  manual: "#94a3b8",
  planned: "#8b5cf6",
  community: "#60a5fa",
  configuration: "#6ee7ff",
  external: "#6ee7ff"
};

function classifyFeature(value) {
  const normalized = String(value).toLowerCase();

  if (normalized === "native") {
    return "native";
  }

  if (
    normalized.includes("requires") ||
    normalized.includes("configured") ||
    normalized.includes("configuration")
  ) {
    return "partial";
  }

  if (normalized.includes("manual")) {
    return "manual";
  }

  if (normalized.includes("planned")) {
    return "planned";
  }

  if (normalized.includes("community")) {
    return "community";
  }

  if (normalized.includes("external")) {
    return "external";
  }

  return "manual";
}

function pillMarkup(value) {
  const kind = classifyFeature(value);
  const label = kind === "partial" ? "Requires configuration" : value;
  return `<span class="feature-pill ${kind}">${label}</span>`;
}

function populateFeatureMatrix() {
  const tbody = document.querySelector("#feature-matrix-table tbody");
  tbody.innerHTML = comparisonData.featureRows
    .map((row) => {
      return `
        <tr>
          <td>${row.name}</td>
          <td>${pillMarkup(row.LogSherlock)}</td>
          <td>${pillMarkup(row.Datadog)}</td>
          <td>${pillMarkup(row.Splunk)}</td>
          <td>${pillMarkup(row["ELK Stack"])}</td>
          <td>${pillMarkup(row["Grafana Loki"])}</td>
        </tr>
      `;
    })
    .join("");
}

function chartBaseOptions() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1400,
      easing: "easeOutQuart"
    },
    plugins: {
      legend: {
        labels: {
          color: "#d9e6f4",
          usePointStyle: true,
          pointStyle: "circle",
          boxWidth: 10,
          padding: 18,
          font: {
            family: "Inter"
          }
        }
      },
      tooltip: {
        backgroundColor: "rgba(4, 10, 20, 0.96)",
        borderColor: "rgba(148, 163, 184, 0.2)",
        borderWidth: 1,
        titleColor: "#f4f9ff",
        bodyColor: "#d6e5f6",
        padding: 12,
        cornerRadius: 12
      }
    }
  };
}

function makeGradient(ctx, chartArea, stops) {
  const gradient = ctx.createLinearGradient(0, chartArea.bottom, chartArea.right, chartArea.top);
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  return gradient;
}

function createRadarChart() {
  const canvas = document.getElementById("radarChart");
  const ctx = canvas.getContext("2d");

  new Chart(ctx, {
    type: "radar",
    data: {
      labels: comparisonData.radarAxes,
      datasets: [
        {
          label: "LogSherlock",
          data: comparisonData.radarValues.LogSherlock,
          fill: true,
          borderColor: "#6ee7ff",
          backgroundColor: "rgba(110, 231, 255, 0.18)",
          pointBackgroundColor: "#6ee7ff",
          pointBorderColor: "#071018",
          pointHoverBackgroundColor: "#fff",
          pointHoverBorderColor: "#6ee7ff"
        },
        {
          label: "Datadog",
          data: comparisonData.radarValues.Datadog,
          fill: true,
          borderColor: "#60a5fa",
          backgroundColor: "rgba(96, 165, 250, 0.12)",
          pointBackgroundColor: "#60a5fa"
        },
        {
          label: "Splunk",
          data: comparisonData.radarValues.Splunk,
          fill: true,
          borderColor: "#f59e0b",
          backgroundColor: "rgba(245, 158, 11, 0.10)",
          pointBackgroundColor: "#f59e0b"
        },
        {
          label: "ELK Stack",
          data: comparisonData.radarValues["ELK Stack"],
          fill: true,
          borderColor: "#94a3b8",
          backgroundColor: "rgba(148, 163, 184, 0.09)",
          pointBackgroundColor: "#94a3b8"
        },
        {
          label: "Grafana Loki",
          data: comparisonData.radarValues["Grafana Loki"],
          fill: true,
          borderColor: "#8b5cf6",
          backgroundColor: "rgba(139, 92, 246, 0.10)",
          pointBackgroundColor: "#8b5cf6"
        }
      ]
    },
    options: {
      ...chartBaseOptions(),
      scales: {
        r: {
          angleLines: {
            color: "rgba(148, 163, 184, 0.18)"
          },
          grid: {
            color: "rgba(148, 163, 184, 0.16)"
          },
          suggestedMin: 0,
          suggestedMax: 10,
          ticks: {
            display: false,
            stepSize: 2
          },
          pointLabels: {
            color: "#d9e6f4",
            font: {
              family: "Inter",
              size: 11,
              weight: 600
            }
          }
        }
      }
    }
  });
}

function createTimeChart() {
  const canvas = document.getElementById("timeChart");
  const ctx = canvas.getContext("2d");

  new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Datadog", "Splunk", "ELK Stack", "Grafana Loki", "LogSherlock"],
      datasets: [
        {
          label: "Minutes to investigate incident",
          data: [45, 40, 55, 50, 12],
          borderRadius: 14,
          borderSkipped: false,
          backgroundColor: (context) => {
            const chart = context.chart;
            const { chartArea } = chart;
            if (!chartArea) {
              return "#6ee7ff";
            }
            return makeGradient(chart.ctx, chartArea, [
              [0, "#34d399"],
              [0.5, "#6ee7ff"],
              [1, "#8b5cf6"]
            ]);
          }
        }
      ]
    },
    options: {
      ...chartBaseOptions(),
      indexAxis: "y",
      scales: {
        x: {
          beginAtZero: true,
          grid: {
            color: "rgba(148, 163, 184, 0.12)"
          },
          ticks: {
            color: "#c5d3e5"
          }
        },
        y: {
          grid: {
            display: false
          },
          ticks: {
            color: "#d9e6f4"
          }
        }
      }
    }
  });
}

function createFeatureChart() {
  const canvas = document.getElementById("featureChart");
  const ctx = canvas.getContext("2d");
  const labels = comparisonData.featureRows.map((item) => item.name);

  const datasets = [
    ["LogSherlock", "#6ee7ff"],
    ["Datadog", "#60a5fa"],
    ["Splunk", "#f59e0b"],
    ["ELK Stack", "#94a3b8"],
    ["Grafana Loki", "#8b5cf6"]
  ].map(([name, color]) => {
    const values = comparisonData.featureRows.map((row) => {
      const status = row[name];
      const kind = classifyFeature(status);
      if (kind === "native") return 3;
      if (kind === "partial" || kind === "configuration" || kind === "external") return 2;
      if (kind === "planned") return 1.5;
      if (kind === "community") return 1.8;
      return 1;
    });

    return {
      label: name,
      data: values,
      backgroundColor: color,
      borderColor: color,
      borderWidth: 0,
      borderRadius: 10,
      borderSkipped: false,
      stack: "features"
    };
  });

  new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets
    },
    options: {
      ...chartBaseOptions(),
      scales: {
        x: {
          stacked: true,
          ticks: {
            color: "#c5d3e5",
            callback(value) {
              return value === 1 ? "Manual" : value === 2 ? "Partial" : value === 3 ? "Native" : "";
            }
          },
          grid: {
            color: "rgba(148, 163, 184, 0.12)"
          }
        },
        y: {
          stacked: true,
          grid: {
            display: false
          },
          ticks: {
            color: "#d9e6f4"
          }
        }
      },
      plugins: {
        ...chartBaseOptions().plugins,
        tooltip: {
          ...chartBaseOptions().plugins.tooltip,
          callbacks: {
            label(context) {
              const raw = context.raw;
              const level = raw >= 3 ? "Native" : raw >= 2 ? "Partial / configured" : "Manual support";
              return `${context.dataset.label}: ${level}`;
            }
          }
        }
      }
    }
  });
}

function createHeatmapChart() {
  const canvas = document.getElementById("heatmapChart");
  const ctx = canvas.getContext("2d");
  const xLabels = comparisonData.heatmapLabels;
  const yLabels = ["Datadog", "Splunk", "ELK Stack", "Grafana Loki", "LogSherlock"];

  const points = [];
  yLabels.forEach((platform, rowIndex) => {
    comparisonData.heatmapValues[platform].forEach((value, colIndex) => {
      points.push({ x: colIndex, y: rowIndex, v: value, platform });
    });
  });

  new Chart(ctx, {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "Operational posture",
          data: points,
          pointRadius: 24,
          pointHoverRadius: 27,
          pointBackgroundColor: (context) => {
            const value = context.raw.v;
            if (value >= 8) return "rgba(52, 211, 153, 0.82)";
            if (value >= 6) return "rgba(110, 231, 255, 0.78)";
            if (value >= 4) return "rgba(251, 191, 36, 0.72)";
            return "rgba(148, 163, 184, 0.72)";
          },
          pointBorderColor: "rgba(7, 16, 24, 0.9)",
          pointBorderWidth: 2,
          pointStyle: "rectRounded",
          showLine: false
        }
      ]
    },
    options: {
      ...chartBaseOptions(),
      plugins: {
        ...chartBaseOptions().plugins,
        tooltip: {
          ...chartBaseOptions().plugins.tooltip,
          callbacks: {
            title(items) {
              const item = items[0].raw;
              return `${item.platform} / ${xLabels[item.x]}`;
            },
            label(item) {
              const value = item.raw.v;
              return `Relative score: ${value}/10`;
            }
          }
        }
      },
      scales: {
        x: {
          type: "linear",
          min: -0.5,
          max: xLabels.length - 0.5,
          ticks: {
            color: "#d9e6f4",
            stepSize: 1,
            callback(value) {
              return xLabels[value] ?? "";
            }
          },
          grid: {
            color: "rgba(148, 163, 184, 0.12)"
          }
        },
        y: {
          min: -0.5,
          max: yLabels.length - 0.5,
          ticks: {
            color: "#d9e6f4",
            stepSize: 1,
            callback(value) {
              return yLabels[value] ?? "";
            }
          },
          grid: {
            color: "rgba(148, 163, 184, 0.12)"
          }
        }
      }
    },
    plugins: [
      {
        id: "heatmapLabels",
        afterDatasetsDraw(chart) {
          const {
            ctx,
            scales: { x, y }
          } = chart;

          ctx.save();
          ctx.fillStyle = "#08131f";
          ctx.font = "600 12px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";

          chart.data.datasets[0].data.forEach((point) => {
            const xPixel = x.getPixelForValue(point.x);
            const yPixel = y.getPixelForValue(point.y);
            ctx.fillText(String(point.v), xPixel, yPixel);
          });

          ctx.restore();
        }
      }
    ]
  });
}

function renderNotes() {
  const footer = document.querySelector(".footer-meta");
  comparisonData.notes.forEach((note) => {
    const span = document.createElement("span");
    span.textContent = note;
    footer.appendChild(span);
  });
}

populateFeatureMatrix();
createRadarChart();
createTimeChart();
createFeatureChart();
createHeatmapChart();
renderNotes();
