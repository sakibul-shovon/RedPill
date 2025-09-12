import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// -----------------------------
// Hardcoded seed data
// -----------------------------
const GENRES = [
  "Action","Adventure","Animation","Comedy","Crime","Documentary","Drama","Family",
  "Fantasy","Horror","Music","Mystery","Romance","Sci-Fi","Thriller","War","Western","Biography"
];
const MOODS = ["Uplifting","Relaxing","Nostalgic","Mysterious","Intense","Thoughtful","Adventurous","Romantic"];

const RECS = [
  {
    id: 1,
    title: "The Grand Budapest Hotel",
    year: 2014,
    rating: 8.1,
    match: 96,
    tags: ["Visual Storytelling", "Comedy", "Wes Anderson"],
    blurb: "Matches your love for visually stunning cinematography and witty dialogue",
    poster: "/images/no-image-300x450.png",
  },
  {
    id: 2,
    title: "Arrival",
    year: 2016,
    rating: 7.9,
    match: 94,
    tags: ["Intelligent Sci-Fi", "Emotional", "Linguistics"],
    blurb: "Perfect blend of sci-fi and emotional depth, similar to 'Her'",
    poster: "/images/no-image-300x450.png",
  },
  {
    id: 3,
    title: "Inside Llewyn Davis",
    year: 2013,
    rating: 7.4,
    match: 91,
    tags: ["Character Study", "Music", "Coen Brothers"],
    blurb: "Character-driven narrative with beautiful cinematography",
    poster: "/images/no-image-300x450.png",
  },
  {
    id: 4,
    title: "Moonlight",
    year: 2016,
    rating: 7.4,
    match: 89,
    tags: ["Coming of Age", "Drama", "LGBTQ+"],
    blurb: "Intimate storytelling and stunning visual poetry",
    poster: "/images/no-image-300x450.png",
  },
];

// -----------------------------
// Small UI helpers
// -----------------------------
const Tab = ({ active, children, onClick, icon }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 h-10 rounded-full border transition
      ${active
        ? "border-gray-300 bg-gray-100/10 text-gray-900 dark:border-white/20 dark:bg-white/5 dark:text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.04)]"
        : "border-white/10 text-gray-500 dark:text-gray-300 hover:bg-white/5 dark:hover:bg-white/6"
      }`}
  >
    {icon}
    {children}
  </button>
);

const Chip = ({ children }) => (
  <span className="inline-flex items-center px-2.5 py-1 text-xs rounded-md bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 text-gray-800 dark:text-gray-100">
    {children}
  </span>
);

// Circular match ring (pure CSS)
function MatchRing({ value = 90 }) {
  const clamped = Math.max(0, Math.min(100, value));
  const deg = (clamped / 100) * 360;
  return (
    <div className="relative h-10 w-10">
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(#a78bfa ${deg}deg, rgba(0,0,0,0.06) ${deg}deg)`,
          mixBlendMode: "screen",
        }}
      />
      <div className="absolute inset-[3px] rounded-full bg-white/95 dark:bg-black/80 grid place-items-center border border-gray-200/5 dark:border-white/10">
        <span className="text-[10px] text-fuchsia-600 dark:text-fuchsia-300 font-semibold">{value}%</span>
      </div>
    </div>
  );
}

// -----------------------------
// Page
// -----------------------------
export default function AIRecommendations() {
  const [tab, setTab] = useState("for-you");
  const [checkedGenres, setCheckedGenres] = useState(["Drama", "Sci-Fi", "Crime", "Mystery"]);
  const [checkedMoods, setCheckedMoods] = useState(["Nostalgic", "Thoughtful"]);
  const [minRating, setMinRating] = useState(7);
  const [years, setYears] = useState([2000, 2024]);
  const [runtime, setRuntime] = useState("Any Length");

  const filtered = useMemo(() => {
    // simple filter by rating; you can also filter by genres/moods later
    return RECS.filter((r) => r.rating >= minRating);
  }, [minRating]);

  return (
    <div className="pt-20 min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-200">
      {/* Decorative gradient header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 opacity-30">
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-fuchsia-600/40 dark:bg-fuchsia-700/30 blur-3xl" />
          <div className="absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-purple-500/30 dark:bg-purple-600/30 blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-6 pt-10 pb-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="h-11 w-11 grid place-items-center rounded-xl bg-fuchsia-700/10 dark:bg-fuchsia-700/20 border border-fuchsia-400/10 shadow-inner">
              <svg viewBox="0 0 24 24" className="h-6 w-6 text-fuchsia-600 dark:text-fuchsia-300" aria-hidden>
                <path fill="currentColor" d="M12 2a7 7 0 0 1 7 7v1h2v2h-2v2h2v2h-2v1a7 7 0 0 1-14 0v-1H3v-2h2v-2H3V10h2V9a7 7 0 0 1 7-7Z"/>
              </svg>
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">AI Movie Recommendations</h1>
              <p className="text-gray-600 dark:text-gray-400">
                Tell us what you’re in the mood for—we’ll tailor the perfect list for you.
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-3">
            <Tab
              active={tab === "for-you"}
              onClick={() => setTab("for-you")}
              icon={<svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="currentColor" d="M12 21q-3.95-3.2-6.475-5.725Q3 12.75 3 10a4 4 0 0 1 4-4q1.65 0 3 1t2 2q.65-1 2-2t3-1a4 4 0 0 1 4 4q0 2.75-2.525 5.275T12 21Z"/></svg>}
            >
              For You
            </Tab>
            <Tab
              active={tab === "trending"}
              onClick={() => setTab("trending")}
              icon={<svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="currentColor" d="M3 17 9.5 7l4 6 2.5-3.5L21 17H3Z"/></svg>}
            >
              Trending
            </Tab>
            <Tab
              active={tab === "gems"}
              onClick={() => setTab("gems")}
              icon={<svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="currentColor" d="m12 2 7 7-7 13L5 9l7-7Zm0 3.4L8.1 9h7.8L12 5.4Z"/></svg>}
            >
              Hidden Gems
            </Tab>
            <span className="ml-auto text-xs text-gray-500 dark:text-gray-400">AI Powered</span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-[360px,1fr] gap-6">
        {/* Left: Preferences */}
        <aside className="rounded-2xl bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 p-5">
          <h3 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white mb-3">
            <svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="currentColor" d="M12 1a4 4 0 0 1 4 4v3a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4m-9 9h3a6 6 0 0 0 12 0h3v12H3V10Z"/></svg>
            Your Preferences
          </h3>

          <div className="space-y-6">
            {/* Genres */}
            <div>
              <p className="text-sm text-gray-900 dark:text-white font-semibold mb-2">Favorite Genres</p>
              <div className="grid grid-cols-2 gap-y-2">
                {GENRES.map((g) => (
                  <label key={g} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={checkedGenres.includes(g)}
                      onChange={(e) =>
                        setCheckedGenres((prev) =>
                          e.target.checked ? [...prev, g] : prev.filter((x) => x !== g)
                        )
                      }
                      className="h-4 w-4 rounded border-gray-300 bg-white/50 text-fuchsia-500 focus:ring-fuchsia-400 dark:border-gray-600"
                    />
                    <span className="text-gray-700 dark:text-gray-300">{g}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Mood */}
            <div>
              <p className="text-sm text-gray-900 dark:text-white font-semibold mb-2">Current Mood</p>
              <div className="grid grid-cols-2 gap-y-2">
                {MOODS.map((m) => (
                  <label key={m} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={checkedMoods.includes(m)}
                      onChange={(e) =>
                        setCheckedMoods((prev) =>
                          e.target.checked ? [...prev, m] : prev.filter((x) => x !== m)
                        )
                      }
                      className="h-4 w-4 rounded border-gray-300 bg-white/50 text-fuchsia-500 focus:ring-fuchsia-400 dark:border-gray-600"
                    />
                    <span className="text-gray-700 dark:text-gray-300">{m}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Minimum rating */}
            <div>
              <p className="text-sm text-gray-900 dark:text-white font-semibold mb-2">Minimum Rating</p>
              <input
                type="range"
                min={0}
                max={10}
                step={0.1}
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full accent-fuchsia-500"
              />
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>0.0</span>
                <span>{minRating.toFixed(1)}/10</span>
                <span>10.0</span>
              </div>
            </div>

            {/* Release years */}
            <div>
              <p className="text-sm text-gray-900 dark:text-white font-semibold mb-2">Release Years</p>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  className="w-24 rounded bg-white/5 border border-gray-200/5 dark:bg-black/70 dark:border-white/10 px-2 py-1 text-gray-900 dark:text-white"
                  value={years[0]}
                  onChange={(e) => setYears([Number(e.target.value), years[1]])}
                />
                <span className="text-gray-500 dark:text-gray-400">to</span>
                <input
                  type="number"
                  className="w-24 rounded bg-white/5 border border-gray-200/5 dark:bg-black/70 dark:border-white/10 px-2 py-1 text-gray-900 dark:text-white"
                  value={years[1]}
                  onChange={(e) => setYears([years[0], Number(e.target.value)])}
                />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Example of a two-ended range (hardcoded).</p>
            </div>

            {/* Runtime */}
            <div>
              <p className="text-sm text-gray-900 dark:text-white font-semibold mb-2">Runtime Preference</p>
              <select
                value={runtime}
                onChange={(e) => setRuntime(e.target.value)}
                className="w-full rounded bg-white/5 border border-gray-200/5 dark:bg-black/70 dark:border-white/10 px-3 py-2 text-gray-900 dark:text-white"
              >
                <option>Any Length</option>
                <option>Under 90 min</option>
                <option>90–120 min</option>
                <option>Over 120 min</option>
              </select>
            </div>

            <button className="w-full h-11 rounded-lg bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white font-semibold shadow-lg shadow-fuchsia-900/20">
              <span className="inline-flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="currentColor" d="M12 2a10 10 0 0 1 9.95 9.09a1 1 0 0 1-.8 1.09a8 8 0 0 0-6.45 6.45a1 1 0 0 1-1.09.8A10 10 0 1 1 12 2Z"/></svg>
                Get AI Recommendations
              </span>
            </button>

            {/* AI Insights */}
            <div className="rounded-xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 p-4">
              <div className="flex items-center gap-2 mb-2">
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-fuchsia-500 dark:text-fuchsia-300"><path fill="currentColor" d="M12 2L1 21h22L12 2Zm0 4.3L19.1 19H4.9L12 6.3Z"/></svg>
                <p className="font-semibold text-gray-900 dark:text-white">AI Insights</p>
              </div>
              <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1.5 list-disc pl-4">
                <li>You enjoy character-driven narratives</li>
                <li>You prefer thought-provoking themes</li>
                <li>You appreciate visual storytelling</li>
                <li>You like films balancing emotion with intellect</li>
              </ul>
              <div className="mt-3">
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">Recommendation Confidence</p>
                <div className="h-2 rounded bg-gray-200/10 dark:bg-white/10 overflow-hidden">
                  <div className="h-full w-[94%] bg-fuchsia-500" />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Match Quality: 94%</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Right: Results */}
        <main className="space-y-5">
          <h3 className="text-gray-900 dark:text-white font-semibold mb-1">
            {tab === "for-you" ? "Personalized for You" : tab === "trending" ? "Trending Now" : "Hidden Gems"}
          </h3>

          <AnimatePresence mode="popLayout">
            {filtered.map((m) => (
              <motion.article
                key={m.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="relative rounded-2xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 p-4 hover:border-gray-300/10 dark:hover:border-white/20 hover:bg-gray-100/50 dark:hover:bg-white/6 transition"
              >
                {/* match ring */}
                <div className="absolute right-4 top-4 flex items-center gap-2 text-fuchsia-500 text-sm">
                  <MatchRing value={m.match} />
                  <span className="hidden sm:inline text-gray-700 dark:text-gray-300">match</span>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-16 h-20 rounded-lg overflow-hidden bg-gray-200/10 dark:bg-black/60 border border-gray-200/5 dark:border-white/10 shrink-0">
                    <img src={m.poster} alt={m.title} className="w-full h-full object-cover" />
                  </div>

                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-gray-900 dark:text-white font-semibold">{m.title}</h4>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{m.year}</span>
                      <span className="text-xs text-yellow-500">★ {m.rating.toFixed(1)}</span>
                    </div>

                    <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{m.blurb}</p>

                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.tags.map((t) => (
                        <Chip key={t}>{t}</Chip>
                      ))}
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <button className="px-3 py-2 rounded-md bg-gray-100 dark:bg-white text-gray-900 dark:text-black font-semibold">
                        Add to Watchlist
                      </button>
                      <button className="px-3 py-2 rounded-md bg-gray-100/10 dark:bg-white/10 border border-gray-200/5 dark:border-white/10 text-gray-900 dark:text-white">
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
