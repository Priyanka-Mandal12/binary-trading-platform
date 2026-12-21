function ChartLegend({ items = [], className = '' }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${className}`}>
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />

          <span className="text-xs text-gray-400">{item.label}</span>

          {item.value !== undefined && (
            <span className="text-xs font-medium text-gray-200">{item.value}</span>
          )}
        </div>
      ))}
    </div>
  );
}

export default ChartLegend;
