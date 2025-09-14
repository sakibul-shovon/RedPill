import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/api";
import { getFilm, getFilmReviews } from "../api/films";
import { addToWatchlist, removeFromWatchlist } from "../api/watchlist";
import { isLoggedIn } from "../utils/auth"; // <- login check
import TypewriterEffect from "../components/TypewriterEffect";

// ---------------------------------------------------------------------------
// Image helpers (TMDB)
const img = {
  poster: (p) => (p ? `https://image.tmdb.org/t/p/w500${p}` : "/images/no-image-300x450.png"),
  backdrop: (p) => (p ? `https://image.tmdb.org/t/p/original${p}` : "/images/no-image-300x450.png"),
  profile: (p) => (p ? `https://image.tmdb.org/t/p/w300${p}` : "/images/no-image-300x300.png"),
};

// Small formatters
const ratingOf = (m) => {
  const r = m?.rating ?? m?.vote_average;
  return typeof r === "number" ? r.toFixed(1) : "N/A";
};
const yearOf = (m) => (m?.release_date ? m.release_date.slice(0, 4) : "—");
const runtimeOf = (min) => {
  if (!min && min !== 0) return "—";
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}h ${m}m`;
};
const money = (n) =>
  typeof n === "number"
    ? n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 })
    : "—";
const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : "—");

// ---------------------------------------------------------------------------
// UI bits
function Pill({ children }) {
  return (
    <span className="inline-block text-[11px] font-medium uppercase tracking-wide text-gray-900 dark:text-white bg-gray-200/10 dark:bg-white/6 border border-gray-300/5 dark:border-white/10 px-2 py-1 rounded">
      {children}
    </span>
  );
}
function KeyVal({ k, v }) {
  return (
    <div className="flex gap-3 text-sm">
      <div className="min-w-[120px] text-gray-500 dark:text-gray-400">{k}</div>
      <div className="text-gray-700 dark:text-gray-200 flex-1">{v || "—"}</div>
    </div>
  );
}
function MediaThumb({ type, thumb, onClick }) {
  return (
    <button
      onClick={onClick}
      className="relative w-[200px] h-[120px] rounded-xl overflow-hidden border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 group"
    >
      <img src={thumb} alt={type} className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="h-10 w-10 rounded-full bg-black/70 border border-white/10 flex items-center justify-center">
          <svg width="18" height="18" viewBox="0 0 24 24" className="text-white"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>
        </div>
      </div>
    </button>
  );
}
function PersonCard({ p }) {
  return (
    <div className="min-w-[140px] max-w-[140px]">
      <div className="rounded-xl overflow-hidden border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 h-[180px]">
        <img src={img.profile(p.profile_path)} alt={p.name} className="w-full h-full object-cover" />
      </div>
      <p className="mt-2 text-sm text-gray-900 dark:text-white font-semibold line-clamp-1">{p.name}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">{p.character || p.known_for_department}</p>
    </div>
  );
}
function MovieCard({ m, onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="min-w-[160px] max-w-[160px] text-left rounded-xl bg-gradient-to-b from-gray-100/6 to-transparent dark:from-black/40 border border-gray-200/5 dark:border-white/10 shadow overflow-hidden"
    >
      <div className="relative h-48 bg-gray-100/6 dark:bg-black/40">
        <img src={img.poster(m.poster_path)} alt={m.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md text-[11px] bg-black/70 text-white">⭐ {ratingOf(m)}</div>
      </div>
      <div className="p-3">
        <p className="text-gray-900 dark:text-white text-sm font-semibold line-clamp-1">{m.title}</p>
        <p className="text-gray-500 dark:text-gray-400 text-xs">{yearOf(m)}</p>
      </div>
    </motion.button>
  );
}
function RowScroller({ children }) {
  const ref = useRef(null);
  const scrollBy = (dx) => ref.current?.scrollBy({ left: dx, behavior: "smooth" });
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white/0 dark:from-black to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white/0 dark:from-black to-transparent" />
      <button onClick={() => scrollBy(-360)} className="absolute left-1 top-1/2 -translate-y-1/2 z-10 hidden md:flex h-9 w-9 items-center justify-center rounded-full bg-gray-100/10 dark:bg-white/5 border border-gray-200/5 dark:border-white/20 backdrop-blur hover:bg-gray-100/20" aria-label="Scroll left">
        <svg width="18" height="18" viewBox="0 0 24 24" className="text-gray-900 dark:text-white"><path fill="currentColor" d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>
      </button>
      <button onClick={() => scrollBy(360)} className="absolute right-1 top-1/2 -translate-y-1/2 z-10 hidden md:flex h-9 w-9 items-center justify-center rounded-full bg-gray-100/10 dark:bg-white/5 border border-gray-200/5 dark:border-white/20 backdrop-blur hover:bg-gray-100/20" aria-label="Scroll right">
        <svg width="18" height="18" viewBox="0 0 24 24" className="text-gray-900 dark:text-white"><path fill="currentColor" d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg>
      </button>
      <div ref={ref} className="no-scrollbar relative z-0 flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pr-2">
        {children}
      </div>
    </div>
  );
}

// RatingWidget now supports `disabled` prop so rating is blocked for logged-out users
function RatingWidget({ initial = 0, onSubmit, disabled = false }) {
  const [val, setVal] = useState(initial || 0);
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1">
        {Array.from({ length: 10 }).map((_, i) => {
          const n = i + 1;
          const active = n <= val;
          return (
            <button
              key={n}
              onClick={() => !disabled && setVal(n)}
              className={`h-5 w-5 ${active ? "text-yellow-400" : "text-gray-400"} ${disabled ? "opacity-40 cursor-not-allowed" : ""}`}
              aria-label={`Rate ${n}`}
              disabled={disabled}
            >
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
            </button>
          );
        })}
      </div>
      <button
        onClick={() => onSubmit?.(val)}
        className="px-3 py-1.5 rounded bg-yellow-400 text-black font-semibold disabled:opacity-60"
        disabled={disabled || !val}
        title={disabled ? "Sign in to rate" : !val ? "Pick a rating" : "Submit rating"}
      >
        Rate
      </button>
    </div>
  );
}
function Stars({ value = 0, outOf = 10 }) {
  const filled = Math.round((Number(value || 0) / outOf) * 5);
  return (
    <div className="flex items-center gap-0.5 text-yellow-400">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 24 24" className={`h-4 w-4 ${i < filled ? "" : "opacity-30"}`} fill="currentColor">
          <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>
      ))}
    </div>
  );
}
function ReviewCard({ r }) {
  const author = r.author || r.user || r.username || "Anonymous";
  const content = r.content || r.review || r.text || "";
  const rating = r.rating ?? r.score ?? r.stars ?? null;
  const created = r.created_at || r.createdAt || r.date || null;

  return (
    <div className="rounded-xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 grid place-items-center rounded-full bg-gray-200/5 dark:bg-white/10 text-sm font-semibold text-gray-900 dark:text-white">
            {String(author).charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-gray-900 dark:text-white font-semibold leading-tight">{author}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(created)}</p>
          </div>
        </div>
        {rating != null && (
          <div className="flex items-center gap-2 text-sm">
            <Stars value={rating} outOf={rating > 5 ? 10 : 5} />
            <span className="text-gray-700 dark:text-gray-300">{rating > 5 ? (typeof rating === 'number' ? rating.toFixed(1) : rating) : rating}/10</span>
          </div>
        )}
      </div>
      {content && <p className="mt-3 text-gray-700 dark:text-gray-200 leading-relaxed whitespace-pre-line">{content}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
export default function MovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [credits, setCredits] = useState({ cast: [], crew: [] });
  const [videos, setVideos] = useState([]);
  const [images, setImages] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [reviews, setReviews] = useState([]); // NEW
  const [loading, setLoading] = useState(true);
  const [aiSummary, setAiSummary] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // trailer modal state
  const [isTrailerOpen, setTrailerOpen] = useState(false);
  const [trailerKey, setTrailerKey] = useState(null);

  // review form
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);

  // choose a best YouTube key from possible sources
  const pickYouTubeKey = useCallback((m, vids) => {
    const fromMovie = m?.videos?.results || [];
    const combined = [...(Array.isArray(vids) ? vids : []), ...fromMovie];
    const yt = combined.filter((v) => (v.site || v.SITE) === "YouTube" || v.key);
    const trailer =
      yt.find((v) => /trailer/i.test(v.type || v.TYPE || "")) ||
      yt.find((v) => /teaser|clip/i.test(v.type || v.TYPE || "")) ||
      yt[0];
    return trailer?.key || trailer?.KEY || null;
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    (async () => {
      try {
        const [d, reviewsRes] = await Promise.all([
          getFilm(id).catch(() => ({ data: null })),
          getFilmReviews(id).catch(() => ({ data: [] })),
        ]);
        if (!active) return;
        const m = d?.data || null;
        setMovie(m);
        setCredits({ cast: m?.credits?.cast || [], crew: m?.credits?.crew || [] });
        setVideos(m?.videos?.results || []);
        setImages(m?.images?.backdrops || []);
        setSimilar(m?.similar?.results || []);
        setReviews(Array.isArray(reviewsRes?.data) ? reviewsRes.data : (reviewsRes ?? [])); // NEW
        const key = pickYouTubeKey(m, []);
        setTrailerKey(key);
      } catch {
      } finally {
        active = false;
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, pickYouTubeKey]);

  const directors = useMemo(() => credits.crew?.filter((p) => p.job === "Director") || [], [credits]);
  const writers = useMemo(() => credits.crew?.filter((p) => ["Writer", "Screenplay"].includes(p.job)) || [], [credits]);

  const [isTypingComplete, setIsTypingComplete] = useState(true);
  
  const handleAISummary = async () => {
    if (aiLoading || !movie) return;
    
    setAiLoading(true);
    setAiSummary("");
    setIsTypingComplete(false);
    
    try {
      const prompt = `Summarize the following movie in 2-3 compelling sentences that highlight its most interesting aspects. Focus on what makes this movie unique and memorable:\nTitle: ${movie.title}\nOverview: ${movie.overview}`;
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
        },
        body: JSON.stringify({
          model: "deepseek/deepseek-chat-v3.1",
          messages: [
            { role: "system", content: "You are a passionate movie expert. Provide engaging, concise summaries that capture the essence of films without any unnecessary words." },
            { role: "user", content: prompt }
          ],
          max_tokens: 120,
          temperature: 0.7,
          headers: {
            "HTTP-Referer": window.location.origin,
            "X-Title": "RedPill Movie Platform"
          }
        })
      });
      const data = await response.json();
      if (data.choices?.[0]?.message?.content) {
        // Clean up the response text
        const cleanText = data.choices[0].message.content
          .trim()
          .replace(/^["']|["']$/g, ''); // Remove quotes if present
        setAiSummary(cleanText);
      } else {
        throw new Error("Could not generate summary");
      }
    } catch (err) {
      setAiSummary("Unable to generate summary at this time.");
      console.error("AI Summary error:", err);
      setIsTypingComplete(true);
    } finally {
      setAiLoading(false);
    }
  };

  const [isInWatchlist, setIsInWatchlist] = useState(false);

  const handleWatchlist = async () => {
    if (!isLoggedIn()) {
      navigate('/login');
      return;
    }

    try {
      if (isInWatchlist) {
        await removeFromWatchlist(id);
        setIsInWatchlist(false);
      } else {
        await addToWatchlist(id);
        setIsInWatchlist(true);
      }
    } catch (error) {
      console.error('Watchlist error:', error);
    }
  };

  const handleRate = async (val) => {
    // ensure user logged in before rating
    if (!isLoggedIn()) {
      return; // rating blocked for anonymous users
    }
    try {
      await api.post("/ratings", { movieId: Number(id), rating: val });
      // optionally refresh reviews or display toast — here we don't re-fetch to keep UI snappy
    } catch {}
  };

  const openTrailer = () => {
    if (trailerKey) {
      setTrailerOpen(true);
      return;
    }
    const q = `${movie?.title || ""} official trailer ${yearOf(movie)}`.trim();
    window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, "_blank");
  };

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setTrailerOpen(false);
    if (isTrailerOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isTrailerOpen]);

  const hero = useMemo(() => {
    if (!movie) {
      return {
        title: "Loading…",
        backdrop_path: null,
        overview: "",
        release_date: "",
        runtime: 0,
        genres: [],
        vote_average: 0,
      };
    }
    return movie;
  }, [movie]);

  // ====== Share review handler ======
  const submitReview = async (e) => {
    e?.preventDefault?.();
    if (!isLoggedIn()) return;
    if (!reviewText.trim()) return;
    setSubmittingReview(true);
    try {
      const payload = {
        movieId: Number(id),
        content: reviewText.trim(),
        rating: reviewRating || undefined,
      };
      const res = await api.post("/reviews", payload);
      // Assume backend returns created review in res.data
      const created = res?.data ?? null;
      if (created) {
        setReviews((prev) => [created, ...(prev || [])]);
      } else {
        // fallback: insert a client-side review object
        setReviews((prev) => [
          {
            id: `local-${Date.now()}`,
            author: "You",
            content: reviewText.trim(),
            rating: reviewRating || null,
            created_at: new Date().toISOString(),
          },
          ...(prev || []),
        ]);
      }
      setReviewText("");
      setReviewRating(0);
    } catch (err) {
      // Could set an error state — keep simple for now
      console.error("Failed to submit review", err);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-200">
      {/* HERO */}
      <section className="relative w-full min-h-[520px] overflow-hidden">
        <img
          src={img.backdrop(hero.backdrop_path)}
          alt={hero.title}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: "brightness(0.55)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/0 dark:from-black/10 via-black/50 to-black/85" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-[260px,1fr] gap-6">
          {/* Poster */}
          <div className="md:sticky md:top-24 self-start">
            <div className="rounded-2xl overflow-hidden border border-gray-200/5 dark:border-white/10 shadow-xl bg-gray-100/6 dark:bg-white/5">
              <img
                src={img.poster(hero.poster_path)}
                alt={hero.title}
                className="w-full h-[380px] object-cover"
              />
            </div>
            <div className="mt-4 flex gap-2">
              <button 
                onClick={handleWatchlist} 
                className={`flex-1 px-4 py-2 rounded-md font-semibold ${
                  isInWatchlist 
                    ? 'bg-red-600 text-white hover:bg-red-700' 
                    : 'bg-gray-900 text-white dark:bg-white dark:text-black border border-gray-800 dark:border-white/90'
                }`}
              >
                {isInWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
              </button>
              <button onClick={openTrailer} className="flex-1 px-4 py-2 rounded-md bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/20 text-gray-900 dark:text-white text-center hover:bg-gray-100/20">Watch Trailer</button>
            </div>
          </div>

          {/* Meta */}
          <div className="pb-6">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Pill>Top pick</Pill>
            </div>
            <h1 className="text-gray-900 dark:text-white text-4xl md:text-5xl font-extrabold tracking-tight">{hero.title}</h1>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-gray-600 dark:text-gray-300">
              <span>{yearOf(hero)}</span>
              <span>•</span>
              <span>{runtimeOf(hero.runtime)}</span>
              {hero.genres?.length ? (
                <>
                  <span>•</span>
                  <span>{hero.genres.map((g) => g.name).join(", ")}</span>
                </>
              ) : null}
            </div>

            {/* rating + actions */}
              <div className="mt-4 flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-md bg-yellow-400 text-black font-black text-lg flex items-center justify-center">{ratingOf(hero)}</div>
                  <div className="text-sm text-gray-700 dark:text-gray-300">User rating</div>
                </div>

                {/* RatingWidget: disabled when user is not logged in */}
                <div>
                  <RatingWidget onSubmit={handleRate} disabled={!isLoggedIn()} />
                  {!isLoggedIn() && <div className="text-xs text-gray-500 mt-1">Please <Link to="/login" className="text-blue-600 dark:text-blue-400 underline">sign in</Link> to rate.</div>}
                </div>

                <button onClick={() => navigator?.share && navigator.share({ title: hero.title, url: window.location.href })} className="px-3 py-1.5 rounded bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/20 text-sm hover:bg-gray-100/20">Share</button>
              </div>            {/* Synopsis */}
            {hero.overview ? (
              <p className="mt-5 text-gray-700 dark:text-gray-200 leading-relaxed max-w-3xl">{hero.overview}</p>
            ) : null}

            {/* Credits small */}
            <div className="mt-6 space-y-2">
              {directors?.length ? (
                <KeyVal k="Director" v={directors.map((d) => d.name).join(", ")} />
              ) : null}
              {writers?.length ? <KeyVal k="Writers" v={writers.map((w) => w.name).join(", ")} /> : null}
              {hero.release_date ? <KeyVal k="Release date" v={new Date(hero.release_date).toLocaleDateString()} /> : null}
              {hero.spoken_languages?.length ? (
                <KeyVal k="Languages" v={hero.spoken_languages.map((l) => l.english_name || l.name).join(", ")} />
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* BODY */}
      <div className="max-w-7xl mx-auto px-6 pt-6 pb-16">
        {/* TOP CAST */}
        {credits.cast?.length ? (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-gray-900 dark:text-white text-lg md:text-xl font-semibold">Top cast</h2>
              <Link to="#full-cast" className="text-sm text-gray-500 dark:text-gray-400 hover:underline">Full cast & crew</Link>
            </div>
            <RowScroller>
              {credits.cast.slice(0, 12).map((p) => (
                <PersonCard key={p.id} p={p} />
              ))}
            </RowScroller>
          </section>
        ) : null}

        {/* PHOTOS */}
        {images?.length ? (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-gray-900 dark:text-white text-lg md:text-xl font-semibold">Photos</h2>
              <span className="text-sm text-gray-500 dark:text-gray-400">{images.length}</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {images.slice(0, 8).map((im, i) => (
                <div key={i} className="rounded-xl overflow-hidden border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 h-[180px]">
                  <img src={img.backdrop(im.file_path)} alt={`stills-${i}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* TRAILERS & CLIPS (if you ever populate `videos`) */}
        {videos?.length ? (
          <section id="trailers" className="mb-10">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-gray-900 dark:text-white text-lg md:text-xl font-semibold">Trailers & clips</h2>
              <span className="text-sm text-gray-500 dark:text-gray-400">{videos.length}</span>
            </div>
            <RowScroller>
              {videos.slice(0, 10).map((v) => (
                <MediaThumb
                  key={v.id || v.key}
                  type={v.type}
                  thumb={`https://img.youtube.com/vi/${v.key}/hqdefault.jpg`}
                  onClick={() => {
                    setTrailerKey(v.key);
                    setTrailerOpen(true);
                  }}
                />
              ))}
            </RowScroller>
          </section>
        ) : null}

        {/* AI Summary Section */}
        <section className="mb-10">
          <div className="relative rounded-2xl bg-gradient-to-b from-black/80 to-black/40 dark:from-white/5 dark:to-white/0 backdrop-blur-sm border border-white/10 p-6 overflow-hidden group">
            {/* Background effects */}
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 dark:from-indigo-500/5 dark:via-purple-500/5 dark:to-pink-500/5 opacity-40"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-black/20 to-transparent dark:from-white/5"></div>
            
            {/* Header */}
            <div className="relative flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
                  <svg className="w-5 h-5 text-white" fill="none" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg md:text-xl font-bold bg-gradient-to-r from-indigo-200 to-purple-200 dark:from-indigo-200 dark:to-purple-200 text-transparent bg-clip-text">AI-Powered Insights</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Discover unique perspectives on this film</p>
                </div>
              </div>
              
              <button 
                onClick={handleAISummary} 
                disabled={aiLoading}
                className="relative px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium flex items-center gap-2 
                          transition-all duration-200 ease-out hover:scale-[1.02] hover:shadow-lg hover:shadow-indigo-500/25 
                          active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none
                          after:absolute after:inset-0 after:rounded-xl after:bg-white/20 after:opacity-0 hover:after:opacity-100 after:transition-opacity"
              >
                {aiLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white/80" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Generating insights...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                    </svg>
                    <span>Generate AI Summary</span>
                  </>
                )}
              </button>
            </div>
            
            {/* Summary Content */}
            <AnimatePresence mode="wait">
              {!aiSummary && !aiLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-gray-500 dark:text-gray-400 text-sm"
                >
                  Click 'Generate AI Summary' to get an AI-powered analysis of this film.
                </motion.div>
              )}
              
              {aiLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3 text-gray-500 dark:text-gray-400"
                >
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></div>
                  <div className="w-2 h-2 rounded-full bg-purple-500 animate-ping [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 rounded-full bg-pink-500 animate-ping [animation-delay:0.4s]"></div>
                  <span className="text-sm">AI is analyzing the film...</span>
                </motion.div>
              )}

              {aiSummary && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="relative"
                >
                  <div className="relative text-gray-700 dark:text-gray-200 leading-relaxed text-base">
                    <TypewriterEffect 
                      text={aiSummary} 
                      onComplete={() => setIsTypingComplete(true)}
                    />
                    {isTypingComplete && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute -right-6 -bottom-6 text-indigo-400/50 dark:text-indigo-300/30"
                      >
                        <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M21.731 2.269a2.625 2.625 0 00-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 000-3.712zm-2.218 5.93l-3.712-3.712-12.15 12.15a5.25 5.25 0 00-1.32 2.214l-.8 2.685a.75.75 0 00.933.933l2.685-.8a5.25 5.25 0 002.214-1.32L19.513 8.2z" />
                        </svg>
                      </motion.div>
                    )}
                  </div>
                  
                  {/* Decorative elements */}
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl -z-10"
                  />
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-3xl -z-10"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* DETAILS GRID */}
        <section className="mb-10">
          <h2 className="text-gray-900 dark:text-white text-lg md:text-xl font-semibold mb-3">Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-2xl bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 p-5">
            <KeyVal k="Status" v={movie?.status} />
            <KeyVal k="Original Title" v={movie?.original_title} />
            <KeyVal k="Release" v={movie?.release_date ? new Date(movie.release_date).toLocaleDateString() : "—"} />
            <KeyVal k="Runtime" v={runtimeOf(movie?.runtime)} />
            <KeyVal k="Budget" v={money(movie?.budget)} />
            <KeyVal k="Revenue" v={money(movie?.revenue)} />
            <KeyVal k="Production" v={movie?.production_companies?.map((c) => c.name).join(", ")} />
            <KeyVal k="Countries" v={movie?.production_countries?.map((c) => c.name).join(", ")} />
          </div>
        </section>

        {/* SIMILAR */}
        {similar?.length ? (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-gray-900 dark:text-white text-lg md:text-xl font-semibold">More like this</h2>
              <Link to={`/search?similar=${id}`} className="text-sm text-gray-500 dark:text-gray-400 hover:underline">See more</Link>
            </div>
            <RowScroller>
              {similar.slice(0, 12).map((m) => (
                <MovieCard key={m.id} m={m} onClick={() => navigate(`/movies/${m.id}`)} />
              ))}
            </RowScroller>
          </section>
        ) : null}

        {/* FOOTER CTA */}
        <div className="mt-12 text-center">
          <Link to="/discover" className="inline-flex items-center gap-2 px-5 py-2 rounded-md bg-gray-100/6 dark:bg-white/5 border border-gray-200/5 dark:border-white/10 text-gray-900 dark:text-white hover:bg-gray-100/20">
            Discover more titles
            <svg width="16" height="16" viewBox="0 0 24 24"><path fill="currentColor" d="M13 5.83 14.17 7l-4.88 4.88L7 10.71zm0 12.34 6-6-6-6L17 7.17 12.17 12 17 16.83z"/></svg>
          </Link>
        </div>
      </div>

      {/* USER REVIEWS (last section) */}
      <section id="reviews" className="max-w-7xl mx-auto px-6 mt-10 pb-24">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-gray-900 dark:text-white text-lg md:text-xl font-semibold">User reviews</h2>
          <span className="text-sm text-gray-500 dark:text-gray-400">{reviews?.length || 0}</span>
        </div>

        {/* SHARE YOUR REVIEW — show only when logged in */}
        {isLoggedIn() ? (
          <form onSubmit={submitReview} className="mb-6 space-y-3">
            <div className="rounded-xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 p-4">
              <label className="block text-sm font-semibold text-gray-900 dark:text-white">Share your review</label>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={4}
                placeholder="Write what you thought — be thoughtful and kind."
                className="mt-2 w-full rounded-md bg-white/5 dark:bg-black/50 border border-gray-200/5 dark:border-white/10 p-3 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-fuchsia-400"
              />
              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="text-sm text-gray-700 dark:text-gray-300">Your rating</div>
                  <div>
                    {/* small rating selector for review (disabled if not logged in — but this is only shown when logged in) */}
                    <div className="flex items-center gap-2">
                      {Array.from({ length: 10 }).map((_, i) => {
                        const n = i + 1;
                        return (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setReviewRating(n)}
                            className={`h-6 w-6 text-xs rounded-full flex items-center justify-center ${n <= reviewRating ? "bg-yellow-400 text-black" : "bg-gray-200/6 dark:bg-white/6 text-gray-600 dark:text-gray-300"}`}
                            aria-label={`Set review rating ${n}`}
                          >
                            {n}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => { setReviewText(""); setReviewRating(0); }}
                    className="px-3 py-1.5 rounded border border-gray-200/5 dark:border-white/10 text-sm text-gray-700 dark:text-gray-300"
                  >
                    Reset
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReview || !reviewText.trim()}
                    className="px-4 py-2 rounded bg-fuchsia-600 text-white font-semibold disabled:opacity-60"
                  >
                    {submittingReview ? "Posting…" : "Post review"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className="mb-6 rounded-xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 p-4">
            <p className="text-gray-700 dark:text-gray-300">Want to share your thoughts? <Link to="/login" className="text-blue-600 dark:text-blue-400 underline">Sign in</Link> to post a review and rate this film.</p>
          </div>
        )}

        {reviews?.length ? (
          <div className="space-y-4">
            {reviews.map((r, i) => (
              <ReviewCard key={r.id ?? i} r={r} />
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400">No reviews yet.</p>
        )}
      </section>

      {/* Trailer Modal */}
      <AnimatePresence>
        {isTrailerOpen && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setTrailerOpen(false)}
          >
            <motion.div
              className="relative w-full max-w-4xl aspect-video bg-black rounded-xl overflow-hidden border border-gray-200/5 dark:border-white/10"
              initial={{ y: 20, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 10, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close */}
              <button onClick={() => setTrailerOpen(false)} className="absolute -top-10 right-0 text-white/80 hover:text-white text-sm">Close ✕</button>

              {trailerKey ? (
                <iframe
                  title="Trailer"
                  src={`https://www.youtube-nocookie.com/embed/${trailerKey}?autoplay=1&rel=0`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              ) : (
                <div className="w-full h-full grid place-items-center text-gray-700 dark:text-gray-200">
                  <div className="text-center px-6">
                    <p className="mb-3">Trailer not found.</p>
                    <a
                      className="inline-block px-4 py-2 rounded bg-gray-100/6 dark:bg-white/5 text-gray-900 dark:text-white font-semibold"
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${movie?.title || ""} official trailer ${yearOf(movie)}`)}`}
                      target="_blank"
                    >
                      Search on YouTube
                    </a>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* Optional global CSS for horizontal scrollers:
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
*/
