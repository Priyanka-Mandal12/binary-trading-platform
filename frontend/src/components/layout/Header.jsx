import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import {
  Activity,
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  UserRound,
  Wallet,
  X,
} from 'lucide-react';

import { logoutUser } from '../../store/slices/authSlice';
import useAccountBalance from '../../hooks/useAccountBalance';

function Header() {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, isAuthenticated, loading } = useSelector((state) => state.auth);
  const { balance, currency, loading: balanceLoading } = useAccountBalance();

  const formattedBalance =
    balance != null && Number.isFinite(Number(balance))
      ? new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: currency || 'USD',
          maximumFractionDigits: 2,
        }).format(Number(balance))
      : 'Unavailable';

  const logoutLoading = loading.logout;

  const closeMenus = () => {
    setProfileOpen(false);
    setNotificationsOpen(false);
  };

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      closeMenus();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const displayName = user?.fullName || user?.name || user?.email || 'My Account';

  return (
    <header className="sticky top-0 z-50 h-16 border-b border-[#252e3a] bg-[#10151e]">
      <div className="flex h-full items-center justify-between px-4 md:px-6">
        {/* BRAND */}
        <Link to="/" onClick={closeMenus} className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600">
            <Activity size={21} className="text-white" />
          </div>

          <div>
            <h1 className="text-base font-bold tracking-wide text-white">
              TRADE<span className="text-blue-500">X</span>
            </h1>
            <p className="text-[9px] tracking-[2px] text-gray-500">TRADING PLATFORM</p>
          </div>
        </Link>

        {/* RIGHT CONTROLS */}
        <div className="flex items-center gap-3 md:gap-5">
          {/* ACCOUNT BALANCE */}
          <div className="hidden items-center gap-3 rounded-lg border border-[#293442] bg-[#171f2a] px-3 py-2 sm:flex">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10">
              <Wallet size={17} className="text-blue-400" />
            </div>

            <div>
              <p className="text-[10px] text-gray-500">Account Balance</p>
              <p className="text-sm font-semibold text-white">{balanceLoading ? 'Loading...' : formattedBalance}</p>
            </div>
          </div>

          {/* DASHBOARD */}
          <Link
            to="/dashboard"
            onClick={closeMenus}
            title="Dashboard"
            className="hidden h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-[#202a37] hover:text-white md:flex"
          >
            <LayoutDashboard size={19} />
          </Link>

          {/* NOTIFICATIONS */}
          <div className="relative">
            <button
              type="button"
              title="Notifications"
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setProfileOpen(false);
              }}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-[#202a37] hover:text-white"
            >
              <Bell size={19} />
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-[#293442] bg-[#151d28] p-4 shadow-2xl">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Notifications</h3>

                  <button
                    type="button"
                    onClick={() => setNotificationsOpen(false)}
                    className="text-gray-500 hover:text-white"
                    aria-label="Close notifications"
                  >
                    <X size={16} />
                  </button>
                </div>

                <p className="py-4 text-center text-xs text-gray-500">
                  No notifications available.
                </p>
              </div>
            )}
          </div>

          {/* PROFILE */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={profileOpen}
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationsOpen(false);
              }}
              className="flex max-w-[190px] items-center gap-2 rounded-lg border border-[#293442] bg-[#171f2a] px-2.5 py-2 transition hover:bg-[#202a37]"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600/20">
                <UserRound size={16} className="text-blue-400" />
              </div>

              <span className="hidden truncate text-xs font-medium text-gray-200 sm:block">
                {isAuthenticated ? displayName : 'Account'}
              </span>

              <ChevronDown
                size={14}
                className={`shrink-0 text-gray-400 transition-transform ${
                  profileOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-xl border border-[#293442] bg-[#151d28] py-2 shadow-2xl">
                {/* ACCOUNT INFORMATION */}
                <div className="border-b border-[#293442] px-4 py-3">
                  <p className="truncate text-sm font-semibold text-white">
                    {isAuthenticated ? displayName : 'My Account'}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {isAuthenticated ? 'Signed in' : 'Account access and settings'}
                  </p>
                </div>

                {/* LOGGED OUT */}
                {!isAuthenticated && (
                  <>
                    <Link
                      to="/login"
                      onClick={closeMenus}
                      className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 transition hover:bg-[#202a37] hover:text-white"
                    >
                      <LogIn size={16} />
                      Login
                    </Link>

                    <Link
                      to="/register"
                      onClick={closeMenus}
                      className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 transition hover:bg-[#202a37] hover:text-white"
                    >
                      <UserRound size={16} />
                      Create Account
                    </Link>
                  </>
                )}

                {/* LOGGED IN */}
                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={logoutLoading}
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <LogOut size={16} />
                    {logoutLoading ? 'Logging out...' : 'Logout'}
                  </button>
                )}

                {/* TRADE HISTORY */}
                <div className="border-t border-[#293442]">
                  <Link
                    to="/history"
                    onClick={closeMenus}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 transition hover:bg-[#202a37] hover:text-white"
                  >
                    <Activity size={16} />
                    Trade History
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
