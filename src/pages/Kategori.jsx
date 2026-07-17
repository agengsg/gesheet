import { useEffect, useState } from 'react';
import { useApp } from '../hooks/useApp';
import { callAPI, DEMO_CATEGORIES } from '../utils/api';
import Icon from '../icons/Icon';
import Modal from '../components/Modal';

export default function Kategori() {
  const { gasUrl, setCategories, addToast } = useApp();
  const [cats, setCats] = useState([]);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState('');
  const [editNama, setEditNama] = useState('');
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  async function load() {
    try {
      let data;
      if (!gasUrl) data = DEMO_CATEGORIES;
      else { const res = await callAPI(gasUrl, { action: 'getCategories' }); data = res.data; }
      setCats(data);
      setCategories(data);
    } catch {}
  }

  useEffect(() => { load(); }, [gasUrl]);

  function openAdd() { setEditId(''); setEditNama(''); setModal(true); }
  function openEdit(id, nama) { setEditId(id); setEditNama(nama); setModal(true); }

  async function save() {
    if (!editNama.trim()) { addToast('Nama kategori wajib diisi', 'error'); return; }
    try {
      if (!gasUrl) addToast(editId ? 'Diperbarui (demo)' : 'Ditambahkan (demo)', 'success');
      else {
        await callAPI(gasUrl, { action: editId ? 'updateCategory' : 'addCategory', id: editId, nama: editNama.trim() });
        addToast(editId ? 'Kategori diperbarui' : 'Kategori ditambahkan', 'success');
      }
      setModal(false); load();
    } catch (e) { addToast(e.message, 'error'); }
  }

  async function doDelete() {
    try {
      if (!gasUrl) addToast('Dihapus (demo)', 'success');
      else { await callAPI(gasUrl, { action: 'deleteCategory', id: deleteId }); addToast('Dihapus', 'success'); }
      setDeleteModal(false); load();
    } catch (e) { addToast(e.message, 'error'); }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-header-left"><h2>Kategori</h2><p>Kelola kategori pengeluaran</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Kategori Baru</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>#</th><th>Nama Kategori</th><th>Aksi</th></tr></thead>
          <tbody>
            {!cats.length ? (
              <tr><td colSpan={3}><div className="empty-state"><div className="empty-state-icon">🏷️</div><h3>Belum ada kategori</h3><p>Tambah kategori pertama kamu!</p></div></td></tr>
            ) : cats.map((c, i) => (
              <tr key={c.id}>
                <td className="td-muted">{i + 1}</td>
                <td><strong>{c.nama}</strong></td>
                <td>
                  <div className="row-actions">
                    <button className="btn-icon edit" onClick={() => openEdit(c.id, c.nama)}><Icon name="edit" className="gs-icon gs-icon-sm" /></button>
                    <button className="btn-icon danger" onClick={() => { setDeleteId(c.id); setDeleteModal(true); }}><Icon name="hapus" className="gs-icon gs-icon-sm" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Edit Kategori' : 'Tambah Kategori'}
        footer={<><button className="btn btn-outline" onClick={() => setModal(false)}>Batal</button><button className="btn btn-primary" onClick={save}>Simpan</button></>}>
        <div className="form-group">
          <label className="form-label">Nama Kategori <span className="required">*</span></label>
          <input className="form-control" type="text" placeholder="Contoh: Makan, Transport, Tagihan" maxLength={50}
            value={editNama} onChange={(e) => setEditNama(e.target.value)} autoFocus />
        </div>
      </Modal>

      <Modal open={deleteModal} onClose={() => setDeleteModal(false)} title="Hapus Kategori" maxWidth={360}
        footer={<><button className="btn btn-outline" onClick={() => setDeleteModal(false)}>Batal</button><button className="btn btn-danger" onClick={doDelete}>Hapus</button></>}>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Yakin hapus kategori ini?</p>
      </Modal>
    </div>
  );
}
