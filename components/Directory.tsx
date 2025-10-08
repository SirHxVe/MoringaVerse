import React, { useState } from 'react';
import { UserProfile, UserRole, Post as PostType, ContributionType } from '../types';
import { ProfileCard } from './ProfileCard';

interface DirectoryProps {
  users: UserProfile[];
  posts: PostType[];
  onViewProfile: (userId: string) => void;
}

const roles = Object.values(UserRole);

export const Directory: React.FC<DirectoryProps> = ({ users, posts, onViewProfile }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [serviceSearchTerm, setServiceSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole | 'All'>('All');

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || user.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === 'All' || user.role === selectedRole;
    
    if (!matchesSearch || !matchesRole) {
      return false;
    }

    if (serviceSearchTerm.trim() === '') {
      return true; // No service search term, so no need to filter further
    }

    const term = serviceSearchTerm.toLowerCase();
    const userHasMatchingService = posts.some(post => 
      post.authorId === user.id &&
      post.type === ContributionType.SERVICE &&
      (
        post.title.toLowerCase().includes(term) ||
        post.content.toLowerCase().includes(term) ||
        (post.serviceTags && post.serviceTags.some(tag => tag.toLowerCase().includes(term)))
      )
    );

    return userHasMatchingService;
  });

  return (
    <div className="container mx-auto p-4">
      <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">Community Directory</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Search by name or location..."
            className="w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <input
            type="text"
            placeholder="Search for a service..."
            className="w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={serviceSearchTerm}
            onChange={(e) => setServiceSearchTerm(e.target.value)}
          />
          <select
            className="md:col-span-2 bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as UserRole | 'All')}
          >
            <option value="All">All Roles</option>
            {roles.map(role => <option key={role} value={role}>{role}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredUsers.map(user => (
          <ProfileCard key={user.id} user={user} onViewProfile={onViewProfile} />
        ))}
      </div>
    </div>
  );
};