
import React, { useEffect, useState } from 'react';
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
      {/* Hero/Header */}
      <div
        className={`relative w-full py-12 mb-8 shadow-lg flex flex-col items-center justify-center transition-colors duration-300 ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-yellow-500/10 via-black/30 to-yellow-900/10'
            : 'bg-gradient-to-r from-yellow-200/60 via-white/80 to-yellow-100/80'
        }`}
        style={{ zIndex: 1 }}
      >
        <div className="flex items-center gap-4 mb-2">
          <span className="text-4xl md:text-5xl">💬</span>
          <h1
            className={`text-3xl md:text-5xl font-extrabold tracking-tight drop-shadow-lg ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}
          >
            Forum
          </h1>
        </div>
        <p
          className={`text-lg md:text-xl max-w-2xl text-center mb-4 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}
        >
          Share your thoughts, ask questions, and connect with the RedPill community.
        </p>
        {/* Search removed as per request */}
      </div>

      <div className="max-w-3xl mx-auto px-2 md:px-0">
        {/* New Post Box */}
        {user && (
          <div className="mb-8">
            {!showPostForm ? (
              <div
                className={`cursor-pointer p-5 rounded-2xl shadow-lg font-medium text-lg transition flex items-center gap-3 ${
                  theme === 'dark'
                    ? 'bg-gradient-to-r from-yellow-500/10 via-gray-800/80 to-yellow-900/10 hover:bg-yellow-500/20 text-gray-200'
                    : 'bg-gradient-to-r from-yellow-100 via-yellow-50 to-yellow-200 hover:bg-yellow-200/80 text-gray-800'
                }`}
                onClick={() => setShowPostForm(true)}
              >
                <span className="text-2xl">📝</span> What's on your mind? <span className="ml-auto text-sm text-yellow-400 font-semibold">New Post</span>
              </div>
            ) : (
              <div className={`p-4 rounded-2xl shadow-lg border ${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-yellow-200'}`}>
                <PostForm onSubmit={addPost} onCancel={() => setShowPostForm(false)} />
              </div>
            )}
          </div>
        )}

        {/* Posts */}
        <div className="space-y-4">
          {filteredPosts.length === 0 ? (
            <p className={`text-center py-10 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>No posts found. {search ? "Try a different search." : "Be the first to post!"}</p>
          ) : (
            filteredPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      </div>
    </div>
  );
};

export default ForumFeed;
