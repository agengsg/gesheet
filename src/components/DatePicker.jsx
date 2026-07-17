/**
 * DatePicker — pakai 3 <select> (hari/bulan/tahun) buat menghindari
 * masalah intrinsic min-width dari native input[type="date"] di mobile
 * Android Chrome / iOS Safari yang bikin input offset keluar layar.
 *
 * value / onChange tetap ISO string "YYYY-MM-DD" supaya kompatibel
 * dengan semua kode yang udah ada.
 */
import { BULAN_NAMA } from '../utils/constants';

const curYear = new Date().getFullYear();
const YEARS = Array.from({ length: 6 }, (_, i) => curYear - 2 + i);
const DAYS  = Array.from({ length: 31 }, (_, i) => i + 1);

function pad(n) { return String(n).padStart(2, '0'); }

function parseIso(iso) {
  if (!iso) return { d: '', m: '', y: '' };
  const parts = iso.split('-');
  return { y: parts[0] || '', m: parts[1] || '', d: parts[2] || '' };
}

function toIso({ d, m, y }) {
  if (!d || !m || !y) return '';
  return `${y}-${pad(m)}-${pad(d)}`;
}

export default function DatePicker({ value, onChange, className = '', style }) {
  const { d, m, y } = parseIso(value);

  function update(field, val) {
    const next = { d, m, y, [field]: val };
    onChange(toIso(next));
  }

  const sel = `date-select${className ? ' ' + className : ''}`;

  return (
    <div className="date-picker-wrap" style={style}>
      <select className={sel} value={d} onChange={(e) => update('d', e.target.value)}>
        <option value="">Tgl</option>
        {DAYS.map((n) => (
          <option key={n} value={pad(n)}>{pad(n)}</option>
        ))}
      </select>
      <select className={sel} value={m} onChange={(e) => update('m', e.target.value)}>
        <option value="">Bln</option>
        {BULAN_NAMA.slice(1).map((name, i) => (
          <option key={i + 1} value={pad(i + 1)}>{name}</option>
        ))}
      </select>
      <select className={sel} value={y} onChange={(e) => update('y', e.target.value)}>
        <option value="">Thn</option>
        {YEARS.map((yr) => (
          <option key={yr} value={yr}>{yr}</option>
        ))}
      </select>
    </div>
  );
}
