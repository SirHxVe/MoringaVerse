import React, { useState, useRef } from 'react';
import { UserProfile, ContributionType } from '../types';
import { CameraIcon, VideoIcon, SparklesIcon } from './Icons';
import { generatePostCaption } from '../services/geminiService';

interface CreatePostProps {
  currentUser: UserProfile;
  onNewPost: (type: ContributionType, title: string, content: string, imageUrl?: string, serviceTags?: string[]) => void;
}

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            // remove 'data:*/*;base64,' prefix
            resolve(result.split(',')[1]);
        };
        reader.onerror = (error) => reject(error);
    });
};

export const CreatePost: React.FC<CreatePostProps> = ({ currentUser, onNewPost }) => {
  const [type, setType] = useState<ContributionType>(ContributionType.KNOWLEDGE);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const placeholders = {
    [ContributionType.KNOWLEDGE]: "Share your knowledge, tips, or a success story...",
    [ContributionType.QUESTION]: "Ask the community a question. Be as specific as possible.",
    [ContributionType.SERVICE]: "Describe a service you offer to the Moringa community.",
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateCaption = async () => {
    setIsGenerating(true);
    let base64Image: string | undefined = undefined;
    if (imageFile) {
      base64Image = await fileToBase64(imageFile);
    }
    try {
      const caption = await generatePostCaption(content, base64Image);
      setContent(caption);
    } catch (e) {
      // Error is handled in the service
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim() && title.trim()) {
      const serviceTags = type === ContributionType.SERVICE ? tags.split(',').map(tag => tag.trim()).filter(Boolean) : undefined;
      onNewPost(type, title, content, imagePreview || undefined, serviceTags);
      setTitle('');
      setContent('');
      setTags('');
      setImageFile(null);
      setImagePreview(null);
      if(fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md mb-6">
       <div className="flex items-center gap-4 mb-4">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Create a Contribution</h3>
        <select
            value={type}
            onChange={(e) => setType(e.target.value as ContributionType)}
            className="bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
            {Object.values(ContributionType).map(t => <option key={t} value={t}>{t}</option>)}
        </select>
       </div>

      <div className="flex gap-4">
        <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-12 h-12 rounded-full" />
        <div className="w-full">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add a clear and concise title..."
              className="w-full bg-slate-100 dark:bg-slate-700 rounded-lg p-2 mb-2 border border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-800 dark:text-slate-200 font-semibold"
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={placeholders[type]}
              className="w-full bg-slate-100 dark:bg-slate-700 rounded-lg p-2 border border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-800 dark:text-slate-200"
              rows={3}
            />
            {type === ContributionType.SERVICE && (
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Add comma-separated tags (e.g., consulting, extraction, powdering)"
                className="w-full bg-slate-100 dark:bg-slate-700 rounded-lg p-2 mt-2 border border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-800 dark:text-slate-200"
              />
            )}
        </div>
      </div>
       {imagePreview && (
        <div className="mt-4 pl-16">
          <img src={imagePreview} alt="Image preview" className="max-h-60 rounded-lg" />
        </div>
      )}
      <div className="flex justify-between items-center mt-4 pl-16">
        <div className="flex gap-4">
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" id="image-upload" />
            <label htmlFor="image-upload" className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-primary-500 cursor-pointer transition">
                <CameraIcon className="w-6 h-6" /> <span className="hidden sm:inline">Photo</span>
            </label>
            <button className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-primary-500 cursor-pointer transition">
                <VideoIcon className="w-6 h-6" /> <span className="hidden sm:inline">Video</span>
            </button>
            <button
                onClick={handleGenerateCaption}
                disabled={isGenerating}
                className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-primary-500 cursor-pointer transition disabled:cursor-not-allowed disabled:opacity-50"
            >
                <SparklesIcon className="w-6 h-6"/> 
                <span className="hidden sm:inline">{isGenerating ? 'Generating...' : 'AI Suggest'}</span>
            </button>
        </div>
        <button
          onClick={handleSubmit}
          className="bg-primary-500 text-white font-bold py-2 px-6 rounded-full hover:bg-primary-600 transition disabled:bg-primary-300"
          disabled={!content.trim() || !title.trim()}
        >
          Post
        </button>
      </div>
    </div>
  );
};