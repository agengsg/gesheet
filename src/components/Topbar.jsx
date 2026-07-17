import { BULAN_NAMA } from '../utils/constants';
import { useApp } from '../hooks/useApp';
import Icon from '../icons/Icon';

const PAGE_TITLES = {
  dashboard: 'Dashboard', pengeluaran: 'Pengeluaran',
  statistik: 'Statistik', budget: 'Budget',
  kategori: 'Kategori', export: 'Export', settings: 'Pengaturan',
};

const curYear = new Date().getFullYear();
const YEARS = Array.from({ length: 4 }, (_, i) => curYear - 2 + i);

export default function Topbar({ onHamburger }) {
  const { currentPage, bulan, setBulan, tahun, setTahun } = useApp();

  return (
    <header className="topbar">
      <button className="topbar-hamburger" onClick={onHamburger}>
        <Icon name="menu" className="gs-icon" />
      </button>
      <div className="topbar-title">{PAGE_TITLES[currentPage] || currentPage}</div>
      <div className="topbar-period">
        <select value={bulan} onChange={(e) => setBulan(Number(e.target.value))}>
          {BULAN_NAMA.slice(1).map((n, i) => (
            <option key={i + 1} value={i + 1}>{n}</option>
          ))}
        </select>
        <select value={tahun} onChange={(e) => setTahun(Number(e.target.value))}>
          {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
    </header>
  );
}
