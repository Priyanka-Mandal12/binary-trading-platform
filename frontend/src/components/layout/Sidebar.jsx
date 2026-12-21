import { NavLink } from 'react-router-dom';

import { CandlestickChart, LayoutDashboard, History, HelpCircle, Settings } from 'lucide-react';

const navigationItems = [
  {
    name: 'Trading',
    path: '/',
    icon: CandlestickChart,
    end: true,
  },
  {
    name: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    name: 'Trade History',
    path: '/history',
    icon: History,
  },
];

function Sidebar() {
  return (
    <aside className="fixed bottom-0 left-0 top-16 z-40 flex w-[72px] flex-col items-center border-r border-[#252e3a] bg-[#10151e] py-5">
      {/* MAIN NAVIGATION */}
      <nav className="flex w-full flex-col items-center gap-3">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              title={item.name}
              aria-label={item.name}
              className={({ isActive }) =>
                `group relative flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600/15 text-blue-400'
                    : 'text-gray-500 hover:bg-[#202a37] hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute -left-[11px] h-7 w-1 rounded-r-full bg-blue-500" />
                  )}

                  <Icon size={20} strokeWidth={isActive ? 2.3 : 1.8} />
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* BOTTOM NAVIGATION */}
      <div className="mt-auto flex flex-col items-center gap-3">
        <button
          type="button"
          title="Help and Support"
          aria-label="Help and Support"
          className="flex h-11 w-11 items-center justify-center rounded-xl text-gray-500 transition hover:bg-[#202a37] hover:text-white"
          onClick={() => window.alert('Help and Support will be available soon.')}
        >
          <HelpCircle size={20} />
        </button>

        <button
          type="button"
          title="Settings"
          aria-label="Settings"
          className="flex h-11 w-11 items-center justify-center rounded-xl text-gray-500 transition hover:bg-[#202a37] hover:text-white"
          onClick={() => window.alert('Settings will be available soon.')}
        >
          <Settings size={20} />
        </button>

        {/* PLATFORM STATUS */}
        <div
          title="Platform interface"
          className="mt-3 flex h-9 w-9 items-center justify-center rounded-full border border-[#263442] bg-[#17232b]"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
