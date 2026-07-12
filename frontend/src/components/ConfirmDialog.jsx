import React from 'react';
import { AlertCircle, AlertTriangle, HelpCircle, X } from 'lucide-react';

const ConfirmDialog = ({ 
  isOpen, 
  title, 
  message, 
  onConfirm, 
  onCancel, 
  confirmText = 'Proceed', 
  cancelText = 'Cancel', 
  type = 'warning' // 'warning', 'danger', 'info'
}) => {
  if (!isOpen) return null;

  const getTypeStyles = () => {
    switch (type) {
      case 'danger':
        return {
          icon: AlertCircle,
          iconColor: 'text-red-600 dark:text-red-400',
          bgColor: 'bg-red-50 dark:bg-red-950/30',
          btnColor: 'bg-red-600 hover:bg-red-500 active:bg-red-700 focus:ring-red-500',
        };
      case 'info':
        return {
          icon: HelpCircle,
          iconColor: 'text-indigo-600 dark:text-indigo-400',
          bgColor: 'bg-indigo-50 dark:bg-indigo-950/30',
          btnColor: 'bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 focus:ring-indigo-500',
        };
      default: // warning
        return {
          icon: AlertTriangle,
          iconColor: 'text-amber-600 dark:text-amber-400',
          bgColor: 'bg-amber-50 dark:bg-amber-950/30',
          btnColor: 'bg-amber-600 hover:bg-amber-500 active:bg-amber-700 focus:ring-amber-500',
        };
    }
  };

  const styles = getTypeStyles();
  const Icon = styles.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={onCancel}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 shadow-2xl transition-all dark:bg-[#18181b] border border-slate-200 dark:border-[#27272a] animate-in fade-in zoom-in-95 duration-150">
        
        {/* Close Button */}
        <button 
          onClick={onCancel}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header Icon + Info */}
        <div className="flex gap-4 items-start">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${styles.bgColor} ${styles.iconColor}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-500 dark:text-zinc-400">
              {message}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex justify-end gap-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100 dark:border-[#27272a] dark:bg-[#18181b] dark:text-zinc-300 dark:hover:bg-[#27272a] transition cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition cursor-pointer ${styles.btnColor}`}
          >
            {confirmText}
          </button>
        </div>

      </div>
    </div>
  );
};

export default ConfirmDialog;
