import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../hooks/useTheme';
import { SunIcon, MoonIcon, LeafIcon, ChevronDownIcon, XMarkIcon, CheckIcon } from './Icons';
import { UserProfile } from '../types';

interface HeaderProps {
  currentUser: UserProfile;
  allUsers: UserProfile[];
  onNavigate: (view: 'community' | 'directory' | 'profile', options?: { edit: boolean }) => void;
  onLogout: () => void;
  onConnectionAction: (targetUserId: string, action: 'accept' | 'decline') => void;
  onViewProfile: (userId: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentUser, allUsers, onNavigate, onLogout, onConnectionAction, onViewProfile }) => {
  const { theme, toggleTheme } = useTheme();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'requests' | 'connections'>('requests');
  const menuRef = useRef<HTMLDivElement>(null);

  const connectionRequesters = currentUser.connectionRequests.map(req => 
    allUsers.find(u => u.id === req.fromUserId)
  ).filter(Boolean) as UserProfile[];
  
  const connectedUsers = currentUser.connections.map(id =>
    allUsers.find(u => u.id === id)
  ).filter(Boolean) as UserProfile[];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuRef]);

  useEffect(() => {
    if (isProfileMenuOpen) {
      setActiveTab(connectionRequesters.length > 0 ? 'requests' : 'connections');
    }
  }, [isProfileMenuOpen, connectionRequesters.length]);

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-md">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div 
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => onNavigate('community')}
        >
          <LeafIcon className="w-8 h-8 text-primary-500" />
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">MoringaVerse</h1>
        </div>
        <nav className="hidden md:flex items-center gap-6">
          <button onClick={() => onNavigate('community')} className="text-slate-600 dark:text-slate-300 hover:text-primary-500 dark:hover:text-primary-400 font-semibold transition">Community Hub</button>
          <button onClick={() => onNavigate('directory')} className="text-slate-600 dark:text-slate-300 hover:text-primary-500 dark:hover:text-primary-400 font-semibold transition">Directory</button>
        </nav>
        <div className="flex items-center gap-4">
          <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition">
            {theme === 'light' ? <MoonIcon className="w-6 h-6 text-slate-600" /> : <SunIcon className="w-6 h-6 text-yellow-400" />}
          </button>
          <div className="relative" ref={menuRef}>
            <button onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)} className="flex items-center gap-2 cursor-pointer p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition relative">
              <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-10 h-10 rounded-full border-2 border-primary-500 object-cover" />
              {connectionRequesters.length > 0 && (
                <span className="absolute top-0 right-0 block h-3 w-3 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
              )}
              <span className="hidden sm:block font-semibold text-slate-700 dark:text-slate-200">{currentUser.name}</span>
              <ChevronDownIcon className={`w-4 h-4 text-slate-600 dark:text-slate-300 transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            {isProfileMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-800 rounded-md shadow-lg ring-1 ring-black ring-opacity-5">
                <div className="py-1">
                  <a 
                    href="#" 
                    onClick={(e) => { e.preventDefault(); onNavigate('profile'); setIsProfileMenuOpen(false); }}
                    className="block px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    View Profile
                  </a>
                  <a 
                    href="#"
                    onClick={(e) => { e.preventDefault(); onNavigate('profile', { edit: true }); setIsProfileMenuOpen(false); }}
                    className="block px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    Edit Profile
                  </a>
                </div>
                
                <>
                  <div className="border-t border-slate-200 dark:border-slate-700"></div>
                  <div className="flex border-b border-slate-200 dark:border-slate-700">
                    <button 
                      onClick={() => setActiveTab('requests')}
                      className={`flex-1 p-2 text-sm font-semibold text-center relative transition-colors ${activeTab === 'requests' ? 'text-primary-500 border-b-2 border-primary-500' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                    >
                      Requests
                      {connectionRequesters.length > 0 && (
                        <span className="ml-1 inline-flex items-center justify-center h-5 w-5 text-xs font-bold text-red-100 bg-red-600 rounded-full">{connectionRequesters.length}</span>
                      )}
                    </button>
                    <button 
                      onClick={() => setActiveTab('connections')}
                      className={`flex-1 p-2 text-sm font-semibold text-center transition-colors ${activeTab === 'connections' ? 'text-primary-500 border-b-2 border-primary-500' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                    >
                      Connections
                    </button>
                  </div>

                  <div className="py-1 max-h-60 overflow-y-auto">
                    {activeTab === 'requests' && (
                      <>
                        {connectionRequesters.length > 0 ? connectionRequesters.map(requester => (
                           <div key={requester.id} className="px-4 py-2 flex items-center justify-between">
                              <div className="flex items-center gap-2 overflow-hidden">
                                  <img src={requester.avatarUrl} alt={requester.name} className="w-8 h-8 rounded-full flex-shrink-0" />
                                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{requester.name}</span>
                              </div>
                              <div className="flex gap-2 flex-shrink-0">
                                  <button onClick={() => onConnectionAction(requester.id, 'accept')} className="p-1.5 bg-green-100 dark:bg-green-900 rounded-full hover:bg-green-200 dark:hover:bg-green-800">
                                      <CheckIcon className="w-4 h-4 text-green-600 dark:text-green-400" />
                                  </button>
                                  <button onClick={() => onConnectionAction(requester.id, 'decline')} className="p-1.5 bg-red-100 dark:bg-red-900 rounded-full hover:bg-red-200 dark:hover:bg-red-800">
                                      <XMarkIcon className="w-4 h-4 text-red-600 dark:text-red-400" />
                                  </button>
                              </div>
                          </div>
                        )) : (
                          <p className="px-4 py-3 text-center text-sm text-slate-500 dark:text-slate-400">No new requests.</p>
                        )}
                      </>
                    )}
                    
                    {activeTab === 'connections' && (
                       <>
                        {connectedUsers.length > 0 ? connectedUsers.map(user => (
                          <a
                            key={user.id}
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              onViewProfile(user.id);
                              setIsProfileMenuOpen(false);
                            }}
                            className="block px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700"
                          >
                              <div className="flex items-center gap-2">
                                  <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full" />
                                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{user.name}</span>
                              </div>
                          </a>
                        )) : (
                           <p className="px-4 py-3 text-center text-sm text-slate-500 dark:text-slate-400">No connections yet.</p>
                        )}
                      </>
                    )}
                  </div>
                </>
                
                <div className="border-t border-slate-200 dark:border-slate-700"></div>
                <a 
                  href="#"
                  onClick={(e) => { e.preventDefault(); onLogout(); setIsProfileMenuOpen(false); }}
                  className="block px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  Logout
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
