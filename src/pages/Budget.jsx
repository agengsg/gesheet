import { useEffect, useState, useCallback } from 'react';
import { useApp } from '../hooks/useApp';
import { callAPI } from '../utils/api';
import { BULAN_NAMA } from '../utils/constants';
import { formatRupiah } from '../utils/helpers';

const curYear = new Date().getFullYear();
const YEARS = Array.from({ length: 4 }, (_, i) => curYear - 1 + i);

export default function Budget() {
  const { gasUrl, bulan, tahun, addToast } = useApp();
  const [selBulan, setSelBulan] = useState(bulan);
  const [selTahun, setSelTahun] = useState(tahun);
  const [nominal, setNominal] = useState('');
  const [list, setList] = useState([]);
  const [saving, setSaving] = useState(false);

  const loadBudget = useCallback(async () => {
    if (!gasUrl) { setNominal('3000000'); return; }
    try {
      const res = await callAPI(gasUrl, { action: 'getBudget', bulan: selBulan, tahun: selTahun });
      setNominal(res.data.budget || '');
    } catch {}
  }, [gasUrl, selBulan, selTahun]);

  const loadAll = useCallback(async () => {
    if (!gasUrl) {
      setList([{ bulan: 6, tahun: 2026, budget: 3000000 }, { bulan: 7, tahun: 2026, budget: 4000000 }]);
      return;
    }
    try {
      const res = await callAPI(gasUrl, { action: 'getAllBudgets' });
      setList(res.data);
    } catch { setList([]); }
  }, [gasUrl]);

  useEffect(() => { loadBudget(); }, [loadBudget]);
  useEffect(() => { loadAll(); }, [loadAll]);

  async function save() {
    const b = parseFloat(nominal);
    if (b < 0) { addToast('Budget tidak boleh negatif', 'error'); return; }
    setSaving(true);
    try {
      if (!gasUrl) { addToast('Budget disimpan (demo)', 'success'); return; }
      await callAPI(gasUrl, { action: 'setBudget', bulan: selBulan, tahun: selTahun, budget: b });
      addToast(`Budget ${BULAN_NAMA[selBulan]} ${selTahun} disimpan`, 'success');
      loadAll();
    } catch (e) { addToast(e.message, 'error'); }
    finally { setSaving(false); }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-header-left"><h2>Budget Bulanan</h2><p>Atur batas pengeluaran tiap bulan</p></div>
      </div>
      <div className="budget-form-card">
        <h3 style={{ marginBottom: 16 }}>Set Budget</h3>
        <div className="form-group">
          <label className="form-label">Bulan <span className="required">*</span></label>
          <select className="form-control" value={selBulan} onChange={(e) => setSelBulan(Number(e.target.value))}>
            {BULAN_NAMA.slice(1).map((n, i) => <option key={i+1} value={i+1}>{n}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Tahun <span className="required">*</span></label>
          <select className="form-control" value={selTahun} onChange={(e) => setSelTahun(Number(e.target.value))}>
            {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Nominal Budget (Rp) <span className="required">*</span></label>
          <input type="number" className="form-control" placeholder="3000000" min="0" value={nominal} onChange={(e) => setNominal(e.target.value)} />
          <span className="form-hint">Masukkan 0 untuk menghapus budget</span>
        </div>
        <button className="btn btn-primary btn-block" onClick={save} disabled={saving}>
          {saving ? 'Menyimpan...' : 'Simpan Budget'}
        </button>
      </div>

      <div className="budget-list-card">
        <h3 style={{ marginBottom: 12 }}>Budget yang Sudah Diset</h3>
        {!list.length ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Belum ada budget yang diset.</div>
        ) : list.map((b, i) => (
          <div key={i} className="budget-item">
            <span className="budget-item-label">{BULAN_NAMA[b.bulan]} {b.tahun}</span>
            <span className="budget-item-value">{formatRupiah(b.budget)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
