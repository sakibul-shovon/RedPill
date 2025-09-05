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

  // Fetch review from backend
  const fetchReview = async () => {
    try {
      const res = await api.get(`/reviews/${reviewId}`);
      setReview(res.data);
    } catch (err) {
      console.error("Failed to fetch review:", err.response?.data || err.message);
      setError("Could not load review.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch comments
  const fetchComments = async () => {
    try {
      const res = await api.get(`/reviews/${reviewId}/comments`);
      setComments(res.data);
    } catch (err) {
      console.error("Failed to fetch comments:", err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchReview();
    fetchComments();
  }, [reviewId]);

  // Handle Like / Unlike
  const handleLike = async () => {
    if (!review) return;
    setLikeLoading(true);

    const currentlyLiked = review.user_has_liked;

    // Optimistic UI update
    setReview({
      ...review,
      user_has_liked: !currentlyLiked,
      likes_count: review.likes_count + (currentlyLiked ? -1 : 1),
    });

    try {
      const res = currentlyLiked
        ? await api.delete(`/reviews/${reviewId}/like`)
        : await api.post(`/reviews/${reviewId}/like`);

      // Update based on backend response (safer)
      setReview((prev) => ({
        ...prev,
        user_has_liked: res.data.user_has_liked,
        likes_count: res.data.likes_count,
      }));
    } catch (err) {
      console.error("Failed to like/unlike:", err.response?.data || err.message);
      // Rollback optimistic UI
      setReview((prev) => ({
        ...prev,
        user_has_liked: currentlyLiked,
        likes_count: prev.likes_count + (currentlyLiked ? 1 : -1),
      }));
    } finally {
      setLikeLoading(false);
    }
  };

  // Handle posting new comment
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await api.post(`/reviews/${reviewId}/comments`, { content: newComment });
      setComments([res.data, ...comments]);
      setNewComment("");
    } catch (err) {
      console.error("Failed to post comment:", err.response?.data || err.message);
    }
  };

  if (loading) return <p style={{ textAlign: "center" }}>Loading review…</p>;
  if (error) return <p style={{ color: "red", textAlign: "center" }}>{error}</p>;
  if (!review) return <p style={{ textAlign: "center" }}>Review not found.</p>;

  return (
    <div style={{ maxWidth: "600px", margin: "2rem auto", padding: "0 1rem" }}>
      <Link to="/">← Back</Link>

      <h2 style={{ marginTop: "1rem" }}>{review.film?.title || "Film"}</h2>
      <p><strong>By:</strong> {review.user?.name}</p>
      <p><strong>Rating:</strong> {review.rating} / 5</p>
      <p>{review.content || "[No content]"}</p>

      <button
        onClick={handleLike}
        disabled={likeLoading}
        style={{
          backgroundColor: review.user_has_liked ? "red" : "gray",
          color: "white",
          padding: "0.5rem 1rem",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
        {review.user_has_liked ? "Unlike" : "Like"} ({review.likes_count})
      </button>

      <hr style={{ margin: "2rem 0" }} />

      <h3>Comments ({comments.length})</h3>
      <form onSubmit={handleCommentSubmit} style={{ marginBottom: "1rem" }}>
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          rows={3}
          style={{ width: "100%", padding: "0.5rem" }}
        />
        <button type="submit" style={{ marginTop: "0.5rem" }}>Post Comment</button>
      </form>

      {comments.length === 0 && <p>No comments yet.</p>}
      {comments.map((c) => (
        <div key={c.id} style={{ borderTop: "1px solid #ddd", padding: "0.5rem 0" }}>
          <p><strong>{c.user?.name}:</strong> {c.content}</p>
        </div>
      ))}
    </div>
  );
}

export default ReviewDetails;
