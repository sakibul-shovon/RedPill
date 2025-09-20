import React, { useEffect, useMemo, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { isLoggedIn } from "../utils/auth";
import { getTrendingFilms, getTopRatedFilms, getGenres } from "../api/films";
import api from "../api/api";
import { motion } from "framer-motion";
import { getRecentReviews } from '../api/reviews';

const img = {
  poster: (path) =>
    path = `https://image.tmdb.org/t/p/w500${path}` ,

  backdrop: (path) =>
    path = `https://image.tmdb.org/t/p/original${path}` 
};


const ratingOf = (m) => {
  const r = m?.rating ?? m?.vote_average;
  const n = parseFloat(r);
  return !isNaN(n) ? n.toFixed(1) : "N/A";
};

const yearOf = (m) => (m?.release_date ? m.release_date.slice(0, 4) : "—");

function SectionHeader({ title, to }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-gray-900 dark:text-white text-lg md:text-xl font-semibold tracking-tight">{title}</h2>
      {to ? (
        <Link to={to} className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:underline">
          View All →
        </Link>
      ) : null}
    </div>
  );
}

function MovieCard({ movie, onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="text-left rounded-xl bg-gradient-to-b from-gray-100 to-transparent dark:from-black/40 border border-gray-200 dark:border-white/10 shadow overflow-hidden focus:outline-none focus:ring-2 focus:ring-yellow-400/70"
      aria-label={`${movie?.title ?? "Movie"} details`}
    >
      <div className="relative h-48 bg-gray-100 dark:bg-black/40">
        <img src={img.poster(movie.poster_path)} alt={movie.title} className="w-full h-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-white/40 dark:from-black/70 via-transparent to-transparent" />
        <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md text-[11px] font-medium bg-black/70 text-white">
          ⭐ {ratingOf(movie)}
        </div>
      </div>
      <div className="p-3">
        <p className="text-gray-900 dark:text-white text-sm font-semibold line-clamp-1">{movie.title}</p>
        <p className="text-gray-600 dark:text-gray-400 text-xs">{yearOf(movie)}</p>
      </div>
    </motion.button>
  );
}

function SkeletonCard() {
  return <div className="h-48 rounded-xl bg-gray-100/60 dark:bg-white/5 border border-gray-200 dark:border-white/10 animate-pulse" />;
}

function RowCarousel({ title, to, items = [], loading = false, onCardClick }) {
  const scrollerRef = useRef(null);
  const scrollBy = (dx) => scrollerRef.current?.scrollBy({ left: dx, behavior: "smooth" });

  return (
    <section className="mb-10">
      <SectionHeader title={title} to={to} />

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white dark:from-black to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white dark:from-black to-transparent" />

        <button
          onClick={() => scrollBy(-360)}
          className="absolute left-1 top-1/2 -translate-y-1/2 z-10 hidden md:flex h-9 w-9 items-center justify-center rounded-full bg-white/10 dark:bg-white/5 border border-gray-200 dark:border-white/20 backdrop-blur hover:bg-white/20"
          aria-label="Scroll left"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" className="text-gray-900 dark:text-white"><path fill="currentColor" d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" /></svg>
        </button>
        <button
          onClick={() => scrollBy(360)}
          className="absolute right-1 top-1/2 -translate-y-1/2 z-10 hidden md:flex h-9 w-9 items-center justify-center rounded-full bg-white/10 dark:bg-white/5 border border-gray-200 dark:border-white/20 backdrop-blur hover:bg-white/20"
          aria-label="Scroll right"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" className="text-gray-900 dark:text-white"><path fill="currentColor" d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z" /></svg>
        </button>

        <div
          ref={scrollerRef}
          className="no-scrollbar relative z-0 flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pr-2"
        >
          {loading
            ? Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="min-w-[160px] max-w-[160px] snap-start"><SkeletonCard /></div>
            ))
            : items.map((m) => (
              <div key={m.id} className="min-w-[160px] max-w-[160px] snap-start">
                <MovieCard movie={m} onClick={() => onCardClick?.(m)} />
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}

function GenrePill({ genre, onClick }) {
  return (
    <button
      onClick={onClick}
      className="px-4 py-1.5 rounded-full bg-gray-100/60 dark:bg-white/5 hover:bg-yellow-400/20 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 text-sm font-medium transition"
    >
      {genre.name}
    </button>
  );
}

export default function Landing() {
  const navigate = useNavigate();

  const [recommended, setRecommended] = useState([]);
  const [trending, setTrending] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [genres, setGenres] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);

  const [loading, setLoading] = useState({ trending: true, topRated: true, recommended: true, genres: true });
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const calls = [
          getTrendingFilms().then((r) => setTrending(r.data || [])).finally(() => setLoading((s) => ({ ...s, trending: false }))),
          getTopRatedFilms().then((r) => setTopRated(r.data || [])).finally(() => setLoading((s) => ({ ...s, topRated: false }))),
          getGenres().then((r) => setGenres(r.data || [])).finally(() => setLoading((s) => ({ ...s, genres: false }))),
        ];
        if (isLoggedIn()) {
          calls.push(
            api
              .get("/recommended")
              .then((r) => setRecommended(r.data || []))
              .finally(() => setLoading((s) => ({ ...s, recommended: false })))
          );
        } else {
          setLoading((s) => ({ ...s, recommended: false }));
        }
        await Promise.allSettled(calls);
      } catch (e) {
        // errors swallowed per-call
      }
    })();
  }, []);

  useEffect(() => {
    getRecentReviews()
      .then(res => {
        // If using axios, res.data; if using our wrapper, just res
        const reviews = Array.isArray(res.data) ? res.data : res;
        setRecentReviews(reviews.slice(0, 6));
      })
      .catch(() => setRecentReviews([]))
      .finally(() => setLoadingReviews(false));
  }, []);

  // Carousel state for featured movies
  const [carouselIdx, setCarouselIdx] = useState(0);
  const featuredMovies = useMemo(() => {
    if (trending && trending.length > 0) {
      return trending.slice(0, 4).map((m) => ({
        title: m.title,
        overview: m.overview,
        year: yearOf(m),
        genres: m.genre_names || [],
        id: m.id,
        backdrop: img.backdrop(m.backdrop_path),
      }));
    }
    // fallback movies
    return [
      {
        title: "Her",
        overview:
          "A sensitive and soulful man earns a living by writing personal letters for other people. Left heartbroken, Theodore develops an unlikely relationship with a newly purchased operating system.",
        year: 2013,
        genres: ["Drama", "Romance", "Sci-Fi"],
        id: 152601,
        backdrop: img.backdrop(null),
      },
    ];
  }, [trending]);

  // Auto-advance carousel every 5s
  useEffect(() => {
    if (featuredMovies.length <= 1) return;
    const interval = setInterval(() => {
      setCarouselIdx((idx) => (idx + 1) % featuredMovies.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [featuredMovies.length]);

  const featured = featuredMovies[carouselIdx] || featuredMovies[0];

  const handleSearch = () => {
    if (searchTerm.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-200">
      {/* HERO */}

      <section className="relative w-full h-[380px] xs:h-[420px] sm:h-[460px] md:h-[520px] overflow-hidden">
        <img src={featured.backdrop} alt={featured.title} className="absolute inset-0 w-full h-full object-cover transition-all duration-700" style={{ filter: "brightness(0.6)" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-white/0 dark:from-black/10 via-black/50 to-black/80" />

        {/* Carousel controls */}
        {featuredMovies.length > 1 && (
          <>
            <button
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-black/40 hover:bg-black/70 text-white rounded-full p-2"
              onClick={() => setCarouselIdx((idx) => (idx - 1 + featuredMovies.length) % featuredMovies.length)}
              aria-label="Previous featured movie"
            >
              <FaChevronLeft size={22} />
            </button>
            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-black/40 hover:bg-black/70 text-white rounded-full p-2"
              onClick={() => setCarouselIdx((idx) => (idx + 1) % featuredMovies.length)}
              aria-label="Next featured movie"
            >
              <FaChevronRight size={22} />
            </button>
            {/* Dots */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
              {featuredMovies.map((m, i) => (
                <button
                  key={m.id}
                  className={`h-2 w-2 rounded-full ${i === carouselIdx ? 'bg-yellow-400' : 'bg-white/40'} border border-white/20`}
                  onClick={() => setCarouselIdx(i)}
                  aria-label={`Go to featured movie ${i+1}`}
                />
              ))}
            </div>
          </>
        )}

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative z-10 w-full max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 h-full flex flex-col justify-center">
          <div className="max-w-2xl">
            <span className="inline-block text-[10px] xs:text-xs font-semibold uppercase tracking-wider text-white bg-black/40 border border-white/20 px-2 py-1 rounded mb-2">
              Featured This Week
            </span>

            <h1 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight">{featured.title}</h1>

            <p className="text-white/80 mt-2 text-xs xs:text-sm sm:text-base">{featured.year} {featured.genres?.length ? <>• {featured.genres.join(", ")}</> : null}</p>

            <p className="text-white/80 mt-3 leading-relaxed line-clamp-4 text-sm xs:text-base">{featured.overview}</p>

            <div className="mt-5 flex flex-wrap gap-3 items-center">
              <Link to={`/movies/${featured.id}`} className="px-4 xs:px-5 py-2 rounded-md bg-yellow-400 text-black font-semibold shadow hover:bg-yellow-300 text-sm xs:text-base">View Details</Link>
              <Link to="/discover" className="px-3 xs:px-4 py-2 rounded-md bg-white/10 border border-gray-200 dark:border-white/20 text-white dark:text-white hover:bg-white/15 text-sm xs:text-base">Discover More</Link>
            </div>
          </div>
        </motion.div>

        {/* Search dock */}
        <div className="absolute bottom-3 xs:bottom-6 left-1/2 -translate-x-1/2 w-full max-w-2xl px-2 xs:px-4 sm:px-6 z-20">
          <div className="flex items-center bg-white/70 dark:bg-black/70 backdrop-blur border border-gray-200 dark:border-white/15 rounded-lg overflow-hidden shadow-lg">
            <input
              type="text"
              placeholder="Search movies, actors, genres…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1 bg-transparent placeholder:text-gray-500 text-gray-900 dark:text-white px-4 py-3 focus:outline-none"
              aria-label="Search movies"
            />
            <button onClick={handleSearch} className="px-4 md:px-5 py-3 bg-yellow-400 hover:bg-yellow-300 text-black font-semibold">Search</button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-2 xs:px-4 sm:px-6 pt-8 pb-16">
        {isLoggedIn() && recommended.length > 0 && (
          <RowCarousel
            title="Recommended for you"
            to="/search?recommended=1"
            items={recommended}
            loading={loading.recommended}
            onCardClick={(m) => navigate(`/movies/${m.id}`)}
          />
        )}

        <RowCarousel
          title="Trending Now"
          to="/search?sort_by=popularity"
          items={trending}
          loading={loading.trending}
          onCardClick={(m) => navigate(`/movies/${m.id}`)}
        />

        <RowCarousel
          title="Top Rated"
          to="/search?sort_by=rating"
          items={topRated}
          loading={loading.topRated}
          onCardClick={(m) => navigate(`/movies/${m.id}`)}
        />

        {genres.length > 0 && (
          <section className="mb-10">
            <SectionHeader title="Browse by Genre" />

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-5">
              {genres.map((g) => (
                <button
                  key={g.id}
                  onClick={() => navigate(`/search?genre=${g.id}`)}
                  className="group text-center rounded-xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 p-4 hover:border-gray-300/10 dark:hover:border-white/20 hover:bg-gray-100/20 dark:hover:bg-white/10 transition focus:outline-none focus:ring-2 focus:ring-fuchsia-400/50"
                >
                  <p className="text-gray-900 dark:text-white font-semibold line-clamp-2">{g.name}</p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Recent Reviews Section */}
        <section className="mb-10">
          <SectionHeader title="Recent Reviews" />
          {loadingReviews ? (
            <div className="text-center py-6 text-gray-400">Loading reviews...</div>
          ) : recentReviews.length === 0 ? (
            <div className="text-center py-6 text-gray-400">No recent reviews found.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentReviews.map((review) => (
                <div key={review.id}>
                  <button
                    onClick={() => navigate(`/reviews/${review.id}`)}
                    className="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white/60 dark:bg-gray-800/40 hover:bg-white/80 dark:hover:bg-gray-800/60 hover:border-gray-300 dark:hover:border-white/20 p-4 text-left transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-yellow-400/70"
                  >
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-semibold text-gray-900 dark:text-white">{review.user?.username || 'User'}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{new Date(review.created_at).toLocaleDateString()}</span>
                      <span className="ml-auto text-xs text-gray-500 dark:text-gray-400">{review.film?.title && `on ${review.film.title}`}</span>
                    </div>
                    <div className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">{review.content || <i>No content</i>}</div>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
