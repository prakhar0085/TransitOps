import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  TrendingUp,
  ArrowRight
} from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [btnLoading, setBtnLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setBtnLoading(true);
    const result = await login(email, password);
    setBtnLoading(false);
    if (result && result.success) {
      navigate('/dashboard');
    }
  };

  const demoAccounts = [
    { label: 'Fleet Manager', email: 'fleet@transitops.com' },
    { label: 'Dispatcher', email: 'dispatcher@transitops.com' },
    { label: 'Safety Officer', email: 'safety@transitops.com' },
    { label: 'Financial Analyst', email: 'finance@transitops.com' }
  ];

  const handleDemoClick = async (accEmail) => {
    setEmail(accEmail);
    setPassword('password123');
    setBtnLoading(true);
    const result = await login(accEmail, 'password123');
    setBtnLoading(false);
    if (result && result.success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fafafa] dark:bg-[#09090b] px-4 font-sans transition-colors duration-200">
      
      {/* Centered, ultra-minimal card layout */}
      <div className="w-full max-w-[400px] rounded-xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-[#18181b] transition-all duration-200">
        
        {/* Logo and Brand */}
        <div className="flex flex-col items-start">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
            <TrendingUp className="h-4 w-4" />
          </div>
          <h2 className="mt-4 text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">
            Sign in to TransitOps
          </h2>
          <p className="mt-1 text-xs text-zinc-550 dark:text-zinc-400">
            Enter your credentials or choose a command role.
          </p>
        </div>

        {/* Quick Login Command Center */}
        <div className="mt-6 grid grid-cols-2 gap-2">
          {demoAccounts.map((acc) => (
            <button
              key={acc.email}
              type="button"
              disabled={btnLoading}
              onClick={() => handleDemoClick(acc.email)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-left hover:bg-zinc-50 dark:border-zinc-800 dark:bg-[#18181b] dark:hover:bg-zinc-800/50 transition cursor-pointer shadow-sm"
            >
              <div className="text-[11px] font-bold text-zinc-800 dark:text-zinc-200 truncate">{acc.label}</div>
              <div className="text-[9px] text-zinc-400 dark:text-zinc-500 truncate">{acc.email}</div>
            </button>
          ))}
        </div>

        {/* Minimalist Divider */}
        <div className="relative my-6 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-100 dark:border-zinc-800"></div>
          </div>
          <span className="relative bg-white px-3 text-[10px] text-zinc-400 dark:bg-[#18181b]">
            or use credentials
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              Email address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-xs text-zinc-800 placeholder-zinc-400 outline-none transition focus:border-zinc-800 dark:border-zinc-800 dark:text-zinc-100 dark:focus:border-zinc-400"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-xs text-zinc-800 placeholder-zinc-400 outline-none transition focus:border-zinc-800 dark:border-zinc-800 dark:text-zinc-100 dark:focus:border-zinc-400"
            />
          </div>

          <button
            type="submit"
            disabled={btnLoading}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-zinc-950 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 transition cursor-pointer dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 shadow-sm"
          >
            {btnLoading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
            ) : (
              <>
                Continue
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-[9px] text-zinc-400 dark:text-zinc-500">
          TransitOps System Validation &copy; {new Date().getFullYear()}
        </div>

      </div>
    </div>
  );
};

export default Login;
