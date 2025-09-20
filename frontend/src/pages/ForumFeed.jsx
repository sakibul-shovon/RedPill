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
    <div className={`flex flex-col items-center justify-center min-h-screen pt-24 transition-colors duration-300 ${theme === 'dark' ? 'bg-black' : 'bg-gray-50'}`}>
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-400 mb-4"></div>
      <p className="text-gray-500 dark:text-gray-400 text-center">Loading posts...</p>
    </div>
  );

  return (
    <div className={`min-h-screen pt-24 pb-16 transition-colors duration-300 ${theme === 'dark' ? 'bg-black' : 'bg-gray-50'}`}>
      <div className="max-w-4xl mx-auto px-4">

        {/* Create Post Box */}
        {user ? (
          !showPostForm ? (
            <div
              className={`w-full p-6 rounded-2xl border mb-6 backdrop-blur-md flex items-center gap-3 hover:scale-[1.01] transition-transform
                ${theme === 'dark' ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-white/90 border-gray-200 text-gray-900 hover:bg-gray-100'}`}
              style={{ minHeight: '112px' }}
              onClick={() => setShowPostForm(true)}
            >
              <span className="font-semibold text-lg">What's on your mind?</span>
              <span className="ml-auto text-sm text-red-400 font-semibold cursor-pointer">+ Post</span>
            </div>
          ) : (
            <div className={`w-full p-6 rounded-2xl border mb-6 backdrop-blur-md
              ${theme === 'dark' ? 'bg-white/5 border-white/10 text-white' : 'bg-white/90 border-gray-200 text-gray-900'}`}
            >
              <PostForm onSubmit={addPost} onCancel={() => setShowPostForm(false)} />
            </div>
          )
        ) : (
          <div className={`w-full p-6 rounded-2xl border mb-6 backdrop-blur-md text-center
            ${theme === 'dark' ? 'bg-white/5 border-white/10 text-gray-200' : 'bg-white/90 border-gray-200 text-gray-900'}`}
          >
            <p className="mb-3">Want to share your thoughts? Please log in to create a post.</p>
            <Link className="inline-block px-6 py-3 bg-red-500 text-gray-900 font-medium rounded-xl hover:bg-red-600 transition" to="/login">Sign In</Link>
          </div>
        )}

        {/* Posts */}
        <div className="space-y-4">
          {paginatedPosts.length === 0 ? (
            <div className={`text-center p-6 rounded-xl border
              ${theme === 'dark' ? 'bg-white/5 border-white/10 text-gray-400' : 'bg-white/90 border-gray-200 text-gray-500'}`}
            >
              No posts found. {search ? "Try a different search." : "Be the first to post!"}
            </div>
          ) : paginatedPosts.map(post => <PostCard key={post.id} post={post} theme={theme} />)}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-8">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-lg font-semibold transition border
        ${currentPage === 1
                  ? 'bg-gray-300 dark:bg-gray-700 text-gray-400 cursor-not-allowed border-gray-300 dark:border-gray-700'
                  : `bg-red-500 hover:bg-red-600 ${theme === 'dark' ? 'text-gray-900' : 'text-white'} border-red-500`
                }`}
            >
              Previous
            </button>
            <span className={`font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>Page {currentPage} of {totalPages}</span>
            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-lg font-semibold transition border
        ${currentPage === totalPages
                  ? 'bg-gray-300 dark:bg-gray-700 text-gray-400 cursor-not-allowed border-gray-300 dark:border-gray-700'
                  : `bg-red-500 hover:bg-red-600 ${theme === 'dark' ? 'text-gray-900' : 'text-white'} border-red-500`
                }`}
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
