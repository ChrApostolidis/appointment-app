"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { cx } from "./ui";

type ToastVariant = "success" | "info" | "danger";
type ToastItem = { id: number; title: string; description?: string; variant: ToastVariant };

const ToastContext = createContext<(t: Omit<ToastItem, "id">) => void>(() => {});

export const useToast = () => useContext(ToastContext);

const variantMeta = {
  success: { icon: CheckCircle2, className: "text-success" },
  info: { icon: Info, className: "text-info" },
  danger: { icon: AlertTriangle, className: "text-danger" },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const toast = useCallback(
    (t: Omit<ToastItem, "id">) => {
      const id = Date.now() + Math.random();
      setToasts((list) => [...list, { ...t, id }]);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), 3500)
      );
    },
    [dismiss]
  );

  // No auto-dismiss may fire after the provider is gone
  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      pending.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-80 flex-col gap-2"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const { icon: Icon, className } = variantMeta[t.variant];
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, x: 24, scale: 0.98 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 24, transition: { duration: 0.15 } }}
                transition={{ duration: 0.2, ease: [0.2, 0.9, 0.3, 1.15] }}
                className="pointer-events-auto flex items-center gap-3 rounded-md border border-border bg-surface-raised p-3 shadow-[0_2px_0_0_var(--shadow-hard)]"
              >
                <Icon className={cx("h-4 w-4 shrink-0", className)} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-foreground">{t.title}</div>
                  {t.description && <div className="mt-0.5 text-xs text-muted-foreground">{t.description}</div>}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  className="cursor-pointer rounded p-0.5 text-subtle hover:text-foreground"
                  aria-label="Dismiss"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
