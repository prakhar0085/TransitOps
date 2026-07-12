import React from 'react';

// Skeletons container for loading states
export const CardSkeleton = () => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="animate-pulse rounded-2xl border border-slate-100 bg-white p-5 dark:border-[#27272a] dark:bg-[#18181b]">
          <div className="flex items-center justify-between">
            <div className="h-4 w-24 rounded bg-slate-200 dark:bg-[#27272a]"></div>
            <div className="h-8 w-8 rounded-lg bg-slate-200 dark:bg-[#27272a]"></div>
          </div>
          <div className="mt-4 h-8 w-16 rounded bg-slate-200 dark:bg-[#27272a]"></div>
          <div className="mt-2 h-3.5 w-32 rounded bg-slate-100 dark:bg-[#27272a]/60"></div>
        </div>
      ))}
    </div>
  );
};

export const TableSkeleton = ({ rows = 5, cols = 6 }) => {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white overflow-hidden dark:border-[#27272a] dark:bg-[#18181b]">
      {/* Table Header */}
      <div className="flex h-11 items-center border-b border-slate-100 bg-slate-50 px-6 dark:border-[#27272a] dark:bg-[#18181b]/60">
        {Array.from({ length: cols }).map((_, c) => (
          <div key={c} className="flex-1 h-3.5 rounded bg-slate-200 dark:bg-[#27272a] mr-4 last:mr-0"></div>
        ))}
      </div>
      
      {/* Table Body Rows */}
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex h-16 items-center border-b border-slate-100 px-6 dark:border-slate-850 dark:border-[#27272a] last:border-b-0">
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="flex-1 h-3.5 rounded bg-slate-100 dark:bg-[#27272a]/60 mr-4 last:mr-0"></div>
          ))}
        </div>
      ))}
    </div>
  );
};

export const ChartSkeleton = () => {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-[#27272a] dark:bg-[#18181b] h-80 flex flex-col justify-between">
      <div className="flex justify-between items-center">
        <div className="h-4 w-32 rounded bg-slate-200 dark:bg-[#27272a]"></div>
        <div className="h-4 w-16 rounded bg-slate-200 dark:bg-[#27272a]"></div>
      </div>
      <div className="flex-1 my-6 flex items-end gap-3.5">
        {[20, 50, 80, 40, 60, 90, 70, 45, 85, 30].map((h, idx) => (
          <div 
            key={idx} 
            style={{ height: `${h}%` }} 
            className="flex-1 rounded-t bg-slate-100 dark:bg-[#27272a]/60"
          ></div>
        ))}
      </div>
      <div className="flex justify-between">
        <div className="h-3 w-10 rounded bg-slate-200 dark:bg-[#27272a]"></div>
        <div className="h-3 w-10 rounded bg-slate-200 dark:bg-[#27272a]"></div>
        <div className="h-3 w-10 rounded bg-slate-200 dark:bg-[#27272a]"></div>
        <div className="h-3 w-10 rounded bg-slate-200 dark:bg-[#27272a]"></div>
      </div>
    </div>
  );
};
