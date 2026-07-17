import { BULAN_NAMA } from './constants';

export async function callAPI(gasUrl, params) {
  const qs = new URLSearchParams(params).toString();
  const url = `${gasUrl}?${qs}`;
  const res = await fetch(url, { method: 'GET', redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Terjadi kesalahan');
  return data;
}

export function generateDemoData(bulan, tahun) {
  const items = [
    { nama: 'Makan siang', nominal: 25000, kategori: 'Makan', catatan: 'Warteg' },
    { nama: 'Grab ke kantor', nominal: 18000, kategori: 'Transport', catatan: '' },
    { nama: 'Beli baju kerja', nominal: 150000, kategori: 'Belanja', catatan: 'Pasar' },
    { nama: 'Listrik PLN', nominal: 320000, kategori: 'Tagihan', catatan: 'Bayar online' },
    { nama: 'Netflix', nominal: 54000, kategori: 'Hiburan', catatan: '' },
    { nama: 'Obat flu', nominal: 35000, kategori: 'Kesehatan', catatan: 'Apotek' },
    { nama: 'Makan malam', nominal: 45000, kategori: 'Makan', catatan: 'Ayam geprek' },
    { nama: 'Top up e-money', nominal: 100000, kategori: 'Transport', catatan: '' },
    { nama: 'Grocery mingguan', nominal: 280000, kategori: 'Belanja', catatan: '' },
    { nama: 'Internet Indihome', nominal: 280000, kategori: 'Tagihan', catatan: '' },
  ];
  const byKategori = {};
  items.forEach((i) => { byKategori[i.kategori] = (byKategori[i.kategori] || 0) + i.nominal; });
  const trend = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(tahun, bulan - 1 - i, 1);
    trend.push({
      label: d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' }),
      total: Math.floor(Math.random() * 1500000) + 500000,
    });
  }
  const total = Object.values(byKategori).reduce((a, b) => a + b, 0);
  trend[5].total = total;
  const recentTransactions = items.map((item, idx) => ({
    id: Date.now() + idx,
    tanggal: new Date(tahun, bulan - 1, Math.ceil(Math.random() * 28)),
    nama: item.nama,
    kategori: item.kategori,
    nominal: item.nominal,
    catatan: item.catatan,
  }));
  return {
    success: true,
    data: {
      totalBulanIni: total,
      budget: 3000000,
      sisaBudget: 3000000 - total,
      jumlahTransaksi: items.length,
      persentase: Math.round((total / 3000000) * 100),
      byKategori,
      trend,
      recentTransactions,
    },
  };
}

export const DEMO_CATEGORIES = [
  'Makan', 'Transport', 'Belanja', 'Tagihan', 'Hiburan', 'Kesehatan',
].map((n, i) => ({ id: i + 1, nama: n }));
