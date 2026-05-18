'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Mail,
  Sparkles,
} from 'lucide-react';
import { login } from '@/lib/auth';

const FEATURES = [
  { icon: Briefcase, text: 'Jobs, quotes & invoices in one place' },
  { icon: Calendar, text: 'Calendar scheduling for field work' },
  { icon: FileText, text: 'Send quotes and get paid faster' },
];

/** Field-work photo + brand gradient overlay (primary palette in tailwind.config.js) */
const LOGIN_BG_PHOTO = '/images/login-bg-photo.jpg';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('admin123');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const user = login(email, password);
    if (user) router.push('/dashboard');
    else setError('Invalid email or password. Please try again.');
    setLoading(false);
  };

  const inputClass =
    'w-full pl-10 pr-4 py-2.5 text-sm text-slate-900 border border-slate-200 rounded-xl bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/25 focus:border-primary-400 transition-all';

  return (
    <div className="min-h-screen flex">
      {/* Brand panel */}
      <aside className="hidden lg:flex lg:w-[48%] xl:w-[52%] relative overflow-hidden text-white bg-primary-950">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
          style={{ backgroundImage: `url('${LOGIN_BG_PHOTO}')` }}
          aria-hidden
        />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_90%_90%_at_18%_12%,rgba(56,189,248,0.35)_0%,rgba(2,132,199,0.55)_28%,rgba(3,105,161,0.78)_55%,rgba(12,74,110,0.92)_78%,rgba(2,6,23,0.97)_100%)]"
          aria-hidden
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-primary-900/40 via-transparent to-slate-950/70"
          aria-hidden
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent"
          aria-hidden
        />

        <div className="relative z-10 flex flex-col justify-between p-10 xl:p-14 w-full min-h-screen">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-white/20">
              <Sparkles size={14} />
              Solo service CRM
            </div>
            <h1 className="mt-8 text-3xl xl:text-4xl font-bold tracking-tight leading-tight">
              Run your service business
              <span className="block text-primary-200">without the paperwork.</span>
            </h1>
            <p className="mt-4 text-sm text-white/70 max-w-md leading-relaxed">
              Manage clients, schedule jobs, send quotes, and track invoices — built for lawn care,
              cleaners, trades, and solo operators.
            </p>
          </div>

          <ul className="space-y-4 mt-10">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-white/85">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                  <Icon size={18} />
                </span>
                {text}
              </li>
            ))}
          </ul>

          <p className="text-xs text-white/40 mt-10">© {new Date().getFullYear()} Service CRM</p>
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-slate-50">
        <div className="w-full max-w-[420px]">
          <div className="lg:hidden mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary-600">Service CRM</p>
            <h2 className="text-xl font-bold text-slate-900 mt-1">Welcome back</h2>
          </div>

          <div className="hidden lg:block mb-8">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome back</h2>
            <p className="text-sm text-slate-500 mt-1">Sign in to your account to continue</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-200/50 p-6 sm:p-8">
            <form className="space-y-5" onSubmit={handleSubmit}>
              {error && (
                <div
                  role="alert"
                  className="text-sm text-red-700 bg-red-50 border border-red-100 px-4 py-3 rounded-xl"
                >
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    size={18}
                  />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    placeholder="you@company.com"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-primary-600 hover:text-primary-700"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    size={18}
                  />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inputClass} pr-10`}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-slate-600">Remember me for 30 days</span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-primary-600 rounded-xl hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm shadow-primary-600/25 transition-colors"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 rounded-xl bg-slate-50 border border-slate-100 px-4 py-3 text-center">
              <p className="text-xs text-slate-500">
                <span className="font-medium text-slate-600">Demo:</span> admin@example.com / admin123
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="font-semibold text-primary-600 hover:text-primary-700">
              Create account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

