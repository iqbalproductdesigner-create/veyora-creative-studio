import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, Check, Info } from 'lucide-react';
import { EDITORIAL_EASE } from '../lib/motion';

type ToastVariant = 'success' | 'info' | 'error';

interface ToastState {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timerRef = useRef<number | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const showToast = useCallback((message: string, variant: ToastVariant = 'success') => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    setToast({ id: Date.now(), message, variant });
    timerRef.current = window.setTimeout(() => {
      setToast(null);
      timerRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Light-mode top-center editorial toast */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 top-5 z-[70] flex justify-center px-4"
      >
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              role="status"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.96 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              className="pointer-events-auto inline-flex max-w-md items-center gap-2.5 rounded-full border border-border-subtle bg-surface-base px-4 py-2.5 text-xs font-medium text-text-primary shadow-[0_12px_32px_rgba(11,11,13,0.12)] sm:text-sm"
            >
              {toast.variant === 'success' && (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-primary text-text-on-dark">
                  <Check size={12} strokeWidth={2} />
                </span>
              )}
              {toast.variant === 'info' && (
                <Info size={15} strokeWidth={1.5} className="shrink-0 text-brand-accent" />
              )}
              {toast.variant === 'error' && (
                <AlertCircle size={15} strokeWidth={1.5} className="shrink-0 text-red-600" />
              )}
              <span>{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
