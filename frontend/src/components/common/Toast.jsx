import { useEffect } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const toastStyles = {
  success: {
    icon: CheckCircle2,
    color: 'text-emerald-400',
    border: 'border-emerald-500/30',
  },
  error: {
    icon: AlertCircle,
    color: 'text-red-400',
    border: 'border-red-500/30',
  },
  warning: {
    icon: AlertTriangle,
    color: 'text-yellow-400',
    border: 'border-yellow-500/30',
  },
  info: {
    icon: Info,
    color: 'text-blue-400',
    border: 'border-blue-500/30',
  },
};

function Toast({ message, type = 'info', duration = 4000, onClose }) {
  useEffect(() => {
    if (!message || duration <= 0) return;

    const timer = setTimeout(() => {
      onClose?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const style = toastStyles[type] || toastStyles.info;
  const Icon = style.icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`
        flex w-full max-w-sm items-center gap-3
        rounded-lg border ${style.border}
        bg-[#121821] p-4 shadow-xl
      `}
    >
      <Icon size={20} className={`shrink-0 ${style.color}`} />

      <p className="flex-1 text-sm text-gray-200">{message}</p>

      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="rounded p-1 text-gray-500 hover:bg-[#202a37] hover:text-white"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export default Toast;
