import React, { useState, useMemo } from 'react';
import { UserProfile, Post, ContributionType, UserRole } from '../types';
import { LeafIcon, UsersIcon, DocumentTextIcon, ChartBarIcon, TrashIcon, QuestionMarkCircleIcon, AcademicCapIcon, BriefcaseIcon } from './Icons';
import { ConfirmationModal } from './ConfirmationModal';

interface AdminDashboardProps {
    users: UserProfile[];
    posts: Post[];
    currentUser: UserProfile;
    onLogout: () => void;
    onDeleteUser: (userId: string) => void;
    onDeletePost: (postId: string) => void;
}

type AdminView = 'dashboard' | 'users' | 'posts';

const StatCard: React.FC<{ title: string, value: number | string, icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md flex items-center gap-4">
        <div className="bg-primary-100 dark:bg-primary-900/50 p-3 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{title}</p>
            <p className="text-3xl font-bold text-slate-800 dark:text-white">{value}</p>
        </div>
    </div>
);

const RoleDistributionChart: React.FC<{ users: UserProfile[] }> = ({ users }) => {
    const roleCounts = useMemo(() => {
        const counts = users.reduce((acc, user) => {
            if (user.isAdmin) return acc;
            acc[user.role] = (acc[user.role] || 0) + 1;
            return acc;
        }, {} as Record<UserRole, number>);
        return Object.entries(counts)
            .map(([role, count]) => ({ role, count }))
            .sort((a, b) => b.count - a.count);
    }, [users]);
    
    const totalUsers = users.filter(u => !u.isAdmin).length;
    if (totalUsers === 0) return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md col-span-1 md:col-span-2 lg:col-span-1">
            <h3 className="text-xl font-bold mb-4">User Role Distribution</h3>
            <p className="text-slate-500 dark:text-slate-400">No user data to display.</p>
        </div>
    );

    const colors: Record<UserRole, string> = {
        [UserRole.GROWER]: 'bg-green-500',
        [UserRole.PROCESSOR]: 'bg-blue-500',
        [UserRole.SELLER]: 'bg-indigo-500',
        [UserRole.RESEARCHER]: 'bg-purple-500',
        [UserRole.ENTHUSIAST]: 'bg-pink-500',
        [UserRole.COMPANY]: 'bg-yellow-500',
    };

    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md col-span-1 md:col-span-2 lg:col-span-1">
            <h3 className="text-xl font-bold mb-4">User Role Distribution</h3>
            <div className="space-y-4">
                {roleCounts.map(({ role, count }) => (
                    <div key={role}>
                        <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{role}</span>
                            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{count} ({((count / totalUsers) * 100).toFixed(1)}%)</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                            <div className={`${colors[role as UserRole] || 'bg-slate-400'} h-2.5 rounded-full`} style={{ width: `${(count / totalUsers) * 100}%` }}></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};


const UsersTable: React.FC<{ users: UserProfile[], onDelete: (userId: string) => void }> = ({ users, onDelete }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const nonAdminUsers = useMemo(() => users.filter(u => !u.isAdmin), [users]);
    
    const filteredUsers = useMemo(() => nonAdminUsers.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase())
    ), [nonAdminUsers, searchTerm]);
    
    return (
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4">Users</h2>
            <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full mb-4 bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
                    <thead className="text-xs text-slate-700 uppercase bg-slate-50 dark:bg-slate-700 dark:text-slate-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Name</th>
                            <th scope="col" className="px-6 py-3">Email</th>
                            <th scope="col" className="px-6 py-3">Role</th>
                            <th scope="col" className="px-6 py-3">Location</th>
                            <th scope="col" className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map(user => (
                            <tr key={user.id} className="bg-white dark:bg-slate-800 border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600/20">
                                <td className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">{user.name}</td>
                                <td className="px-6 py-4">{user.email}</td>
                                <td className="px-6 py-4">{user.role}</td>
                                <td className="px-6 py-4">{user.location}</td>
                                <td className="px-6 py-4">
                                    <button onClick={() => onDelete(user.id)} className="p-2 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50" aria-label={`Delete user ${user.name}`}>
                                        <TrashIcon className="w-5 h-5 text-red-600 dark:text-red-500" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
};

const PostsTable: React.FC<{ posts: Post[], users: UserProfile[], onDelete: (postId: string) => void }> = ({ posts, users, onDelete }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const findAuthorName = (authorId: string) => users.find(u => u.id === authorId)?.name || 'Unknown';
    
    const filteredPosts = useMemo(() => posts.filter(post => 
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        findAuthorName(post.authorId).toLowerCase().includes(searchTerm.toLowerCase())
    ), [posts, searchTerm, users]);

    return (
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4">Contributions</h2>
            <input
                type="text"
                placeholder="Search posts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full mb-4 bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
                    <thead className="text-xs text-slate-700 uppercase bg-slate-50 dark:bg-slate-700 dark:text-slate-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Title</th>
                            <th scope="col" className="px-6 py-3">Author</th>
                            <th scope="col" className="px-6 py-3">Type</th>
                            <th scope="col" className="px-6 py-3">Timestamp</th>
                            <th scope="col" className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPosts.map(post => (
                            <tr key={post.id} className="bg-white dark:bg-slate-800 border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600/20">
                                <td className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">{post.title}</td>
                                <td className="px-6 py-4">{findAuthorName(post.authorId)}</td>
                                <td className="px-6 py-4">{post.type}</td>
                                <td className="px-6 py-4">{post.timestamp}</td>
                                <td className="px-6 py-4">
                                     <button onClick={() => onDelete(post.id)} className="p-2 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50" aria-label={`Delete post "${post.title}"`}>
                                        <TrashIcon className="w-5 h-5 text-red-600 dark:text-red-500" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ users, posts, currentUser, onLogout, onDeleteUser, onDeletePost }) => {
    const [view, setView] = useState<AdminView>('dashboard');
     const [modalState, setModalState] = useState<{
        isOpen: boolean;
        type: 'user' | 'post' | null;
        idToDelete: string | null;
        message: string;
    }>({ isOpen: false, type: null, idToDelete: null, message: '' });
    
    const nonAdminUsers = useMemo(() => users.filter(u => !u.isAdmin), [users]);
    
    const postTypeCounts = useMemo(() => {
        return posts.reduce((acc, post) => {
            acc[post.type] = (acc[post.type] || 0) + 1;
            return acc;
        }, {} as Record<ContributionType, number>);
    }, [posts]);

    const handleOpenDeleteModal = (type: 'user' | 'post', id: string) => {
        const message = type === 'user'
            ? "Are you sure you want to delete this user? All of their posts will also be permanently removed. This action cannot be undone."
            : "Are you sure you want to delete this post? This action cannot be undone.";
        setModalState({ isOpen: true, type, idToDelete: id, message });
    };

    const handleCloseModal = () => {
        setModalState({ isOpen: false, type: null, idToDelete: null, message: '' });
    };

    const handleConfirmDelete = () => {
        if (modalState.type && modalState.idToDelete) {
            if (modalState.type === 'user') {
                onDeleteUser(modalState.idToDelete);
            } else {
                onDeletePost(modalState.idToDelete);
            }
        }
        handleCloseModal();
    };


    const renderContent = () => {
        switch(view) {
            case 'users':
                return <UsersTable users={users} onDelete={(id) => handleOpenDeleteModal('user', id)} />;
            case 'posts':
                return <PostsTable posts={posts} users={users} onDelete={(id) => handleOpenDeleteModal('post', id)} />;
            case 'dashboard':
            default:
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <StatCard title="Total Users" value={nonAdminUsers.length} icon={<UsersIcon className="w-6 h-6 text-primary-500" />} />
                        <StatCard title="Total Posts" value={posts.length} icon={<DocumentTextIcon className="w-6 h-6 text-primary-500" />} />
                        <StatCard title="Questions" value={postTypeCounts[ContributionType.QUESTION] || 0} icon={<QuestionMarkCircleIcon className="w-6 h-6 text-primary-500" />} />
                        <StatCard title="Knowledge Posts" value={postTypeCounts[ContributionType.KNOWLEDGE] || 0} icon={<AcademicCapIcon className="w-6 h-6 text-primary-500" />} />
                        <StatCard title="Service Offers" value={postTypeCounts[ContributionType.SERVICE] || 0} icon={<BriefcaseIcon className="w-6 h-6 text-primary-500" />} />
                        <RoleDistributionChart users={nonAdminUsers} />
                    </div>
                )
        }
    }

    return (
        <>
        <ConfirmationModal
            isOpen={modalState.isOpen}
            onClose={handleCloseModal}
            onConfirm={handleConfirmDelete}
            title={`Delete ${modalState.type}`}
            message={modalState.message}
            confirmText="Confirm Delete"
        />
        <div className="min-h-screen flex bg-slate-100 dark:bg-slate-950">
            <aside className="w-64 bg-white dark:bg-slate-800 shadow-lg flex-col hidden sm:flex">
                <div className="flex items-center gap-2 p-4 border-b border-slate-200 dark:border-slate-700">
                    <LeafIcon className="w-8 h-8 text-primary-500" />
                    <h1 className="text-xl font-bold text-slate-800 dark:text-white">MoringaVerse</h1>
                </div>
                <nav className="flex-1 px-2 py-4 space-y-2">
                    <button onClick={() => setView('dashboard')} className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left font-semibold transition ${view === 'dashboard' ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/50 dark:text-primary-300' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}>
                        <ChartBarIcon className="w-5 h-5" />
                        Dashboard
                    </button>
                    <button onClick={() => setView('users')} className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left font-semibold transition ${view === 'users' ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/50 dark:text-primary-300' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}>
                        <UsersIcon className="w-5 h-5" />
                        Users
                    </button>
                    <button onClick={() => setView('posts')} className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left font-semibold transition ${view === 'posts' ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/50 dark:text-primary-300' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}>
                        <DocumentTextIcon className="w-5 h-5" />
                        Contributions
                    </button>
                </nav>
                <div className="p-4 border-t border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3">
                        <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-10 h-10 rounded-full" />
                        <div>
                            <p className="font-semibold text-slate-800 dark:text-white">{currentUser.name}</p>
                            <button onClick={onLogout} className="text-sm text-red-500 hover:underline">Logout</button>
                        </div>
                    </div>
                </div>
            </aside>
            <main className="flex-1 p-6 overflow-y-auto">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6 capitalize">{view}</h1>
                {renderContent()}
            </main>
        </div>
        </>
    )
}
