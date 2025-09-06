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

  // Responsive, professional movie grid
  const renderMovies = (movies) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-8 px-4 md:px-12">
      {movies.map(movie => (
        <div
          key={movie.id}
          className="bg-gradient-to-br from-gray-100 via-white to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 rounded-xl p-4 flex flex-col items-center shadow-lg hover:shadow-2xl hover:scale-105 transition cursor-pointer border border-gray-300 dark:border-gray-800"
          onClick={() => navigate(`/movies/${movie.id}`)}
        >
          <div className="w-[120px] h-[180px] bg-gray-300 dark:bg-gray-800 rounded-lg flex items-center justify-center mb-3 overflow-hidden relative">
            <img
              src={
                movie.poster_path
                  ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                  : 'https://via.placeholder.com/120x180'
              }
              alt={movie.title}
              className="object-cover w-full h-full rounded-lg"
            />
            <div className="absolute inset-0 bg-white/10 dark:bg-black/10 rounded-lg pointer-events-none" />
          </div>
          <p className="text-gray-900 dark:text-white text-sm font-semibold text-center mt-1 line-clamp-2">{movie.title}</p>
          <div className="flex items-center justify-center gap-2 mt-1">
            <span className="text-green-500 dark:text-green-400 text-xs font-bold">{movie.rating || "N/A"}</span>
            <span className="text-gray-500 dark:text-gray-400 text-xs">{movie.release_date?.slice(0, 4)}</span>
          </div>
        </div>
      ))}
    </div>
  );

  const renderReviews = (reviews) => (
    <div className="space-y-3">
      {reviews.map(review => (
        <Link key={review.id} to={`/reviews/${review.id}`}>
          <div className="border border-gray-800 p-3 rounded bg-gray-900 cursor-pointer hover:bg-gray-800 transition">
            <p className="text-gray-200">
              <strong>{review.user.name}:</strong> {review.content.slice(0, 100)}...
            </p>
          </div>
        </Link>
      ))}
    </div>
  );

  return (
    <div className="bg-white dark:bg-[#181A20] min-h-screen pb-16">
      <div className="min-h-screen bg-white dark:bg-[#181A20] pb-16" style={{  }}>
        {/* Hero Section */}
        <section
          className="relative w-full h-[340px] flex items-center justify-center mb-8 overflow-hidden"
        >
          {/* Background image */}
          <img
            src="https://labuzamovies.com/wp-content/uploads/2016/04/her_trailer_large_verge_medium_landscape.jpg?w=493&h=268"
            alt="Her (2013) poster"
            className="absolute inset-0 w-full h-full object-cover z-0"
            style={{ filter: "brightness(0.7)" }} // No blur, less dark
          />
          {/* Overlay gradient for better text visibility */}
          <div className="absolute inset-0 bg-black/40 z-0" /> {/* Lower opacity */}
          {/* Heading content */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center px-4">
            <h1 className="text-white text-3xl md:text-4xl font-extrabold mb-3 drop-shadow-lg tracking-tight leading-tight">
              Your Movie Journey Starts Here
            </h1>
            <p className="text-pink-300 text-lg md:text-xl font-semibold mb-2 drop-shadow">
              Watch. Save. Share. Discover.
            </p>
            <p className="text-gray-200 text-base md:text-lg font-medium mb-4 drop-shadow">
              The social network for film lovers.
            </p>
            {!isLoggedIn() && (
              <Link to="/register">
                <button className="bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 hover:from-pink-600 hover:to-yellow-600 text-white font-bold px-8 py-3 rounded-full text-lg shadow-lg transition">
                  Get started — it’s free!
                </button>
              </Link>
            )}
          </div>
        </section>

        {/* Navigation Bar */}
        <nav className="flex justify-center items-center gap-8 mb-8">
          <Link to="/" className="text-gray-200 hover:text-white font-semibold">Home</Link>
          <Link to="/discover" className="text-gray-200 hover:text-white font-semibold">Discover</Link>
          <Link to="/social" className="text-gray-200 hover:text-white font-semibold">Social</Link>
          <Link to="/watchlist" className="text-gray-200 hover:text-white font-semibold">Watchlist</Link>
          {isLoggedIn() ? (
            <>
              <Link to="/dashboard" className="text-gray-200 hover:text-white font-semibold">Dashboard</Link>
              <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded">Login</Link>
            </>
          )}
        </nav>

        {/* Search Bar */}
        <div className="flex justify-center mb-10">
          <input
            type="text"
            placeholder="Search movies..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="bg-gray-800 text-white px-4 py-2 rounded-l w-64 border border-gray-700 focus:outline-none"
          />
          <button
            onClick={handleSearch}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-r"
          >
            Search
          </button>
        </div>

        {/* Recommended */}
        {isLoggedIn() && recommended.length > 0 && (
          <section className="mb-10">
            <div className="max-w-7xl mx-auto">
              <h2 className="text-gray-900 dark:text-white text-xl font-bold mb-6 px-4 md:px-0">Recommended for you</h2>
              {renderMovies(recommended)}
            </div>
          </section>
        )}

        {/* Trending */}
        {trending.length > 0 && (
          <section className="mb-10">
            <div className="max-w-7xl mx-auto">
              <h2 className="text-gray-900 dark:text-white text-xl font-bold mb-6 px-4 md:px-0">Trending Now</h2>
              {renderMovies(trending)}
            </div>
          </section>
        )}

        {/* Top Rated */}
        {topRated.length > 0 && (
          <section className="mb-10">
            <div className="max-w-7xl mx-auto">
              <h2 className="text-gray-900 dark:text-white text-xl font-bold mb-6 px-4 md:px-0">Top Rated</h2>
              {renderMovies(topRated)}
            </div>
          </section>
        )}

        {/* Browse by Genre */}
        {genres.length > 0 && (
          <section className="mb-10">
            <div className="max-w-7xl mx-auto">
              <h2 className="text-white text-xl font-bold mb-6 px-4 md:px-0">Browse by Genre</h2>
              <div className="flex space-x-3 overflow-x-auto">
                {genres.map(genre => (
                  <button
                    key={genre.id}
                    className="bg-gradient-to-br from-gray-200 via-white to-gray-300 dark:from-gray-800 dark:via-gray-700 dark:to-gray-900 text-gray-900 dark:text-gray-200 hover:bg-blue-600 hover:text-white px-4 py-2 rounded-full text-sm font-semibold shadow transition"
                    onClick={() => navigate(`/search?genre=${genre.id}`)}
                  >
                    {genre.name}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Recent Reviews */}
        {recentReviews.length > 0 && (
          <section className="mb-8">
            <h2 className="text-white text-xl font-bold mb-4">Recent Reviews</h2>
            {renderReviews(recentReviews)}
          </section>
        )}

        {/* Footer */}
        <footer className="mt-12 border-t border-gray-800 pt-6 text-center text-gray-500 text-sm space-x-4">
          <Link to="/about" className="hover:underline">About</Link>
          <Link to="/contact" className="hover:underline">Contact</Link>
          <Link to="/terms" className="hover:underline">Terms</Link>
          <Link to="/privacy" className="hover:underline">Privacy</Link>
          <p className="mt-2">&copy; {new Date().getFullYear()} RedPill. All rights reserved.</p>
        </footer>

        <Chatbot />
      </div>
    </div>
  );
}

export default Landing;
