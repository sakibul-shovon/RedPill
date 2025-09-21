import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api'; // your axios instance

export default function UserForumPostsSection({ userId }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const navigate = useNavigate();

  const fetchPosts = async (pageNumber = 1) => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await api.get(`/users/${userId}/forum-posts`, {
        params: { page: pageNumber },
      });

      // Laravel paginated data
      const paginated = res.data.forum_posts;
      setPosts(paginated?.data || []);
      setPage(paginated?.current_page || 1);
      setLastPage(paginated?.last_page || 1);
    } catch (err) {
      console.error('Failed to fetch user forum posts:', err);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(page);
  }, [userId, page]);

  const handlePrev = () => {
    if (page > 1) setPage(prev => prev - 1);
  };

  const handleNext = () => {
    if (page < lastPage) setPage(prev => prev + 1);
  };

  return (
    <section className="mb-6">
      <div className="bg-gray-100/60 dark:bg-white/5 border border-gray-200/10 dark:border-white/10 rounded-2xl shadow-xl p-4 xs:p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-gray-900 dark:text-white text-lg md:text-xl font-semibold tracking-tight">
            Forum Posts
          </h2>
        </div>

        {loading ? (
          <div className="text-center py-6 text-gray-400">Loading forum posts...</div>
        ) : posts.length === 0 ? (
          <div className="text-center py-6 text-gray-400">No forum posts yet.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {posts.map(post => (
              <button
                key={post.id}
                onClick={() => navigate(`/forum/${post.id}`)}
                className="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white/60 dark:bg-gray-800/40 hover:bg-white/80 dark:hover:bg-gray-800/60 hover:border-gray-300 dark:hover:border-white/20 p-4 text-left transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-yellow-400/70"
              >
                <div className="flex items-center justify-between mb-1 text-xs text-gray-500 dark:text-gray-400">
                  <span>{new Date(post.created_at).toLocaleDateString()}</span>
                  <span>{post.title}</span>
                </div>
                <div className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">
                  {post.content || <i>No content</i>}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Pagination Controls & Info at Bottom */}
        <div className="flex items-center justify-between mt-4">
          {/* Centered page info */}
          <div className="flex-1 text-center text-sm text-gray-500 dark:text-gray-400">
            {!loading && posts.length > 0 && (
              <>Page {page} of {lastPage}</>
            )}
          </div>
          {/* Right-aligned Prev/Next */}
          <div className="flex gap-2 text-sm justify-end">
            <button
              onClick={handlePrev}
              disabled={page === 1 || loading}
              className="px-4 py-1 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Prev
            </button>
            <button
              onClick={handleNext}
              disabled={page === lastPage || loading}
              className="px-4 py-1 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
