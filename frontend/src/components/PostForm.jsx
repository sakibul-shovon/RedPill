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
      className={`w-full h-full flex flex-col justify-between transition-colors duration-300
        ${theme === 'dark' ? 'bg-gray-800/80 text-white' : 'bg-white/90 text-gray-900'}`}
    >
      {/* Inputs */}
      <div className="flex-1 flex flex-col gap-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter a catchy title..."
          required
          className={`w-full rounded-none border-b px-4 py-2 text-base transition focus:outline-none focus:ring-2
            ${theme === 'dark'
              ? 'border-gray-700 bg-gray-800 text-white placeholder-gray-400 focus:ring-gray-500'
              : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:ring-gray-400'
            }`}
        />

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
          placeholder="Share your thoughts with the community..."
          required
          className={`w-full flex-1 resize-none rounded-none border-b px-4 py-2 text-base transition focus:outline-none focus:ring-2
            ${theme === 'dark'
              ? 'border-gray-700 bg-gray-800 text-white placeholder-gray-400 focus:ring-gray-500'
              : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:ring-gray-400'
            }`}
        ></textarea>
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-3 mt-2 px-4 py-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={`px-4 py-2 rounded-lg font-semibold transition
              ${theme === 'dark'
                ? 'bg-gray-700 hover:bg-red-600 text-gray-200'
                : 'bg-gray-100 hover:bg-red-500 text-gray-700'
              }`}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className={`px-4 py-2 rounded-lg font-bold transition
            ${theme === 'dark'
              ? 'bg-gray-600 hover:bg-red-600 text-white'
              : 'bg-gray-300 hover:bg-red-500 text-gray-900'
            }`}
        >
          {post ? 'Update Post' : 'Create Post'}
        </button>
      </div>
    </form>
  );
};

export default PostForm;
