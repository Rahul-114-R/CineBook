import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

let id = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((toastId) => {
    setToasts((t) => t.filter((x) => x.id !== toastId));
  }, []);

  const push = useCallback(
    (message, type = 'info') => {
      const toastId = ++id;
      setToasts((t) => [...t.slice(-4), { id: toastId, message, type }]);
      setTimeout(() => dismiss(toastId), 4200);
    },
    [dismiss]
  );

  const success = useCallback((m) => push(m, 'success'), [push]);
  const error = useCallback((m) => push(m, 'error'), [push]);
  const info = useCallback((m) => push(m, 'info'), [push]);
  const warn = useCallback((m) => push(m, 'info'), [push]);

  return (
    <ToastContext.Provider value={{ success, error, info, warn }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 items-end pointer-events-none">
        {toasts.map((t) => (
          <button
            key={t.id}
            onClick={() => dismiss(t.id)}
            className={`pointer-events-auto max-w-sm sm:max-w-md w-full text-left rounded-xl px-4 py-3 text-sm font-medium shadow-deep border animate-[fadeIn_0.25s_ease] ${
              t.type === 'success'
                ? 'bg-emerald-600/95 border-emerald-400/40 text-white'
                : t.type === 'error'
                ? 'bg-cine-red/95 border-cine-red/50 text-white'
                : 'bg-midnight-700/95 border-white/10 text-cine-silver'
            }`}
          >
            {t.message}
          </button>
        ))}
      </div>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);