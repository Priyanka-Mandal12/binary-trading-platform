import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  Phone,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

import { registerUser, clearAuthError } from '../../store/slices/authSlice';

function RegisterPage() {
  const dispatch = useDispatch();
  const loading = useSelector((state) => state.auth.loading.register);
  const error = useSelector((state) => state.auth.error);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const updateField = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    dispatch(clearAuthError());
    setSuccessMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    dispatch(clearAuthError());
    setSuccessMessage('');

    const { fullName, email, phone, password, confirmPassword } = formData;

    if (!fullName.trim() || !email.trim() || !phone.trim() || !password || !confirmPassword) {
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return;
    }

    if (!/^\+?[0-9\s()-]{7,20}$/.test(phone)) {
      return;
    }

    if (password.length < 8 || password !== confirmPassword || !acceptedTerms) {
      return;
    }

    try {
      await dispatch(
        registerUser({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        })
      ).unwrap();

      setSuccessMessage('Registration successful. You can now sign in.');
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
      });
      setAcceptedTerms(false);
    } catch {
      // The Redux auth state provides the API error message.
    }
  };

  const inputClass =
    'w-full rounded-lg border border-[#303b49] bg-[#19212c] py-3 pl-11 pr-4 text-sm text-white placeholder:text-[#778395] transition focus:border-[#3b82f6] focus:outline-none';

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b0e14] px-4 py-8 text-white">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-[#252e3a] bg-[#121821] shadow-2xl lg:grid-cols-2">
        {/* Branding Section */}
        <div className="relative hidden min-h-[700px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#101d35] via-[#132b4a] to-[#0b0e14] p-10 lg:flex">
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
              Start Your Trading Journey.
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-7 text-[#a0b5ce]">
              Create your account to access the trading terminal, monitor markets, and manage your
              trading activity.
            </p>
          </div>

          <p className="relative z-10 text-xs text-[#778da9]">
            © {new Date().getFullYear()} TRADEX. All rights reserved.
          </p>
        </div>

        {/* Registration Form */}
        <div className="flex items-center justify-center p-6 sm:p-9 lg:p-10">
          <div className="w-full max-w-md">
            <div className="mb-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 lg:hidden">
                <TrendingUp size={24} />
              </div>

              <p className="mb-2 text-sm font-medium text-blue-400">Join TRADEX</p>
              <h2 className="text-3xl font-bold tracking-tight">Create Account</h2>
              <p className="mt-2 text-sm text-[#8994a5]">Enter your details to get started.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-1.5 block text-xs font-medium text-[#cbd5e1]"
                >
                  Full Name
                </label>
                <div className="relative">
                  <UserRound
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#778395]"
                  />
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    value={formData.fullName}
                    onChange={updateField}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="register-email"
                  className="mb-1.5 block text-xs font-medium text-[#cbd5e1]"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#778395]"
                  />
                  <input
                    id="register-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={updateField}
                    placeholder="Enter your email"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="register-phone"
                  className="mb-1.5 block text-xs font-medium text-[#cbd5e1]"
                >
                  Phone Number
                </label>
                <div className="relative">
                  <Phone
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#778395]"
                  />
                  <input
                    id="register-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={formData.phone}
                    onChange={updateField}
                    placeholder="Enter your phone number"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="register-password"
                  className="mb-1.5 block text-xs font-medium text-[#cbd5e1]"
                >
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#778395]"
                  />
                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={formData.password}
                    onChange={updateField}
                    placeholder="Minimum 8 characters"
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#778395] hover:text-white"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-1.5 block text-xs font-medium text-[#cbd5e1]"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <LockKeyhole
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#778395]"
                  />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={formData.confirmPassword}
                    onChange={updateField}
                    placeholder="Re-enter your password"
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((previous) => !previous)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#778395] hover:text-white"
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Terms */}
              <label className="flex cursor-pointer items-start gap-2 text-xs leading-5 text-[#a0aaba]">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(event) => setAcceptedTerms(event.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-blue-500"
                />
                <span>
                  I agree to the{' '}
                  <Link to="/terms" className="text-blue-400 hover:text-blue-300">
                    Terms and Conditions
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" className="text-blue-400 hover:text-blue-300">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              {/* API Error */}
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#ea3943]/30 bg-[#ea3943]/10 px-3 py-2.5 text-xs text-[#f87171]"
                >
                  {error}
                </div>
              )}

              {/* Success */}
              {successMessage && (
                <div
                  role="status"
                  className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-400"
                >
                  {successMessage}{' '}
                  <Link to="/login" className="font-semibold underline">
                    Sign in
                  </Link>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#8994a5]">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-blue-400 hover:text-blue-300">
                Sign In
              </Link>
            </p>

            <div className="mt-6 border-t border-[#252e3a] pt-5 text-center">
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

export default RegisterPage;
