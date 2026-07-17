import { useApp } from "../hooks/useApp";
import { callAPI, generateDemoData } from "../utils/api";
import { BULAN_NAMA } from "../utils/constants";
import { formatRupiah, formatTanggal } from "../utils/helpers";
import Icon from "../icons/Icon";
import { useState } from "react";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import "jspdf-autotable";

export default function Export() {
  const { gasUrl, bulan, tahun, addToast } = useApp();
  const [pdfLoading, setPdfLoading] = useState(false);
  const [xlsLoading, setXlsLoading] = useState(false);

  async function getRows() {
    if (!gasUrl) return generateDemoData(bulan, tahun).data.recentTransactions;
    const res = await callAPI(gasUrl, {
      action: "getTransactions",
      bulan,
      tahun,
    });
    return res.data;
  }

  async function exportPDF() {
    setPdfLoading(true);
    try {
      const rows = await getRows();
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      const margin = 20,
        pageW = 210;
      doc.setFillColor(207, 31, 37);
      doc.rect(0, 0, pageW, 32, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.setFont(undefined, "bold");
      doc.text("GeSheet", margin, 14);
      doc.setFontSize(10);
      doc.setFont(undefined, "normal");
      doc.text("Laporan Pengeluaran Bulanan", margin, 21);
      doc.text(`${BULAN_NAMA[bulan]} ${tahun}`, margin, 28);
      doc.setTextColor(30, 41, 59);
      let y = 42;
      const total = rows.reduce((s, r) => s + (r.nominal || 0), 0);
      doc.autoTable({
        startY: y,
        head: [["Tanggal", "Nama", "Kategori", "Catatan", "Nominal"]],
        body: rows.map((r) => [
          formatTanggal(r.tanggal),
          r.nama,
          r.kategori,
          r.catatan || "",
          formatRupiah(r.nominal),
        ]),
        styles: { fontSize: 8.5, cellPadding: 3 },
        headStyles: {
          fillColor: [207, 31, 37],
          textColor: 255,
          fontStyle: "bold",
        },
        alternateRowStyles: { fillColor: [246, 247, 251] },
        columnStyles: { 4: { halign: "right", fontStyle: "bold" } },
        margin: { left: margin, right: margin },
      });
      doc.save(`GeSheet_${BULAN_NAMA[bulan]}_${tahun}.pdf`);
      addToast("PDF berhasil diunduh!", "success");
    } catch (e) {
      addToast("Gagal export PDF: " + e.message, "error");
    } finally {
      setPdfLoading(false);
    }
  }

  async function exportExcel() {
    setXlsLoading(true);
    try {
      const rows = await getRows();
      const wsData = [
        ["Tanggal", "Nama", "Kategori", "Nominal", "Catatan"],
        ...rows.map((r) => [
          formatTanggal(r.tanggal),
          r.nama,
          r.kategori,
          r.nominal,
          r.catatan || "",
        ]),
      ];
      const ws = XLSX.utils.aoa_to_sheet(wsData);
      ws["!cols"] = [
        { wch: 14 },
        { wch: 28 },
        { wch: 16 },
        { wch: 14 },
        { wch: 30 },
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, `${BULAN_NAMA[bulan]} ${tahun}`);
      XLSX.writeFile(wb, `GeSheet_${BULAN_NAMA[bulan]}_${tahun}.xlsx`);
      addToast("Excel berhasil diunduh!", "success");
    } catch (e) {
      addToast("Gagal export Excel: " + e.message, "error");
    } finally {
      setXlsLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-header-left">
          <h2>Export Data</h2>
          <p>Unduh laporan dalam format PDF atau Excel</p>
        </div>
      </div>
      <div className="export-cards">
        <div className="export-card">
          <Icon name="pdf" className="gs-icon gs-icon-xl" />
          <h3>Export PDF</h3>
          <p>
            Laporan lengkap dengan header, tabel transaksi, total pengeluaran,
            dan ringkasan budget.
          </p>
          <button
            className="btn btn-primary"
            onClick={exportPDF}
            disabled={pdfLoading}
          >
            <Icon name="pdf" className="gs-icon gs-icon-sm" />
            {pdfLoading ? "Generating..." : "Download PDF"}
          </button>
        </div>
        <div className="export-card">
          <Icon name="excel" className="gs-icon gs-icon-xl" />
          <h3>Export Excel</h3>
          <p>
            Data transaksi dalam format .xlsx siap pakai untuk analisis lanjutan
            di spreadsheet.
          </p>
          <button
            className="btn btn-success"
            onClick={exportExcel}
            disabled={xlsLoading}
          >
            <Icon name="excel" className="gs-icon gs-icon-sm" />
            {xlsLoading ? "Generating..." : "Download Excel"}
          </button>
        </div>
      </div>
    </div>
  );
}
