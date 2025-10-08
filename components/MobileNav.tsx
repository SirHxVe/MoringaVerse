import React from 'react';
import { HomeIcon, UsersIcon, UserCircleIcon } from './Icons';

interface MobileNavProps {
  currentView: 'community' | 'directory' | 'profile';
  onNavigate: (view: 'community' | 'directory' | 'profile') => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ currentView, onNavigate }) => {
  const navItems = [
    { view: 'community', label: 'Community', icon: <HomeIcon className="w-6 h-6" /> },
    { view: 'directory', label: 'Directory', icon: <UsersIcon className="w-6 h-6" /> },
    { view: 'profile', label: 'Profile', icon: <UserCircleIcon className="w-6 h-6" /> },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-t border-slate-200 dark:border-slate-700 md:hidden">
      <div className="flex justify-around items-center h-16">
        {navItems.map(item => (
          <button
            key={item.view}
            onClick={() => onNavigate(item.view as 'community' | 'directory' | 'profile')}
            className={`flex flex-col items-center justify-center w-full transition-colors ${
              currentView === item.view ? 'text-primary-500' : 'text-slate-500 dark:text-slate-400 hover:text-primary-500'
            }`}
            aria-current={currentView === item.view ? 'page' : undefined}
          >
            {item.icon}
            <span className="text-xs font-medium mt-1">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};