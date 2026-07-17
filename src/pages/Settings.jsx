import { useState } from 'react';
import { useApp } from '../hooks/useApp';
import { callAPI } from '../utils/api';
import Icon from '../icons/Icon';

export default function Settings() {
  const { gasUrl, setGasUrl, bulan, tahun, addToast } = useApp();
  const [url, setUrl] = useState(gasUrl);
  const [testing, setTesting] = useState(false);

  function save() {
    if (!url.trim()) { addToast('URL tidak boleh kosong', 'error'); return; }
    if (!url.startsWith('https://script.google.com')) { addToast('URL harus dari script.google.com', 'error'); return; }
    setGasUrl(url.trim());
    addToast('URL Apps Script disimpan!', 'success');
  }

  async function test() {
    if (!gasUrl) { addToast('Simpan URL dulu', 'warning'); return; }
    setTesting(true);
    try {
      await callAPI(gasUrl, { action: 'getDashboard', bulan, tahun });
      addToast('Koneksi berhasil! ✅', 'success');
    } catch (e) { addToast('Koneksi gagal: ' + e.message, 'error'); }
    finally { setTesting(false); }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-header-left"><h2>Pengaturan</h2><p>Konfigurasi koneksi dan preferensi aplikasi</p></div>
      </div>
      <div className="card" style={{ maxWidth: 500, padding: 24 }}>
        <h3 className="setting-section-title">
          <Icon name="url" className="gs-icon gs-icon-md" />
          Koneksi Apps Script
        </h3>
        <div className="form-group">
          <label className="form-label">URL Google Apps Script <span className="required">*</span></label>
          <input type="url" className="form-control" placeholder="https://script.google.com/macros/s/..."
            value={url} onChange={(e) => setUrl(e.target.value)} />
          <span className="form-hint">Paste URL deployment Google Apps Script kamu di sini</span>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          <button className="btn btn-primary" onClick={save}>Simpan URL</button>
          <button className="btn btn-outline" onClick={test} disabled={testing}>
            {testing ? 'Testing...' : 'Test Koneksi'}
          </button>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '24px 0' }} />

        <h3 className="setting-section-title">
          <Icon name="aboutapps" className="gs-icon gs-icon-md" />
          Tentang Aplikasi
        </h3>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.8 }}>
          <p><strong>GeSheet</strong> v2.1.5</p>
          <p>Sistem Pengeluaran Bulanan berbasis Google Sheets</p>
          <p>Stack: React 18 + Vite + Google Apps Script</p>
          <p style={{ marginTop: 8 }}>Dibuat oleh <strong><a href="https://www.instagram.com/ageng.sg" target='blank' rel="noopener noreferrer">Gee</a></strong> · KoncoVisual.id</p>
        </div>
      </div>
    </div>
  );
}
