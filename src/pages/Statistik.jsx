import { useEffect, useRef, useCallback, useState } from 'react';
import Chart from 'chart.js/auto';
import { useApp } from '../hooks/useApp';
import { callAPI, generateDemoData } from '../utils/api';
import { CHART_COLORS } from '../utils/constants';
import { formatRupiah } from '../utils/helpers';

export default function Statistik() {
  const { gasUrl, bulan, tahun } = useApp();
  const [data, setData] = useState(null);
  const pieRef = useRef(null); const trendRef = useRef(null);
  const pieChart = useRef(null); const trendChart = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = gasUrl
        ? await callAPI(gasUrl, { action: 'getDashboard', bulan, tahun })
        : generateDemoData(bulan, tahun);
      setData(res.data);
    } catch { setData(generateDemoData(bulan, tahun).data); }
  }, [gasUrl, bulan, tahun]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!data) return;
    if (pieChart.current) { pieChart.current.destroy(); pieChart.current = null; }
    if (trendChart.current) { trendChart.current.destroy(); trendChart.current = null; }
    const labels = Object.keys(data.byKategori || {});
    const values = Object.values(data.byKategori || {});
    if (pieRef.current && labels.length) {
      pieChart.current = new Chart(pieRef.current, {
        type: 'doughnut',
        data: { labels, datasets: [{ data: values, backgroundColor: CHART_COLORS.slice(0, labels.length), borderWidth: 2, borderColor: '#fff' }] },
        options: { cutout: '65%', plugins: { legend: { display: false } } },
      });
    }
    if (trendRef.current && data.trend?.length) {
      trendChart.current = new Chart(trendRef.current, {
        type: 'line',
        data: { labels: data.trend.map((t) => t.label), datasets: [{ data: data.trend.map((t) => t.total), borderColor: '#CF1F25', backgroundColor: 'rgba(207,31,37,.08)', borderWidth: 2.5, fill: true, tension: 0.4, pointBackgroundColor: '#CF1F25', pointRadius: 4 }] },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { callback: (v) => 'Rp ' + (v / 1000).toFixed(0) + 'k', font: { size: 11 } }, grid: { color: '#f0f0f0' } }, x: { ticks: { font: { size: 11 } }, grid: { display: false } } } },
      });
    }
    return () => { pieChart.current?.destroy(); trendChart.current?.destroy(); };
  }, [data]);

  const entries = Object.entries(data?.byKategori || {}).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0);

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-header-left"><h2>Statistik</h2><p>Analisis pola pengeluaran kamu</p></div>
      </div>
      <div className="stats-charts">
        <div className="chart-card-lg">
          <div className="chart-card-title">Distribusi per Kategori</div>
          <canvas ref={pieRef} height={300} />
          <div className="pie-legend">
            {Object.entries(data?.byKategori || {}).map(([l, v], i) => (
              <div key={l} className="pie-legend-item">
                <span className="pie-legend-dot" style={{ background: CHART_COLORS[i] }} />
                <span className="pie-legend-name">{l}</span>
                <span className="pie-legend-pct">{total > 0 ? Math.round((v / total) * 100) : 0}%</span>
              </div>
            ))}
          </div>
        </div>
        <div className="chart-card-lg">
          <div className="chart-card-title">Tren 6 Bulan</div>
          <canvas ref={trendRef} height={300} />
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <div className="section-header"><h3>Ringkasan per Kategori</h3></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Kategori</th><th>Total</th><th>%</th><th>Transaksi</th></tr></thead>
            <tbody>
              {!entries.length ? (
                <tr><td colSpan={4} style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>Tidak ada data</td></tr>
              ) : entries.map(([k, v], i) => (
                <tr key={k}>
                  <td><span style={{ background: CHART_COLORS[i], display: 'inline-block', borderRadius: '50%', width: 10, height: 10, marginRight: 8 }} />{k}</td>
                  <td className="td-nominal">{formatRupiah(v)}</td>
                  <td>{total > 0 ? Math.round((v / total) * 100) : 0}%</td>
                  <td className="td-muted">—</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
