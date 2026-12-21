import { ZoomIn, ZoomOut, Maximize2, RotateCcw } from 'lucide-react';

function ChartToolbar({ onZoomIn, onZoomOut, onFitContent, onReset, className = '' }) {
  const actions = [
    { label: 'Zoom in', icon: ZoomIn, onClick: onZoomIn },
    { label: 'Zoom out', icon: ZoomOut, onClick: onZoomOut },
    { label: 'Fit chart', icon: Maximize2, onClick: onFitContent },
    { label: 'Reset chart', icon: RotateCcw, onClick: onReset },
  ];

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {actions.map(({ label, icon: Icon, onClick }) => (
        <button
          key={label}
          type="button"
          onClick={onClick}
          disabled={!onClick}
          title={label}
          aria-label={label}
          className="
            rounded-md p-2 text-gray-400
            transition-colors hover:bg-[#202a37]
            hover:text-white disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          <Icon size={17} />
        </button>
      ))}
    </div>
  );
}

export default ChartToolbar;
