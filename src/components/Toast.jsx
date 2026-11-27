import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toasts = [], onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center justify-between p-3 rounded-lg bg-white border border-slate-200 shadow-xl text-xs font-sans text-slate-800 transition-all duration-150 animate-in slide-in-from-bottom-2"
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              {isSuccess && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
              {isError && <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />}
              {!isSuccess && !isError && <Info className="w-4 h-4 text-slate-600 shrink-0" />}
              <div className="font-medium truncate">{toast.message}</div>
            </div>
            {onDismiss && (
              <button
                onClick={() => onDismiss(toast.id)}
                className="p-1 text-slate-400 hover:text-slate-700 transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
