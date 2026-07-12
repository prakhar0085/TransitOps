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
    fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#e0e0e0] bg-[#f3f3f3] dark:border-[#333333] dark:bg-[#1f1f1f] transition-all duration-300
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
        <div className="flex h-12 items-center justify-between px-5 border-b border-[#e0e0e0] dark:border-[#333333]">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-[#0f6cbd] text-white shrink-0 shadow-sm">
              <TrendingUp className="h-4 w-4" />
            </div>
            {!collapsed && (
              <span className="text-xs font-semibold tracking-wide text-zinc-900 dark:text-white shrink-0">
                TransitOps Portal
              </span>
            )}
          </div>
          
          {/* Collapse Button */}
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex h-5 w-5 items-center justify-center rounded border border-[#d1d1d1] bg-white text-zinc-650 hover:bg-[#f3f3f3] dark:border-[#525252] dark:bg-[#292929] dark:text-zinc-300 dark:hover:bg-[#333333] transition cursor-pointer"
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
                  relative flex items-center gap-3 px-3 py-2 rounded-sm text-xs font-medium transition-all duration-150
                  ${isActive 
                    ? 'bg-white dark:bg-[#292929] text-[#0f6cbd] dark:text-[#2881e0] font-semibold border-l-[3px] border-[#0f6cbd] dark:border-[#2881e0]' 
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-[#eaeaea] dark:text-zinc-400 dark:hover:text-white dark:hover:bg-[#2d2d2d] border-l-[3px] border-transparent'
                  }
                  ${collapsed ? 'justify-center px-1' : ''}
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
        <div className="border-t border-[#e0e0e0] p-4 bg-transparent dark:border-[#333333]">
          <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
            <img 
              src={user.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100'} 
              alt={user.name} 
              className="h-8 w-8 rounded object-cover border border-[#d1d1d1] dark:border-[#525252] shrink-0"
            />
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-zinc-800 dark:text-white truncate">
                  {user.name}
                </p>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                  {user.role}
                </p>
              </div>
            )}
          </div>
          
          <button
            onClick={logout}
            className={`
              mt-4 flex w-full items-center gap-3 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50/50 dark:text-red-400 dark:hover:bg-red-950/15 rounded transition cursor-pointer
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
