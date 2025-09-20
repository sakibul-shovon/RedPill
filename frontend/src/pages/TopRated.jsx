import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getTopRatedFilms } from "../api/films";

const img = {
  poster: (path) => path ? `https://image.tmdb.org/t/p/w500${path}` : '/images/no-image-300x450.png',
};

const ratingOf = (m) => {
  const r = m?.rating ?? m?.vote_average;
  const n = parseFloat(r);
  return !isNaN(n) ? n.toFixed(1) : "N/A";
};

const yearOf = (m) => (m?.release_date ? m.release_date.slice(0, 4) : "—");

function MovieCard({ movie, onClick, index }) {
  const rating = ratingOf(movie);
  const numericRating = parseFloat(rating);
  
  // Rating color based on score
  const getRatingColor = (rating) => {
    if (rating >= 8.0) return "text-green-400";
    if (rating >= 7.0) return "text-yellow-400";
    return "text-orange-400";
  };

  return (
    <motion.button
      onClick={() => onClick?.(movie)}
      className="group text-left rounded-xl bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden relative"
      whileHover={{ y: -4, scale: 1.02 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div className="aspect-[2/3] overflow-hidden relative">
        <img
          src={img.poster(movie.poster_path)}
          alt={movie.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Ranking badge */}
        <div className="absolute top-3 left-3 bg-yellow-500 text-black text-xs font-bold px-2 py-1 rounded-md shadow-lg">
          #{index + 1}
        </div>
        {/* Quality indicator for high ratings */}
        {numericRating >= 8.0 && (
          <div className="absolute top-3 right-3 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-md shadow-lg">
            TOP
          </div>
        )}
        {/* Rating overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute bottom-3 left-3 right-3">
            <div className={`text-sm font-semibold mb-1 ${getRatingColor(numericRating)}`}>
              {rating}
            </div>
            <h3 className="text-white font-semibold text-sm line-clamp-2">{movie.title}</h3>
            <p className="text-gray-300 text-xs">{yearOf(movie)}</p>
            {movie.vote_count && (
              <p className="text-gray-400 text-xs mt-1">
                {movie.vote_count.toLocaleString()} votes
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 mb-2 text-sm">{movie.title}</h3>
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-600 dark:text-gray-400">{yearOf(movie)}</span>
          <div className={`flex items-center gap-1 font-bold ${getRatingColor(numericRating)}`}>
            <span>{rating}</span>
          </div>
        </div>
      </div>
    </motion.button>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-xl bg-white dark:bg-gray-900 shadow-md overflow-hidden animate-pulse">
      <div className="aspect-[2/3] bg-gray-200 dark:bg-gray-700"></div>
      <div className="p-4">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
      </div>
    </div>
  );
}

export default function TopRated() {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTopRatedMovies = async () => {
      try {
        setLoading(true);
        const response = await getTopRatedFilms();
        setMovies(response.data || []);
      } catch (err) {
        console.error('Error fetching top rated movies:', err);
        setError('Failed to load top rated movies');
      } finally {
        setLoading(false);
      }
    };

    fetchTopRatedMovies();
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-white dark:bg-black dark:text-gray-200 pt-24">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Top Rated Movies</h1>
            <p className="text-red-500">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Top Rated Movies
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            The highest-rated movies of all time, curated by our community and critics
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 md:gap-6">
            {Array.from({ length: 21 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : movies.length === 0 ? (
          <div className="text-center py-20">
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">No Top Rated Movies Found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
              Something went wrong loading the top rated movies. Please try again later.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-yellow-500 text-black font-semibold rounded-xl hover:bg-yellow-600 transition-colors shadow-lg"
            >
              Refresh Page
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 md:gap-6">
            {movies.map((movie, index) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                index={index}
                onClick={(m) => navigate(`/movies/${m.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}