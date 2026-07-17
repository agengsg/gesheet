import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
} from "react";
import { GAS_URL_KEY } from "../utils/constants";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [gasUrl, setGasUrlState] = useState(
    () => localStorage.getItem(GAS_URL_KEY) || "",
  );
  const [bulan, setBulan] = useState(new Date().getMonth() + 1);
  const [tahun, setTahun] = useState(new Date().getFullYear());
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [categories, setCategories] = useState([]);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  const setGasUrl = useCallback((url) => {
    setGasUrlState(url);
    localStorage.setItem(GAS_URL_KEY, url);
  }, []);

  const addToast = useCallback((msg, type = "default", duration = 3500) => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)),
      );
      setTimeout(
        () => setToasts((prev) => prev.filter((t) => t.id !== id)),
        300,
      );
    }, duration);
  }, []);

  return (
    <AppContext.Provider
      value={{
        gasUrl,
        setGasUrl,
        bulan,
        setBulan,
        tahun,
        setTahun,
        currentPage,
        setCurrentPage,
        categories,
        setCategories,
        toasts,
        addToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
