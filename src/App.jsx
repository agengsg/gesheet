import { useState, useEffect, useRef } from 'react';
import { AppProvider, useApp } from './hooks/useApp';
import { callAPI, DEMO_CATEGORIES } from './utils/api';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import Pengeluaran from './pages/Pengeluaran';
import Statistik from './pages/Statistik';
import Budget from './pages/Budget';
import Kategori from './pages/Kategori';
import Export from './pages/Export';
import Settings from './pages/Settings';
import './style.css';

function AppShell() {
  const { gasUrl, currentPage, setCurrentPage, setCategories, addToast } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const sidebarOpenRef = useRef(false);

  // Sync ref dengan state supaya swipe handler selalu baca nilai terbaru
  useEffect(() => {
    sidebarOpenRef.current = sidebarOpen;
  }, [sidebarOpen]);

  // Load categories on boot
  useEffect(() => {
    async function boot() {
      try {
        const data = gasUrl
          ? (await callAPI(gasUrl, { action: 'getCategories' })).data
          : DEMO_CATEGORIES;
        setCategories(data);
      } catch {
        setCategories(DEMO_CATEGORIES);
      }
    }
    boot();
  }, [gasUrl]);

  // Demo mode warning
  useEffect(() => {
    if (!gasUrl) {
      setTimeout(() => addToast('Mode Demo aktif — set URL Apps Script di menu Pengaturan', 'warning', 6000), 1500);
    }
  }, []);

  // Swipe gesture — pakai ref buat hindari stale closure
  useEffect(() => {
    const SWIPE_MIN = 60;   // min horizontal px yang dianggap swipe
    const EDGE_ZONE = 60;   // zona tepi kiri layar untuk trigger buka sidebar
    const MAX_VERT  = 80;   // max vertical drift sebelum dianggap scroll bukan swipe

    function onStart(e) {
      touchStartX.current = e.touches[0].clientX;
      touchStartY.current = e.touches[0].clientY;
    }

    function onEnd(e) {
      const startX = touchStartX.current;
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = Math.abs(e.changedTouches[0].clientY - touchStartY.current);
      touchStartX.current = null;
      touchStartY.current = null;

      // Abaikan kalau lebih banyak gerak vertikal (user lagi scroll)
      if (dy > MAX_VERT) return;

      const isOpen = sidebarOpenRef.current;

      // Swipe kanan dari zona tepi kiri → buka sidebar
      if (!isOpen && dx > SWIPE_MIN && startX <= EDGE_ZONE) {
        setSidebarOpen(true);
        return;
      }
      // Swipe kiri saat sidebar terbuka → tutup sidebar
      if (isOpen && dx < -SWIPE_MIN) {
        setSidebarOpen(false);
      }
    }

    document.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('touchend',   onEnd,   { passive: true });
    return () => {
      document.removeEventListener('touchstart', onStart);
      document.removeEventListener('touchend',   onEnd);
    };
  }, []); // intentionally [] — handler pakai ref, bukan state langsung

  const pages = {
    dashboard:   <Dashboard onNavigate={setCurrentPage} />,
    pengeluaran: <Pengeluaran />,
    statistik:   <Statistik />,
    budget:      <Budget />,
    kategori:    <Kategori />,
    export:      <Export />,
    settings:    <Settings />,
  };

  return (
    <div className="app-wrapper">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main">
        <Topbar onHamburger={() => setSidebarOpen((v) => !v)} />
        {pages[currentPage] || pages.dashboard}
      </div>
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
