import Icon from "../icons/Icon";
import { useApp } from "../hooks/useApp";
import geSheet from "../../public/assets/icons/gesheet-logo.svg";

const NAV_MAIN = [
  { page: "dashboard", label: "Dashboard", icon: "dashboard" },
  { page: "pengeluaran", label: "Pengeluaran", icon: "spending" },
  { page: "statistik", label: "Statistik", icon: "statistic" },
];
const NAV_SETTINGS = [
  { page: "budget", label: "Budget", icon: "budget" },
  { page: "kategori", label: "Kategori", icon: "kategori" },
  { page: "export", label: "Export", icon: "export" },
  { page: "settings", label: "Pengaturan", icon: "setting" },
];

export default function Sidebar({ open, onClose }) {
  const { currentPage, setCurrentPage } = useApp();

  function navigate(page) {
    setCurrentPage(page);
    onClose();
  }

  return (
    <>
      <div
        className={`sidebar-overlay ${open ? "show" : ""}`}
        onClick={onClose}
      />
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div
          className="sidebar-brand"
          onClick={() => window.location.reload()}
          style={{ cursor: "pointer" }}
        >
          <div className="brand-icon">
            <img src={geSheet} alt="Ge" />
          </div>
          <div className="brand-text">
            <div className="brand-name">GeSheet</div>
            <div className="brand-sub">Pengeluaran Bulanan</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Menu Utama</div>
          {NAV_MAIN.map(({ page, label, icon }) => (
            <button
              key={page}
              className={`nav-item ${currentPage === page ? "active" : ""}`}
              onClick={() => navigate(page)}
            >
              <Icon name={icon} className="gs-icon" />
              {label}
            </button>
          ))}

          <div className="nav-section-label">Pengaturan</div>
          {NAV_SETTINGS.map(({ page, label, icon }) => (
            <button
              key={page}
              className={`nav-item ${currentPage === page ? "active" : ""}`}
              onClick={() => navigate(page)}
            >
              <Icon name={icon} className="gs-icon" />
              {label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          GeSheet v2.1.5 ·{" "}
          <a
            href="https://www.instagram.com/ageng.sg"
            target="blank"
            rel="noopener noreferrer"
          >
            Gee
          </a>
        </div>
      </aside>
    </>
  );
}
