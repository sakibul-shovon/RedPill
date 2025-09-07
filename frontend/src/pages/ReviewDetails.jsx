import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/api";

function ReviewDetails() {
  const { id: reviewId } = useParams();
  const [review, setReview] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [likeLoading, setLikeLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [reviewRes, commentsRes] = await Promise.all([
        api.get(`/reviews/${reviewId}`),
        api.get(`/reviews/${reviewId}/comments`),
      ]);

      // Backend sends: user_has_liked, likes_count
      setReview(reviewRes.data);
      setComments(commentsRes.data);
    } catch (err) {
      console.error("Failed to fetch review or comments:", err.response?.data || err.message);
      setError("Could not load review.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [reviewId]);

  // Like / Unlike
  const handleLike = async () => {
    if (!review) return;
    setLikeLoading(true);

    const currentlyLiked = review.user_has_liked;

    try {
      // Call backend first, then update UI with the actual backend response
      const res = currentlyLiked
        ? await api.delete(`/reviews/${reviewId}/like`)
        : await api.post(`/reviews/${reviewId}/like`);

      // Sync state with backend response
      setReview((prev) => ({
        ...prev,
        user_has_liked: res.data.user_has_liked,
        likes_count: res.data.likes_count,
      }));
    } catch (err) {
      console.error("Failed to like/unlike:", err.response?.data || err.message);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const res = await api.post(`/reviews/${reviewId}/comments`, { content: newComment });
      setComments([res.data, ...comments]);
      setNewComment("");

    } catch (err) {}
  };

  if (loading) return <div className="text-center py-10 text-lg text-gray-500">Loading review…</div>;
  if (error) return <div className="text-center py-10 text-red-500">{error}</div>;
  if (!review) return <div className="text-center py-10 text-gray-500">Review not found.</div>;

  return (
    <div className="max-w-xl mx-auto mt-10 mb-16 px-4 py-8 bg-white dark:bg-gray-900 rounded-xl shadow-lg">
      <Link to="/" className="text-blue-600 dark:text-blue-400 hover:underline text-sm mb-4 inline-block">← Back</Link>

      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{review.film?.title || "Film"}</h2>
      <div className="flex items-center gap-4 mb-4">
        <span className="text-gray-700 dark:text-gray-300 text-sm"><strong>By:</strong> {review.user?.name}</span>
        <span className="bg-yellow-400 text-gray-900 px-2 py-1 rounded text-xs font-bold"><strong>Rating:</strong> {review.rating} / 5</span>
      </div>
      <p className="text-gray-800 dark:text-gray-200 mb-6">{review.content || "[No content]"}</p>

      <button
        onClick={handleLike}
        disabled={likeLoading}

        className={`px-4 py-2 rounded font-semibold shadow transition ${
          review.user_has_liked
            ? "bg-red-500 hover:bg-red-600 text-white"
            : "bg-gray-300 hover:bg-gray-400 text-gray-900 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600"
        }`}
      >
        {review.user_has_liked ? "Unlike" : "Like"} ({review.likes_count})
      </button>

      <hr className="my-8 border-gray-300 dark:border-gray-700" />

      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Comments ({comments.length})</h3>
      <form onSubmit={handleCommentSubmit} className="mb-6">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          rows={3}

          className="w-full p-3 rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <button
          type="submit"
          className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold shadow"
        >
          Post Comment
        </button>
      </form>

      {comments.length === 0 && <p className="text-gray-500">No comments yet.</p>}
      <div className="space-y-4">
        {comments.map((c) => (
          <div key={c.id} className="border-t border-gray-200 dark:border-gray-700 pt-3">
            <p className="text-gray-900 dark:text-white font-semibold">{c.user?.name}:</p>
            <p className="text-gray-700 dark:text-gray-300">{c.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ReviewDetails;