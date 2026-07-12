import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Check,
  AlertCircle
} from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  
  // Custom states for error bubble & lockout
  const [errorMsg, setErrorMsg] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    // Load remember me details
    const savedRemember = localStorage.getItem('transitops_remember_me');
    if (savedRemember === 'true') {
      setRememberMe(true);
      const savedEmail = localStorage.getItem('transitops_saved_email');
      const savedRole = localStorage.getItem('transitops_saved_role');
      if (savedEmail) setEmail(savedEmail);
      if (savedRole) setRole(savedRole);
      
      // Pre-fill demo password if saved credentials match
      if (savedEmail && savedRole) {
        setPassword('password123');
      }
    }
  }, []);

  const handleRoleChange = (e) => {
    const selectedRole = e.target.value;
    setRole(selectedRole);
    setErrorMsg(''); // Clear error on change

    // Role-based auto-fill demo accounts
    if (selectedRole === 'Fleet Manager') {
      setEmail('fleet@transitops.com');
      setPassword('password123');
    } else if (selectedRole === 'Dispatcher') {
      setEmail('dispatcher@transitops.com');
      setPassword('password123');
    } else if (selectedRole === 'Safety Officer') {
      setEmail('safety@transitops.com');
      setPassword('password123');
    } else if (selectedRole === 'Financial Analyst') {
      setEmail('finance@transitops.com');
      setPassword('password123');
    } else {
      setEmail('');
      setPassword('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLocked) return;
    if (!email || !password) return;

    setBtnLoading(true);
    setErrorMsg('');

    const result = await login(email, password);
    setBtnLoading(false);

    if (result && result.success) {
      // Reset failure count on success
      setFailedAttempts(0);
      localStorage.removeItem('transitops_failed_attempts');
      
      // Save remember me details
      if (rememberMe) {
        localStorage.setItem('transitops_remember_me', 'true');
        localStorage.setItem('transitops_saved_email', email);
        localStorage.setItem('transitops_saved_role', role);
      } else {
        localStorage.removeItem('transitops_remember_me');
        localStorage.removeItem('transitops_saved_email');
        localStorage.removeItem('transitops_saved_role');
      }
      
      navigate('/dashboard');
    } else {
      // Increment failed attempts
      const nextFailures = failedAttempts + 1;
      setFailedAttempts(nextFailures);
      
      if (nextFailures >= 5) {
        setIsLocked(true);
        setErrorMsg('Invalid credentials. Account locked after 5 failed attempts.');
      } else {
        setErrorMsg(result?.message || `Invalid credentials. Attempt ${nextFailures}/5. Account locks after 5 failed attempts.`);
      }
    }
  };

  return (
    <div className="flex min-h-screen font-sans bg-[#f3f3f3] transition-colors duration-200">
      <div className="flex flex-col md:flex-row w-full">
        {/* Left Panel (Light canvas) */}
        <div className="flex flex-col justify-between p-8 md:p-16 w-full md:w-[40%] bg-[#e1dfdd] border-r border-[#d1d1d1] dark:bg-[#1a1a1c] dark:border-[#2d2d30] transition-colors duration-200">
          
          {/* Logo & Header */}
          <div className="flex flex-col gap-8 md:gap-12 mt-12 md:mt-20 opacity-0 animate-fade-in-up">
            {/* Custom Grid Logo */}
            <div className="flex items-center justify-center w-16 h-16 rounded-md bg-white dark:bg-[#292929] text-[#0f6cbd] shadow-md border border-[#e0e0e0] dark:border-[#333333] transition-all duration-200">
              <svg className="w-12 h-12" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="crosshatch" width="6" height="6" patternUnits="userSpaceOnUse">
                    <path d="M 0 0 L 6 6 M 6 0 L 0 6" stroke="#0f6cbd" strokeWidth="0.8" />
                  </pattern>
                </defs>
                <rect x="3" y="3" width="42" height="42" rx="4" stroke="#0f6cbd" strokeWidth="3.5" fill="url(#crosshatch)" />
              </svg>
            </div>

            <div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
                TransitOps
              </h1>
              <p className="mt-2 text-sm uppercase tracking-widest font-semibold text-zinc-500 dark:text-zinc-400">
                Smart Transport Operations Platform
              </p>
            </div>
          </div>

          {/* Roles list */}
          <div className="my-12 md:my-0 opacity-0 animate-fade-in-up animation-delay-100">
            <h3 className="text-lg font-bold mb-4 text-zinc-800 dark:text-zinc-200">
              One login, four roles:
            </h3>
            <ul className="space-y-3 pl-1">
              {[
                'Fleet Manager',
                'Dispatcher',
                'Safety Officer',
                'Financial Analyst'
              ].map((r) => (
                <li key={r} className="flex items-center text-sm font-medium">
                  {/* Custom Bullet point */}
                  <span className="inline-block w-2.5 h-2.5 rounded-full mr-3 bg-[#0f6cbd] dark:bg-[#2881e0]"></span>
                  <span className="text-zinc-700 dark:text-zinc-300">
                    {r}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer branding */}
          <div className="text-xs tracking-wider font-semibold opacity-0 animate-fade-in-up animation-delay-200 text-zinc-400 dark:text-zinc-500">
            TRANSITOPS &copy; 2026 &bull; RBAC ENABLED
          </div>
        </div>

        {/* Right Panel (Dark canvas with glows) */}
        <div className="flex flex-col justify-center items-center p-6 md:p-12 w-full md:w-[60%] bg-[#121214] min-h-screen relative overflow-hidden">
          
          {/* Radial blur ambient background glows */}
          <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-amber-500/5 blur-[120px] pointer-events-none select-none"></div>
          <div className="absolute bottom-[-15%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-500/5 blur-[100px] pointer-events-none select-none"></div>
          
          {/* Main Card Container - Direct placement matching mockup */}
          <div className="w-full max-w-[440px] relative z-10 p-2 opacity-0 animate-fade-in-up animation-delay-100">
            
            {/* Heading */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold tracking-tight text-white">
                Sign in to your account
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Enter your credentials to continue
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* EMAIL */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                  Email
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    disabled={isLocked}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrorMsg('');
                    }}
                    placeholder="Ravenk@transitops.in"
                    className={`w-full rounded-md border px-3.5 py-2.5 text-xs !bg-[#121214]/65 !text-white !border-zinc-800 placeholder-zinc-600 outline-none transition duration-200 focus:!border-zinc-500 ${
                      isLocked ? 'opacity-50 cursor-not-allowed !border-red-950' : ''
                    }`}
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    disabled={isLocked}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMsg('');
                    }}
                    placeholder="••••••••"
                    className={`w-full rounded-md border px-3.5 py-2.5 text-xs !bg-[#121214]/65 !text-white !border-zinc-800 placeholder-zinc-600 outline-none transition duration-200 focus:!border-zinc-500 pr-10 ${
                      isLocked ? 'opacity-50 cursor-not-allowed !border-red-950' : ''
                    }`}
                  />
                  <button
                    type="button"
                    tabIndex="-1"
                    disabled={isLocked}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-350 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* ROLE (RBAC Selector Dropdown) */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                  Role (RBAC)
                </label>
                <div className="relative">
                  <select
                    disabled={isLocked}
                    value={role}
                    onChange={handleRoleChange}
                    className={`w-full rounded-md border px-3.5 py-2.5 text-xs !bg-[#121214]/65 !text-white !border-zinc-800 outline-none transition focus:!border-zinc-500 appearance-none ${
                      isLocked ? 'opacity-50 cursor-not-allowed !border-red-950' : ''
                    }`}
                  >
                    <option value="" disabled className="text-zinc-600">Select a Role...</option>
                    <option value="Fleet Manager" className="!bg-[#121214] !text-white">Fleet Manager</option>
                    <option value="Dispatcher" className="!bg-[#121214] !text-white">Dispatcher</option>
                    <option value="Safety Officer" className="!bg-[#121214] !text-white">Safety Officer</option>
                    <option value="Financial Analyst" className="!bg-[#121214] !text-white">Financial Analyst</option>
                  </select>
                  {/* Dropdown Arrow Icon */}
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500 text-xs">
                    &#9662;
                  </div>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 text-zinc-300 cursor-pointer select-none">
                  <div className="relative flex items-center">
                    <input
                      type="checkbox"
                      disabled={isLocked}
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border appearance-none transition-colors cursor-pointer bg-[#121214] border-zinc-800 checked:bg-[#9E5A00] checked:border-[#9E5A00] focus:ring-1 focus:ring-[#9E5A00]"
                    />
                    {rememberMe && (
                      <Check className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 text-white pointer-events-none" />
                    )}
                  </div>
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('Quick hint: Change the Role selection dropdown to automatically pre-fill demo credentials.');
                  }}
                  className="text-sky-500 hover:text-sky-400 font-semibold transition"
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={btnLoading || isLocked}
                className={`w-full flex items-center justify-center gap-2 py-3 px-4 font-semibold text-white rounded-md transition duration-200 cursor-pointer shadow-md bg-[#9E5A00] hover:bg-[#854c00] hover:scale-[1.01] active:scale-[0.99] ${
                  isLocked ? 'opacity-40 cursor-not-allowed hover:bg-[#9E5A00]' : ''
                }`}
              >
                {btnLoading ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            {/* Access scopes info */}
            <div className="mt-8 pt-5 border-t border-zinc-900/85 text-[11px] text-zinc-400 space-y-2 select-none">
              <p className="font-semibold text-zinc-500">Access is scoped by role after login:</p>
              <ul className="space-y-1 list-disc list-inside text-zinc-400 pl-1">
                <li><span className="font-medium text-zinc-300">Fleet Manager</span> &rarr; Fleet, Maintenance</li>
                <li><span className="font-medium text-zinc-300">Dispatcher</span> &rarr; Dashboard, Trips</li>
                <li><span className="font-medium text-zinc-300">Safety Officer</span> &rarr; Drivers, Compliance</li>
                <li><span className="font-medium text-zinc-300">Financial Analyst</span> &rarr; Fuel & Expenses, Analytics</li>
              </ul>
            </div>
            
            {/* Error Bubble (Mockup accurate error state) */}
            {errorMsg && (
              <div 
                className="md:absolute md:left-[106%] md:top-2 w-full md:w-72 mt-5 md:mt-0 p-4 rounded-md border shadow-lg z-30 transition-all duration-200 bg-[#2d1217] border-dashed border-2 border-[#f87171] text-[#fca5a5] animate-fade-in-up"
              >
                {/* Speech bubble pointer pointing left towards the form (only visible on desktop) */}
                <div className="hidden md:block absolute -left-2.5 top-12 w-4 h-4 bg-[#2d1217] border-l-2 border-b-2 border-dashed border-[#f87171] rotate-45"></div>
                
                <div className="flex flex-col gap-2 relative">
                  <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-[10px] text-red-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                    Error state
                  </div>
                  
                  <div className="flex items-start gap-2 text-xs">
                    <span className="font-bold text-red-400 flex-shrink-0 mt-0.5">&times;</span>
                    <div>
                      <p className="font-medium text-zinc-200">{errorMsg}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
