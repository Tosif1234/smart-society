import React from 'react';
import { Home } from 'lucide-react';

export const HousingStatusCard = ({ profile }) => {
  const isPending = profile?.assignmentStatus === 'PENDING';

  return (
    <div className="overflow-hidden bg-white dark:bg-slate-900 border border-primary-200 dark:border-slate-800 rounded-xl shadow-sm flex flex-col w-full">
      <div className="p-5 border-b border-primary-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
        <h3 className="text-base font-bold text-primary-900 dark:text-slate-100 flex items-center gap-2">
          <Home size={18} className="text-indigo-600 dark:text-indigo-400" /> Housing Status
        </h3>
      </div>
      <div className="p-5 flex flex-col gap-5 text-sm">
        <div className="flex justify-between items-center pb-4 border-b border-primary-100/50 dark:border-slate-700/50">
          <span className="text-primary-500 dark:text-slate-400 font-medium">Resident Status</span>
          {isPending ? (
            <span className="text-amber-600 dark:text-amber-400 font-bold bg-amber-50 dark:bg-amber-900/30 px-3 py-1 rounded-full">Pending</span>
          ) : (
            <span className="text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1 rounded-full">Assigned</span>
          )}
        </div>
        
        <div className="flex justify-between items-center pb-4 border-b border-primary-100/50 dark:border-slate-700/50">
          <span className="text-primary-500 dark:text-slate-400 font-medium">Occupancy Type</span>
          <span className="text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-full">
            {isPending ? 'Pending' : (profile?.occupancyType || 'Not Set')}
          </span>
        </div>
        
        <div className="flex justify-between items-center pb-4 border-b border-primary-100/50 dark:border-slate-700/50">
          <span className="text-primary-500 dark:text-slate-400 font-medium">Block / Tower</span>
          <span className="text-primary-900 dark:text-slate-100 font-semibold">{isPending ? 'Not Assigned' : profile?.block}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-primary-500 dark:text-slate-400 font-medium">Flat Number</span>
          <span className="text-primary-900 dark:text-slate-100 font-semibold">{isPending ? 'Not Assigned' : profile?.flatNumber}</span>
        </div>
      </div>
    </div>
  );
};

export default HousingStatusCard;
