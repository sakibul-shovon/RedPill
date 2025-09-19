import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaStar, FaRegStar, FaArrowLeft, FaCalendarAlt, FaUser, FaHeart, FaRegHeart, FaEdit, FaTrash } from 'react-icons/fa';
import { getReviewComments, likeReview, unlikeReview, updateReview, deleteReview } from '../api/reviews';
import { isLoggedIn, getCurrentUser } from '../utils/auth';
import ReviewComments from '../components/ReviewComments';

const ReviewDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  
  // New states for like/edit/delete functionality
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  const fetchComments = async () => {
    if (!id) return;
    
    setCommentsLoading(true);
    try {
      const response = await getReviewComments(id);
      setComments(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
      setComments([]);
    } finally {
      setCommentsLoading(false);
    }
  };

  // Handle like/unlike
  const handleLike = async () => {
    if (!isLoggedIn()) {
      navigate('/login');
      return;
    }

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
    } catch (error) {
      console.error('Failed to toggle like:', error);
    }
  };

  // Handle edit
  const handleEdit = () => {
    setIsEditing(true);
    setEditContent(review.content || '');
  };

  const handleSaveEdit = async () => {
    try {
      const response = await updateReview(id, { content: editContent });
      setReview({ ...review, content: editContent });
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update review:', error);
      alert('Failed to update review');
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditContent('');
  };

  // Handle delete
  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await deleteReview(id);
        navigate('/'); // Navigate back to home
      } catch (error) {
        console.error('Failed to delete review:', error);
        alert('Failed to delete review');
      }
    }
  };

  useEffect(() => {
    // Get current user
    if (isLoggedIn()) {
      try {
        const user = getCurrentUser();
        setCurrentUser(user);
      } catch (error) {
        console.error('Failed to get current user:', error);
      }
    }

    const fetchReview = async () => {
      try {
        console.log('Fetching review ID:', id);
        const response = await fetch(`http://localhost:8000/api/reviews/${id}`, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        });

        console.log('Response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('Review data received:', data);
          setReview(data);
          setError(null);
          
          // Initialize like status and count
          setIsLiked(data.is_liked || false);
          setLikesCount(data.likes_count || 0);
        } else {
          console.log('Response not ok:', response.status);
          setError(`Review not found (${response.status})`);
        }
      } catch (err) {
        console.error('Fetch error:', err);
        setError('Failed to load review: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchReview();
      fetchComments();
    } else {
      setError('No review ID provided');
      setLoading(false);
    }
  }, [id]);

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= rating ? (
          <FaStar key={i} className="text-yellow-400" />
        ) : (
          <FaRegStar key={i} className="text-gray-400" />
        )
      );
    }
    return stars;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-900 dark:text-white text-xl">Loading review {id}...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-xl mb-4">{error}</div>
          <div className="text-gray-600 dark:text-gray-400 mb-4">Review ID: {id}</div>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!review) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-900 dark:text-white text-xl mb-4">No review data found</div>
          <div className="text-gray-600 dark:text-gray-400 mb-4">ID: {id}</div>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const movieBackdrop = review.film?.backdrop_path 
    ? `https://image.tmdb.org/t/p/original${review.film.backdrop_path}`
    : null;

  const moviePoster = review.film?.poster_path 
    ? `https://image.tmdb.org/t/p/w500${review.film.poster_path}`
    : null;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pt-16">
      {/* Hero Section */}
      <div className="relative">
        {movieBackdrop ? (
          <div 
            className="h-96 bg-cover bg-center relative"
            style={{
              backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.4), rgba(17,24,39,0.9)), url(${movieBackdrop})`
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white dark:to-gray-900"></div>
          </div>
        ) : (
          <div className="h-96 bg-gradient-to-b from-gray-200 dark:from-gray-800 to-white dark:to-gray-900"></div>
        )}
        
        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="absolute top-6 left-6 bg-black/50 hover:bg-black/70 dark:bg-white/20 dark:hover:bg-white/30 text-white p-3 rounded-full transition-all duration-200"
        >
          <FaArrowLeft className="text-lg" />
        </button>

        {/* Movie Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col lg:flex-row gap-8">
              {moviePoster && (
                <div className="flex-shrink-0">
                  <img
                    src={moviePoster}
                    alt={review.film?.title || 'Movie poster'}
                    className="w-48 h-72 object-cover rounded-xl shadow-2xl border-4 border-white"
                  />
                </div>
              )}

              <div className="flex-1 text-white">
                <h1 className="text-4xl font-bold mb-2">
                  {review.film?.title || 'Movie Review'}
                </h1>
                
                <div className="flex items-center gap-6 mb-4 text-gray-300">
                  <div className="flex items-center gap-2">
                    <FaCalendarAlt />
                    <span>{formatDate(review.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaUser />
                    <span>by {review.user?.name || 'Anonymous'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-1">
                    {renderStars(review.rating)}
                  </div>
                  <span className="text-2xl font-bold text-yellow-400">
                    {review.rating}/5
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Review Content */}
      <div className="max-w-6xl mx-auto px-8 py-12">
        <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-8 shadow-xl">

          {/* Movie Details + Review Section Combined */}
          {review.film && (
            <div className="mb-8 pb-8 border-b border-gray-200 dark:border-gray-700">
              <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">About this Movie</h4>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-medium text-gray-600 dark:text-gray-300 mb-2">Title</h5>
                  <p className="text-gray-900 dark:text-white">{review.film.title}</p>
                </div>
                {review.film.release_date && (
                  <div>
                    <h5 className="font-medium text-gray-600 dark:text-gray-300 mb-2">Release Date</h5>
                    <p className="text-gray-900 dark:text-white">{formatDate(review.film.release_date)}</p>
                  </div>
                )}
                {review.film.overview && (
                  <div className="md:col-span-2">
                    <h5 className="font-medium text-gray-600 dark:text-gray-300 mb-2">Overview</h5>
                    <p className="text-gray-700 dark:text-gray-300">{review.film.overview}</p>
                  </div>
                )}
                
                {/* Review Author and Actions - Remove border */}
                <div className="md:col-span-2 mt-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                        {review.user?.name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                          {review.user?.name || 'Anonymous User'}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">Reviewed on {formatDate(review.created_at)}</p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                      {/* Like Button */}
                      {isLoggedIn() && (
                        <button
                          onClick={handleLike}
                          className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg transition-all duration-200 text-sm sm:text-base ${
                            isLiked 
                              ? 'bg-red-500 hover:bg-red-600 text-white' 
                              : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {isLiked ? <FaHeart /> : <FaRegHeart />}
                          <span>{likesCount}</span>
                        </button>
                      )}

                      {/* Edit Button */}
                      {isLoggedIn() && (
                        <button
                          onClick={handleEdit}
                          className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm sm:text-base"
                        >
                          <FaEdit />
                          <span className="hidden xs:inline">Edit</span>
                        </button>
                      )}

                      {/* Delete Button */}
                      {isLoggedIn() && (
                        <button
                          onClick={handleDelete}
                          className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors text-sm sm:text-base"
                        >
                          <FaTrash />
                          <span className="hidden xs:inline">Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Review Content - Inside the same box */}
                <div className="md:col-span-2 mt-6">
                  <h5 className="font-medium text-gray-600 dark:text-gray-300 mb-3">Review</h5>
                  {isEditing ? (
                    <div className="space-y-4">
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        rows={6}
                        className="w-full p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Write your review..."
                      />
                      <div className="flex gap-3">
                        <button
                          onClick={handleSaveEdit}
                          className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                        >
                          Save Changes
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                      <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed whitespace-pre-wrap">
                        {review.content || review.title || 'No review content available.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Remove the separate Review Text section */}

          {/* Comments Section */}
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Comments</h4>
            {commentsLoading ? (
              <div className="text-gray-600 dark:text-gray-400 text-center py-4">Loading comments...</div>
            ) : (
              <ReviewComments
                reviewId={id}
                comments={comments}
                onUpdate={fetchComments}
                isAuthenticated={isLoggedIn()}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewDetails;