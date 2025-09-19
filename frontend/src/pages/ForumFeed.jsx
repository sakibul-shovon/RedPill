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
  const [search, setSearch] = useState("");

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
      setPosts([res.data, ...posts]); // add new post on top
      setShowPostForm(false); // collapse form after posting
    } catch (err) {
      console.error(err);
    }
  };

  // Filter posts by search
  const filteredPosts = posts.filter(
    (post) =>
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.content.toLowerCase().includes(search.toLowerCase())
  );
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 5;
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
  const paginatedPosts = filteredPosts.slice((currentPage - 1) * postsPerPage, currentPage * postsPerPage);

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };
  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mb-4"></div>
      <p className="text-gray-400 text-center">Loading posts...</p>
    </div>
  );

  return (
    <div
      className={`min-h-screen pt-24 transition-colors duration-300 ${
        theme === 'dark'
          ? 'bg-gradient-to-br from-[#18181b] via-[#23272f] to-[#101014]'
          : 'bg-gradient-to-br from-yellow-50 via-white to-yellow-100'
      }`}
    >
      <div className="max-w-4xl mx-auto px-4">
        {/* Page Heading */}
        <div className={`rounded-2xl p-8 mb-8 backdrop-blur-md border text-center ${
          theme === 'dark'
            ? 'bg-gray-800/40 border-white/10'
            : 'bg-white/60 border-yellow-200'
        }`}>
          <h1 className={`text-3xl md:text-4xl font-bold mb-2 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Community
          </h1>
          <p className={`text-lg ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Share your best study habits or learn from others. How do you stay focused during study sessions?
          </p>
        </div>

        {/* Create Post Box */}
        {user ? (
          !showPostForm ? (
            <div
              className={`w-full p-6 rounded-2xl backdrop-blur-md border hover:scale-[1.01] transition-transform flex items-center gap-3 mb-6 ${
                theme === 'dark'
                  ? 'bg-gray-800/40 border-white/10 hover:bg-gray-700/50 text-white'
                  : 'bg-white/60 border-yellow-200 hover:bg-white/80 text-gray-900'
              }`}
              style={{ minHeight: '112px' }}
              onClick={() => setShowPostForm(true)}
            >
              <span className="font-semibold text-lg">What's on your mind?</span>
              <span className="ml-auto text-sm text-blue-400 font-semibold cursor-pointer">+ Post</span>
            </div>
          ) : (
            <div className={`w-full p-6 rounded-2xl backdrop-blur-md border mb-6 ${
              theme === 'dark'
                ? 'bg-gray-800/40 border-white/10'
                : 'bg-white/60 border-yellow-200'
            }`}>
              <PostForm onSubmit={addPost} onCancel={() => setShowPostForm(false)} />
            </div>
          )
        ) : (
          <div className={`w-full p-6 rounded-2xl backdrop-blur-md border text-center mb-6 ${
            theme === 'dark'
              ? 'bg-gray-800/40 border-white/10'
              : 'bg-white/60 border-yellow-200'
          }`}>
            <p className={`mb-3 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Want to share your thoughts? Please log in to create a post.
            </p>
            <Link
              to="/login"
              className="inline-block px-6 py-3 bg-yellow-500 text-black font-medium rounded-xl hover:bg-yellow-600 transition"
            >
              Sign In
            </Link>
          </div>
        )}

        {/* Posts */}
        <div className="space-y-4">
          {paginatedPosts.length === 0 ? (
            <div className={`text-center p-6 rounded-xl border ${
              theme === 'dark'
                ? 'bg-gray-800/40 border-white/10 text-gray-400'
                : 'bg-white border-gray-200 text-gray-500'
            }`}>
              No posts found. {search ? "Try a different search." : "Be the first to post!"}
            </div>
          ) : (
            paginatedPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-8">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-lg font-semibold transition border ${
                currentPage === 1
                  ? 'bg-gray-300 dark:bg-gray-700 text-gray-400 cursor-not-allowed border-gray-300 dark:border-gray-700'
                  : 'bg-yellow-500 hover:bg-yellow-600 text-black border-yellow-500'
              }`}
            >
              Previous
            </button>
            <span className="font-medium text-gray-700 dark:text-gray-200">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-lg font-semibold transition border ${
                currentPage === totalPages
                  ? 'bg-gray-300 dark:bg-gray-700 text-gray-400 cursor-not-allowed border-gray-300 dark:border-gray-700'
                  : 'bg-yellow-500 hover:bg-yellow-600 text-black border-yellow-500'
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
