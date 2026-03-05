import React, { createContext, useContext, useState, useCallback } from 'react';
import { Check, X, AlertTriangle, Info } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

const ToastIcon = ({ type }: { type: ToastType }) => {
  const iconMap = {
    success: <Check className="w-5 h-5 text-emerald-400" />,
    error: <X className="w-5 h-5 text-rose-400" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-400" />,
    info: <Info className="w-5 h-5 text-blue-400" />,
  };
  return (
    <div className={`
      p-2 rounded-full 
      ${type === 'success' ? 'bg-emerald-500/20' : ''}
      ${type === 'error' ? 'bg-rose-500/20' : ''}
      ${type === 'warning' ? 'bg-amber-500/20' : ''}
      ${type === 'info' ? 'bg-blue-500/20' : ''}
    `}>
      {iconMap[type]}
    </div>
  );
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    // Fallback para ambientes não seguros ou navegadores antigos onde crypto.randomUUID não existe
    const id = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).substring(2, 9) + Date.now().toString(36);

    setToasts(prev => [...prev, { id, message, type }]);

    // Auto remove after 4 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Toast Container */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
        {toasts.map((toast, index) => (
          <div
            key={toast.id}
            className={`
              flex items-center gap-3 px-5 py-4 
              bg-slate-900/95 backdrop-blur-xl 
              border rounded-xl shadow-2xl
              pointer-events-auto cursor-pointer
              animate-fade-in
              ${toast.type === 'success' ? 'border-emerald-500/30' : ''}
              ${toast.type === 'error' ? 'border-rose-500/30' : ''}
              ${toast.type === 'warning' ? 'border-amber-500/30' : ''}
              ${toast.type === 'info' ? 'border-blue-500/30' : ''}
            `}
            style={{
              animationDelay: `${index * 50}ms`,
              transform: `translateY(${index * -10}px)`
            }}
            onClick={() => removeToast(toast.id)}
          >
            <ToastIcon type={toast.type} />
            <p className="text-sm font-medium text-white pr-4">{toast.message}</p>
            <button
              className="p-1 hover:bg-white/10 rounded transition-colors ml-auto"
              onClick={(e) => { e.stopPropagation(); removeToast(toast.id); }}
            >
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export default ToastProvider;
