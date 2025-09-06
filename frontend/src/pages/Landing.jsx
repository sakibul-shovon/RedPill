// src/pages/Landing.jsx
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isLoggedIn, removeToken } from '../utils/auth';
import { getTrendingFilms, getTopRatedFilms, getGenres } from '../api/films';
import api from '../api/api';
import Chatbot from '../components/Chatbot'; 

function Landing() {
  const navigate = useNavigate();

  const [recommended, setRecommended] = useState([]);
  const [trending, setTrending] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [genres, setGenres] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isLoggedIn()) {
      api.get('/recommended').then(res => setRecommended(res.data)).catch(() => { });
    }

    getTrendingFilms().then(res => setTrending(res.data)).catch(() => { });
    getTopRatedFilms().then(res => setTopRated(res.data)).catch(() => { });
    api.get('/reviews/recent').then(res => setRecentReviews(res.data)).catch(() => { });
    getGenres().then(res => setGenres(res.data)).catch(() => { });
  }, []);

  const handleLogout = () => {
    removeToken();
    navigate('/');
  };

  const handleSearch = () => {
    if (searchTerm.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const renderMovies = (movies) => (
    <div className="flex overflow-x-auto space-x-4 py-2">
      {movies.map(movie => (
        <div
          key={movie.id}
          className="min-w-[120px] cursor-pointer"
          onClick={() => navigate(`/movies/${movie.id}`)}
        >
          <img
            src={movie.poster_path || 'https://via.placeholder.com/120x180'}
            alt={movie.title}
            className="rounded-lg"
          />
          <p className="text-sm mt-1 text-gray-700 text-center">{movie.title}</p>
        </div>
      ))}
    </div>
  );

  const renderReviews = (reviews) => (
    <div className="space-y-3">
      {reviews.map(review => (
        <Link key={review.id} to={`/reviews/${review.id}`}>
          <div className="border p-2 rounded bg-gray-50 dark:bg-gray-800 cursor-pointer hover:bg-gray-100">
            <p className="text-gray-800 dark:text-gray-200">
              <strong>{review.user.name}:</strong> {review.content.slice(0, 100)}...
            </p>
          </div>
        </Link>
      ))}
    </div>
  );

  return (
    <div className="px-6 py-8 max-w-6xl mx-auto">
      {/* Header */}
      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Welcome to RedPill</h1>
        <p className="text-lg text-gray-600">Discover movies, connect with friends, and manage your watchlist.</p>
        <div className="mt-4">
          {isLoggedIn() ? (
            <>
              <Link to="/dashboard">
                <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded mr-2">Dashboard</button>
              </Link>
              <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded">Logout</button>
            </>
          ) : (
            <>
              <Link to="/register">
                <button className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded mr-2">Sign Up</button>
              </Link>
              <Link to="/login">
                <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded">Login</button>
              </Link>
            </>
          )}
        </div>

        {/* Search */}
        <div className="mt-6 flex justify-center">
          <input
            type="text"
            placeholder="Search movies..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="border rounded-l px-3 py-2 w-64"
          />
          <button
            onClick={handleSearch}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-r"
          >
            Search
          </button>
        </div>
      </header>

      {/* Call-to-Action */}
      {!isLoggedIn() && (
        <div className="bg-blue-100 text-center py-6 rounded my-6">
          <h3 className="text-lg font-semibold mb-2">Join RedPill Today!</h3>
          <Link to="/register">
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded">
              Sign Up Now
            </button>
          </Link>
        </div>
      )}

      {/* Recommended */}
      {isLoggedIn() && recommended.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Recommended for you</h2>
          {renderMovies(recommended)}
        </section>
      )}

      {/* Trending */}
      {trending.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Trending Movies</h2>
          {renderMovies(trending)}
        </section>
      )}

      {/* Top Rated */}
      {topRated.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Top Rated Movies</h2>
          {renderMovies(topRated)}
        </section>
      )}

      {/* Browse by Genre */}
      {genres.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Browse by Genre</h2>
          <div className="flex space-x-3 overflow-x-auto">
            {genres.map(genre => (
              <button
                key={genre.id}
                className="bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded"
                onClick={() => navigate(`/search?genre=${genre.id}`)}
              >
                {genre.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Recent Reviews */}
      {recentReviews.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Recent Public Reviews</h2>
          {renderReviews(recentReviews)}
        </section>
      )}

      {/* Footer */}
      <footer className="mt-12 border-t pt-6 text-center text-gray-600 text-sm space-x-4">
        <Link to="/about" className="hover:underline">About</Link>
        <Link to="/contact" className="hover:underline">Contact</Link>
        <Link to="/terms" className="hover:underline">Terms</Link>
        <Link to="/privacy" className="hover:underline">Privacy</Link>
        <p className="mt-2">&copy; {new Date().getFullYear()} RedPill. All rights reserved.</p>
      </footer>

      {/* Add Chatbot before the closing div */}
      <Chatbot />
    </div>
  );
}

export default Landing;
