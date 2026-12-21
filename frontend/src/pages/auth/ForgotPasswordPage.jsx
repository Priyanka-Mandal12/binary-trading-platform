import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Mail, ArrowLeft, ArrowRight, LockKeyhole, TrendingUp } from 'lucide-react';

import { requestPasswordReset, clearAuthError } from '../../store/slices/authSlice';

function ForgotPasswordPage() {
  const dispatch = useDispatch();
  const loading = useSelector((state) => state.auth.loading.forgotPassword);
  const error = useSelector((state) => state.auth.error);

  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    dispatch(clearAuthError());
    setSubmitted(false);

    const trimmedEmail = email.trim();

    if (!trimmedEmail) return;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return;
    }

    try {
      await dispatch(requestPasswordReset(trimmedEmail)).unwrap();
      setSubmitted(true);
    } catch {
      // The Redux auth state provides the API error message.
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b0e14] px-4 py-8 text-white">
      <div className="w-full max-w-md rounded-2xl border border-[#252e3a] bg-[#121821] p-6 shadow-2xl sm:p-10">
        <Link
          to="/login"
          className="mb-10 inline-flex items-center gap-2 text-xs text-[#8994a5] transition hover:text-white"
        >
          <ArrowLeft size={15} />
          Back to Login
        </Link>

        <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
          <LockKeyhole size={27} />
        </div>

        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-blue-400">
            <TrendingUp size={17} />
            <span className="text-sm font-bold tracking-wider">TRADEX</span>
          </div>

          <h1 className="text-3xl font-bold">Forgot Password?</h1>

          <p className="mt-3 text-sm leading-6 text-[#8994a5]">
            Enter the email address associated with your account. We will use it to help you reset
            your password.
          </p>
        </div>

        {submitted ? (
          <div className="rounded-xl border border-[#16c784]/20 bg-[#16c784]/10 p-4">
            <p className="text-sm font-semibold text-[#16c784]">Request submitted</p>
            <p className="mt-2 text-xs leading-5 text-[#a0aaba]">
              Your password recovery request has been submitted. Follow the instructions provided by
              the authentication service.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="recovery-email"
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
                  id="recovery-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    dispatch(clearAuthError());
                  }}
                  placeholder="Enter your registered email"
                  className="w-full rounded-lg border border-[#303b49] bg-[#19212c] py-3 pl-11 pr-4 text-sm text-white placeholder:text-[#778395] outline-none transition focus:border-[#3b82f6]"
                  required
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-[#ea3943]/30 bg-[#ea3943]/10 px-3 py-2.5 text-xs text-[#f87171]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Sending Request...' : 'Send Recovery Request'}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>
        )}

        <p className="mt-8 text-center text-xs text-[#778395]">
          Remember your password?{' '}
          <Link to="/login" className="font-semibold text-blue-400 hover:text-blue-300">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
