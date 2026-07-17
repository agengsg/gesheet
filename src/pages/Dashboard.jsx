import { useEffect, useRef, useState, useCallback } from "react";
import Chart from "chart.js/auto";
import { useApp } from "../hooks/useApp";
import { callAPI, generateDemoData } from "../utils/api";
import { CHART_COLORS } from "../utils/constants";
import { formatRupiah, formatTanggal, todayIso } from "../utils/helpers";
import Icon from "../icons/Icon";
import Modal from "../components/Modal";
import DatePicker from "../components/DatePicker";

export default function Dashboard({ onNavigate }) {
  const { gasUrl, bulan, tahun, categories, addToast } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const pieRef = useRef(null);
  const lineRef = useRef(null);
  const pieChart = useRef(null);
  const lineChart = useRef(null);

  // Quick add state
  const [qaName, setQaName] = useState("");
  const [qaNominal, setQaNominal] = useState("");
  const [qaKategori, setQaKategori] = useState("");
  const [qaTanggal, setQaTanggal] = useState(todayIso());
  const [qaSaving, setQaSaving] = useState(false);

  // Edit/delete modals
  const [editModal, setEditModal] = useState(false);
  const [editData, setEditData] = useState({});
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      let res = gasUrl
        ? await callAPI(gasUrl, { action: "getDashboard", bulan, tahun })
        : generateDemoData(bulan, tahun);
      setData(res.data);
    } catch {
      const res = generateDemoData(bulan, tahun);
      setData(res.data);
    } finally {
      setLoading(false);
    }
  }, [gasUrl, bulan, tahun]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!data) return;
    if (pieChart.current) {
      pieChart.current.destroy();
      pieChart.current = null;
    }
    const labels = Object.keys(data.byKategori || {});
    const values = Object.values(data.byKategori || {});
    if (pieRef.current && labels.length) {
      pieChart.current = new Chart(pieRef.current, {
        type: "doughnut",
        data: {
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: CHART_COLORS.slice(0, labels.length),
              borderWidth: 2,
              borderColor: "#fff",
            },
          ],
        },
        options: {
          cutout: "65%",
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: { label: (c) => ` ${formatRupiah(c.parsed)}` },
            },
          },
          animation: { animateScale: true },
        },
      });
    }
    if (lineChart.current) {
      lineChart.current.destroy();
      lineChart.current = null;
    }
    if (lineRef.current && data.trend?.length) {
      lineChart.current = new Chart(lineRef.current, {
        type: "line",
        data: {
          labels: data.trend.map((t) => t.label),
          datasets: [
            {
              label: "Pengeluaran",
              data: data.trend.map((t) => t.total),
              borderColor: "#CF1F25",
              backgroundColor: "rgba(207,31,37,.08)",
              borderWidth: 2.5,
              fill: true,
              tension: 0.4,
              pointBackgroundColor: "#CF1F25",
              pointRadius: 4,
              pointHoverRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: { label: (c) => ` ${formatRupiah(c.parsed.y)}` },
            },
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: (v) => "Rp " + (v / 1000).toFixed(0) + "k",
                font: { size: 11 },
              },
              grid: { color: "#f0f0f0" },
            },
            x: { ticks: { font: { size: 11 } }, grid: { display: false } },
          },
        },
      });
    }
    return () => {
      pieChart.current?.destroy();
      lineChart.current?.destroy();
    };
  }, [data]);

  async function handleQuickAdd() {
    if (!qaName.trim()) {
      addToast("Nama wajib diisi", "error");
      return;
    }
    const n = parseFloat(qaNominal);
    if (!n || n <= 0) {
      addToast("Nominal harus lebih dari 0", "error");
      return;
    }
    if (!qaKategori) {
      addToast("Pilih kategori dulu", "error");
      return;
    }
    if (!qaTanggal) {
      addToast("Tanggal wajib diisi", "error");
      return;
    }
    setQaSaving(true);
    try {
      if (!gasUrl) {
        addToast("Pengeluaran dicatat (demo)!", "success");
      } else {
        await callAPI(gasUrl, {
          action: "addTransaction",
          nama: qaName.trim(),
          nominal: n,
          kategori: qaKategori,
          tanggal: qaTanggal,
          catatan: "",
        });
        addToast("Pengeluaran dicatat!", "success");
      }
      setQaName("");
      setQaNominal("");
      setQaTanggal(todayIso());
      load();
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setQaSaving(false);
    }
  }

  function openEdit(row) {
    const iso = row.tanggal
      ? new Date(row.tanggal).toISOString().split("T")[0]
      : "";
    setEditData({ ...row, tanggal: iso });
    setEditModal(true);
  }
  function openDelete(id) {
    setDeleteTarget(id);
    setDeleteModal(true);
  }

  async function saveEdit() {
    const { id, nama, nominal, kategori, tanggal, catatan } = editData;
    if (!nama?.trim()) {
      addToast("Nama wajib diisi", "error");
      return;
    }
    try {
      if (!gasUrl) {
        addToast("Diperbarui (demo)", "success");
      } else {
        await callAPI(gasUrl, {
          action: id ? "updateTransaction" : "addTransaction",
          id,
          nama,
          nominal,
          kategori,
          tanggal,
          catatan,
        });
        addToast("Pengeluaran diperbarui", "success");
      }
      setEditModal(false);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  }

  async function doDelete() {
    try {
      if (!gasUrl) {
        addToast("Data dihapus (demo)", "success");
      } else {
        await callAPI(gasUrl, {
          action: "deleteTransaction",
          id: deleteTarget,
        });
        addToast("Data berhasil dihapus", "success");
      }
      setDeleteModal(false);
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
  }

  const labels = Object.keys(data?.byKategori || {});
  const values = Object.values(data?.byKategori || {});
  const totalKat = values.reduce((a, b) => a + b, 0);
  const pct = data?.persentase ?? 0;
  const barClass = pct >= 100 ? "danger" : pct >= 80 ? "warning" : "success";

  return (
    <div className="page">
      {/* Summary Cards */}
      <div className="summary-cards">
        {[
          {
            icon: "totalpengeluaran",
            label: "Total Pengeluaran",
            val: formatRupiah(data?.totalBulanIni),
            sub: `${data?.jumlahTransaksi ?? 0} transaksi`,
            color: "red",
          },
          {
            icon: "budget",
            label: "Budget Bulanan",
            val: formatRupiah(data?.budget),
            sub: "bulan ini",
            color: "blue",
          },
          {
            icon: "spending",
            label: "Sisa Budget",
            val: formatRupiah(data?.sisaBudget),
            sub: `${pct}% terpakai`,
            color: "green",
          },
          {
            icon: "transaksi",
            label: "Transaksi",
            val: data?.jumlahTransaksi ?? 0,
            sub: "bulan ini",
            color: "purple",
          },
        ].map(({ icon, label, val, sub, color }) => (
          <div key={label} className={`card card-summary ${color}`}>
            <div className={`card-icon-wrap ${color}`}>
              <Icon name={icon} className="gs-icon gs-icon-md" />
            </div>
            <div className="card-label">{label}</div>
            <div className="card-value">{loading ? "—" : val}</div>
            <div className="card-sub">{sub}</div>
            {color === "green" && (
              <div className="budget-progress">
                <div
                  className={`budget-progress-bar ${barClass}`}
                  style={{ width: Math.min(100, pct) + "%" }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-card-title">Pengeluaran per Kategori</div>
          <div className="chart-wrapper">
            <canvas ref={pieRef} height={220} />
          </div>
          <div className="pie-legend">
            {labels.map((l, i) => (
              <div key={l} className="pie-legend-item">
                <span
                  className="pie-legend-dot"
                  style={{ background: CHART_COLORS[i] }}
                />
                <span className="pie-legend-name">{l}</span>
                <span className="pie-legend-pct">
                  {totalKat > 0 ? Math.round((values[i] / totalKat) * 100) : 0}%
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="chart-card">
          <div className="chart-card-title">Tren Pengeluaran (6 Bulan)</div>
          <div className="chart-wrapper">
            <canvas ref={lineRef} height={220} />
          </div>
        </div>
      </div>

      {/* Quick Add */}
      <div className="quick-add-card">
        <div className="quick-add-title">
          <Icon name="spending" className="gs-icon" />
          Catat Pengeluaran
        </div>
        <div className="quick-add-form">
          <div className="form-group">
            <label>
              Nama <span style={{ opacity: 0.5 }}>*</span>
            </label>
            <input
              type="text"
              placeholder="Contoh: Makan siang"
              maxLength={100}
              value={qaName}
              onChange={(e) => setQaName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>
              Nominal <span style={{ opacity: 0.5 }}>*</span>
            </label>
            <input
              type="number"
              placeholder="50000"
              min="1"
              value={qaNominal}
              onChange={(e) => setQaNominal(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>
              Kategori <span style={{ opacity: 0.5 }}>*</span>
            </label>
            <select
              value={qaKategori}
              onChange={(e) => setQaKategori(e.target.value)}
            >
              <option value="">Pilih kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.nama}>
                  {c.nama}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Tanggal</label>
            <DatePicker
              value={qaTanggal}
              onChange={setQaTanggal}
              className="date-select-qa"
            />
          </div>
          <button
            className="btn btn-white"
            onClick={handleQuickAdd}
            disabled={qaSaving}
          >
            {qaSaving ? "Menyimpan..." : "+ Catat"}
          </button>
        </div>
      </div>

      {/* Recent table */}
      <div className="section-header">
        <h3>Riwayat Transaksi Terbaru</h3>
        <button
          className="btn btn-outline btn-sm"
          onClick={() => onNavigate("pengeluaran")}
        >
          Lihat Semua
        </button>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Nama</th>
              <th>Kategori</th>
              <th>Catatan</th>
              <th>Nominal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {!data?.recentTransactions?.length ? (
              <tr>
                <td colSpan={6}>
                  <div className="empty-state">
                    <div className="empty-state-icon">📋</div>
                    <h3>Belum ada transaksi</h3>
                    <p>Catat pengeluaran pertama kamu!</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.recentTransactions.map((r) => (
                <tr key={r.id}>
                  <td className="td-muted">{formatTanggal(r.tanggal)}</td>
                  <td>
                    <strong>{r.nama}</strong>
                  </td>
                  <td>
                    <span className="badge badge-kategori">{r.kategori}</span>
                  </td>
                  <td className="td-muted">{r.catatan || "-"}</td>
                  <td className="td-nominal">{formatRupiah(r.nominal)}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="btn-icon edit"
                        onClick={() => openEdit(r)}
                      >
                        <Icon name="edit" className="gs-icon gs-icon-sm" />
                      </button>
                      <button
                        className="btn-icon danger"
                        onClick={() => openDelete(r.id)}
                      >
                        <Icon name="hapus" className="gs-icon gs-icon-sm" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      <Modal
        open={editModal}
        onClose={() => setEditModal(false)}
        title="Edit Pengeluaran"
        footer={
          <>
            <button
              className="btn btn-outline"
              onClick={() => setEditModal(false)}
            >
              Batal
            </button>
            <button className="btn btn-primary" onClick={saveEdit}>
              Simpan
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Nama</label>
          <input
            className="form-control"
            type="text"
            value={editData.nama || ""}
            onChange={(e) => setEditData({ ...editData, nama: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Nominal</label>
          <input
            className="form-control"
            type="number"
            value={editData.nominal || ""}
            onChange={(e) =>
              setEditData({ ...editData, nominal: e.target.value })
            }
          />
        </div>
        <div className="form-group">
          <label className="form-label">Tanggal</label>
          <DatePicker
            value={editData.tanggal || ""}
            onChange={(val) => setEditData({ ...editData, tanggal: val })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Catatan</label>
          <input
            className="form-control"
            type="text"
            value={editData.catatan || ""}
            onChange={(e) =>
              setEditData({ ...editData, catatan: e.target.value })
            }
          />
        </div>
        <div className="form-group">
          <label className="form-label">Kategori</label>
          <select
            className="form-control"
            value={editData.kategori || ""}
            onChange={(e) =>
              setEditData({ ...editData, kategori: e.target.value })
            }
          >
            <option value="">Pilih kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.nama}>
                {c.nama}
              </option>
            ))}
          </select>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Hapus Data"
        maxWidth={360}
        footer={
          <>
            <button
              className="btn btn-outline"
              onClick={() => setDeleteModal(false)}
            >
              Batal
            </button>
            <button className="btn btn-danger" onClick={doDelete}>
              Hapus
            </button>
          </>
        }
      >
        <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
          Yakin hapus pengeluaran ini? Data tidak bisa dikembalikan.
        </p>
      </Modal>
    </div>
  );
}
