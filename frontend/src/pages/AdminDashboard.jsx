import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPosts, createPost } from '../api/forum';
import PostCard from '../components/PostCard';
import PostForm from '../components/PostForm';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const ForumFeed = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPostForm, setShowPostForm] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await getPosts();
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addPost = async (data) => {
    try {
      const res = await createPost(data);
      setPosts([res.data, ...posts]);
      setShowPostForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  // Filter posts by search
  const filteredPosts = posts.filter(
    post =>
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.content.toLowerCase().includes(search.toLowerCase())
  );

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 5;
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
  const paginatedPosts = filteredPosts.slice((currentPage - 1) * postsPerPage, currentPage * postsPerPage);

  const handleNextPage = () => { if (currentPage < totalPages) setCurrentPage(currentPage + 1); };
  const handlePrevPage = () => { if (currentPage > 1) setCurrentPage(currentPage - 1); };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mb-4"></div>
      <p className="text-gray-500 dark:text-gray-400 text-center">Loading posts...</p>
    </div>
  );

  return (
    <div className={`min-h-screen pt-24 transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-4xl mx-auto px-4">

        {/* Page Heading */}
        <div className={`rounded-2xl p-8 mb-8 border backdrop-blur-md text-center ${theme === 'dark' ? 'bg-gray-800/80 border-gray-700 text-white' : 'bg-white/80 border-gray-200 text-gray-900'}`}>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Community</h1>
          <p className="text-lg">Share your best study habits or learn from others. How do you stay focused during study sessions?</p>
        </div>

        {/* Search Box */}
        <div className="mb-6 flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="Search posts..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            className="px-4 py-2 rounded-lg border border-gray-400 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white flex-1 shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-400/40 transition"
          />
        </div>

        {/* Create Post Box */}
        {user ? (
          !showPostForm ? (
            <div
              className={`w-full p-6 rounded-2xl border mb-6 backdrop-blur-md flex items-center gap-3 hover:scale-[1.01] transition-transform ${theme === 'dark' ? 'bg-gray-800/80 border-gray-700 text-white hover:bg-gray-700/60' : 'bg-white/80 border-gray-200 text-gray-900 hover:bg-white/90'}`}
              style={{ minHeight: '112px' }}
              onClick={() => setShowPostForm(true)}
            >
              <span className="font-semibold text-lg">What's on your mind?</span>
              <span className="ml-auto text-sm text-blue-500 font-semibold cursor-pointer">+ Post</span>
            </div>
          ) : (
            <div className={`w-full p-6 rounded-2xl border mb-6 backdrop-blur-md ${theme === 'dark' ? 'bg-gray-800/80 border-gray-700 text-white' : 'bg-white/80 border-gray-200 text-gray-900'}`}>
              <PostForm onSubmit={addPost} onCancel={() => setShowPostForm(false)} />
            </div>
          )
        ) : (
          <div className={`w-full p-6 rounded-2xl border mb-6 backdrop-blur-md text-center ${theme === 'dark' ? 'bg-gray-800/80 border-gray-700 text-white' : 'bg-white/80 border-gray-200 text-gray-900'}`}>
            <p className="mb-3">Want to share your thoughts? Please log in to create a post.</p>
            <Link className="inline-block px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-lg transition" to="/login">Sign In</Link>
          </div>
        )}

        {/* Posts */}
        <div className="space-y-4">
          {paginatedPosts.length === 0 ? (
            <div className={`text-center p-6 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/80 border-gray-700 text-gray-400' : 'bg-white/80 border-gray-200 text-gray-500'}`}>
              No posts found. {search ? "Try a different search." : "Be the first to post!"}
            </div>
          ) : paginatedPosts.map(post => <PostCard key={post.id} post={post} theme={theme} />)}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-6">
            <button
              className={`px-3 py-1 rounded font-semibold ${currentPage === 1 ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-yellow-500 hover:bg-yellow-600 text-gray-900'}`}
              onClick={handlePrevPage}
              disabled={currentPage === 1}
            >
              Prev
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                className={`px-3 py-1 rounded font-semibold ${currentPage === idx + 1 ? 'bg-yellow-500 text-gray-900' : 'bg-gray-700 text-gray-200 hover:bg-gray-600'}`}
                onClick={() => setCurrentPage(idx + 1)}
              >
                {idx + 1}
              </button>
            ))}
            <button
              className={`px-3 py-1 rounded font-semibold ${currentPage === totalPages ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-yellow-500 hover:bg-yellow-600 text-gray-900'}`}
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default ForumFeed;
