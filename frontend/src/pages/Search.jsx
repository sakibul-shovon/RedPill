import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { searchFilms, getSearchHistory } from "../api/films";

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
    <div className="rounded-xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 overflow-hidden">
      <div className="h-64 w-full bg-gray-200/10 dark:bg-white/6 animate-pulse" />
      <div className="p-3 space-y-2">
        <div className="h-4 w-4/5 bg-gray-200/10 dark:bg-white/6 rounded animate-pulse" />
        <div className="h-3 w-2/5 bg-gray-200/10 dark:bg-white/6 rounded animate-pulse" />
      </div>
    </div>
  );
}

// -----------------------------
// Page
// -----------------------------
export default function Search() {
  const navigate = useNavigate();
  const query = useQueryParam("query");
  const [input, setInput] = useState(query);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  // Keep input in sync when URL changes externally
  useEffect(() => setInput(query), [query]);

  // Fetch results when query changes
  useEffect(() => {
    let active = true;
    if (!query) {
      setResults([]);
      return;
    }
    setLoading(true);
    searchFilms(query)
      .then((res) => {
        if (!active) return;
        setResults(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (!active) return;
        setResults([]);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [query]);

  // Fetch recent search history (once)
  useEffect(() => {
    getSearchHistory()
      .then((res) => setHistory(Array.isArray(res.data) ? res.data : []))
      .catch(() => setHistory([]));
  }, []);

  // Submit handler updates URL (triggers effect)
  const onSubmit = (e) => {
    e.preventDefault();
    const q = input.trim();
    navigate(q ? `/search?query=${encodeURIComponent(q)}` : "/search");
  };

  const showEmpty = !loading && query && results.length === 0;

  const headerTitle = useMemo(() => {
    return query ? `Search Results for “${query}”` : "Search";
  }, [query]);

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-200">
      {/* Header with big search bar */}
      <header className="border-b border-gray-200/5 dark:border-white/10 bg-gradient-to-b from-gray-50/60 dark:from-black/60 to-transparent">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 text-gray-900 dark:text-white">
            {headerTitle}
          </h1>

          <form onSubmit={onSubmit} className="relative">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search movies, shows, people…"
              className="w-full h-12 rounded-xl bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 pl-12 pr-28 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:bg-gray-100/10 dark:focus:bg-white/6 focus:border-fuchsia-400/50 outline-none transition text-gray-900 dark:text-gray-100"
              aria-label="Search"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">
              <svg viewBox="0 0 24 24" className="h-5 w-5">
                <path
                  fill="currentColor"
                  d="M15.5 14h-.79l-.28-.27A6.5 6.5 0 1 0 14 15.5l.27.28v.79L20 22l2-2l-6.5-6.5M10 15a5 5 0 1 1 5-5a5 5 0 0 1-5 5"
                />
              </svg>
            </span>
            {input && (
              <button
                type="button"
                onClick={() => setInput("")}
                className="absolute right-24 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                aria-label="Clear search"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5">
                  <path
                    fill="currentColor"
                    d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12z"
                  />
                </svg>
              </button>
            )}
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-9 px-4 rounded-lg bg-gray-900 text-white dark:bg-white dark:text-black font-semibold"
            >
              Search
            </button>
          </form>

          {/* Recent searches (chips) */}
          {!query && history?.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Recent searches</p>
              <div className="flex flex-wrap gap-2">
                {history.map((h) => (
                  <button
                    key={h.id ?? h.query}
                    onClick={() =>
                      navigate(`/search?query=${encodeURIComponent(h.query)}`)
                    }
                    className="px-3 h-8 rounded-full bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 text-sm text-gray-800 dark:text-gray-100 hover:bg-gray-200/10 dark:hover:bg-white/6 transition"
                    title={`Search "${h.query}"`}
                  >
                    {h.query}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Body */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Loading state */}
        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Results */}
        {!loading && query && results.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
            {results.map((film) => (
              <button
                key={film.id}
                onClick={() => navigate(`/movies/${film.id}`)}
                className="group text-left rounded-xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 overflow-hidden hover:border-gray-300/10 dark:hover:border-white/20 hover:bg-gray-100/20 dark:hover:bg-white/6 transition focus:outline-none focus:ring-2 focus:ring-fuchsia-400/50"
                aria-label={`Open details for ${film.title}`}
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
              Try different keywords or check the spelling. You can also tap a recent
              search above to try again quickly.
            </p>
          </div>
        )}

        {/* When there is no query – just show history prompt */}
        {!loading && !query && history.length === 0 && (
          <div className="text-center text-gray-600 dark:text-gray-400 py-20">
            Start by typing something in the search box above.
          </div>
        )}
      </main>
    </div>
  );
}
