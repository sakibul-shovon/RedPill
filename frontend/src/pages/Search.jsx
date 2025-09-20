import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { searchFilms, getSearchHistory, getGenres } from "../api/films";

// -----------------------------
// Helpers
// -----------------------------
function useQueryParam(name) {
  const params = new URLSearchParams(useLocation().search);
  return params.get(name) || "";
}

function posterOf(f) {
  return (
    f.poster_url ||
    f.posterPath ||
    (f.poster_path ? `https://image.tmdb.org/t/p/w300${f.poster_path}` : null) ||
    "/images/no-image-300x450.png"
  );
}

function yearOf(f) {
  const d = f.release_date || f.year;
  return d ? String(d).slice(0, 4) : "—";
}

function ratingOf(f) {
  const r = f.rating ?? f.vote_average;
  if (typeof r === "number") return r.toFixed(1);
  return null;
}

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 overflow-hidden animate-pulse">
      <div className="h-64 w-full bg-gray-200/10 dark:bg-white/6" />
      <div className="p-3 space-y-2">
        <div className="h-4 w-4/5 bg-gray-200/10 dark:bg-white/6 rounded" />
        <div className="h-3 w-2/5 bg-gray-200/10 dark:bg-white/6 rounded" />
      </div>
    </div>
  );
}

// -----------------------------
// Page
// -----------------------------
export default function Search() {
  const navigate = useNavigate();
  const location = useLocation();

  // Query & filters
  const query = useQueryParam("query");
  const genreParam = useQueryParam("genre");
  const yearFromParam = useQueryParam("year_from");
  const yearToParam = useQueryParam("year_to");
  const ratingFromParam = useQueryParam("rating_from");
  const ratingToParam = useQueryParam("rating_to");
  const sortByParam = useQueryParam("sort_by") || "popularity";

  // States
  const [input, setInput] = useState(query);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [genres, setGenres] = useState([]);

  const [genre, setGenre] = useState(genreParam);
  const [yearFrom, setYearFrom] = useState(yearFromParam);
  const [yearTo, setYearTo] = useState(yearToParam);
  const [ratingFrom, setRatingFrom] = useState(ratingFromParam);
  const [ratingTo, setRatingTo] = useState(ratingToParam);
  const [sortBy, setSortBy] = useState(sortByParam);

  // Sync input when URL changes externally
  useEffect(() => {
    setGenre(genreParam);
    setYearFrom(yearFromParam);
    setYearTo(yearToParam);
    setRatingFrom(ratingFromParam);
    setRatingTo(ratingToParam);
    setSortBy(sortByParam);
  }, [genreParam, yearFromParam, yearToParam, ratingFromParam, ratingToParam, sortByParam]);

  // Fetch genres
  useEffect(() => {
    getGenres().then((res) => setGenres(Array.isArray(res.data) ? res.data : []));
  }, []);

  // Fetch search results
  useEffect(() => {
    let active = true;

    // Construct params from filters and query
    const params = {};
    if (input.trim()) params.query = input.trim();
    if (genre) params.genre = genre;
    if (yearFrom) params.year_from = Number(yearFrom);
    if (yearTo) params.year_to = Number(yearTo);
    if (ratingFrom) params.rating_from = Number(ratingFrom);
    if (ratingTo) params.rating_to = Number(ratingTo);
    if (sortBy) params.sort_by = sortBy;

    // If nothing is selected, clear results
    if (Object.keys(params).length === 0) {
      setResults([]);
      return;
    }

    setLoading(true);

    searchFilms(params)
      .then((res) => {
        if (!active) return;
        setResults(Array.isArray(res.data.data) ? res.data.data : []);
      })
      .catch(() => {
        if (!active) return;
        setResults([]);
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [input, genre, yearFrom, yearTo, ratingFrom, ratingTo, sortBy]);


  // Fetch recent search history
  useEffect(() => {
    getSearchHistory()
      .then((res) => setHistory(Array.isArray(res.data) ? res.data : []))
      .catch(() => setHistory([]));
  }, []);

  const onSubmit = (e) => {
    e.preventDefault();
    const q = input.trim();
    const searchParams = new URLSearchParams();
    if (q) searchParams.set("query", q);
    if (genre) searchParams.set("genre", genre);
    if (yearFrom) searchParams.set("year_from", yearFrom);
    if (yearTo) searchParams.set("year_to", yearTo);
    if (ratingFrom) searchParams.set("rating_from", ratingFrom);
    if (ratingTo) searchParams.set("rating_to", ratingTo);
    if (sortBy) searchParams.set("sort_by", sortBy);
    navigate(`/search?${searchParams.toString()}`);
  };

  const onReset = () => {
    setInput("");
    setGenre("");
    setYearFrom("");
    setYearTo("");
    setRatingFrom("");
    setRatingTo("");
    setSortBy("popularity");
    navigate("/search"); // clears query params in URL
  };


  const showEmpty = !loading && results.length === 0 && (query || genre || yearFrom || yearTo || ratingFrom || ratingTo);

  const headerTitle = useMemo(() => {
    return query ? `Search Results for “${query}”` : "Search";
  }, [query]);

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-200">
      {/* Main content with top padding to account for global navbar */}
      <main className="max-w-7xl mx-auto px-6 py-8 pt-32">
        {/* Header with search bar */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mb-4">
            {headerTitle}
          </h1>

          <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
            {/* Search input */}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search movies, shows, people…"
              className="flex-1 min-w-[200px] h-12 rounded-xl bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 px-4 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-400/50"
            />

            {/* Genre */}
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="h-12 rounded-xl bg-gray-100/6 dark:bg-gray-900 border border-gray-200/5 dark:border-white/10 px-3 text-gray-900 dark:text-gray-100 appearance-none"
            >
              <option value="">All Genres</option>
              {genres.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>

            {/* Year filters */}
            <input
              type="number"
              placeholder="From"
              value={yearFrom}
              min="1900"
              max={new Date().getFullYear()}
              onChange={(e) => setYearFrom(e.target.value)}
              className="h-12 rounded-xl bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 px-3 w-24 text-gray-900 dark:text-gray-100"
            />
            <input
              type="number"
              placeholder="To"
              value={yearTo}
              min="1900"
              max={new Date().getFullYear()}
              onChange={(e) => setYearTo(e.target.value)}
              className="h-12 rounded-xl bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 px-3 w-24 text-gray-900 dark:text-gray-100"
            />

            {/* Rating filters */}
            <input
              type="number"
              placeholder="Min"
              value={ratingFrom}
              min="0"
              max="10"
              step="0.1"
              onChange={(e) => setRatingFrom(e.target.value)}
              className="h-12 rounded-xl bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 px-3 w-24 text-gray-900 dark:text-gray-100"
            />
            <input
              type="number"
              placeholder="Max"
              value={ratingTo}
              min="0"
              max="10"
              step="0.1"
              onChange={(e) => setRatingTo(e.target.value)}
              className="h-12 rounded-xl bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 px-3 w-24 text-gray-900 dark:text-gray-100"
            />

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-12 rounded-xl bg-gray-100/6 dark:bg-gray-800 border border-gray-200/5 dark:border-white/10 px-3 text-gray-900 dark:text-gray-100 appearance-none"
            >
              <option value="popularity">Popularity</option>
              <option value="rating">Rating</option>
              <option value="release_date">Release Date</option>
            </select>

            <div className="flex gap-2">
              <button
                type="submit"
                className="h-12 px-5 rounded-xl bg-fuchsia-500 text-white dark:bg-fuchsia-400 dark:text-black font-semibold shadow hover:bg-fuchsia-600 dark:hover:bg-fuchsia-300 transition"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={onReset}
                className="h-12 px-5 rounded-xl bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200 font-semibold shadow hover:bg-gray-300 dark:hover:bg-gray-600 transition"
              >
                Reset
              </button>
            </div>
          </form>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Results */}
        {!loading && results.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
            {results.map((film) => (
              <button
                key={film.id}
                onClick={() => navigate(`/movies/${film.id}`)}
                className="group text-left rounded-xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 overflow-hidden hover:border-gray-300/10 dark:hover:border-white/20 hover:bg-gray-100/20 dark:hover:bg-white/6 transition focus:outline-none focus:ring-2 focus:ring-fuchsia-400/50"
              >
                <div className="relative">
                  <img
                    src={posterOf(film)}
                    alt={film.title}
                    className="w-full h-64 object-cover"
                    loading="lazy"
                  />
                  {ratingOf(film) && (
                    <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[11px] bg-black/70 text-yellow-300">
                      ★ {ratingOf(film)}
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <h2 className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-1">
                    {film.title}
                  </h2>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{yearOf(film)}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Empty state */}
        {showEmpty && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="h-14 w-14 grid place-items-center rounded-2xl bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 mb-4">
              <svg viewBox="0 0 24 24" className="h-7 w-7 text-gray-500 dark:text-gray-300">
                <path
                  fill="currentColor"
                  d="M9.5 3A6.5 6.5 0 0 0 3 9.5C3 13.09 5.91 16 9.5 16c1.61 0 3.09-.59 4.22-1.57L20 20.72L21.28 19.5l-6.25-6.25A6.45 6.45 0 0 0 16 9.5A6.5 6.5 0 0 0 9.5 3m0 2A4.5 4.5 0 0 1 14 9.5A4.5 4.5 0 0 1 9.5 14A4.5 4.5 0 0 1 5 9.5A4.5 4.5 0 0 1 9.5 5Z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">No results found</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md mt-1">
              Try different keywords or adjust filters. Tap a recent search above to try again quickly.
            </p>
          </div>
        )}

        {/* No query & no history */}
        {!loading && !query && history.length === 0 && (
          <div className="text-center text-gray-600 dark:text-gray-400 py-20">
            Start by typing something in the search box above.
          </div>
        )}
      </main>
    </div>
  );
}
