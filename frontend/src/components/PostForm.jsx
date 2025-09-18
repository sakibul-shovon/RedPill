import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

const PostForm = ({ post, onSubmit, onCancel }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const { theme } = useTheme();

  useEffect(() => {
    if (post) {
      setTitle(post.title);
      setContent(post.content);
    }
  }, [post]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ title, content });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative max-w-2xl mx-auto p-6 md:p-10 rounded-3xl shadow-xl border transition-colors duration-300 backdrop-blur-xl
        ${theme === 'dark'
          ? 'bg-gradient-to-br from-[#18181b]/80 via-[#23272f]/90 to-[#101014]/90 border-gray-800/70'
          : 'bg-gradient-to-br from-yellow-50/80 via-white/90 to-yellow-100/90 border-yellow-200/70'}
      `}
    >
      <div className="mb-6">
        <label className={`block text-lg font-bold mb-2 tracking-wide drop-shadow
          ${theme === 'dark' ? 'text-yellow-300' : 'text-yellow-700'}`}>Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={`w-full rounded-xl border px-4 py-3 text-base transition focus:outline-none focus:ring-2 shadow-inner
            ${theme === 'dark'
              ? 'border-gray-700 bg-black/60 text-white focus:ring-yellow-400 placeholder-gray-400'
              : 'border-yellow-200 bg-white text-gray-900 focus:ring-yellow-400 placeholder-gray-500'}
          `}
          placeholder="Enter a catchy title..."
          required
        />
      </div>
      <div className="mb-8">
        <label className={`block text-lg font-bold mb-2 tracking-wide drop-shadow
          ${theme === 'dark' ? 'text-yellow-300' : 'text-yellow-700'}`}>Content</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={7}
          className={`w-full rounded-xl border px-4 py-3 text-base resize-none transition focus:outline-none focus:ring-2 shadow-inner
            ${theme === 'dark'
              ? 'border-gray-700 bg-black/60 text-white focus:ring-yellow-400 placeholder-gray-400'
              : 'border-yellow-200 bg-white text-gray-900 focus:ring-yellow-400 placeholder-gray-500'}
          `}
          placeholder="Share your thoughts with the community..."
          required
        ></textarea>
      </div>
      <div className="flex justify-end gap-3 mt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={`px-5 py-2 rounded-xl font-semibold transition shadow-sm border
              ${theme === 'dark'
                ? 'bg-gray-800/80 hover:bg-gray-700 text-gray-200 border-gray-700'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border-yellow-200'}
            `}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className={`px-6 py-2 rounded-xl font-bold transition shadow-sm border
            ${theme === 'dark'
              ? 'bg-yellow-400 hover:bg-yellow-300 text-gray-900 border-yellow-300'
              : 'bg-yellow-500 hover:bg-yellow-400 text-white border-yellow-400'}
          `}
        >
          {post ? 'Update Post' : 'Create Post'}
        </button>
      </div>
    </form>
  );
};

export default PostForm;
