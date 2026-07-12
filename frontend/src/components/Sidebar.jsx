import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Truck, 
  Users, 
  MapPin, 
  Wrench, 
  Fuel, 
  BarChart3, 
  Settings, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  TrendingUp
} from 'lucide-react';

const Sidebar = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const menuItems = [
    { 
      path: '/dashboard', 
      name: 'Dashboard', 
      icon: LayoutDashboard, 
      roles: ['Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst'] 
    },
    { 
      path: '/vehicles', 
      name: 'Vehicles', 
      icon: Truck, 
      roles: ['Fleet Manager', 'Dispatcher'] 
    },
    { 
      path: '/drivers', 
      name: 'Drivers', 
      icon: Users, 
      roles: ['Safety Officer', 'Dispatcher'] 
    },
    { 
      path: '/trips', 
      name: 'Trips', 
      icon: MapPin, 
      roles: ['Dispatcher'] 
    },
    { 
      path: '/maintenance', 
      name: 'Maintenance', 
      icon: Wrench, 
      roles: ['Fleet Manager'] 
    },
    { 
      path: '/fuel-expenses', 
      name: 'Fuel & Expenses', 
      icon: Fuel, 
      roles: ['Financial Analyst'] 
    },
    { 
      path: '/reports', 
      name: 'Reports & Analytics', 
      icon: BarChart3, 
      roles: ['Fleet Manager', 'Financial Analyst'] 
    },
    { 
      path: '/settings', 
      name: 'Settings', 
      icon: Settings, 
      roles: ['Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst'] 
    },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(user.role));

  // Microsoft Fluent sidebar styling (Canvas gray)
  const sidebarClasses = `
    fixed inset-y-0 left-0 z-40 flex flex-col border-r border-zinc-200/80 bg-zinc-50/90 dark:border-zinc-800/65 dark:bg-[#161619]/90 backdrop-blur-md transition-all duration-300
    ${collapsed ? 'w-20' : 'w-64'}
    ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
  `;

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className={sidebarClasses}>
        {/* Brand Header */}
        <div className="flex h-12 items-center justify-between px-5 border-b border-zinc-200/80 dark:border-zinc-800/65">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0f6cbd] text-white shrink-0 shadow-sm">
              <TrendingUp className="h-4 w-4" />
            </div>
            {!collapsed && (
              <span className="text-xs font-bold tracking-wide text-zinc-900 dark:text-white shrink-0">
                TransitOps Portal
              </span>
            )}
          </div>
          
          {/* Collapse Button */}
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex h-5 w-5 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 transition cursor-pointer"
          >
            {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 space-y-0.5 px-2 py-4 overflow-y-auto">
          {filteredMenu.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `
                  relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all duration-150 mx-2
                  ${isActive 
                    ? 'bg-white dark:bg-[#1a1a1d] text-[#0f6cbd] dark:text-[#479ef5] shadow-sm shadow-zinc-200/10 dark:shadow-none' 
                    : 'text-zinc-500 hover:text-zinc-800 hover:bg-zinc-200/50 dark:text-zinc-450 dark:hover:text-zinc-200 dark:hover:bg-zinc-850/50'
                  }
                  ${collapsed ? 'justify-center mx-1 px-1' : ''}
                `}
                title={collapsed ? item.name : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.name}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Profile Details */}
        <div className="border-t border-zinc-200/80 p-4 bg-transparent dark:border-zinc-800/65">
          <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
            <img 
              src={user.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100'} 
              alt={user.name} 
              className="h-8 w-8 rounded-full object-cover border border-zinc-200 dark:border-zinc-800 shadow-sm shrink-0"
            />
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100 truncate">
                  {user.name}
                </p>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-550 truncate">
                  {user.role}
                </p>
              </div>
            )}
          </div>
          
          <button
            onClick={logout}
            className={`
              mt-3 flex w-full items-center gap-3 px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-50/50 dark:text-red-400 dark:hover:bg-red-950/10 rounded-lg transition cursor-pointer
              ${collapsed ? 'justify-center' : ''}
            `}
            title={collapsed ? "Logout" : undefined}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
