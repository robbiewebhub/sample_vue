// src/helper/renderChart.js
import Chart from 'chart.js/auto';

const FLAG = '__chartInstance__';

function parseConfig(el) {
  const raw = el.getAttribute('data-chart') || el.dataset.chart;
  if (!raw) return null;
  try { return JSON.parse(raw); }
  catch { return JSON.parse(raw.replaceAll('&quot;', '"')); }
}

export function bootCharts(root) {
  if (!root) return;
  const scope = root.querySelectorAll ? root : root.body; // Document or Element
  const canvases = scope.querySelectorAll('canvas[data-chart]');

  canvases.forEach((cv) => {
    if (cv[FLAG]) return; // already rendered
    const cfg = parseConfig(cv);
    if (!cfg) return;

    const {
      type = 'bar',
      labels = [],
      datasets = [],
      title = '',
      yAxisMin,
      yAxisMax,
    } = cfg;

    // guarantee some height (0px => invisible)
    if (!cv.style.height) cv.style.height = '320px';
    if (!cv.style.width) cv.style.width = '100%';

    const data = { labels, datasets };
    const options = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: { display: !!title, text: title },
        legend: { display: true },
        tooltip: { enabled: true },
      },
      scales: {
        x: { type: 'category' },
        y: { min: yAxisMin ?? undefined, max: yAxisMax ?? undefined },
      },
    };

    // wait a frame so layout is computed
    requestAnimationFrame(() => {
      const ctx = cv.getContext('2d');
      cv[FLAG] = new Chart(ctx, { type, data, options });
    });
  });
}

export function destroyCharts(root) {
  if (!root) return;
  const scope = root.querySelectorAll ? root : root.body;
  scope.querySelectorAll('canvas[data-chart]').forEach((cv) => {
    cv[FLAG]?.destroy?.();
    delete cv[FLAG];
  });
}
