import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// -----------------------------
// Hardcoded seed data (replace later with API data)
// -----------------------------
const WATCHLIST = [
  {
    id: 1,
    type: "movie",
    title: "The Grand Budapest Hotel",
    year: 2014,
    rating: 8.1,
    genres: ["Comedy", "Drama"],
    poster: "/images/no-image-300x450.png",
    addedAt: "2025-09-08",
    progress: 0, // 0-100 for continue watching
    watched: false,
  },
  {
    id: 2,
    type: "movie",
    title: "Arrival",
    year: 2016,
    rating: 7.9,
    genres: ["Sci-Fi", "Drama"],
    poster: "/images/no-image-300x450.png",
    addedAt: "2025-09-09",
    progress: 35,
    watched: false,
  },
  {
    id: 3,
    type: "movie",
    title: "Inside Llewyn Davis",
    year: 2013,
    rating: 7.4,
    genres: ["Music", "Drama"],
    poster: "/images/no-image-300x450.png",
    addedAt: "2025-09-10",
    progress: 0,
    watched: false,
  },
  {
    id: 4,
    type: "movie",
    title: "Moonlight",
    year: 2016,
    rating: 7.4,
    genres: ["Drama"],
    poster: "/images/no-image-300x450.png",
    addedAt: "2025-09-10",
    progress: 62,
    watched: false,
  },
  {
    id: 5,
    type: "tv",
    title: "Chernobyl",
    year: 2019,
    rating: 9.0,
    genres: ["Drama", "History"],
    poster: "/images/no-image-300x450.png",
    addedAt: "2025-09-05",
    progress: 0,
    watched: true,
  },
];

// -----------------------------
// Small UI helpers
// -----------------------------
const Chip = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`h-9 px-3 rounded-full border transition ${
      active
        ? "border-gray-300 bg-gray-100/10 text-gray-900 dark:border-white/20 dark:bg-white/5 dark:text-white"
        : "border-white/10 text-gray-500 dark:text-gray-300 hover:bg-white/5 dark:hover:bg-white/6"
    }`}
  >
    {children}
  </button>
);

function RowScroller({ children }) {
  return (
    <div className="relative">
      <div className="no-scrollbar flex gap-4 overflow-x-auto pr-1">{children}</div>
    </div>
  );
}

function Poster({ src, alt }) {
  return (
    <div className="w-[92px] h-[138px] rounded-lg overflow-hidden bg-gray-200/10 dark:bg-black/60 border border-gray-200/5 dark:border-white/10 shrink-0">
      <img src={src} alt={alt} className="w-full h-full object-cover" />
    </div>
  );
}

function GridCard({ item, onRemove, onToggleWatched }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
  className="rounded-xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 p-3 hover:border-gray-300/10 dark:hover:border-white/20 hover:bg-gray-100/20 dark:hover:bg-white/6 transition"
    >
      <div className="flex items-start gap-3">
        <Poster src={item.poster} alt={item.title} />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="text-gray-900 dark:text-white font-semibold">{item.title}</h4>
            <span className="text-xs text-gray-400">{item.year}</span>
            <span className="text-xs text-yellow-300">★ {item.rating.toFixed(1)}</span>
          </div>

          <div className="mt-1 flex flex-wrap gap-2 text-xs text-gray-500">
            {item.genres.map((g) => (
              <span
                key={g}
                className="inline-flex px-2 py-0.5 rounded bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 text-gray-700 dark:text-gray-100"
              >
                {g}
              </span>
            ))}
          </div>

          {item.progress > 0 && item.progress < 100 && (
            <div className="mt-3">
              <div className="h-2 rounded bg-gray-200/10 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-fuchsia-400"
                  style={{ width: `${item.progress}%` }}
                />
              </div>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                Continue watching • {item.progress}%
              </p>
            </div>
          )}

          <div className="mt-3 flex items-center gap-2">
            <button
              className="px-3 py-2 rounded-md bg-gray-900 text-white dark:bg-white dark:text-black font-semibold"
              onClick={() => onToggleWatched(item.id)}
            >
              {item.watched ? "Mark Unwatched" : "Mark Watched"}
            </button>
            <button
              className="px-3 py-2 rounded-md bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 text-gray-900 dark:text-white"
            >
              View Details
            </button>
            <button
              className="ml-auto px-2 py-2 rounded-md bg-red-500/15 text-red-300 border border-red-500/20"
              onClick={() => onRemove(item.id)}
              title="Remove from Watchlist"
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ListRow({ item, onRemove, onToggleWatched }) {
  return (
    <motion.tr
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    className="border-b border-gray-200/5 dark:border-white/10"
    >
      <td className="py-3">
        <div className="flex items-center gap-3">
          <Poster src={item.poster} alt={item.title} />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-gray-900 dark:text-white font-semibold">{item.title}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">{item.year}</span>
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{item.genres.join(" • ")}</div>
          </div>
        </div>
      </td>
      <td className="text-yellow-300 text-sm">★ {item.rating.toFixed(1)}</td>
      <td className="text-gray-600 dark:text-gray-300 capitalize">{item.type}</td>
      <td className="text-gray-500 dark:text-gray-400">{item.addedAt}</td>
      <td className="text-right">
        <div className="inline-flex items-center gap-2">
          <button
            className="px-2 py-1.5 rounded bg-white text-black text-sm font-semibold"
            onClick={() => onToggleWatched(item.id)}
          >
            {item.watched ? "Unwatch" : "Watch"}
          </button>
          <button
            className="px-2 py-1.5 rounded bg-red-500/15 text-red-300 border border-red-500/20 text-sm"
            onClick={() => onRemove(item.id)}
          >
            Remove
          </button>
        </div>
      </td>
    </motion.tr>
  );
}

// -----------------------------
// Page
// -----------------------------
export default function Watchlist() {
  const [items, setItems] = useState(WATCHLIST);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all"); // all | movie | tv
  const [sort, setSort] = useState("added"); // added | rating | year | title
  const [view, setView] = useState("grid"); // grid | list

  // derived data
  const counts = useMemo(
    () => ({
      all: items.length,
      movie: items.filter((x) => x.type === "movie").length,
      tv: items.filter((x) => x.type === "tv").length,
    }),
    [items]
  );

  const continueWatching = items.filter((x) => x.progress > 0 && x.progress < 100);

  const filteredSorted = useMemo(() => {
    let arr = items;

    if (type !== "all") arr = arr.filter((x) => x.type === type);

    if (query.trim()) {
      const q = query.toLowerCase();
      arr = arr.filter(
        (x) =>
          x.title.toLowerCase().includes(q) ||
          x.genres.some((g) => g.toLowerCase().includes(q))
      );
    }

    arr = [...arr].sort((a, b) => {
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "year") return b.year - a.year;
      if (sort === "title") return a.title.localeCompare(b.title);
      // default: added (desc)
      return new Date(b.addedAt) - new Date(a.addedAt);
    });

    return arr;
  }, [items, query, type, sort]);

  // actions
  const removeItem = (id) => setItems((prev) => prev.filter((x) => x.id !== id));
  const toggleWatched = (id) =>
    setItems((prev) =>
      prev.map((x) => (x.id === id ? { ...x, watched: !x.watched } : x))
    );
  const clearWatched = () => setItems((prev) => prev.filter((x) => !x.watched));

  return (
    <div className="pt-20 min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-200">
      <div className="max-w-7xl mx-auto px-2 xs:px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="flex flex-col xs:flex-row xs:items-center gap-3 mb-6">
          <div className="h-8 w-8 xs:h-10 xs:w-10 grid place-items-center rounded-xl bg-gray-100/10 dark:bg-white/5 border border-gray-200/5 dark:border-white/15">
            <svg viewBox="0 0 24 24" className="h-5 w-5 xs:h-6 xs:w-6 text-gray-900 dark:text-white/90" aria-hidden>
              <path fill="currentColor" d="M4 6h16v12H4zm2 2v8h12V8z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl xs:text-3xl font-extrabold tracking-tight">Your Watchlist</h1>
            <p className="text-gray-400 text-xs xs:text-base">Save titles to watch later and track your progress.</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <Chip active={type === "all"} onClick={() => setType("all")}>
            All <span className="ml-2 text-gray-400">({counts.all})</span>
          </Chip>
          <Chip active={type === "movie"} onClick={() => setType("movie")}>
            Movies <span className="ml-2 text-gray-400">({counts.movie})</span>
          </Chip>
          <Chip active={type === "tv"} onClick={() => setType("tv")}>
            TV Series <span className="ml-2 text-gray-400">({counts.tv})</span>
          </Chip>

          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search watchlist…"
                className="h-10 w-56 rounded-lg bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 px-9 text-sm placeholder:text-gray-500 dark:placeholder:text-gray-400 text-gray-900 dark:text-gray-100"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg viewBox="0 0 24 24" className="h-5 w-5">
                  <path
                    fill="currentColor"
                    d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16a6.471 6.471 0 0 0 4.23-1.57l.27.28v.79L20 21.5 21.5 20l-6-6zM9.5 14C7 14 5 12 5 9.5S7 5 9.5 5 14 7 14 9.5 12 14 9.5 14z"
                  />
                </svg>
              </span>
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-10 rounded-lg bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 px-3 text-sm text-gray-900 dark:text-gray-100"
              title="Sort"
            >
              <option value="added">Recently Added</option>
              <option value="rating">Rating</option>
              <option value="year">Year</option>
              <option value="title">Title (A–Z)</option>
            </select>

            <div className="inline-flex rounded-lg border border-gray-200/5 dark:border-white/10 overflow-hidden">
              <button
                className={`h-10 w-10 grid place-items-center ${
                  view === "grid" ? "bg-gray-100/10 dark:bg-white/10" : "bg-gray-100/6 dark:bg-white/5 hover:bg-gray-100/20 dark:hover:bg-white/10"
                }`}
                onClick={() => setView("grid")}
                title="Grid view"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5">
                  <path fill="currentColor" d="M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z" />
                </svg>
              </button>
              <button
                className={`h-10 w-10 grid place-items-center ${
                  view === "list" ? "bg-gray-100/10 dark:bg-white/10" : "bg-gray-100/6 dark:bg-white/5 hover:bg-gray-100/20 dark:hover:bg-white/10"
                }`}
                onClick={() => setView("list")}
                title="List view"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5">
                  <path fill="currentColor" d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z" />
                </svg>
              </button>
            </div>

            <button
              onClick={clearWatched}
              className="h-10 px-3 rounded-lg bg-red-500/15 text-red-300 border border-red-500/20 text-sm"
              title="Remove watched"
            >
              Clear Watched
            </button>
          </div>
        </div>

        {/* Continue Watching */}
        {continueWatching.length > 0 && (
          <section className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-900 dark:text-white font-semibold">Continue Watching</h3>
            </div>
            <RowScroller>
              {continueWatching.map((it) => (
                <div
                  key={it.id}
                  className="min-w-[320px] rounded-xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 p-3"
                >
                  <div className="flex items-start gap-3">
                    <Poster src={it.poster} alt={it.title} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-semibold">{it.title}</span>
                        <span className="text-xs text-gray-400">{it.year}</span>
                        <span className="text-xs text-yellow-300">
                          ★ {it.rating.toFixed(1)}
                        </span>
                      </div>
                      <div className="mt-3">
                        <div className="h-2 rounded bg-gray-200/10 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-fuchsia-400"
                            style={{ width: `${it.progress}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                          {it.progress}% watched
                        </p>
                      </div>
                      <div className="mt-3">
                        <button className="px-3 py-2 rounded-md bg-gray-900 text-white dark:bg-white dark:text-black text-sm font-semibold">
                          Resume
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </RowScroller>
          </section>
        )}

        {/* Main list */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-900 dark:text-white font-semibold">All Items</h3>
            <span className="text-sm text-gray-500 dark:text-gray-400">{filteredSorted.length} total</span>
          </div>

          {view === "grid" ? (
            <AnimatePresence mode="popLayout">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredSorted.map((it) => (
                  <GridCard
                    key={it.id}
                    item={it}
                    onRemove={removeItem}
                    onToggleWatched={toggleWatched}
                  />
                ))}
              </div>
            </AnimatePresence>
          ) : (
      <div className="rounded-xl border border-gray-200/5 dark:border-white/10 overflow-hidden">
              <table className="w-full text-sm">
        <thead className="bg-gray-100/6 dark:bg-white/5 text-gray-700 dark:text-gray-300">
                  <tr>
                    <th className="text-left font-medium px-3 py-2">Title</th>
                    <th className="text-left font-medium px-3 py-2">Rating</th>
                    <th className="text-left font-medium px-3 py-2">Type</th>
                    <th className="text-left font-medium px-3 py-2">Added</th>
                    <th className="text-right font-medium px-3 py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="px-3">
                  <AnimatePresence initial={false}>
                    {filteredSorted.map((it) => (
                      <ListRow
                        key={it.id}
                        item={it}
                        onRemove={removeItem}
                        onToggleWatched={toggleWatched}
                      />
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
