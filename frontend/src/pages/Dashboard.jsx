import React, { useMemo, useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getTrendingFilms } from "../api/films";
import api from "../api/api";
import { isLoggedIn } from "../utils/auth";

// =============================
// Dashboard (dark/light-ready)
// =============================

const FRIEND_ACTIVITY = [
  { id: "a1", user: "Alex", action: "rated", movie: "Her", rating: 5, ago: "2 hours ago" },
  { id: "a2", user: "Sarah", action: "reviewed", movie: "Oppenheimer", rating: 4.5, ago: "2 hours ago" },
  { id: "a3", user: "Mike", action: "added to watchlist", movie: "The Batman", ago: "2 hours ago" },
];

const USER_STATS = { moviesWatched: 247, reviewsWritten: 89, watchlistItems: 23, following: 156 };
const WEEKLY_GOAL = { weeklyTarget: 5, watchedThisWeek: 3 };

const poster = (m) => {
  if (!m) return "/images/no-image-300x450.png";
  if (m.poster) return m.poster;
  if (m.poster_path) return `https://image.tmdb.org/t/p/w500${m.poster_path}`;
  return "/images/no-image-300x450.png";
};
const backdrop = (m) => {
  if (!m) return "/images/no-image-300x450.png";
  if (m.backdrop) return m.backdrop;
  if (m.backdrop_path) return `https://image.tmdb.org/t/p/original${m.backdrop_path}`;
  return "/images/no-image-300x450.png";
};
const rating = (n) => (typeof n === "number" ? n.toFixed(1) : "N/A");

// ---- tiny components (dark/light-aware) ----
const Section = ({ title, to, children }) => (
  <section className="mt-8">
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-gray-900 dark:text-white text-xl font-semibold">{title}</h2>
      
    </div>
    {children}
  </section>
);

const Card = ({ m, onClick }) => (
  <motion.button
    type="button"
    onClick={onClick}
    whileHover={{ y: -4, scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    className="min-w-[180px] max-w-[180px] text-left rounded-xl bg-gradient-to-b from-gray-100 to-transparent dark:from-black/40 border border-gray-200 dark:border-white/10 overflow-hidden"
  >
    <div className="relative h-56 bg-gray-100 dark:bg-black/40">
      <img src={poster(m)} alt={m.title} className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md text-[11px] font-medium bg-black/70 text-white">
        ⭐ {rating(m.rating ?? m.vote_average)}
      </div>
    </div>
    <div className="p-3">
      <p className="text-gray-900 dark:text-white text-sm font-semibold line-clamp-1">{m.title}</p>
      <p className="text-gray-600 dark:text-gray-400 text-xs">{m.year}</p>
    </div>
  </motion.button>
);

const Carousel = ({ items, onCardClick }) => {
  const ref = useRef(null);
  const scroll = (dx) => ref.current?.scrollBy({ left: dx, behavior: "smooth" });
  return (
    <div className="relative">
      <button
        onClick={() => scroll(-360)}
        className="absolute left-1 top-1/2 -translate-y-1/2 z-10 hidden md:flex h-9 w-9 items-center justify-center rounded-full bg-white/10 dark:bg-white/5 border border-gray-200 dark:border-white/20 backdrop-blur hover:bg-white/20"
        aria-label="Scroll left"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" className="text-gray-900 dark:text-white">
          <path fill="currentColor" d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
        </svg>
      </button>
      <button
        onClick={() => scroll(360)}
        className="absolute right-1 top-1/2 -translate-y-1/2 z-10 hidden md:flex h-9 w-9 items-center justify-center rounded-full bg-white/10 dark:bg-white/5 border border-gray-200 dark:border-white/20 backdrop-blur hover:bg-white/20"
        aria-label="Scroll right"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" className="text-gray-900 dark:text-white">
          <path fill="currentColor" d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z" />
        </svg>
      </button>

      <div ref={ref} className="no-scrollbar flex gap-4 overflow-x-auto pr-2">
        {items.map((m) => (
          <Card key={m.id} m={m} onClick={() => onCardClick?.(m)} />
        ))}
      </div>
    </div>
  );
};

const StatRow = ({ label, value }) => (
  <div className="flex items-center justify-between py-3">
    <div className="text-gray-600 dark:text-gray-300">{label}</div>
    <div className="text-gray-900 dark:text-white font-semibold">{value}</div>
  </div>
);

// ---- main component ----
export default function Dashboard() {
  const navigate = useNavigate();

  const [recommended, setRecommended] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState({ trending: true, recommended: true });

  useEffect(() => {
    (async () => {
      try {
        setLoading((s) => ({ ...s, trending: true }));
        await getTrendingFilms()
          .then((r) => setTrending(r.data || []))
          .finally(() => setLoading((s) => ({ ...s, trending: false })));

        if (isLoggedIn()) {
          setLoading((s) => ({ ...s, recommended: true }));
          await api
            .get("/recommended")
            .then((r) => setRecommended(r.data || []))
            .finally(() => setLoading((s) => ({ ...s, recommended: false })));
        } else {
          setLoading((s) => ({ ...s, recommended: false }));
        }
      } catch (e) {
        setLoading({ trending: false, recommended: false });
      }
    })();
  }, []);

  const hero = useMemo(() => {
    const h =
      (recommended && recommended.length ? recommended[0] : null) ||
      (trending && trending.length ? trending[0] : null);
    return (
      h || {
        id: 0,
        title: "Featured",
        year: "—",
        backdrop: "/images/no-image-300x450.png",
        overview: "",
      }
    );
  }, [recommended, trending]);

  const progress = Math.min(100, Math.round((WEEKLY_GOAL.watchedThisWeek / WEEKLY_GOAL.weeklyTarget) * 100));

  return (
  <div className="min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-200 px-2 xs:px-4">
      {/* Hero */}
  <section className="relative w-full h-[320px] xs:h-[380px] sm:h-[420px] md:h-[460px] overflow-hidden">
        <img
          src={backdrop(hero)}
          alt={hero.title}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: "brightness(0.6)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/5 dark:from-black/20 via-black/50 to-black/80" />

        <motion.div
          className="relative z-10 max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 h-full flex flex-col justify-center"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="max-w-2xl">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-gray-900 dark:text-white bg-gray-100/10 dark:bg-white/5 border border-gray-200 dark:border-white/20 px-2 py-1 rounded mb-2">
              Featured This Week
            </span>

            <h1 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              {hero.title}
            </h1>

            <p className="text-gray-700 dark:text-gray-300 mt-2">{hero.year}</p>
            {hero.overview ? <p className="text-gray-700 dark:text-gray-300 mt-4 leading-relaxed">{hero.overview}</p> : null}

            <div className="mt-5 flex flex-wrap gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {}}
                className="bg-gray-100 dark:bg-white text-gray-900 dark:text-black font-semibold px-4 py-2 rounded-md shadow border border-gray-200 dark:border-white/90"
              >
                Add to Watchlist
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(`/movies/${hero.id}`)}
                className="bg-gray-100/10 hover:bg-gray-100/15 border border-gray-200 dark:border-white/20 text-gray-900 dark:text-white font-semibold px-4 py-2 rounded-md"
              >
                View Details
              </motion.button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Body */}
  <div className="max-w-7xl mx-auto px-2 xs:px-4 sm:px-6 pt-6 pb-16">
        {/* Search bar */}
        <div className="mb-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
            }}
            className="max-w-md"
          >
            <div className="relative">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies, shows…"
                className="w-full h-12 rounded-lg bg-gray-100/6 dark:bg-white/5 border border-gray-200 dark:border-white/10 px-4 pr-28 text-gray-900 dark:text-gray-100"
              />
              <button
                type="submit"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-10 px-4 rounded-lg bg-gray-900 text-white dark:bg-white dark:text-black font-semibold border border-gray-800 dark:border-white/90"
              >
                Search
              </button>
            </div>
          </form>
        </div>
        {isLoggedIn() && (
          <Section title="Recommended For You">
            <Carousel items={recommended} onCardClick={(m) => navigate(`/movies/${m.id}`)} />
          </Section>
        )}

        <Section title="Trending Now" to="/trending">
          <Carousel items={trending} onCardClick={(m) => navigate(`/movies/${m.id}`)} />
        </Section>

        <section className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2 rounded-2xl bg-gray-100/6 dark:bg-white/5 border border-gray-200 dark:border-white/10 p-5"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Friend Activity</h3>
            <div className="mt-4 space-y-3">
              {FRIEND_ACTIVITY.map((a) => (
                <div
                  key={a.id}
                  className="flex items-start gap-3 p-3 rounded-xl bg-white/5 dark:bg-black/50 border border-gray-200 dark:border-white/10"
                >
                  <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-white/10 flex items-center justify-center text-sm font-semibold text-gray-900 dark:text-white">
                    {a.user[0]}
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-900 dark:text-white text-sm">
                      <strong>{a.user}</strong>{" "}
                      <span className="text-gray-600 dark:text-gray-400">
                        {a.action} <em className="text-gray-800 dark:text-gray-300">{a.movie}</em>
                      </span>
                      {a.rating ? (
                        <span className="ml-2 text-[11px] px-1.5 py-0.5 rounded bg-yellow-50/20 dark:bg-yellow-400/10 text-yellow-600 dark:text-yellow-300">
                          ⭐ {a.rating}
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{a.ago}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Link
                to="/activity"
                className="block text-center text-sm text-gray-700 dark:text-gray-200 hover:underline border border-gray-200 dark:border-white/10 rounded-xl py-2 bg-gray-100/6 dark:bg-white/5"
              >
                View All Activity
              </Link>
            </div>
          </motion.div>

          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="rounded-2xl bg-gray-100/6 dark:bg-white/5 border border-gray-200 dark:border-white/10 p-5"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Your Stats</h3>
              <div className="mt-4 divide-y divide-gray-200/10">
                <StatRow label="Movies Watched" value={USER_STATS.moviesWatched} />
                <StatRow label="Reviews Written" value={USER_STATS.reviewsWritten} />
                <StatRow label="Watchlist Items" value={USER_STATS.watchlistItems} />
                <StatRow label="Following" value={USER_STATS.following} />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="rounded-2xl bg-gray-100/6 dark:bg-white/5 border border-gray-200 dark:border-white/10 p-5"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">This Week's Goal</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                Movies to watch: {WEEKLY_GOAL.watchedThisWeek}/{WEEKLY_GOAL.weeklyTarget}
              </p>
              <div className="mt-3 h-3 rounded-full bg-gray-200/10 dark:bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full bg-gray-900 dark:bg-white"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8 }}
                />
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </div>
  );
}

/* Optional CSS:
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
*/
