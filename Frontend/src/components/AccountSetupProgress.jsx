import React from 'react';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

export const AccountSetupProgress = ({ assignmentStatus }) => {
  const isAssigned = assignmentStatus === 'ASSIGNED';

  const steps = [
    { label: 'Account Created', status: 'completed' },
    { label: 'Email Verified', status: 'completed' },
    { label: 'Housing Assignment', status: isAssigned ? 'completed' : 'pending' },
    { label: 'Society Features Enabled', status: isAssigned ? 'completed' : 'locked' },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-primary-200 dark:border-slate-800 rounded-xl p-5 w-full transition-all duration-500">
      <h3 className="text-sm font-bold text-primary-900 dark:text-slate-100 mb-4">Account Setup</h3>
      <div className="flex flex-col gap-3">
        {steps.map((step, index) => (
          <div key={index} className="flex items-center gap-3">
            <div className="shrink-0 flex items-center justify-center transition-all duration-300">
              {step.status === 'completed' && (
                <CheckCircle2 size={20} className="text-emerald-500 animate-fade-in" />
              )}
              {step.status === 'pending' && (
                <Clock size={20} className="text-amber-500 animate-pulse" />
              )}
              {step.status === 'locked' && (
                <Circle size={20} className="text-primary-300 dark:text-slate-700" />
              )}
            </div>
            <span className={`text-sm font-medium transition-colors duration-300 ${
              step.status === 'completed' ? 'text-primary-900 dark:text-slate-200' :
              step.status === 'pending' ? 'text-amber-700 dark:text-amber-400' :
              'text-primary-400 dark:text-slate-500'
            }`}>
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AccountSetupProgress;
