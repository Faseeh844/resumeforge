import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  const palette =
    toast.tone === 'success'
      ? 'bg-slate-900 text-white'
      : toast.tone === 'error'
        ? 'bg-rose-600 text-white'
        : 'bg-slate-800 text-white';

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'error'
        ? AlertCircle
        : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-toast-in pointer-events-none fixed bottom-24 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium shadow-lg shadow-slate-900/20 lg:bottom-6 ${palette}`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="truncate">{toast.message}</span>
    </div>
  );
}
