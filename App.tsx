import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Feed } from './components/Feed';
import { Directory } from './components/Directory';
import { ProfilePage } from './components/ProfilePage';
import { Login } from './components/Login';
import { AdminDashboard } from './components/AdminDashboard';
import { MobileNav } from './components/MobileNav';
import { mockUsers, mockPosts } from './services/mockData';
import { UserProfile, Post as PostType, ContributionType, UserRole, Comment } from './types';

type View = 'community' | 'directory' | 'profile';
type ConnectionAction = 'connect' | 'accept' | 'decline' | 'disconnect';

export type SignUpData = {
    email: string;
    password: string;
    name: string;
    role: UserRole;
    location: string;
    bio: string;
    avatarUrl: string;
    coverPhotoUrl: string;
}

// Helper functions to interact with localStorage
const getUsersFromStorage = (): UserProfile[] => {
    try {
        const storedUsers = localStorage.getItem('moringaverse_users');
        if (storedUsers) {
            return JSON.parse(storedUsers);
        }
    } catch (error) {
        console.error("Could not parse users from localStorage", error);
    }
    // If nothing in localStorage or it fails, use mock data and save it.
    localStorage.setItem('moringaverse_users', JSON.stringify(mockUsers));
    return mockUsers;
};

const getPostsFromStorage = (): PostType[] => {
    try {
        const storedPosts = localStorage.getItem('moringaverse_posts');
        if (storedPosts) {
            return JSON.parse(storedPosts);
        }
    } catch (error) {
        console.error("Could not parse posts from localStorage", error);
    }
    localStorage.setItem('moringaverse_posts', JSON.stringify(mockPosts));
    return mockPosts;
};

const App: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>(getUsersFromStorage);
  const [posts, setPosts] = useState<PostType[]>(getPostsFromStorage);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [currentView, setCurrentView] = useState<View>('community');
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
  const [startProfileInEdit, setStartProfileInEdit] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  // Effect to save users to storage when they change
  useEffect(() => {
    localStorage.setItem('moringaverse_users', JSON.stringify(users));
  }, [users]);

  // Effect to save posts to storage when they change
  useEffect(() => {
    localStorage.setItem('moringaverse_posts', JSON.stringify(posts));
  }, [posts]);

  // Effect to check for logged-in user on initial load
  useEffect(() => {
    try {
        const storedUserId = sessionStorage.getItem('moringaverse_currentUserId');
        if (storedUserId) {
            const user = users.find(u => u.id === storedUserId);
            if (user) {
                setCurrentUser(user);
                if (!user.isAdmin) {
                    setCurrentView('community');
                }
            }
        }
    } catch (error) {
        console.error("Could not get current user from sessionStorage", error);
    }
    setAuthChecked(true);
  }, []);

  const handleLogin = (email: string, password: string): boolean => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (user) {
      setCurrentUser(user);
      sessionStorage.setItem('moringaverse_currentUserId', user.id);
      if (!user.isAdmin) {
        setViewingProfileId(user.id);
        setCurrentView('community');
      }
      return true;
    }
    return false;
  };
  
  const handleSignUp = (newUserData: SignUpData): boolean => {
    const emailExists = users.some(u => u.email.toLowerCase() === newUserData.email.toLowerCase());
    if (emailExists) {
        return false;
    }

    const defaultAvatar = 'https://picsum.photos/seed/new-avatar/200/200';
    const defaultCover = 'https://picsum.photos/seed/new-cover/1200/400';

    const newUser: UserProfile = {
        id: `user-${Date.now()}`,
        isCompany: false,
        ...newUserData,
        avatarUrl: newUserData.avatarUrl || defaultAvatar,
        coverPhotoUrl: newUserData.coverPhotoUrl || defaultCover,
        connections: [],
        connectionRequests: [],
    };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    sessionStorage.setItem('moringaverse_currentUserId', newUser.id);
    setViewingProfileId(newUser.id);
    setCurrentView('profile');
    setStartProfileInEdit(true);
    return true;
  }

  const handleLogout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('moringaverse_currentUserId');
    setViewingProfileId(null);
  };
  
  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    if (!currentUser) return;
    
    const updatedUser = { ...currentUser, ...updates };
    setCurrentUser(updatedUser);
    
    setUsers(prevUsers => prevUsers.map(u => u.id === currentUser.id ? updatedUser : u));
  };

  const handleNavigate = (view: View, options?: { edit: boolean }) => {
    if (view === 'profile' && currentUser) {
      setViewingProfileId(currentUser.id);
      setStartProfileInEdit(options?.edit ?? false);
    } else {
      setStartProfileInEdit(false);
    }
    setCurrentView(view);
  };

  const handleViewProfile = (userId: string) => {
    setViewingProfileId(userId);
    setCurrentView('profile');
    setStartProfileInEdit(false);
  };

  const handleNewPost = (type: ContributionType, title: string, content: string, imageUrl?: string, serviceTags?: string[]) => {
    if (!currentUser) return;
    const newPost: PostType = {
      id: `post-${Date.now()}`,
      authorId: currentUser.id,
      type,
      title,
      content,
      imageUrl,
      timestamp: 'Just now',
      likedBy: [],
      comments: [],
      serviceTags,
    };
    setPosts([newPost, ...posts]);
  };
  
  const handleToggleLike = (postId: string) => {
    if (!currentUser) return;
    setPosts(prevPosts =>
      prevPosts.map(post => {
        if (post.id === postId) {
          const liked = post.likedBy.includes(currentUser.id);
          const likedBy = liked
            ? post.likedBy.filter(id => id !== currentUser.id)
            : [...post.likedBy, currentUser.id];
          return { ...post, likedBy };
        }
        return post;
      })
    );
  };

  const handleComment = (postId: string, content: string) => {
    if (!currentUser) return;
    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      authorId: currentUser.id,
      content,
      timestamp: 'Just now',
    };
    setPosts(prevPosts =>
      prevPosts.map(post => {
        if (post.id === postId) {
          return { ...post, comments: [...post.comments, newComment] };
        }
        return post;
      })
    );
  };

  const handleConnectionAction = (targetUserId: string, action: ConnectionAction) => {
    if (!currentUser) return;

    setUsers(prevUsers => {
      const newUsers = [...prevUsers];
      const currentUserIndex = newUsers.findIndex(u => u.id === currentUser.id);
      const targetUserIndex = newUsers.findIndex(u => u.id === targetUserId);

      if (currentUserIndex === -1 || targetUserIndex === -1) return prevUsers;

      let newCurrentUser = { ...newUsers[currentUserIndex] };
      let newTargetUser = { ...newUsers[targetUserIndex] };

      switch (action) {
        case 'connect':
          // Add a request to the target user
          if (!newTargetUser.connectionRequests.some(r => r.fromUserId === currentUser.id)) {
            newTargetUser.connectionRequests = [...newTargetUser.connectionRequests, { fromUserId: currentUser.id }];
          }
          break;
        case 'accept':
          // Add each other to connections, remove request from current user
          newCurrentUser.connections = [...newCurrentUser.connections, targetUserId];
          newTargetUser.connections = [...newTargetUser.connections, currentUser.id];
          newCurrentUser.connectionRequests = newCurrentUser.connectionRequests.filter(r => r.fromUserId !== targetUserId);
          break;
        case 'decline':
          // Just remove request from current user
          newCurrentUser.connectionRequests = newCurrentUser.connectionRequests.filter(r => r.fromUserId !== targetUserId);
          break;
        case 'disconnect':
           // Remove each other from connections
          newCurrentUser.connections = newCurrentUser.connections.filter(id => id !== targetUserId);
          newTargetUser.connections = newTargetUser.connections.filter(id => id !== currentUser.id);
          break;
      }
      
      newUsers[currentUserIndex] = newCurrentUser;
      newUsers[targetUserIndex] = newTargetUser;
      setCurrentUser(newCurrentUser); // Update currentUser state
      return newUsers;
    });
  };

  const handleDeleteUser = (userId: string) => {
    setUsers(prevUsers => prevUsers.filter(u => u.id !== userId));
    // Also delete all posts by that user
    setPosts(prevPosts => prevPosts.filter(p => p.authorId !== userId));
  };

  const handleDeletePost = (postId: string) => {
    setPosts(prevPosts => prevPosts.filter(p => p.id !== postId));
  };

  if (!authChecked) {
    return null; // Prevent flash of login screen while checking auth
  }

  if (!currentUser) {
    return <Login onLogin={handleLogin} onSignUp={handleSignUp} />;
  }

  if (currentUser.isAdmin) {
    return <AdminDashboard 
        users={users} 
        posts={posts} 
        currentUser={currentUser} 
        onLogout={handleLogout} 
        onDeleteUser={handleDeleteUser}
        onDeletePost={handleDeletePost}
    />;
  }

  const renderContent = () => {
    switch (currentView) {
      case 'community':
        return <Feed posts={posts} users={users} currentUser={currentUser} onNewPost={handleNewPost} onToggleLike={handleToggleLike} onComment={handleComment} />;
      case 'directory':
        return <Directory users={users} posts={posts} onViewProfile={handleViewProfile} />;
      case 'profile':
        const profileUser = users.find(u => u.id === viewingProfileId) || currentUser;
        const isMyProfile = profileUser.id === currentUser.id;
        return <ProfilePage
          user={profileUser}
          posts={posts}
          allUsers={users}
          isMyProfile={isMyProfile}
          currentUser={currentUser}
          startInEditMode={isMyProfile && startProfileInEdit}
          onUpdateProfile={handleUpdateProfile}
          onConnectionAction={handleConnectionAction}
          onToggleLike={handleToggleLike}
          onComment={handleComment}
        />;
      default:
        return <Feed posts={posts} users={users} currentUser={currentUser} onNewPost={handleNewPost} onToggleLike={handleToggleLike} onComment={handleComment} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors duration-300">
      <Header 
        currentUser={currentUser} 
        allUsers={users}
        onNavigate={handleNavigate} 
        onLogout={handleLogout}
        onConnectionAction={handleConnectionAction} 
        onViewProfile={handleViewProfile}
      />
      <main className="pb-20 md:pb-0">
        {renderContent()}
      </main>
      <MobileNav 
        currentView={currentView}
        onNavigate={handleNavigate}
      />
    </div>
  );
};

export default App;