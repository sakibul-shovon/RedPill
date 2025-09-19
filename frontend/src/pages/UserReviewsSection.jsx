import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api'; // axios instance or wrapper

export default function UserReviewsSection({ userId }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userId) return;

    setLoading(true);
    api
      .get(`/users/${userId}/reviews`)
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : res;
        setReviews(data);
      })
      .catch(err => {
        console.error('Failed to fetch user reviews:', err);
        setReviews([]);
      })
      .finally(() => setLoading(false));
  }, [userId]);

  return (
    <section className="mb-6">
      <div className="bg-gray-100/60 dark:bg-white/5 border border-gray-200/10 dark:border-white/10 rounded-2xl shadow-xl p-4 xs:p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-gray-900 dark:text-white text-lg md:text-xl font-semibold tracking-tight">
            Reviews
          </h2>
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
      </div>
    </section>
  );
}
