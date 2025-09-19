import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { getWatchlist, getWatched, markAsWatched, markAsUnwatched } from "../api/watchlist";

function Pagination({ currentPage, totalPages, onPageChange }) {
  const pages = [];
  const maxVisiblePages = 5;
  
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
  
  if (endPage - startPage < maxVisiblePages - 1) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }
  
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }
  
  if (totalPages <= 1) return null;
  
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-2 xs:px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm"
      >
        Prev
      </button>
      
      {startPage > 1 && (
        <>
          <button
            onClick={() => onPageChange(1)}
            className="px-2 xs:px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm"
          >
            1
          </button>
          {startPage > 2 && <span className="text-gray-500">...</span>}
        </>
      )}
      
      {pages.map(page => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`px-2 xs:px-3 py-2 rounded-md transition-colors text-sm ${
            page === currentPage
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          {page}
        </button>
      ))}
      
      {endPage < totalPages && (
        <>
          {endPage < totalPages - 1 && <span className="text-gray-500">...</span>}
          <button
            onClick={() => onPageChange(totalPages)}
            className="px-2 xs:px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm"
          >
            {totalPages}
          </button>
        </>
      )}
      
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-2 xs:px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm"
      >
        Next
      </button>
    </div>
  );
}

function Poster({ src, alt }) {
  // Fallback to default image if src is missing/empty
  const defaultPoster = "/images/no-image-300x450.png";
  // If src is a relative path, you may want to prepend your backend URL if needed
  const posterSrc = src && src !== "N/A" ? src : defaultPoster;
  return (
    <div className="w-[92px] h-[138px] rounded-lg overflow-hidden bg-gray-200/10 dark:bg-black/60 border border-gray-200/5 dark:border-white/10 shrink-0">
      <img src={posterSrc} alt={alt} className="w-full h-full object-cover" />
    </div>
  );
}

function GridCard({ item, onToggleWatched, onToggleUnwatched }) {
  // Log the item to understand its structure
  console.log('GridCard item:', item);

  // Handle both direct properties or pivot properties
  const isWatched = item.pivot?.watched === 1 || item.pivot?.watched === true || item.watched === true;
  const itemId = item.id;
  const posterPath = item.poster_path || item.poster;
  const releaseDate = item.release_date || item.year;
  
  // Handle rating more carefully to avoid the toFixed error
  let rating = null;
  if (typeof item.vote_average === 'number') {
    rating = item.vote_average;
  } else if (typeof item.rating === 'number') {
    rating = item.rating;
  } else if (typeof item.vote_average === 'string' && !isNaN(parseFloat(item.vote_average))) {
    rating = parseFloat(item.vote_average);
  } else if (typeof item.rating === 'string' && !isNaN(parseFloat(item.rating))) {
    rating = parseFloat(item.rating);
  }
  
  console.log('Processed values:', { 
    isWatched, 
    posterPath, 
    releaseDate, 
    rating, 
    ratingType: typeof rating
  });
  
  // Determine proper poster URL
  let posterUrl = null;
  if (posterPath) {
    if (posterPath.startsWith('http')) {
      posterUrl = posterPath;
    } else if (posterPath) {
      posterUrl = `https://image.tmdb.org/t/p/w300${posterPath}`;
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden"
    >
      {/* Movie Poster */}
      <Link to={`/movies/${item.id}`} className="block relative">
        <div className="aspect-[2/3] bg-gray-100 dark:bg-gray-700">
          <img 
            src={posterUrl || "https://via.placeholder.com/300x450?text=No+Image"} 
            alt={item.title} 
            className="w-full h-full object-cover"
          />
        </div>
        {/* Rating Badge */}
        <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
          ★ {rating !== null ? rating.toFixed(1) : "N/A"}
        </div>
      </Link>

      {/* Movie Info */}
      <div className="p-4">
        <Link to={`/movies/${item.id}`} className="hover:underline">
          <h4 className="text-gray-900 dark:text-white font-semibold text-sm mb-1 line-clamp-2">
            {item.title}
          </h4>
        </Link>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
          {typeof releaseDate === 'string' && releaseDate?.substring(0, 4)}
        </p>

        {/* Genres */}
        {item.genres && item.genres.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {item.genres.slice(0, 2).map((g) => (
              <span
                key={g.id || g}
                className="inline-flex px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs"
              >
                {g.name || g}
              </span>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-2">
          {!isWatched && (
            <button
              className="w-full px-3 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-colors"
              onClick={() => {
                console.log("Mark as Watched button clicked for item:", item);
                console.log("Item ID:", itemId);
                onToggleWatched(itemId);
              }}
            >
              Mark as Watched
            </button>
          )}
          {isWatched && onToggleUnwatched && (
            <button
              className="w-full px-3 py-2 rounded-md bg-green-600 hover:bg-green-700 text-white font-medium text-sm transition-colors"
              onClick={() => {
                console.log("Mark as Unwatched button clicked for item:", item);
                console.log("Item ID:", itemId);
                onToggleUnwatched(itemId);
              }}
            >
              Mark as Unwatched
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// -----------------------------
// Page
// -----------------------------

function Watchlist() {
  const [watchlistItems, setWatchlistItems] = useState([]);
  const [watchedItems, setWatchedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination states
  const [watchlistPage, setWatchlistPage] = useState(1);
  const [watchedPage, setWatchedPage] = useState(1);
  const itemsPerPage = 10; // Adjust for responsive grid (2-5 columns)

  const fetchLists = async () => {
    setLoading(true);
    try {
      // Fetch both lists in parallel
      const [watchlistRes, watchedRes] = await Promise.all([
        getWatchlist(),
        getWatched()
      ]);

      // Process watchlist
      let processedWatchlist = [];
      if (watchlistRes.data?.data && Array.isArray(watchlistRes.data.data)) {
        processedWatchlist = watchlistRes.data.data;
      } else if (Array.isArray(watchlistRes.data)) {
        processedWatchlist = watchlistRes.data;
      } else if (watchlistRes.data?.watchlist) {
        processedWatchlist = watchlistRes.data.watchlist;
      } else if (typeof watchlistRes.data === 'object') {
        processedWatchlist = [watchlistRes.data];
      }

      // Process watched
      let processedWatched = [];
      if (watchedRes.data && Array.isArray(watchedRes.data)) {
        processedWatched = watchedRes.data;
      } else if (watchedRes.data?.data && Array.isArray(watchedRes.data.data)) {
        processedWatched = watchedRes.data.data;
      } else if (watchedRes.data?.watched) {
        processedWatched = watchedRes.data.watched;
      } else if (typeof watchedRes.data === 'object') {
        processedWatched = [watchedRes.data];
      }

      setWatchlistItems(processedWatchlist);
      setWatchedItems(processedWatched);
      setLoading(false);
      
      // Reset pagination when data changes
      setWatchlistPage(1);
      setWatchedPage(1);
    } catch (err) {
      console.error("Failed to load lists:", err);
      setError("Failed to load lists");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLists();
  }, []);

  // Pagination calculations
  const watchlistTotalPages = Math.ceil(watchlistItems.length / itemsPerPage);
  const watchedTotalPages = Math.ceil(watchedItems.length / itemsPerPage);
  
  // Get paginated data
  const paginatedWatchlist = watchlistItems.slice(
    (watchlistPage - 1) * itemsPerPage,
    watchlistPage * itemsPerPage
  );
  
  const paginatedWatched = watchedItems.slice(
    (watchedPage - 1) * itemsPerPage,
    watchedPage * itemsPerPage
  );

  // Handle page changes
  const handleWatchlistPageChange = (page) => {
    setWatchlistPage(page);
  };

  const handleWatchedPageChange = (page) => {
    setWatchedPage(page);
  };


  const handleMarkWatched = async (id) => {
    try {
      console.log("Marking as watched with id:", id, typeof id);
      if (!id) {
        console.error("Invalid ID passed to handleMarkWatched:", id);
        alert("Cannot mark as watched: Invalid film ID");
        return;
      }
      const filmId = typeof id === 'string' ? parseInt(id, 10) : id;
      const response = await markAsWatched(filmId);
      console.log("Mark as watched response:", response);
      fetchLists(); // This will reset pagination automatically
    } catch (e) {
      console.error("Failed to mark as watched:", e);
      alert("Failed to mark as watched: " + (e.message || JSON.stringify(e)));
    }
  };

  const handleMarkUnwatched = async (id) => {
    try {
      console.log("Marking as unwatched with id:", id, typeof id);
      if (!id) {
        console.error("Invalid ID passed to handleMarkUnwatched:", id);
        alert("Cannot mark as unwatched: Invalid film ID");
        return;
      }
      const filmId = typeof id === 'string' ? parseInt(id, 10) : id;
      const response = await markAsUnwatched(filmId);
      console.log("Mark as unwatched response:", response);
      fetchLists(); // This will reset pagination automatically
    } catch (e) {
      console.error("Failed to mark as unwatched:", e);
      alert("Failed to mark as unwatched: " + (e.message || JSON.stringify(e)));
    }
  };

  return (
    <div className="pt-20 min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl xs:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">Your Watchlist</h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm xs:text-base">Save titles to watch later and track your progress.</p>
          </div>
          <button 
            onClick={fetchLists}
            className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>
        
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading your watchlist...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="text-red-500 text-lg mb-4">{error}</div>
            <button 
              onClick={fetchLists}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <section className="mb-12">
              <h2 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">Watchlist ({watchlistItems.length} movies)</h2>
              {watchlistItems.length === 0 ? (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                  <p className="text-lg">No movies in your watchlist.</p>
                  <p className="text-sm mt-2">Start adding movies to your watchlist to see them here!</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    <AnimatePresence>
                      {paginatedWatchlist.map((item) => (
                        <GridCard
                          key={item.id}
                          item={item}
                          onToggleWatched={handleMarkWatched}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                  <Pagination
                    currentPage={watchlistPage}
                    totalPages={watchlistTotalPages}
                    onPageChange={handleWatchlistPageChange}
                  />
                </>
              )}
            </section>
            
            <section>
              <h2 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">Watched ({watchedItems.length} movies)</h2>
              {watchedItems.length === 0 ? (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                  <p className="text-lg">No watched movies yet.</p>
                  <p className="text-sm mt-2">Mark movies as watched to see them here!</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    <AnimatePresence>
                      {paginatedWatched.map((item) => (
                        <GridCard
                          key={item.id}
                          item={item}
                          onToggleWatched={() => {}}
                          onToggleUnwatched={handleMarkUnwatched}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                  <Pagination
                    currentPage={watchedPage}
                    totalPages={watchedTotalPages}
                    onPageChange={handleWatchedPageChange}
                  />
                </>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default Watchlist;