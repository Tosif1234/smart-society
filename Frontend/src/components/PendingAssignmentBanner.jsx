import React from 'react';
import { Info } from 'lucide-react';
import Badge from './Badge.jsx';

export const PendingAssignmentBanner = () => {
  return (
    <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800/50 text-yellow-800 dark:text-yellow-200 rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center gap-4 transition-all animate-fade-in shadow-sm">
      <div className="shrink-0 p-2 bg-yellow-100 dark:bg-yellow-800/40 rounded-full">
        <Info size={24} className="text-yellow-600 dark:text-yellow-400" />
      </div>
      <div className="flex flex-col gap-1.5 flex-1">
        <div className="flex items-center gap-3">
          <h3 className="font-bold text-base text-yellow-900 dark:text-yellow-100">Housing Assignment Pending</h3>
          <Badge variant="warning" className="text-[10px] uppercase tracking-wider font-bold">Pending</Badge>
        </div>
        <p className="text-sm text-yellow-800/80 dark:text-yellow-200/80 leading-relaxed max-w-3xl">
          Your account has been successfully created. Your housing assignment is currently pending. Once a society administrator assigns your Block and Flat, all society services will automatically become available.
        </p>
      </div>
    </div>
  );
};

export default PendingAssignmentBanner;
