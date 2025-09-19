import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { getWatchlist, getWatched, markAsWatched, markAsUnwatched } from "../api/watchlist";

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
      posterUrl = `https://image.tmdb.org/t/p/w92${posterPath}`;
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="rounded-xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 p-3 hover:border-gray-300/10 dark:hover:border-white/20 hover:bg-gray-100/20 dark:hover:bg-white/6 transition"
    >
      <div className="flex items-start gap-3">
        <Link to={`/movies/${item.id}`} className="block">
          <Poster src={posterUrl} alt={item.title} />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <Link to={`/movies/${item.id}`} className="hover:underline">
              <h4 className="text-gray-900 dark:text-white font-semibold">{item.title}</h4>
            </Link>
            <span className="text-xs text-gray-400">
              {typeof releaseDate === 'string' && releaseDate?.substring(0, 4)}
            </span>
            <span className="text-xs text-yellow-300">★ {rating !== null ? rating.toFixed(1) : "N/A"}</span>
          </div>
          <div className="mt-1 flex flex-wrap gap-2 text-xs text-gray-500">
            {item.genres?.map((g) => (
              <span
                key={g.id || g}
                className="inline-flex px-2 py-0.5 rounded bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 text-gray-700 dark:text-gray-100"
              >
                {g.name || g}
              </span>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2">
            {!isWatched && (
              <button
                className="px-3 py-2 rounded-md bg-gray-900 text-white dark:bg-white dark:text-black font-semibold"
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
                className="px-3 py-2 rounded-md bg-green-600 text-white font-semibold"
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
    } catch (err) {
      console.error("Failed to load lists:", err);
      setError("Failed to load lists");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLists();
  }, []);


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
      fetchLists();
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
      fetchLists();
    } catch (e) {
      console.error("Failed to mark as unwatched:", e);
      alert("Failed to mark as unwatched: " + (e.message || JSON.stringify(e)));
    }
  };

  return (
    <div className="pt-20 min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-200">
      <div className="max-w-3xl mx-auto px-2 xs:px-4 sm:px-6 py-10">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl xs:text-3xl font-extrabold tracking-tight">Your Watchlist</h1>
            <p className="text-gray-400 text-xs xs:text-base">Save titles to watch later and track your progress.</p>
          </div>
          <button 
            onClick={fetchLists}
            className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>
        
        {loading ? (
          <div className="text-center py-10">Loading...</div>
        ) : error ? (
          <div className="text-center text-red-500 py-10">{error}</div>
        ) : (
          <>
            <section className="mb-10">
              <h2 className="text-xl font-bold mb-4">Watchlist</h2>
              {watchlistItems.length === 0 ? (
                <div className="text-gray-500">No movies in your watchlist.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <AnimatePresence>
                    {watchlistItems.map((item) => (
                      <GridCard
                        key={item.id}
                        item={item}
                        onToggleWatched={handleMarkWatched}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </section>
            
            <section>
              <h2 className="text-xl font-bold mb-4">Watched</h2>
              {watchedItems.length === 0 ? (
                <div className="text-gray-500">No watched movies yet.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <AnimatePresence>
                    {watchedItems.map((item) => (
                      <GridCard
                        key={item.id}
                        item={item}
                        onToggleWatched={() => {}}
                        onToggleUnwatched={handleMarkUnwatched}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default Watchlist;