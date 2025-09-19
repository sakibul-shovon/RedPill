import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const PostCard = ({ post }) => {
  const { theme } = useTheme();

  return (
    <div className={`p-6 rounded-2xl backdrop-blur-md border hover:scale-[1.01] transition-transform ${
      theme === 'dark' 
        ? 'bg-gray-800/40 border-white/10 hover:bg-gray-700/50' 
        : 'bg-white/60 border-yellow-200 hover:bg-white/80'
    }`}>
      <div className="flex items-start gap-4">
        {/* User Avatar */}
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-white font-bold flex-shrink-0">
          {post.user?.username?.charAt(0).toUpperCase() || 'U'}
        </div>
        
        {/* Post Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className={`font-medium ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              {post.user?.username || 'Unknown'}
            </span>
            <span className={`text-sm ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>
              • {new Date(post.created_at).toLocaleDateString()}
            </span>
          </div>
          
          <Link to={`/forum/${post.id}`} className="block">
            <h2 className={`font-semibold text-lg mb-2 hover:underline ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              {post.title}
            </h2>
          </Link>
          
          <p className={`line-clamp-3 mb-4 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }`}>
            {post.content}
          </p>
          
          {/* Engagement Stats */}
          <div className="flex items-center gap-4 text-sm">
            <span className={`flex items-center gap-1 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>
              💬 {post.comments?.length || 0} replies
            </span>
            <span className={`flex items-center gap-1 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>
              👁 {Math.floor(Math.random() * 100) + 50} views
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
