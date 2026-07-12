import React from 'react';

const StatusBadge = ({ status }) => {
  const normalized = status?.trim();

  const getStyle = () => {
    switch (normalized) {
      // Vehicle & Driver Statuses
      case 'Available':
        return {
          bg: 'bg-emerald-50/40 border-emerald-200 dark:bg-emerald-950/15 dark:border-emerald-900',
          text: 'text-emerald-700 dark:text-emerald-450',
          dot: 'bg-emerald-500'
        };
      case 'On Trip':
        return {
          bg: 'bg-[#0f6cbd]/5 border-[#0f6cbd]/20 dark:bg-[#2881e0]/10 dark:border-[#2881e0]/30',
          text: 'text-[#0f6cbd] dark:text-[#479ef5]',
          dot: 'bg-[#0f6cbd] dark:bg-[#2881e0]'
        };
      case 'In Shop':
      case 'In Progress':
        return {
          bg: 'bg-amber-50/40 border-amber-200 dark:bg-amber-950/15 dark:border-amber-900',
          text: 'text-amber-700 dark:text-amber-450',
          dot: 'bg-amber-500'
        };
      case 'Retired':
      case 'Suspended':
      case 'Cancelled':
        return {
          bg: 'bg-red-50/40 border-red-200 dark:bg-red-950/15 dark:border-red-900',
          text: 'text-red-700 dark:text-red-450',
          dot: 'bg-red-500'
        };
      // Driver Off Duty / Trip Draft
      case 'Off Duty':
      case 'Draft':
      case 'Scheduled':
        return {
          bg: 'bg-zinc-100 border-zinc-200 dark:bg-[#2d2d2d] dark:border-[#3d3d3d]',
          text: 'text-zinc-600 dark:text-zinc-400',
          dot: 'bg-zinc-400'
        };
      // Completed Status
      case 'Completed':
        return {
          bg: 'bg-green-50/40 border-green-200 dark:bg-green-950/15 dark:border-green-900',
          text: 'text-green-700 dark:text-green-450',
          dot: 'bg-green-500'
        };
      default:
        return {
          bg: 'bg-zinc-100 border-zinc-200 dark:bg-[#2d2d2d] dark:border-[#3d3d3d]',
          text: 'text-zinc-600 dark:text-zinc-400',
          dot: 'bg-zinc-400'
        };
    }
  };

  const { bg, text, dot } = getStyle();

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[10px] font-medium tracking-wide ${bg} ${text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`}></span>
      {normalized}
    </span>
  );
};

export default StatusBadge;
