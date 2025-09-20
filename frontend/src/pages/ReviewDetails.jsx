import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FaStar,
  FaRegStar,
  FaCalendarAlt,
  FaUser,
  FaHeart,
  FaRegHeart,
  FaEdit,
  FaTrash
} from 'react-icons/fa';
import { getReviewComments, likeReview, unlikeReview, updateReview, deleteReview } from '../api/reviews';
import { isLoggedIn, getCurrentUser } from '../utils/auth';
import ReviewComments from '../components/ReviewComments';

const API_URL = `${import.meta.env.VITE_API_URL}`;

const ReviewDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);

  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    if (isLoggedIn()) setCurrentUser(getCurrentUser());

    const fetchReview = async () => {
      try {
        const response = await fetch(`${API_URL}/api/reviews/${id}`, { headers: { Accept: 'application/json' } });
        if (response.ok) {
          const data = await response.json();
          setReview(data);
          setIsLiked(data.is_liked || false);
          setLikesCount(data.likes_count || 0);
        } else {
          setError(`Review not found (${response.status})`);
        }
      } catch (err) {
        setError('Failed to load review: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    const fetchComments = async () => {
      setCommentsLoading(true);
      try {
        const response = await getReviewComments(id);
        setComments(Array.isArray(response.data) ? response.data : []);
      } catch {
        setComments([]);
      } finally {
        setCommentsLoading(false);
      }
    };

    fetchReview();
    fetchComments();
  }, [id]);

  const handleLike = async () => {
    if (!isLoggedIn()) return navigate('/login');
    try {
      if (isLiked) {
        await unlikeReview(id);
        setIsLiked(false);
        setLikesCount(prev => prev - 1);
      } else {
        await likeReview(id);
        setIsLiked(true);
        setLikesCount(prev => prev + 1);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditContent(review.content || '');
  };

  const handleSaveEdit = async () => {
    try {
      await updateReview(id, { content: editContent });
      setReview({ ...review, content: editContent });
      setIsEditing(false);
    } catch {
      alert('Failed to update review');
    }
  };

  const handleCancelEdit = () => setIsEditing(false);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await deleteReview(id);
      navigate('/');
    } catch {
      alert('Failed to delete review');
    }
  };

  const renderStars = rating =>
    Array.from({ length: 5 }, (_, i) =>
      i < rating ? <FaStar key={i} className="text-yellow-400" /> : <FaRegStar key={i} className="text-gray-400 dark:text-gray-500" />
    );

  const formatDate = dateString =>
    new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });


  if (loading) return (
    <div className="min-h-screen bg-gray-50 dark:bg-black flex justify-center items-center pt-24">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
    </div>
  );

  if (error) return <div className="min-h-screen bg-gray-50 dark:bg-black flex flex-col items-center justify-center text-red-400 pt-24">{error}</div>;
  if (!review) return <div className="min-h-screen bg-gray-50 dark:bg-black flex items-center justify-center text-gray-900 dark:text-white pt-24">No review found</div>;

  const isAuthor = currentUser?.id === review.user?.id;

  const movieBackdrop = review.film?.backdrop_path ? `https://image.tmdb.org/t/p/original${review.film.backdrop_path}` : null;
  const moviePoster = review.film?.poster_path ? `https://image.tmdb.org/t/p/w500${review.film.poster_path}` : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black pt-24">
      {/* Hero */}
      <div className="relative h-96 bg-gray-200 dark:bg-gray-900">
        {movieBackdrop && (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.4), rgba(17,24,39,0.9)), url(${movieBackdrop})` }}
          ></div>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-8 max-w-6xl mx-auto flex flex-col lg:flex-row gap-6">
          {moviePoster && <img src={moviePoster} alt={review.film.title} className="w-48 h-72 object-cover rounded-xl shadow-2xl border-4 border-white dark:border-gray-800" />}
          <div className="flex-1 text-white">
            <h1 className="text-4xl font-bold">{review.film?.title || 'Movie Review'}</h1>
            <div className="flex items-center gap-6 mt-2 text-gray-300">
              <div className="flex items-center gap-2"><FaCalendarAlt /> <span>{formatDate(review.created_at)}</span></div>
              <div className="flex items-center gap-2"><FaUser /> <span>{review.user?.name || 'Anonymous'}</span></div>
            </div>
            <div className="flex items-center gap-4 mt-4">
              <div className="flex items-center gap-1">{renderStars(review.rating)}</div>
              <span className="text-2xl font-bold text-yellow-400">{review.rating}/5</span>
            </div>
          </div>
        </div>
      </div>

      {/* Review Box */}
      <div className="max-w-6xl mx-auto p-8">
        <div className="bg-white dark:bg-gray-900/50 rounded-2xl p-6 shadow-2xl border border-gray-200/20 dark:border-gray-800/50 backdrop-blur-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                {review.user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{review.user?.name || 'Anonymous'}</h3>
                <p className="text-gray-600 dark:text-gray-400">Reviewed on {formatDate(review.created_at)}</p>
              </div>
            </div>

            {/* Action Buttons for Author Only */}
            {isAuthor && (
              <div className="flex items-center gap-2 flex-wrap">
                <button onClick={handleEdit} className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors shadow-lg">
                  <FaEdit /> Edit
                </button>
                <button onClick={handleDelete} className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors shadow-lg">
                  <FaTrash /> Delete
                </button>
              </div>
            )}

            {/* Like Button for all logged-in users */}
            {isLoggedIn() && (
              <button
                onClick={handleLike}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${isLiked ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-gray-200/50 dark:bg-gray-700/50 hover:bg-gray-300/50 dark:hover:bg-gray-600/50 text-gray-700 dark:text-gray-300 border border-gray-300/20 dark:border-gray-600/30'}`}
              >
                {isLiked ? <FaHeart /> : <FaRegHeart />} {likesCount}
              </button>
            )}
          </div>

          {/* Review Content */}
          <div className="mt-6">
            {isEditing ? (
              <div className="space-y-3">
                <textarea
                  value={editContent}
                  onChange={e => setEditContent(e.target.value)}
                  rows={6}
                  className="w-full p-4 border border-gray-300/30 dark:border-gray-600/40 rounded-lg bg-white/80 dark:bg-gray-800/60 text-gray-900 dark:text-white resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 backdrop-blur-sm"
                />
                <div className="flex gap-3">
                  <button onClick={handleSaveEdit} className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors shadow-lg">Save</button>
                  <button onClick={handleCancelEdit} className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors shadow-lg">Cancel</button>
                </div>
              </div>
            ) : (
              <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed whitespace-pre-wrap">{review.content || 'No review content available.'}</p>
            )}
          </div>

          {/* Comments */}
          <div className="mt-8 pt-6 border-t border-gray-200/30 dark:border-gray-700/50">
            <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Comments</h4>
            {commentsLoading ? (
              <p className="text-gray-600 dark:text-gray-400 text-center py-4">Loading comments...</p>
            ) : (
              <ReviewComments reviewId={id} comments={comments} onUpdate={() => { }} isAuthenticated={isLoggedIn()} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewDetails;
