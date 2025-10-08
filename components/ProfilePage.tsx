
import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, Post as PostType } from '../types';
import { Post } from './Post';
import { PencilIcon, UserPlusIcon, CheckIcon, ChevronDownIcon, UserMinusIcon } from './Icons';
import { EditProfileModal } from './EditProfileModal';

interface ProfilePageProps {
  user: UserProfile;
  posts: PostType[];
  allUsers: UserProfile[];
  isMyProfile: boolean;
  currentUser: UserProfile;
  startInEditMode?: boolean;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onConnectionAction: (targetUserId: string, action: 'connect' | 'accept' | 'disconnect') => void;
  onToggleLike: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ 
    user, 
    posts, 
    allUsers, 
    isMyProfile, 
    currentUser, 
    startInEditMode = false, 
    onUpdateProfile, 
    onConnectionAction,
    onToggleLike,
    onComment
}) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(startInEditMode);
  const [isConnectionMenuOpen, setIsConnectionMenuOpen] = useState(false);
  const connectionMenuRef = useRef<HTMLDivElement>(null);
  
  const userPosts = posts.filter(p => p.authorId === user.id);

  useEffect(() => {
    if (startInEditMode && isMyProfile) {
      setIsEditModalOpen(true);
    }
  }, [startInEditMode, isMyProfile]);
  
  useEffect(() => {
    setIsEditModalOpen(false);
  }, [user.id]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (connectionMenuRef.current && !connectionMenuRef.current.contains(event.target as Node)) {
        setIsConnectionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [connectionMenuRef]);

  const findAuthor = (authorId: string) => allUsers.find(user => user.id === authorId);

  const getConnectionStatus = () => {
    if (currentUser.connections.includes(user.id)) return 'connected';
    if (user.connectionRequests.some(req => req.fromUserId === currentUser.id)) return 'pending';
    if (currentUser.connectionRequests.some(req => req.fromUserId === user.id)) return 'request_received';
    return 'none';
  }

  const status = getConnectionStatus();

  const renderActionButton = () => {
    if (isMyProfile) {
      return (
        <button 
          onClick={() => setIsEditModalOpen(true)}
          className="flex items-center gap-2 bg-primary-500 text-white font-bold py-2 px-4 rounded-full hover:bg-primary-600 transition"
        >
          <PencilIcon className="w-5 h-5"/>
          Edit Profile
        </button>
      );
    }

    switch (status) {
      case 'connected':
        return (
          <div className="relative" ref={connectionMenuRef}>
            <button
              onClick={() => setIsConnectionMenuOpen(!isConnectionMenuOpen)}
              className="flex items-center gap-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold py-2 px-4 rounded-full hover:bg-slate-300 dark:hover:bg-slate-600 transition"
            >
              <CheckIcon className="w-5 h-5" />
              Connected
              <ChevronDownIcon className={`w-5 h-5 transition-transform ${isConnectionMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            {isConnectionMenuOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-slate-800 rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5">
                <button
                  onClick={() => { onConnectionAction(user.id, 'disconnect'); setIsConnectionMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <UserMinusIcon className="w-5 h-5"/>
                  Disconnect
                </button>
              </div>
            )}
          </div>
        );
      case 'pending':
        return (
          <button className="flex items-center gap-2 bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 font-bold py-2 px-4 rounded-full cursor-not-allowed">
            Pending
          </button>
        );
      case 'request_received':
        return (
          <button 
            onClick={() => onConnectionAction(user.id, 'accept')}
            className="flex items-center gap-2 bg-primary-500 text-white font-bold py-2 px-4 rounded-full hover:bg-primary-600 transition"
          >
            Accept Request
          </button>
        );
      case 'none':
      default:
        return (
          <button 
            onClick={() => onConnectionAction(user.id, 'connect')}
            className="flex items-center gap-2 bg-primary-500 text-white font-bold py-2 px-4 rounded-full hover:bg-primary-600 transition"
          >
            <UserPlusIcon className="w-5 h-5" />
            Connect
          </button>
        );
    }
  }

  return (
    <>
      {isEditModalOpen && isMyProfile && (
        <EditProfileModal 
          user={user} 
          onUpdateProfile={onUpdateProfile} 
          onClose={() => setIsEditModalOpen(false)} 
        />
      )}

      <div className="container mx-auto p-4 md:p-0">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden">
          <div className="h-48 md:h-64 relative">
            <img src={user.coverPhotoUrl} alt="Cover" className="w-full h-full object-cover" />
            <div className="absolute -bottom-16 md:-bottom-20 left-6">
                <img src={user.avatarUrl} alt={user.name} className="w-28 h-28 md:w-36 md:h-36 rounded-full border-4 border-white dark:border-slate-800 object-cover" />
            </div>
          </div>

          <div className="flex justify-end p-4">
            {renderActionButton()}
          </div>

          <div className="pt-2 px-6 pb-6">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-white">{user.name}</h2>
            <p className="text-md text-primary-600 dark:text-primary-400 font-semibold">{user.role}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{user.location}</p>
            
            <div className="mt-6">
              <h3 className="font-bold text-lg text-slate-700 dark:text-slate-200">About</h3>
              <p className="text-slate-600 dark:text-slate-300 mt-1 whitespace-pre-wrap">{user.bio || 'No bio provided.'}</p>
            </div>
          </div>
        </div>
        <div className="mt-6">
          <h3 className="text-2xl font-bold text-slate-800 dark:text-white px-4 sm:px-0">Posts</h3>
          <div className="space-y-6 mt-4 max-w-2xl mx-auto">
              {userPosts.length > 0 ? userPosts.map(post => (
                  <Post 
                    key={post.id} 
                    post={post} 
                    author={findAuthor(post.authorId)} 
                    currentUser={currentUser}
                    allUsers={allUsers}
                    onToggleLike={onToggleLike}
                    onComment={onComment}
                  />
              )) : <p className="text-center text-slate-500 dark:text-slate-400 py-8">No posts yet.</p>}
          </div>
        </div>
      </div>
    </>
  );
};
