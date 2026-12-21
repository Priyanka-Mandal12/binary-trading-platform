import { Wifi, WifiOff, LoaderCircle, AlertTriangle, Activity } from 'lucide-react';

const STATUS_CONFIG = {
  connected: {
    label: 'Connected',
    description: 'Receiving market data',
    color: 'text-[#16c784]',
    background: 'bg-[#16c784]/10',
    dot: 'bg-[#16c784]',
    icon: Wifi,
  },
  connecting: {
    label: 'Connecting',
    description: 'Establishing data connection',
    color: 'text-[#f0b90b]',
    background: 'bg-[#f0b90b]/10',
    dot: 'bg-[#f0b90b]',
    icon: LoaderCircle,
  },
  disconnected: {
    label: 'Disconnected',
    description: 'Market data connection unavailable',
    color: 'text-[#ea3943]',
    background: 'bg-[#ea3943]/10',
    dot: 'bg-[#ea3943]',
    icon: WifiOff,
  },
  error: {
    label: 'Connection Error',
    description: 'Unable to receive market data',
    color: 'text-[#ea3943]',
    background: 'bg-[#ea3943]/10',
    dot: 'bg-[#ea3943]',
    icon: AlertTriangle,
  },
};

function MarketStatus({ status = 'disconnected', lastUpdated, compact = false }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.disconnected;

  const StatusIcon = config.icon;

  const formatLastUpdated = (value) => {
    if (!value) return null;

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return null;

    return date.toLocaleTimeString();
  };

  const updatedTime = formatLastUpdated(lastUpdated);

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 ${config.background}`}
        title={config.description}
      >
        <span
          className={`h-2 w-2 rounded-full ${config.dot} ${
            status === 'connecting' ? 'animate-pulse' : ''
          }`}
        />

        <span className={`text-xs font-semibold ${config.color}`}>{config.label}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-[#252e3a] bg-[#121821] p-3">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${config.background} ${config.color}`}
        >
          <StatusIcon size={18} className={status === 'connecting' ? 'animate-spin' : ''} />
        </div>

        <div className="min-w-0">
          <p className={`text-sm font-semibold ${config.color}`}>{config.label}</p>

          <p className="mt-1 text-xs text-[#8994a5]">{config.description}</p>
        </div>
      </div>

      {updatedTime && (
        <div className="shrink-0 text-right">
          <div className="flex items-center justify-end gap-1 text-[#8994a5]">
            <Activity size={12} />
            <span className="text-[10px]">Last update</span>
          </div>

          <p className="mt-1 text-xs font-medium text-white">{updatedTime}</p>
        </div>
      )}
    </div>
  );
}

export default MarketStatus;
