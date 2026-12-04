import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 className="w-4 h-4 text-[#16865C] shrink-0" />,
          error: <AlertCircle className="w-4 h-4 text-[#D94848] shrink-0" />,
          warning: <AlertCircle className="w-4 h-4 text-[#D99A28] shrink-0" />,
          info: <Info className="w-4 h-4 text-[#2684B8] shrink-0" />,
        };
        return (
          <div
            key={toast.id}
            className="pointer-events-auto civic-card flex items-start gap-3 rounded-lg bg-white border border-slate-200 shadow-md px-4 py-3 text-sm text-[#1B2935]"
          >
            <div className="mt-0.5">{iconMap[toast.type]}</div>
            <p className="flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-slate-700 p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
