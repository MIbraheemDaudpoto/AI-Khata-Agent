"use client";

/**
 * Toast feedback system — Nielsen heuristic #1 (visibility of system status).
 * Lightweight, no dependencies. Usage: const toast = useToast();
 * toast.success("Entry save ho gayi ✓"); toast.error("...", { action: {...} });
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

export type ToastVariant = "success" | "error" | "info";

export interface ToastOptions {
  durationMs?: number;
  action?: { label: string; onClick: () => void };
  testId?: string;
}

interface ToastItem {
  id: number;
  variant: ToastVariant;
  message: string;
  action?: { label: string; onClick: () => void };
  testId?: string;
}

interface ToastApi {
  success: (message: string, opts?: ToastOptions) => void;
  error: (message: string, opts?: ToastOptions) => void;
  info: (message: string, opts?: ToastOptions) => void;
}

const ToastContext = createContext<ToastApi>({
  success: () => {},
  error: () => {},
  info: () => {},
});

export function useToast(): ToastApi {
  return useContext(ToastContext);
}

const VARIANT_STYLES: Record<
  ToastVariant,
  { box: string; icon: React.ReactNode }
> = {
  success: {
    box: "border-emerald-800/40 bg-[#0A513B] text-white",
    icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" aria-hidden />,
  },
  error: {
    box: "border-rose-800/40 bg-[#7F1D1D] text-white",
    icon: <AlertTriangle className="h-5 w-5 shrink-0 text-rose-300" aria-hidden />,
  },
  info: {
    box: "border-neutral-700 bg-[#1C1917] text-white",
    icon: <Info className="h-5 w-5 shrink-0 text-amber-300" aria-hidden />,
  },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (variant: ToastVariant, message: string, opts?: ToastOptions) => {
      const id = nextIdRef.current++;
      setToasts((prev) => [
        ...prev.slice(-3),
        { id, variant, message, action: opts?.action, testId: opts?.testId },
      ]);
      const duration = opts?.durationMs ?? (variant === "error" ? 6000 : 4000);
      timersRef.current.set(
        id,
        setTimeout(() => dismiss(id), duration)
      );
    },
    [dismiss]
  );

  const api: ToastApi = {
    success: useCallback(
      (message: string, opts?: ToastOptions) => push("success", message, opts),
      [push]
    ),
    error: useCallback(
      (message: string, opts?: ToastOptions) => push("error", message, opts),
      [push]
    ),
    info: useCallback(
      (message: string, opts?: ToastOptions) => push("info", message, opts),
      [push]
    ),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* Bottom-center on mobile, bottom-right on desktop */}
      <div
        data-testid="toast-stack"
        className="pointer-events-none fixed bottom-4 inset-x-4 z-[60] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:items-end"
      >
        {toasts.map((toast) => {
          const style = VARIANT_STYLES[toast.variant];
          return (
            <div
              key={toast.id}
              data-testid={toast.testId || "toast"}
              data-variant={toast.variant}
              role={toast.variant === "error" ? "alert" : "status"}
              aria-live={toast.variant === "error" ? "assertive" : "polite"}
              className={`khata-fade-up pointer-events-auto flex w-full max-w-md items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-bold shadow-2xl ${style.box}`}
            >
              {style.icon}
              <span className="min-w-0 flex-1 leading-snug">{toast.message}</span>
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.action?.onClick();
                    dismiss(toast.id);
                  }}
                  className="min-h-[44px] shrink-0 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/25"
                >
                  {toast.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Band karein"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
