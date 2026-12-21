function Tabs({ tabs = [], activeTab, onChange, variant = 'underline', className = '' }) {
  const variants = {
    underline: {
      container: 'border-b border-[#252e3a]',
      active: 'border-b-2 border-blue-500 text-blue-400',
      inactive: 'border-b-2 border-transparent text-gray-400 hover:text-white',
    },
    pills: {
      container: 'rounded-lg bg-[#121821] p-1',
      active: 'rounded-md bg-blue-600 text-white shadow',
      inactive: 'rounded-md text-gray-400 hover:text-white',
    },
    boxed: {
      container: 'border-b border-[#252e3a]',
      active: 'border border-b-[#121821] border-[#303b49] bg-[#121821] text-white',
      inactive: 'border border-transparent text-gray-400 hover:text-white',
    },
  };

  const style = variants[variant] || variants.underline;

  return (
    <div role="tablist" className={`flex items-center gap-1 ${style.container} ${className}`}>
      {tabs.map((tab) => {
        const selected = activeTab === tab.value;

        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange?.(tab.value)}
            className={`
              inline-flex items-center gap-2 px-4 py-2.5
              text-sm font-medium transition-colors
              ${selected ? style.active : style.inactive}
            `}
          >
            {tab.icon && <tab.icon size={16} />}
            {tab.label}
            {tab.count !== undefined && (
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs">{tab.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
