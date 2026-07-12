import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../hooks/useDarkMode';
import { Sun, Moon, User, Shield, Mail, Calendar } from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();
  const [darkMode, setDarkMode] = useDarkMode();

  const ROLE_COLORS = {
    'Fleet Manager': 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400',
    'Dispatcher': 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400',
    'Safety Officer': 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
    'Financial Analyst': 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
  };

  const ROLE_PERMISSIONS = {
    'Fleet Manager': ['Dashboard', 'Fleet Vehicles (Full CRUD)', 'Maintenance Management', 'Fleet Analytics & Reports'],
    'Dispatcher': ['Dashboard', 'View Vehicles', 'View Drivers', 'Create & Dispatch Trips', 'Complete & Cancel Trips'],
    'Safety Officer': ['Dashboard', 'Driver Management (Full CRUD)', 'License Compliance Monitoring', 'Safety Score Management'],
    'Financial Analyst': ['Dashboard', 'Fuel Logs', 'Expense Management', 'Financial Analytics', 'Export Reports'],
  };

  return (
    <div className="max-w-2xl space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">Account & Settings</h2>
        <p className="text-sm text-slate-500 dark:text-zinc-400">Manage your profile and application preferences.</p>
      </div>

      {/* Profile Card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-[#27272a] dark:bg-[#18181b] overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 h-20"></div>
        <div className="px-6 pb-6">
          <div className="relative -mt-10 mb-4">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200'}
              alt={user?.name}
              className="h-20 w-20 rounded-full border-4 border-white object-cover shadow-lg dark:border-[#09090b]"
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{user?.name}</h3>
              <span className={`mt-1.5 inline-block rounded-full px-2.5 py-1 text-xs font-bold ${ROLE_COLORS[user?.role] || ''}`}>{user?.role}</span>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-zinc-400">
              <Mail className="h-4 w-4 text-slate-400" />
              <span>{user?.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-zinc-400">
              <Shield className="h-4 w-4 text-slate-400" />
              <span>{user?.role} — TransitOps Platform</span>
            </div>
          </div>
        </div>
      </div>

      {/* Permissions Card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-[#27272a] dark:bg-[#18181b] p-6">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Your Role Permissions</h3>
        <ul className="space-y-2">
          {(ROLE_PERMISSIONS[user?.role] || []).map((perm, i) => (
            <li key={i} className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-zinc-400">
              <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0"></div>
              {perm}
            </li>
          ))}
        </ul>
      </div>

      {/* Appearance Settings */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-[#27272a] dark:bg-[#18181b] p-6">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Appearance</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200">Dark Mode</p>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">Switch between light and dark interface themes</p>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none cursor-pointer ${darkMode ? 'bg-indigo-600' : 'bg-slate-200'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${darkMode ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
        <div className="mt-4 flex items-center gap-4 text-sm text-slate-500 dark:text-zinc-400">
          <Sun className="h-4 w-4" />
          <span className="text-xs">Preference is saved to browser storage automatically.</span>
          <Moon className="h-4 w-4" />
        </div>
      </div>

      {/* Info Card */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 shadow-sm dark:border-[#27272a] dark:bg-[#18181b]/50 p-6">
        <p className="text-xs text-slate-500 dark:text-zinc-400 text-center">
          TransitOps v1.0 — Built for hackathon demo. All user accounts are provisioned by administrators only.
          Contact your Fleet Manager or Safety Officer to request access changes.
        </p>
      </div>
    </div>
  );
};

export default Settings;
