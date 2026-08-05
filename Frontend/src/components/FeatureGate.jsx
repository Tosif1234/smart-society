import React from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, User, LayoutDashboard, Mail, Sparkles } from 'lucide-react';
import { hasPermission } from '../utils/permissions.js';
import { getFeatureConfig } from '../utils/featureGateConfig.js';
import { handleContactAdmin } from '../utils/contactConfig.js';
import Card from './Card.jsx';
import Button from './Button.jsx';
import Skeleton from './Skeleton.jsx';
import HousingStatusCard from './HousingStatusCard.jsx';

const FeatureGate = ({ permission, featureName, children }) => {
  const { user } = useSelector((state) => state.auth);
  const { profile, status } = useSelector((state) => state.resident);
  const navigate = useNavigate();

  // Show a loading skeleton while the resident profile is being fetched
  if (status === 'loading' && !profile) {
    return (
      <div className="flex flex-col gap-6 w-full animate-pulse">
        <Skeleton variant="text" className="h-10 w-1/3 bg-primary-100 dark:bg-slate-800" />
        <Skeleton variant="card" className="h-96 w-full bg-primary-50 dark:bg-slate-800/50" />
      </div>
    );
  }

  // If permission is granted, render the actual module
  if (hasPermission(user, profile, permission)) {
    return <>{children}</>;
  }

  // Otherwise, render the premium locked state
  const config = getFeatureConfig(featureName);

  return (
    <div className="max-w-4xl mx-auto mt-2 animate-fade-in">
      <Card className="p-7 md:p-9 text-center flex flex-col items-center shadow-lg border border-primary-200 dark:border-slate-800">
        
        <div className="mx-auto w-20 h-20 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/30 rounded-[1.5rem] flex items-center justify-center mb-5 shadow-inner transform rotate-3">
          <Lock size={40} className="text-amber-500/80 drop-shadow-sm" />
        </div>
        
        <h2 className="text-[1.75rem] font-extrabold text-primary-900 dark:text-white mb-3 tracking-tight leading-tight">
          {config.title} Locked
        </h2>
        
        <p className="mx-auto text-primary-500 dark:text-slate-400 mb-7 max-w-xl text-sm md:text-base leading-relaxed">
          {config.description}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-7 text-left">
          
          <div className="flex flex-col">
            <HousingStatusCard profile={profile} />
          </div>

          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl w-full shadow-sm border border-primary-200 dark:border-slate-800 h-full">
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/40 p-4 sm:p-5 border-b border-primary-100 dark:border-slate-800 rounded-t-xl">
              <h3 className="text-[15px] font-bold text-primary-900 dark:text-slate-100 flex items-center gap-2.5">
                <Sparkles size={18} className="text-amber-500" />
                Module Features
              </h3>
            </div>
            <div className="p-5 sm:p-6">
              <ul className="space-y-3 text-primary-700 dark:text-slate-300 text-[15px]">
                {config.benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <div className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      <span className="text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">✓</span>
                    </div>
                    <span className="leading-tight font-medium text-slate-700 dark:text-slate-300">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>

        <div className="mx-auto flex flex-col sm:flex-row gap-4 justify-center w-full max-w-lg">
          <Link to="/dashboard/profile" className="flex-1">
            <Button variant="primary" size="lg" className="w-full flex items-center justify-center gap-2 shadow-md">
              <User size={18} /> Go to My Profile
            </Button>
          </Link>
          <Button 
            variant="outline" 
            size="lg" 
            className="flex-1 flex items-center justify-center gap-2 text-primary-700 hover:bg-primary-50"
            onClick={() => handleContactAdmin(navigate)}
          >
            <Mail size={18} /> Contact Admin
          </Button>
        </div>

      </Card>
    </div>
  );
};

export default FeatureGate;
