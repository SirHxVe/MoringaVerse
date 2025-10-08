
import React, { useState, useMemo } from 'react';
import { Post as PostType, UserProfile, ContributionType } from '../types';
import { CreatePost } from './CreatePost';
import { Post } from './Post';

interface FeedProps {
  posts: PostType[];
  users: UserProfile[];
  currentUser: UserProfile;
  onNewPost: (type: ContributionType, title: string, content: string, imageUrl?: string, serviceTags?: string[]) => void;
  onToggleLike: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
}

const contributionTypes = [ContributionType.QUESTION, ContributionType.KNOWLEDGE, ContributionType.SERVICE];

export const Feed: React.FC<FeedProps> = ({ posts, users, currentUser, onNewPost, onToggleLike, onComment }) => {
  const [activeFilter, setActiveFilter] = useState<ContributionType | 'All'>('All');
  
  const findAuthor = (authorId: string) => users.find(user => user.id === authorId);

  const filteredPosts = useMemo(() => {
    if (activeFilter === 'All') return posts;
    return posts.filter(post => post.type === activeFilter);
  }, [posts, activeFilter]);

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <CreatePost currentUser={currentUser} onNewPost={onNewPost} />
      
      <div className="my-6">
        <div className="flex items-center justify-center gap-2 sm:gap-4 bg-white dark:bg-slate-800 p-2 rounded-full shadow-sm">
           <button 
                onClick={() => setActiveFilter('All')} 
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${activeFilter === 'All' ? 'bg-primary-500 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
            >
                All
            </button>
          {contributionTypes.map(type => (
            <button 
                key={type}
                onClick={() => setActiveFilter(type)} 
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${activeFilter === type ? 'bg-primary-500 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
            >
                {type === ContributionType.KNOWLEDGE ? "Knowledge" : type === ContributionType.SERVICE ? "Services" : "Questions"}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {filteredPosts.map(post => (
          <Post 
            key={post.id} 
            post={post} 
            author={findAuthor(post.authorId)} 
            currentUser={currentUser}
            allUsers={users}
            onToggleLike={onToggleLike}
            onComment={onComment}
          />
        ))}
      </div>
    </div>
  );
};
