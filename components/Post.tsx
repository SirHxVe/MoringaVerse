
import React, { useState } from 'react';
import { Post as PostType, UserProfile, ContributionType, Comment } from '../types';
import { HeartIcon, ChatBubbleIcon, ShareIcon, QuestionMarkCircleIcon, AcademicCapIcon, BriefcaseIcon, HeartIconSolid } from './Icons';

interface PostProps {
  post: PostType;
  author?: UserProfile;
  currentUser: UserProfile;
  allUsers: UserProfile[];
  onToggleLike: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
}

const ContributionTypeDisplay: React.FC<{type: ContributionType}> = ({ type }) => {
    const typeMap = {
        [ContributionType.QUESTION]: {
            icon: <QuestionMarkCircleIcon className="w-4 h-4" />,
            label: "Question",
            className: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
        },
        [ContributionType.KNOWLEDGE]: {
            icon: <AcademicCapIcon className="w-4 h-4" />,
            label: "Knowledge",
            className: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
        },
        [ContributionType.SERVICE]: {
            icon: <BriefcaseIcon className="w-4 h-4" />,
            label: "Service",
            className: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
        }
    }
    const { icon, label, className } = typeMap[type];
    return (
        <div className={`inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
           {icon} {label}
        </div>
    )
};

const CommentSection: React.FC<{
    comments: Comment[];
    allUsers: UserProfile[];
    currentUser: UserProfile;
    onComment: (content: string) => void;
}> = ({ comments, allUsers, currentUser, onComment }) => {
    const [newComment, setNewComment] = useState('');

    const findAuthor = (authorId: string) => allUsers.find(user => user.id === authorId);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(newComment.trim()) {
            onComment(newComment.trim());
            setNewComment('');
        }
    };

    return (
        <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-700">
            <div className="space-y-4">
                {comments.map(comment => {
                    const author = findAuthor(comment.authorId);
                    if(!author) return null;
                    return (
                        <div key={comment.id} className="flex items-start gap-3">
                            <img src={author.avatarUrl} alt={author.name} className="w-8 h-8 rounded-full" />
                            <div>
                                <div className="bg-slate-100 dark:bg-slate-700 rounded-lg p-3">
                                    <p className="font-bold text-sm text-slate-800 dark:text-white">{author.name}</p>
                                    <p className="text-sm text-slate-700 dark:text-slate-300">{comment.content}</p>
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{comment.timestamp}</p>
                            </div>
                        </div>
                    )
                })}
            </div>
            <form onSubmit={handleSubmit} className="flex items-center gap-2 mt-4">
                <img src={currentUser.avatarUrl} alt="Your avatar" className="w-8 h-8 rounded-full" />
                <input 
                    type="text" 
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="w-full bg-slate-100 dark:bg-slate-700 rounded-full py-2 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-800 dark:text-slate-200"
                />
                <button type="submit" className="bg-primary-500 text-white font-semibold py-2 px-4 rounded-full hover:bg-primary-600 transition-colors disabled:bg-primary-300" disabled={!newComment.trim()}>
                    Post
                </button>
            </form>
        </div>
    );
};

export const Post: React.FC<PostProps> = ({ post, author, currentUser, allUsers, onToggleLike, onComment }) => {
  const [showComments, setShowComments] = useState(false);
  
  if (!author) return null;

  const isLiked = post.likedBy.includes(currentUser.id);

  return (
    <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-md">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center">
            <img src={author.avatarUrl} alt={author.name} className="w-12 h-12 rounded-full" />
            <div className="ml-4">
            <h4 className="font-bold text-slate-800 dark:text-white">{author.name}</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400">{post.timestamp}</p>
            </div>
        </div>
        <ContributionTypeDisplay type={post.type} />
      </div>
      <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">{post.title}</h3>
      <p className="text-slate-700 dark:text-slate-300 mb-4 whitespace-pre-wrap">{post.content}</p>
      
      {post.serviceTags && post.serviceTags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {post.serviceTags.map((tag, index) => (
            <span key={index} className="bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium px-2.5 py-1 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}

      {post.imageUrl && (
        <div className="mb-4 rounded-lg overflow-hidden">
          <img src={post.imageUrl} alt="Post content" className="w-full h-auto object-cover" />
        </div>
      )}
      <div className="border-t border-slate-200 dark:border-slate-700 pt-2 flex justify-around">
        <button onClick={() => onToggleLike(post.id)} className={`flex items-center gap-2 p-2 rounded-lg transition-colors ${isLiked ? 'text-red-500' : 'text-slate-500 dark:text-slate-400 hover:text-red-500'}`}>
          {isLiked ? <HeartIconSolid className="w-6 h-6" /> : <HeartIcon className="w-6 h-6" />}
          <span className="font-semibold">{post.likedBy.length}</span>
        </button>
        <button onClick={() => setShowComments(!showComments)} className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-blue-500 transition-colors p-2 rounded-lg">
          <ChatBubbleIcon className="w-6 h-6" />
          <span className="font-semibold">{post.comments.length}</span>
        </button>
        <button className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-primary-500 transition-colors p-2 rounded-lg">
          <ShareIcon className="w-6 h-6" />
          <span className="font-semibold hidden sm:inline">Share</span>
        </button>
      </div>
      {showComments && <CommentSection comments={post.comments} allUsers={allUsers} currentUser={currentUser} onComment={(content) => onComment(post.id, content)} />}
    </div>
  );
};
