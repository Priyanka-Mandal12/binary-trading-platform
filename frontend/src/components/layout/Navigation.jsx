import { NavLink } from 'react-router-dom';
import { CandlestickChart, LayoutDashboard, History } from 'lucide-react';

const navigationItems = [
  {
    label: 'Trading',
    path: '/',
    icon: CandlestickChart,
  },
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Trade History',
    path: '/history',
    icon: History,
  },
];

function Navigation({ orientation = 'vertical', onNavigate, className = '' }) {
  const isVertical = orientation === 'vertical';

  return (
    <nav
      aria-label="Main navigation"
      className={`
        flex ${isVertical ? 'flex-col' : 'flex-row'}
        gap-2 ${className}
      `}
    >
      {navigationItems.map(({ label, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === '/'}
          onClick={onNavigate}
          className={({ isActive }) => `
            flex items-center gap-3 rounded-lg px-3 py-3
            text-sm font-medium transition-colors
            ${
              isActive
                ? 'bg-blue-500/10 text-blue-400'
                : 'text-gray-400 hover:bg-[#19212c] hover:text-white'
            }
            ${isVertical ? 'justify-start' : 'justify-center'}
          `}
        >
          <Icon size={19} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default Navigation;
