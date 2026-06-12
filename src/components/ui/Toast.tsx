"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

type ToastState = {
  message: string;
  variant: "success";
};

type ToastContextValue = {
  success: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);

  const success = useCallback((message: string) => {
    setToast({ message, variant: "success" });
  }, []);

  const value = useMemo(() => ({ success }), [success]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toaster toast={toast} onDismiss={() => setToast(null)} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }

  return context;
}

function Toaster({
  toast,
  onDismiss,
}: {
  toast: ToastState | null;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = window.setTimeout(onDismiss, 3000);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) {
    return null;
  }

  return (
    <div className="fixed inset-x-4 top-20 z-50 lg:inset-s-72 lg:inset-e-8" role="status">
      <div
        className="ms-auto max-w-sm rounded-lg border border-success-text/20 bg-success-bg px-4 py-3 text-sm font-semibold text-success-text shadow-lg"
        data-testid="toast-success"
      >
        {toast.message}
      </div>
    </div>
  );
}
