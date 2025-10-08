
import React from 'react';
import { UserProfile } from '../types';

interface ProfileCardProps {
  user: UserProfile;
  onViewProfile: (userId: string) => void;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({ user, onViewProfile }) => {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-1 transition-transform duration-300">
      <div className="h-24 bg-primary-200 dark:bg-primary-900">
        <img src={user.coverPhotoUrl} alt={`${user.name}'s cover`} className="w-full h-full object-cover"/>
      </div>
      <div className="p-4 flex flex-col items-center -mt-12">
        <img
          src={user.avatarUrl}
          alt={user.name}
          className="w-20 h-20 rounded-full border-4 border-white dark:border-slate-800"
        />
        <h3 className="mt-2 text-xl font-bold text-slate-800 dark:text-white">{user.name}</h3>
        <p className="text-sm text-primary-600 dark:text-primary-400 font-medium">{user.role}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{user.location}</p>
        <button 
          onClick={() => onViewProfile(user.id)}
          className="mt-4 w-full bg-primary-500 text-white py-2 px-4 rounded-lg font-semibold hover:bg-primary-600 transition"
        >
          View Profile
        </button>
      </div>
    </div>
  );
};
