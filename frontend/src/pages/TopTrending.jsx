import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getTrendingFilms } from "../api/films";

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
        {/* Trending badge */}
        <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
          #{index + 1}
        </div>
        <div className="absolute top-2 right-2 bg-black/70 text-white text-xs font-medium px-2 py-1 rounded-full backdrop-blur">
          🔥 Trending
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 mb-1">{movie.title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{yearOf(movie)}</p>
        <div className="flex items-center justify-between">
          <div className="text-xs text-yellow-600 dark:text-yellow-400 font-medium">
            ⭐ {ratingOf(movie)}
          </div>
          {movie.popularity && (
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {Math.round(movie.popularity)} views
            </div>
          )}
        </div>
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

export default function TopTrending() {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTrendingMovies = async () => {
      try {
        setLoading(true);
        const response = await getTrendingFilms();
        setMovies(response.data || []);
      } catch (err) {
        console.error('Error fetching trending movies:', err);
        setError('Failed to load trending movies');
      } finally {
        setLoading(false);
      }
    };

    fetchTrendingMovies();
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-white dark:bg-black dark:text-gray-200 pt-24">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Top Trending</h1>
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
            🔥 Top Trending Movies
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            The hottest movies everyone is talking about right now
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
            <div className="mb-4 text-gray-400 text-6xl">🔥</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Trending Movies Found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Something went wrong loading the trending movies. Please try again later.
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