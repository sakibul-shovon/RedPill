import React from 'react';
import { Link } from 'react-router-dom';

const PostCard = ({ post }) => {
  return (
    <div className="bg-gray-800/40 backdrop-blur-sm p-4 rounded-xl shadow-md mb-4 hover:bg-gray-700/50 transition-colors">
      <Link to={`/forum/${post.id}`} className="block">
        <h2 className="text-white font-semibold text-lg hover:underline">{post.title}</h2>
      </Link>
      <p className="text-gray-300 mt-2 line-clamp-3">{post.content}</p>
      <p className="text-gray-400 text-sm mt-2">
        By <span className="font-medium">{post.user?.username || 'Unknown'}</span> •{' '}
        {new Date(post.created_at).toLocaleString()}
      </p>
    </div>
  );
};

export default PostCard;
