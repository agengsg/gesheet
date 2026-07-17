import { useApp } from '../hooks/useApp';

export default function ToastContainer() {
  const { toasts } = useApp();
  const icons = { success: '✅', error: '❌', warning: '⚠️', default: 'ℹ️' };
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type} ${t.exiting ? 'exiting' : ''}`}>
          <span>{icons[t.type] || icons.default}</span>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}
