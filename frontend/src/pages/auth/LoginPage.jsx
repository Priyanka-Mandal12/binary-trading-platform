import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff, LockKeyhole, Mail, TrendingUp, ArrowRight, ShieldCheck } from 'lucide-react';

import { loginUser, clearAuthError } from '../../store/slices/authSlice';

function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const loading = useSelector((state) => state.auth.loading.login);
  const error = useSelector((state) => state.auth.error);

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    dispatch(clearAuthError());

    if (!email.trim() || !password) {
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return;
    }

    try {
      await dispatch(
        loginUser({
          email: email.trim(),
          password,
        })
      ).unwrap();

      navigate('/dashboard', { replace: true });
    } catch {
      // Redux stores and displays the authentication error.
    }
  };

  const inputClass =
    'w-full rounded-lg border border-[#303b49] bg-[#19212c] py-3 pl-11 pr-4 text-sm text-white placeholder:text-[#778395] transition focus:border-[#3b82f6] focus:outline-none';

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b0e14] px-4 py-8 text-white">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-[#252e3a] bg-[#121821] shadow-2xl lg:grid-cols-2">
        {/* Left Branding Section */}
        <div className="relative hidden min-h-[600px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#101d35] via-[#132b4a] to-[#0b0e14] p-10 lg:flex">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500 text-white">
              <TrendingUp size={23} />
            </div>

            <span className="text-xl font-bold tracking-wider">TRADEX</span>
          </div>

          <div className="relative z-10">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-400">
              <ShieldCheck size={34} />
            </div>

            <h1 className="max-w-sm text-4xl font-bold leading-tight">
              Your Trading Journey Starts Here.
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-7 text-[#a0b5ce]">
              Access your trading dashboard, monitor market movements, and manage your trading
              activity from one professional platform.
            </p>
          </div>

          <p className="relative z-10 text-xs text-[#778da9]">
            © {new Date().getFullYear()} TRADEX. All rights reserved.
          </p>
        </div>

        {/* Login Form */}
        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 lg:hidden">
                <TrendingUp size={25} />
              </div>

              <p className="mb-2 text-sm font-medium text-blue-400">Welcome Back</p>

              <h2 className="text-3xl font-bold tracking-tight">Sign in to TRADEX</h2>

              <p className="mt-3 text-sm leading-6 text-[#8994a5]">
                Enter your account credentials to continue.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-sm font-medium text-[#cbd5e1]"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#778395]"
                  />

                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      dispatch(clearAuthError());
                    }}
                    placeholder="Enter your email"
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="login-password"
                  className="mb-2 block text-sm font-medium text-[#cbd5e1]"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#778395]"
                  />

                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      dispatch(clearAuthError());
                    }}
                    placeholder="Enter your password"
                    className={`${inputClass} pr-12`}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#778395] transition hover:text-white"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-blue-400 transition hover:text-blue-300"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Redux Authentication Error */}
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#ea3943]/30 bg-[#ea3943]/10 px-3 py-2.5 text-xs text-[#f87171]"
                >
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Signing In...' : 'Sign In'}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-[#8994a5]">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-blue-400 transition hover:text-blue-300"
              >
                Create Account
              </Link>
            </p>

            <div className="mt-8 border-t border-[#252e3a] pt-5 text-center">
              <Link to="/" className="text-xs text-[#8994a5] transition hover:text-white">
                ← Back to Trading Platform
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
