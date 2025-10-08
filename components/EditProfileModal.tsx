import React, { useState } from 'react';
import { UserProfile, UserRole } from '../types';
import { SparklesIcon, XMarkIcon, CameraIcon } from './Icons';
import { generateBio } from '../services/geminiService';

// Helper function to convert file to base64
const fileToDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
};

interface EditProfileModalProps {
  user: UserProfile;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ user, onUpdateProfile, onClose }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    role: user.role,
    location: user.location,
    bio: user.bio,
  });

  // State for image previews
  const [avatarPreview, setAvatarPreview] = useState(user.avatarUrl);
  const [coverPreview, setCoverPreview] = useState(user.coverPhotoUrl);

  // State for new image data to be submitted
  const [newAvatarUrl, setNewAvatarUrl] = useState('');
  const [newCoverUrl, setNewCoverUrl] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'cover') => {
    const file = e.target.files?.[0];
    if (file) {
      // Create a local URL for preview
      const previewUrl = URL.createObjectURL(file);
      // Convert file to base64 for submission
      const dataUrl = await fileToDataUrl(file);

      if (type === 'avatar') {
        setAvatarPreview(previewUrl);
        setNewAvatarUrl(dataUrl);
      } else {
        setCoverPreview(previewUrl);
        setNewCoverUrl(dataUrl);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleGenerateBio = async () => {
    setIsGenerating(true);
    try {
      const newBio = await generateBio(formData.bio);
      setFormData(prev => ({...prev, bio: newBio}));
    } catch(e) {
      // error handled in service
    } finally {
      setIsGenerating(false);
    }
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    const updates: Partial<UserProfile> = { ...formData };
    if (newAvatarUrl) {
      updates.avatarUrl = newAvatarUrl;
    }
    if (newCoverUrl) {
      updates.coverPhotoUrl = newCoverUrl;
    }
    
    onUpdateProfile(updates);
    // Give a little time for state to update before closing
    setTimeout(() => {
        setIsSaving(false);
        onClose();
    }, 300);
  };

  const wordLimit = 500;
  const wordCount = formData.bio.trim().split(/\s+/).filter(Boolean).length;
  const isOverLimit = wordCount > wordLimit;
  const formIsEmpty = formData.name.trim() === '' || formData.location.trim() === '' || formData.bio.trim() === '';


  return (
    <div 
      className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center p-4 transition-opacity"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div 
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 border-b border-slate-200 dark:border-slate-700 sticky top-0 bg-white dark:bg-slate-800 z-10">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Edit Profile</h2>
          <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">
            <XMarkIcon className="w-6 h-6 text-slate-500 dark:text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300">Profile Images</label>
            <div className="relative h-32 md:h-40 rounded-lg bg-slate-200 dark:bg-slate-700 group">
                <img src={coverPreview} alt="Cover Preview" className="w-full h-full object-cover rounded-lg"/>
                <label htmlFor="cover-edit-upload" className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <div className="text-center text-white">
                        <CameraIcon className="w-8 h-8 mx-auto"/>
                        <span className="text-sm font-semibold">Change Cover</span>
                    </div>
                </label>
                <input id="cover-edit-upload" type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'cover')} />
            </div>
            <div className="relative -mt-12 ml-4 w-24 h-24 rounded-full border-4 border-white dark:border-slate-800 group">
                <img src={avatarPreview} alt="Avatar Preview" className="w-full h-full object-cover rounded-full"/>
                 <label htmlFor="avatar-edit-upload" className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <CameraIcon className="w-6 h-6 text-white"/>
                </label>
                <input id="avatar-edit-upload" type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'avatar')} />
            </div>
          </div>
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Name</label>
            <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required className="w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Role</label>
              <select id="role" name="role" value={formData.role} onChange={handleChange} className="w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500">
                {Object.values(UserRole).map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Location</label>
              <input type="text" id="location" name="location" value={formData.location} onChange={handleChange} required className="w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
          </div>

          <div>
            <label htmlFor="bio" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">About</label>
            <textarea id="bio" name="bio" value={formData.bio} onChange={handleChange} className="w-full bg-slate-100 dark:bg-slate-700 rounded-lg p-2 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-800 dark:text-slate-200" rows={5} required />
            <div className="flex justify-between items-center mt-2">
              <button type="button" onClick={handleGenerateBio} disabled={isGenerating} className="flex items-center gap-2 text-sm bg-slate-200 dark:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold py-1.5 px-3 rounded-full hover:bg-slate-300 dark:hover:bg-slate-500 transition disabled:opacity-50">
                <SparklesIcon className="w-4 h-4"/> {isGenerating ? 'Generating...' : 'AI Suggest'}
              </button>
              <p className={`text-sm ${isOverLimit ? 'text-red-500' : 'text-slate-500 dark:text-slate-400'}`}>
                  {wordCount} / {wordLimit} words
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold py-2 px-6 rounded-full hover:bg-slate-200 dark:hover:bg-slate-600 transition">
              Cancel
            </button>
            <button type="submit" className="bg-primary-500 text-white font-bold py-2 px-6 rounded-full hover:bg-primary-600 transition disabled:opacity-50 disabled:cursor-not-allowed" disabled={isOverLimit || formIsEmpty || isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
