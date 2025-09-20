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
    if (rating >= 8.0) return "text-green-600 dark:text-green-400";
    if (rating >= 7.0) return "text-yellow-600 dark:text-yellow-400";
    return "text-orange-600 dark:text-orange-400";
  };

  return (
    <motion.button
      onClick={() => onClick?.(movie)}
      className="group text-left rounded-xl border border-gray-200/50 dark:border-white/10 bg-white/60 dark:bg-gray-800/40 hover:bg-white/80 dark:hover:bg-gray-800/60 hover:border-gray-300 dark:hover:border-white/20 hover:shadow-lg transition-all duration-200 overflow-hidden relative"
      whileHover={{ y: -2 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <div className="aspect-[2/3] overflow-hidden rounded-t-xl relative">
        <img
          src={img.poster(movie.poster_path)}
          alt={movie.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {/* Ranking badge */}
        <div className="absolute top-2 left-2 bg-yellow-500 text-black text-xs font-bold px-2 py-1 rounded-full">
          #{index + 1}
        </div>
        {/* Rating badge */}
        <div className="absolute top-2 right-2 bg-black/70 text-white text-xs font-medium px-2 py-1 rounded-full backdrop-blur">
          ⭐ {rating}
        </div>
        {/* Quality indicator for high ratings */}
        {numericRating >= 8.0 && (
          <div className="absolute bottom-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            🏆 CLASSIC
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 mb-1">{movie.title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{yearOf(movie)}</p>
        <div className="flex items-center justify-between">
          <div className={`text-sm font-bold ${getRatingColor(numericRating)}`}>
            ⭐ {rating}
          </div>
          {movie.vote_count && (
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {movie.vote_count.toLocaleString()} votes
            </div>
          )}
        </div>
        {/* Genre display if available */}
        {movie.genre_names && movie.genre_names.length > 0 && (
          <div className="mt-2">
            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
              {movie.genre_names[0]}
            </span>
          </div>
        )}
      </div>
    </motion.button>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-white/10 bg-white/60 dark:bg-gray-800/40 overflow-hidden animate-pulse">
      <div className="aspect-[2/3] bg-gray-200 dark:bg-gray-700"></div>
      <div className="p-4">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mb-2"></div>
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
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
    <div className="min-h-screen bg-white dark:bg-black dark:text-gray-200 pt-24">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
            🏆 Top Rated Movies
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            The highest-rated movies of all time, curated by our community and critics
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {Array.from({ length: 18 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : movies.length === 0 ? (
          <div className="text-center py-16">
            <div className="mb-4 text-gray-400 text-6xl">🏆</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Top Rated Movies Found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Something went wrong loading the top rated movies. Please try again later.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-yellow-500 text-black font-semibold rounded-lg hover:bg-yellow-600 transition-colors"
            >
              Refresh Page
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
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