import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

const PrivateRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-[#09090b]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="flex h-[calc(100vh-100px)] flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 rounded-full bg-red-100 p-4 text-red-600 dark:bg-red-950/50 dark:text-red-400">
          <ShieldAlert className="h-12 w-12" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Access Denied</h1>
        <p className="mt-2 max-w-md text-slate-500 dark:text-zinc-400">
          Your role <span className="font-semibold text-slate-700 dark:text-zinc-300">({user.role})</span> does not have authorization to view this page. Please contact safety or fleet operations if you think this is a mistake.
        </p>
      </div>
    );
  }

  return children;
};

export default PrivateRoute;
