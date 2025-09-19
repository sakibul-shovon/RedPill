import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';

export default function UserReviewsSection({ userId }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const navigate = useNavigate();

  const fetchReviews = async (pageNumber = 1) => {
    if (!userId) return;
    setLoading(true);

    try {
      const res = await api.get(`/users/${userId}/reviews`, {
        params: { page: pageNumber },
      });

      const paginated = res.data.reviews; // Laravel paginator: { data, current_page, last_page }

      if (!paginated || !paginated.data) {
        setReviews([]);
        setPage(1);
        setLastPage(1);
        return;
      }

      setReviews(paginated.data);
      setPage(paginated.current_page);
      setLastPage(paginated.last_page);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
      setReviews([]);
      setPage(1);
      setLastPage(1);
    } finally {
      setLoading(false);
    }
  };

  // Initial load when userId changes
  useEffect(() => {
    fetchReviews(1);
  }, [userId]);

  const handlePrev = () => {
    if (page > 1) fetchReviews(page - 1);
  };

  const handleNext = () => {
    if (page < lastPage) fetchReviews(page + 1);
  };

  return (
    <section className="mb-6">
      <div className="bg-gray-100/60 dark:bg-white/5 border border-gray-200/10 dark:border-white/10 rounded-2xl shadow-xl p-4 xs:p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-gray-900 dark:text-white text-lg md:text-xl font-semibold tracking-tight">
            Reviews
          </h2>
          <div className="flex gap-2 text-sm">
            <button
              onClick={handlePrev}
              disabled={page === 1 || loading}
              className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded disabled:opacity-50"
            >
              Prev
            </button>
            <button
              onClick={handleNext}
              disabled={page === lastPage || loading}
              className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-6 text-gray-400">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-6 text-gray-400">No reviews yet.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map(review => (
              <button
                key={review.id}
                onClick={() => navigate(`/reviews/${review.id}`)}
                className="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white/60 dark:bg-gray-800/40 hover:bg-white/80 dark:hover:bg-gray-800/60 hover:border-gray-300 dark:hover:border-white/20 p-4 text-left transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-yellow-400/70"
              >
                <div className="flex items-center justify-between mb-1 text-xs text-gray-500 dark:text-gray-400">
                  <span>{new Date(review.created_at).toLocaleDateString()}</span>
                  {review.film?.title && <span>on {review.film.title}</span>}
                </div>
                <div className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">
                  {review.content || <i>No content</i>}
                </div>
              </button>
            ))}
          </div>
        )}

        {!loading && reviews.length > 0 && (
          <div className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
            Page {page} of {lastPage}
          </div>
        )}
      </div>
    </section>
  );
}
