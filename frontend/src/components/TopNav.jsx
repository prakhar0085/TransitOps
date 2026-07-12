import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../hooks/useDarkMode';
import { 
  Sun, 
  Moon, 
  Bell, 
  Search, 
  Menu,
  AlertTriangle,
  X,
  ShieldCheck
} from 'lucide-react';
import axios from 'axios';

const TopNav = ({ setMobileOpen }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [darkMode, setDarkMode] = useDarkMode();
  const [showNotifications, setShowNotifications] = useState(false);
  const [alerts, setAlerts] = useState([]);

  const getPageTitle = (pathname) => {
    switch (pathname) {
      case '/dashboard': return 'Dashboard Overview';
      case '/vehicles': return 'Fleet Vehicles';
      case '/drivers': return 'Driver Roster & Compliance';
      case '/trips': return 'Trip Dispatch Hub';
      case '/maintenance': return 'Maintenance & Service Logs';
      case '/fuel-expenses': return 'Fuel Logs & Expense Ledger';
      case '/reports': return 'Reports & Operational Analytics';
      case '/settings': return 'User Settings';
      default: return 'TransitOps Portal';
    }
  };

  useEffect(() => {
    const fetchAlerts = async () => {
      if (user) {
        try {
          const res = await axios.get('/dashboard/charts');
          if (res.data.success) {
            setAlerts(res.data.data.licenseExpiryAlerts || []);
          }
        } catch (error) {
          console.error('Failed to fetch header alerts', error);
        }
      }
    };
    fetchAlerts();
    
    const interval = setInterval(fetchAlerts, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [user]);

  const criticalCount = alerts.filter(a => a.severity === 'Critical' || a.severity === 'Urgent').length;

  return (
    <header className="sticky top-0 z-30 flex h-12 w-full items-center justify-between border-b border-zinc-200/80 bg-white/80 dark:border-zinc-800/60 dark:bg-[#121214]/80 backdrop-blur-md px-6 transition-all duration-250">
      {/* Page Title & Hamburger */}
      <div className="flex items-center gap-4">
         <button
           onClick={() => setMobileOpen(true)}
           className="rounded p-1 text-zinc-500 hover:bg-[#f3f3f3] dark:hover:bg-[#333333] md:hidden transition"
         >
           <Menu className="h-5 w-5" />
         </button>
         <h1 className="text-xs font-semibold text-zinc-900 dark:text-white">
           {getPageTitle(location.pathname)}
         </h1>
      </div>

      {/* Global Search Bar (Microsoft style) */}
      <div className="hidden max-w-xs flex-1 px-4 lg:block">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search roster or registration..."
            className="w-full rounded-lg border border-zinc-200 bg-zinc-100/50 py-1.5 pl-8 pr-3 text-[11px] text-zinc-800 placeholder-zinc-400 outline-none transition duration-200 focus:border-[#0f6cbd] focus:bg-white dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:text-zinc-200 dark:focus:border-[#2881e0] dark:focus:bg-zinc-950/40"
          />
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-3">
        {/* Dark Mode Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="rounded p-1.5 text-zinc-500 hover:bg-[#f3f3f3] dark:text-zinc-400 dark:hover:bg-[#333333] transition"
          title="Toggle Theme"
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Notifications Icon with Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded p-1.5 text-zinc-500 hover:bg-[#f3f3f3] dark:text-zinc-400 dark:hover:bg-[#333333] transition"
            title="Operational Alerts"
          >
            <Bell className="h-4 w-4" />
            {criticalCount > 0 && (
              <span className="absolute right-1 top-1 flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500"></span>
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800/80 dark:bg-zinc-900/90 dark:backdrop-blur-md transition-all overflow-hidden">
              <div className="flex items-center justify-between border-b border-zinc-100 p-2.5 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/50">
                <h3 className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">Compliance & Alerts</h3>
                <button 
                  onClick={() => setShowNotifications(false)}
                  className="text-zinc-450 hover:text-zinc-600 dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="max-h-60 overflow-y-auto p-1.5">
                {alerts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-5 text-center text-zinc-450 dark:text-zinc-500">
                    <ShieldCheck className="mb-2 h-6 w-6 text-green-500" />
                    <p className="text-[10px]">No pending compliance alerts.</p>
                  </div>
                ) : (
                  alerts.slice(0, 5).map((alert) => (
                    <div 
                      key={alert._id}
                      className="mb-1 flex gap-2 rounded-lg p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
                    >
                      <AlertTriangle className={`h-4 w-4 shrink-0 mt-0.5 ${
                        alert.severity === 'Critical' ? 'text-red-500' : 'text-amber-500'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[10.5px] font-medium text-zinc-800 dark:text-zinc-200">
                          License Expiry: {alert.name}
                        </p>
                        <p className="text-[9.5px] text-zinc-500 dark:text-zinc-400 truncate">
                          {alert.licenseNumber} expires {alert.daysRemaining <= 0 ? 'Expired' : `in ${alert.daysRemaining} days`}
                        </p>
                        <span className={`mt-1 inline-block rounded-sm px-1.5 py-0.5 text-[8px] font-semibold border ${
                          alert.severity === 'Critical' 
                            ? 'bg-red-50/50 text-red-700 border-red-200 dark:bg-red-950/15 dark:text-red-400 dark:border-red-900/40' 
                            : 'bg-amber-50/50 text-amber-700 border-amber-200 dark:bg-amber-950/15 dark:text-amber-400 dark:border-amber-900/40'
                        }`}>
                          {alert.severity}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Badge */}
        <div className="flex items-center gap-2 border-l border-[#e0e0e0] pl-3 dark:border-[#333333]">
          <img
            src={user.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100'}
            alt={user.name}
            className="h-8 w-8 rounded-full object-cover"
          />
          <span className="hidden md:inline-block text-[10px] font-semibold px-2 py-0.5 rounded-sm bg-[#0f6cbd]/10 text-[#0f6cbd] border border-[#0f6cbd]/20 dark:bg-[#2881e0]/10 dark:text-[#479ef5] dark:border-[#2881e0]/20">
            {user.role}
          </span>
        </div>
      </div>
    </header>
  );
};

export default TopNav;
