import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { FaHeart, FaComment, FaEye } from 'react-icons/fa';

const PostCard = ({ post }) => {
  const { theme } = useTheme();

  return (
    <div
      className={`p-6 rounded-2xl border backdrop-blur-md hover:scale-[1.01] transition-transform
        ${theme === 'dark' 
          ? 'bg-gray-800/80 border-gray-700 text-gray-100 hover:bg-gray-700/60' 
          : 'bg-gray-100/80 border-gray-300 text-gray-900 hover:bg-gray-200/80'}`}
    >
      <div className="flex items-start gap-4">
        {/* User Avatar */}
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-500 to-gray-700 flex items-center justify-center text-white font-bold flex-shrink-0">
          {post.user?.username?.charAt(0).toUpperCase() || 'U'}
        </div>

        {/* Post Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className={`font-medium ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
              {post.user?.username || 'Unknown'}
            </span>
            <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              • {new Date(post.created_at).toLocaleDateString()}
            </span>
          </div>

          <Link to={`/forum/${post.id}`} className="block">
            <h2 className={`font-semibold text-lg mb-2 hover:underline ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
              {post.title}
            </h2>
          </Link>

          <p className={`line-clamp-3 mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            {post.content}
          </p>

          {/* Engagement Stats */}
          <div className="flex items-center gap-4 text-sm">
            <span className={`flex items-center gap-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              <FaComment /> {post.comments_count || 0} replies
            </span>
            <span className={`flex items-center gap-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              <FaHeart /> {post.likes_count || 0} {post.likes_count === 1 ? 'Like' : 'Likes'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
