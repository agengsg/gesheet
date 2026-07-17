import { useEffect, useState, useCallback } from 'react';
import { useApp } from '../hooks/useApp';
import { callAPI, generateDemoData } from '../utils/api';
import { formatRupiah, formatTanggal, todayIso } from '../utils/helpers';
import Icon from '../icons/Icon';
import Modal from '../components/Modal';
import DatePicker from '../components/DatePicker';

export default function Pengeluaran() {
  const { gasUrl, bulan, tahun, categories, addToast } = useApp();
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [filterKat, setFilterKat] = useState('all');
  const [editModal, setEditModal] = useState(false);
  const [editData, setEditData] = useState({});
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    try {
      let res;
      if (!gasUrl) {
        let data = generateDemoData(bulan, tahun).data.recentTransactions;
        if (filterKat !== 'all') data = data.filter((r) => r.kategori?.toLowerCase() === filterKat.toLowerCase());
        if (search) data = data.filter((r) => r.nama?.toLowerCase().includes(search) || r.catatan?.toLowerCase().includes(search));
        res = { data };
      } else {
        res = await callAPI(gasUrl, { action: 'getTransactions', bulan, tahun, search, kategori: filterKat });
      }
      setRows(res.data);
    } catch { setRows([]); }
  }, [gasUrl, bulan, tahun, search, filterKat]);

  useEffect(() => { load(); }, [load]);

  function openAdd() {
    setEditData({ nama: '', nominal: '', kategori: '', tanggal: todayIso(), catatan: '' });
    setEditModal(true);
  }
  function openEdit(r) { setEditData({ ...r, tanggal: new Date(r.tanggal).toISOString().split('T')[0] }); setEditModal(true); }
  function openDelete(id) { setDeleteTarget(id); setDeleteModal(true); }

  async function save() {
    const { id, nama, nominal, kategori, tanggal, catatan } = editData;
    if (!nama?.trim()) { addToast('Nama wajib diisi', 'error'); return; }
    if (!parseFloat(nominal) || parseFloat(nominal) <= 0) { addToast('Nominal harus lebih dari 0', 'error'); return; }
    if (!kategori) { addToast('Pilih kategori', 'error'); return; }
    if (!tanggal) { addToast('Tanggal wajib diisi', 'error'); return; }
    try {
      if (!gasUrl) { addToast(id ? 'Diperbarui (demo)' : 'Dicatat (demo)', 'success'); }
      else {
        await callAPI(gasUrl, { action: id ? 'updateTransaction' : 'addTransaction', id, nama, nominal, kategori, tanggal, catatan });
        addToast(id ? 'Pengeluaran diperbarui' : 'Pengeluaran dicatat', 'success');
      }
      setEditModal(false); load();
    } catch (e) { addToast(e.message, 'error'); }
  }

  async function doDelete() {
    try {
      if (!gasUrl) addToast('Data dihapus (demo)', 'success');
      else { await callAPI(gasUrl, { action: 'deleteTransaction', id: deleteTarget }); addToast('Dihapus', 'success'); }
      setDeleteModal(false); load();
    } catch (e) { addToast(e.message, 'error'); }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-header-left">
          <h2>Pengeluaran</h2>
          <p>Kelola seluruh catatan pengeluaran kamu</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Tambah</button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon-wrap"><Icon name="search" className="gs-icon gs-icon-sm" /></span>
          <input type="text" placeholder="Cari nama pengeluaran..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={filterKat} onChange={(e) => setFilterKat(e.target.value)}>
          <option value="all">Semua Kategori</option>
          {categories.map((c) => <option key={c.id} value={c.nama}>{c.nama}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Tanggal</th><th>Nama</th><th>Kategori</th><th>Catatan</th><th>Nominal</th><th>Aksi</th></tr></thead>
          <tbody>
            {!rows.length ? (
              <tr><td colSpan={6}><div className="empty-state"><div className="empty-state-icon">💸</div><h3>Tidak ada pengeluaran</h3><p>Klik "+ Tambah" untuk mencatat pengeluaran baru.</p></div></td></tr>
            ) : rows.map((r) => (
              <tr key={r.id}>
                <td className="td-muted">{formatTanggal(r.tanggal)}</td>
                <td><strong>{r.nama}</strong></td>
                <td><span className="badge badge-kategori">{r.kategori}</span></td>
                <td className="td-muted">{r.catatan || '-'}</td>
                <td className="td-nominal">{formatRupiah(r.nominal)}</td>
                <td>
                  <div className="row-actions">
                    <button className="btn-icon edit" onClick={() => openEdit(r)}><Icon name="edit" className="gs-icon gs-icon-sm" /></button>
                    <button className="btn-icon danger" onClick={() => openDelete(r.id)}><Icon name="hapus" className="gs-icon gs-icon-sm" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={editModal} onClose={() => setEditModal(false)}
        title={editData.id ? 'Edit Pengeluaran' : 'Tambah Pengeluaran'}
        footer={<><button className="btn btn-outline" onClick={() => setEditModal(false)}>Batal</button><button className="btn btn-primary" onClick={save}>Simpan</button></>}>
        {[
          { field: 'nama', label: 'Nama', type: 'text', required: true },
          { field: 'nominal', label: 'Nominal (Rp)', type: 'number', required: true },
          { field: 'catatan', label: 'Catatan', type: 'text', required: false },
        ].map(({ field, label, type, required }) => (
          <div className="form-group" key={field}>
            <label className="form-label">{label}{required && <span className="required"> *</span>}</label>
            <input
              className="form-control"
              type={type}
              value={editData[field] || ''}
              onChange={(e) => setEditData({ ...editData, [field]: e.target.value })}
            />
          </div>
        ))}
        <div className="form-group">
          <label className="form-label">Tanggal <span className="required">*</span></label>
          <DatePicker
            value={editData.tanggal || ''}
            onChange={(val) => setEditData({ ...editData, tanggal: val })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Kategori <span className="required">*</span></label>
          <select className="form-control" value={editData.kategori || ''}
            onChange={(e) => setEditData({ ...editData, kategori: e.target.value })}>
            <option value="">Pilih kategori</option>
            {categories.map((c) => <option key={c.id} value={c.nama}>{c.nama}</option>)}
          </select>
        </div>
      </Modal>

      <Modal open={deleteModal} onClose={() => setDeleteModal(false)} title="Hapus Data" maxWidth={360}
        footer={<><button className="btn btn-outline" onClick={() => setDeleteModal(false)}>Batal</button><button className="btn btn-danger" onClick={doDelete}>Hapus</button></>}>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Yakin hapus pengeluaran ini? Data tidak bisa dikembalikan.</p>
      </Modal>
    </div>
  );
}
