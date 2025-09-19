import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaStar, FaRegStar, FaArrowLeft, FaCalendarAlt, FaUser } from 'react-icons/fa';

const ReviewDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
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
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading review {id}...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-xl mb-4">{error}</div>
          <div className="text-gray-400 mb-4">Review ID: {id}</div>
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
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-white text-xl mb-4">No review data found</div>
          <div className="text-gray-400 mb-4">ID: {id}</div>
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
    <div className="min-h-screen bg-gray-900 pt-16">
      {/* Hero Section */}
      <div className="relative">
        {movieBackdrop ? (
          <div 
            className="h-96 bg-cover bg-center relative"
            style={{
              backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.4), rgba(17,24,39,0.9)), url(${movieBackdrop})`
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-900"></div>
          </div>
        ) : (
          <div className="h-96 bg-gradient-to-b from-gray-800 to-gray-900"></div>
        )}
        
        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="absolute top-6 left-6 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-3 rounded-full transition-all duration-200"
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
        <div className="bg-gray-800 rounded-2xl p-8 shadow-xl">
          {/* User Profile */}
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
              {review.user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white">
                {review.user?.name || 'Anonymous User'}
              </h3>
              <p className="text-gray-400">Reviewed on {formatDate(review.created_at)}</p>
            </div>
          </div>

          {/* Review Text */}
          <div className="prose prose-invert max-w-none">
            <p className="text-gray-300 text-lg leading-relaxed whitespace-pre-wrap">
              {review.content || review.title || 'No review content available.'}
            </p>
          </div>

          {/* Movie Details */}
          {review.film && (
            <div className="mt-8 pt-8 border-t border-gray-700">
              <h4 className="text-xl font-semibold text-white mb-4">About this Movie</h4>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-medium text-gray-300 mb-2">Title</h5>
                  <p className="text-white">{review.film.title}</p>
                </div>
                {review.film.release_date && (
                  <div>
                    <h5 className="font-medium text-gray-300 mb-2">Release Date</h5>
                    <p className="text-white">{formatDate(review.film.release_date)}</p>
                  </div>
                )}
                {review.film.overview && (
                  <div className="md:col-span-2">
                    <h5 className="font-medium text-gray-300 mb-2">Overview</h5>
                    <p className="text-gray-300">{review.film.overview}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewDetails;