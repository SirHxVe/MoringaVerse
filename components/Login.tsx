import React, { useState } from 'react';
import { UserRole } from '../types';
import { LeafIcon, ArrowLeftIcon, CameraIcon, WrenchScrewdriverIcon } from './Icons';
import { SignUpData } from '../App';


interface LoginProps {
  onLogin: (email: string, password: string) => boolean;
  onSignUp: (userData: SignUpData) => boolean;
}

const fileToDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
};

const SignUpForm: React.FC<{ onSignUp: LoginProps['onSignUp'], onBack: () => void }> = ({ onSignUp, onBack }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [role, setRole] = useState<UserRole>(UserRole.ENTHUSIAST);
    const [location, setLocation] = useState('');
    const [bio, setBio] = useState('');
    const [error, setError] = useState('');

    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [coverPreview, setCoverPreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'cover') => {
        const file = e.target.files?.[0];
        if (file) {
            if (type === 'avatar') {
                setAvatarFile(file);
                setAvatarPreview(URL.createObjectURL(file));
            } else {
                setCoverFile(file);
                setCoverPreview(URL.createObjectURL(file));
            }
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if(!name || !location || !bio || !email || !password) return;
        setIsLoading(true);

        const avatarUrl = avatarFile ? await fileToDataUrl(avatarFile) : '';
        const coverPhotoUrl = coverFile ? await fileToDataUrl(coverFile) : '';
        
        const success = onSignUp({ email, password, name, role, location, bio, avatarUrl, coverPhotoUrl });
        
        if (!success) {
            setError('An account with this email already exists.');
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors duration-300">
             <div className="w-full max-w-2xl">
                <button onClick={onBack} className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-primary-500 font-semibold mb-4">
                    <ArrowLeftIcon className="w-5 h-5" />
                    Back to Login
                </button>
             </div>
            <div className="bg-white dark:bg-slate-800/50 p-6 sm:p-8 rounded-2xl shadow-2xl w-full max-w-2xl backdrop-blur-sm">
                <h2 className="text-2xl font-bold text-center text-slate-700 dark:text-slate-200 mb-6">Create Your Profile</h2>
                {error && <p className="text-red-500 text-center text-sm mb-4">{error}</p>}
                <form onSubmit={handleSubmit} className="space-y-4">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="email-signup" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Email Address</label>
                            <input type="email" id="email-signup" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" />
                        </div>
                         <div>
                            <label htmlFor="password-signup" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Password</label>
                            <input type="password" id="password-signup" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300">Profile Images</label>
                        <div className="flex gap-4">
                            <label htmlFor="avatar-upload" className="cursor-pointer flex-shrink-0 group relative">
                                <div className="w-24 h-24 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                                    {avatarPreview ? 
                                        <img src={avatarPreview} alt="Avatar Preview" className="w-full h-full rounded-full object-cover" /> :
                                        <CameraIcon className="w-8 h-8 text-slate-400 dark:text-slate-500" />
                                    }
                                </div>
                                <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="text-white text-xs font-semibold">Avatar</span>
                                </div>
                            </label>
                            <input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'avatar')} />

                            <label htmlFor="cover-upload" className="cursor-pointer w-full group relative">
                                <div className="w-full h-24 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                                    {coverPreview ?
                                        <img src={coverPreview} alt="Cover Preview" className="w-full h-full rounded-lg object-cover" /> :
                                        <CameraIcon className="w-8 h-8 text-slate-400 dark:text-slate-500" />
                                    }
                                </div>
                                <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="text-white text-sm font-semibold">Cover Photo</span>
                                </div>
                            </label>
                            <input id="cover-upload" type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'cover')} />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Full Name</label>
                        <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="role" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Your Role</label>
                            <select id="role" value={role} onChange={e => setRole(e.target.value as UserRole)} className="mt-1 w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500">
                                {Object.values(UserRole).map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                        <div>
                           <label htmlFor="location" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Location</label>
                            <input type="text" id="location" value={location} onChange={e => setLocation(e.target.value)} required className="mt-1 w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="bio" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Bio</label>
                        <textarea id="bio" value={bio} onChange={e => setBio(e.target.value)} required rows={3} className="mt-1 w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"></textarea>
                    </div>

                    <button type="submit" disabled={isLoading} className="w-full bg-primary-500 text-white font-bold py-3 px-6 rounded-full hover:bg-primary-600 transition disabled:bg-primary-300 disabled:cursor-not-allowed flex items-center justify-center">
                        {isLoading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>
            </div>
        </div>
    );
};

const AdminLogin: React.FC<{ onLogin: LoginProps['onLogin'], onBack: () => void }> = ({ onLogin, onBack }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLoginSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const success = onLogin(email, password);
        if (!success) {
            setError('Invalid admin credentials.');
        }
    };

    return (
        <div className="w-full max-w-md">
            <h2 className="text-2xl font-bold text-center text-slate-700 dark:text-slate-200 mb-6">Admin Sign In</h2>
            {error && <p className="text-red-500 text-center text-sm mb-4">{error}</p>}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                    <label htmlFor="admin-email" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Admin Email</label>
                    <input 
                        type="email" 
                        id="admin-email" 
                        value={email} 
                        onChange={e => setEmail(e.target.value)} 
                        required 
                        className="mt-1 w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" 
                    />
                </div>
                <div>
                    <label htmlFor="admin-password" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Admin Password</label>
                    <input 
                        type="password" 
                        id="admin-password" 
                        value={password} 
                        onChange={e => setPassword(e.target.value)} 
                        required 
                        className="mt-1 w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" 
                    />
                </div>
                <button type="submit" className="w-full bg-primary-700 text-white font-bold py-3 px-6 rounded-full hover:bg-primary-800 transition">
                    Sign In as Admin
                </button>
            </form>
             <div className="text-center mt-4">
                <button onClick={onBack} className="font-semibold text-sm text-slate-500 dark:text-slate-400 hover:underline">
                    Back to User Login
                </button>
            </div>
        </div>
    );
};

export const Login: React.FC<LoginProps> = ({ onLogin, onSignUp }) => {
    const [mode, setMode] = useState<'login' | 'signup' | 'admin'>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLoginSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const success = onLogin(email, password);
        if (!success) {
            setError('Invalid email or password.');
        }
    };

    if (mode === 'signup') {
        return <SignUpForm onSignUp={onSignUp} onBack={() => setMode('login')} />;
    }
    
    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors duration-300">
            <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-3">
                <LeafIcon className="w-10 h-10 text-primary-500" />
                <h1 className="text-4xl sm:text-5xl font-bold text-slate-800 dark:text-white">Welcome to MoringaVerse</h1>
                </div>
                <p className="text-slate-600 dark:text-slate-300 mt-2">The social network for the Moringa industry.</p>
            </div>

            <div className="bg-white dark:bg-slate-800/50 p-6 sm:p-8 rounded-2xl shadow-2xl w-full max-w-md backdrop-blur-sm">
                {mode === 'admin' ? (
                    <AdminLogin onLogin={onLogin} onBack={() => setMode('login')} />
                ) : (
                    <>
                        <h2 className="text-2xl font-bold text-center text-slate-700 dark:text-slate-200 mb-6">Sign In</h2>
                        {error && <p className="text-red-500 text-center text-sm mb-4">{error}</p>}
                        <form onSubmit={handleLoginSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Email Address</label>
                                <input 
                                    type="email" 
                                    id="email" 
                                    value={email} 
                                    onChange={e => setEmail(e.target.value)} 
                                    required 
                                    className="mt-1 w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" 
                                />
                            </div>
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Password</label>
                                <input 
                                    type="password" 
                                    id="password" 
                                    value={password} 
                                    onChange={e => setPassword(e.target.value)} 
                                    required 
                                    className="mt-1 w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" 
                                />
                            </div>
                            <button type="submit" className="w-full bg-primary-500 text-white font-bold py-3 px-6 rounded-full hover:bg-primary-600 transition">
                                Sign In
                            </button>
                        </form>
                        <div className="border-t border-slate-200 dark:border-slate-700 my-6"></div>
                        <div className="text-center">
                            <p className="text-sm text-slate-600 dark:text-slate-300">Don't have an account?</p>
                            <button onClick={() => setMode('signup')} className="font-semibold text-primary-600 dark:text-primary-400 hover:underline">
                                Create one now
                            </button>
                        </div>
                    </>
                )}
            </div>
             {mode !== 'admin' && (
                <button
                    onClick={() => setMode('admin')}
                    className="fixed bottom-4 right-4 bg-white dark:bg-slate-800 p-3 rounded-full shadow-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                    aria-label="Admin Login"
                >
                    <WrenchScrewdriverIcon className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                </button>
             )}
            <footer className="text-center mt-8 text-slate-500 dark:text-slate-400 text-sm">
                <p>&copy; {new Date().getFullYear()} MoringaVerse. Connecting the Moringa world.</p>
            </footer>
        </div>
    );
};