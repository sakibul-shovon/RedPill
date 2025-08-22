// src/pages/Landing.jsx
import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isLoggedIn, removeToken } from '../utils/auth';
// using Tailwind utilities (make sure Tailwind is installed and index.css includes the directives)

const sampleTrending = [
  { id: 1, title: 'Oppenheimer', year: 2023, runtime: '3h 0min', rating: 8.3, img: 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?q=80&w=600&auto=format&fit=crop&ixlib=rb-4.0.3&s=5d7a4c8b4f6c8a538e4f5c9d9c1f3a6a' },
  { id: 2, title: 'Spider-Man: Across the Spider-Verse', year: 2023, runtime: '2h 20min', rating: 8.7, img: 'https://images.unsplash.com/photo-1517604931442-7a1b1e9d6f3d?q=80&w=600&auto=format&fit=crop&ixlib=rb-4.0.3&s=1c6f7b1ed9d8f3a9b8b4c6d7e3f8a2b1' },
  { id: 3, title: 'The Batman', year: 2022, runtime: '2h 56min', rating: 7.8, img: 'https://images.unsplash.com/photo-1530023367847-18b9b6b6a3d6?q=80&w=600&auto=format&fit=crop&ixlib=rb-4.0.3&s=2c9a4b6f1a2b3c4d5e6f7a8b9c0d1e2f' },
  { id: 4, title: 'Everything Everywhere All at Once', year: 2022, runtime: '2h 19min', rating: 7.8, img: 'https://images.unsplash.com/photo-1505685296765-3a2736de412f?q=80&w=600&auto=format&fit=crop&ixlib=rb-4.0.3&s=3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e' },
  { id: 5, title: 'Top Gun: Maverick', year: 2022, runtime: '2h 10min', rating: 8.2, img: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=600&auto=format&fit=crop&ixlib=rb-4.0.3&s=4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f' }
];

function Landing() {
  const navigate = useNavigate();
  const [trending, setTrending] = useState(sampleTrending);
  const [loading, setLoading] = useState(false);
  const [trailerKey, setTrailerKey] = useState(null);
  const [trailerTitle, setTrailerTitle] = useState('');

  const TMDB_KEY = import.meta.env.VITE_TMDB_API_KEY;
  const [searchTerm, setSearchTerm] = useState('');
  const carouselRef = useRef(null);

  // load trending movies (callable)
  const loadTrending = async () => {
    if (!TMDB_KEY) {
      console.warn('No TMDB API key set (VITE_TMDB_API_KEY). Using sample data.');
      return; // keep sampleTrending
    }
    setLoading(true);
    try {
      const res = await fetch(`https://api.themoviedb.org/3/trending/movie/week?api_key=${TMDB_KEY}`);
      if (!res.ok) throw new Error('TMDB fetch failed');
      const data = await res.json();
      const mapped = data.results.slice(0, 12).map(m => ({
        id: m.id,
        title: m.title || m.name,
        year: (m.release_date || '').split('-')[0] || 'N/A',
        runtime: '',
        rating: m.vote_average,
        img: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : null,
      }));
      setTrending(mapped);
    } catch (err) {
      console.error('Failed to load TMDB trending', err);
      setTrending(sampleTrending);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTrending(); }, []);

  // determine hero movie (highest rating)
  const heroMovie = (trending && trending.length) ? trending.slice().sort((a,b)=> (b.rating||0)-(a.rating||0))[0] : null;

  // search movies by name and set trending to search results
  const fetchSearch = async (q) => {
    if (!TMDB_KEY) {
      alert('TMDB API key not set.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&query=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error('search failed');
      const data = await res.json();
      const mapped = data.results.slice(0, 12).map(m => ({
        id: m.id,
        title: m.title || m.name,
        year: (m.release_date || '').split('-')[0] || 'N/A',
        runtime: '',
        rating: m.vote_average,
        img: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : null,
      }));
      setTrending(mapped.length ? mapped : sampleTrending);
    } catch (err) {
      console.error('Search error', err);
      setTrending(sampleTrending);
    } finally {
      setLoading(false);
    }
  };

  // fetch trailer when user requests it
  const openTrailer = async (movieId, title) => {
    if (!TMDB_KEY) {
      alert('TMDB API key is not set. Set VITE_TMDB_API_KEY in the frontend .env to enable trailers.');
      return;
    }
    try {
      // Try direct movie/{id}/videos first (works when we have a real TMDB id)
      let data = null;
      if (movieId) {
        console.log('Fetching videos for movie id', movieId);
        const res = await fetch(`https://api.themoviedb.org/3/movie/${movieId}/videos?api_key=${TMDB_KEY}`);
        if (res.ok) data = await res.json();
        else console.warn('movie/{id}/videos failed, will try search by title');
      }

      // If no data or no videos, try searching the movie by title and get its id
      if (!data || !Array.isArray(data.results) || data.results.length === 0) {
        console.log('Searching TMDB for title', title);
        const q = encodeURIComponent(title || '');
        const sres = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&query=${q}`);
        if (!sres.ok) throw new Error('search failed');
        const sdata = await sres.json();
        const first = sdata.results && sdata.results[0];
        if (first) {
          const vidRes = await fetch(`https://api.themoviedb.org/3/movie/${first.id}/videos?api_key=${TMDB_KEY}`);
          if (vidRes.ok) data = await vidRes.json();
        }
      }

      if (!data || !Array.isArray(data.results) || data.results.length === 0) {
        alert('No trailer available for this movie.');
        return;
      }

      // prefer Trailer + YouTube
      const video = data.results.find(v => v.site === 'YouTube' && v.type === 'Trailer') || data.results.find(v => v.site === 'YouTube');
      if (video) {
        setTrailerKey(video.key);
        setTrailerTitle(title);
      } else {
        alert('No YouTube trailer available for this movie.');
      }
    } catch (err) {
      console.error('Failed to load trailer', err);
      alert('Failed to load trailer');
    }
  };

  const closeTrailer = () => { setTrailerKey(null); setTrailerTitle(''); };

  const handleLogout = () => {
    removeToken();
    navigate('/');
  };

  // navigate to movie details; if we don't have a reliable id from sample data
  // and TMDB key is present, try a quick search-by-title to resolve an id first.
  const handleCardClick = async (movie) => {
    if (!movie) return;
    // If we already have an id and TMDB key, assume it's a TMDB id and navigate
    if (movie.id && TMDB_KEY) {
      navigate(`/movie/${movie.id}`);
      return;
    }

    // If TMDB key available, try to resolve the movie via search
    if (TMDB_KEY && movie.title) {
      try {
        const q = encodeURIComponent(movie.title);
        const res = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&query=${q}`);
        if (res.ok) {
          const data = await res.json();
          const first = data.results && data.results[0];
          if (first && first.id) {
            navigate(`/movie/${first.id}`);
            return;
          }
        }
      } catch (err) {
        console.error('Failed to resolve movie id for navigation', err);
      }
    }

    // Fallback: navigate with whatever id we have (may fail for sample data)
    if (movie.id) navigate(`/movie/${movie.id}`);
  };

  const scrollNext = () => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollBy({ left: el.clientWidth * 0.9, behavior: 'smooth' });
  };
  const scrollPrev = () => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollBy({ left: -el.clientWidth * 0.9, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      {!TMDB_KEY && (
        <div className="bg-yellow-600 text-black p-2 text-center">TMDB API key not set — showing sample data. Set VITE_TMDB_API_KEY in frontend .env to enable live data & trailers.</div>
      )}
      <header className="flex items-center justify-between px-8 py-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <img src="/redpill-logo.png" alt="logo" className="w-10 h-10 rounded" />
          <div className="text-2xl font-bold text-orange-400">RedPill</div>
        </div>
        <div className="flex-1 px-6">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center bg-gray-800 rounded overflow-hidden">
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') fetchSearch(searchTerm); }}
                placeholder="Search movies by name"
                className="w-full px-3 py-2 bg-transparent outline-none text-sm"
              />
              <button onClick={() => fetchSearch(searchTerm)} className="px-3 py-2 bg-orange-500 text-white">Search</button>
            </div>
          </div>
        </div>
        <nav className="flex items-center gap-6">
          <Link className="text-gray-200 hover:text-white" to="/discover">Discover</Link>
          <Link className="text-gray-200 hover:text-white" to="/watchlist">Watchlist</Link>
          <Link className="text-gray-200 hover:text-white" to="/social">Social</Link>
          {isLoggedIn() ? (
            <button onClick={handleLogout} className="text-sm px-3 py-1 border border-gray-700 rounded">Logout</button>
          ) : (
            <>
              <Link to="/login" className="text-sm text-gray-300">Login</Link>
              <Link to="/register" className="ml-2 px-3 py-1 bg-orange-500 rounded text-white">Sign Up</Link>
            </>
          )}
        </nav>
      </header>

      <section className="relative bg-cover bg-center" style={{ backgroundImage: heroMovie && heroMovie.img ? `url(${heroMovie.img})` : `url('https://images.unsplash.com/photo-1516728778615-2d590ea1856f?q=80&w=1600&auto=format&fit=crop&ixlib=rb-4.0.3&s=9c3b6d7a8f5c4d3e2b1a0f9e8d7c6b5a')` }}>
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto px-8 py-20 flex gap-12 items-start">
          <div className="flex-1 max-w-2xl">
            <span className="inline-block bg-gradient-to-r from-orange-500 to-orange-400 text-white px-3 py-1 rounded-full text-sm font-semibold">Top Rated</span>
            <h1 className="text-5xl font-extrabold mt-4">{heroMovie ? heroMovie.title : 'Featured Movie'}</h1>
            <div className="text-gray-300 mt-2">{heroMovie ? `${heroMovie.year} • ${heroMovie.runtime || ''} • ` : ''}<span className="text-orange-400 font-bold">★ {heroMovie ? heroMovie.rating : '—'}</span></div>
            <p className="text-gray-200 mt-4 max-w-xl">{heroMovie ? (heroMovie.overview || 'Top rated trending movie.') : 'Featured description.'}</p>
            <div className="flex gap-4 mt-6">
              {heroMovie && <Link to={`/movie/${heroMovie.id}`} className="bg-orange-500 px-5 py-2 rounded-md font-semibold">View Details</Link>}
              <button className="bg-transparent border border-gray-700 px-4 py-2 rounded-md">Add to Watchlist</button>
            </div>
          </div>
          <div className="w-72">
            <Link to={heroMovie ? `/movie/${heroMovie.id}` : '/'}>
              <div className="w-72 h-96 bg-cover bg-center rounded shadow-lg" style={{ backgroundImage: `url(${heroMovie && heroMovie.img ? heroMovie.img : 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?q=80&w=600&auto=format&fit=crop&ixlib=rb-4.0.3&s=5d7a4c8b4f6c8a538e4f5c9d9c1f3a6a'})` }} />
            </Link>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-8 py-12">
        <section className="">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-semibold">Trending This Week</h2>
              <div className="text-sm text-gray-400">Browse posters</div>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/discover" className="text-orange-400">View All →</Link>
              <button onClick={() => loadTrending()} className="text-sm px-3 py-1 border border-gray-700 rounded">Refresh</button>
            </div>
          </div>

          <div className="relative">
            <button onClick={scrollPrev} className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-black/50 p-2 rounded-full hidden md:block">◀</button>
            <div ref={carouselRef} className="flex gap-6 overflow-x-auto pb-2 scroll-smooth scrollbar-hide" style={{ scrollBehavior: 'smooth' }}>
              {(loading ? sampleTrending : trending).map(movie => (
                <article key={`${movie.id}-${movie.title}`} onClick={() => handleCardClick(movie)} className="min-w-[200px] md:min-w-[220px] lg:min-w-[240px] bg-gray-800 rounded-lg overflow-hidden shadow cursor-pointer hover:scale-105 transform transition">
                  <div className="h-[320px] bg-cover bg-center relative" style={{ backgroundImage: `url(${movie.img || '/redpill-logo.png'})` }}>
                    <div className="absolute left-2 top-2 bg-black/50 text-yellow-300 px-2 py-1 rounded">★ {movie.rating}</div>
                    <button
                      onClick={(e) => { e.stopPropagation(); openTrailer(movie.id, movie.title); }}
                      className={`absolute right-2 bottom-2 px-2 py-1 rounded ${TMDB_KEY ? 'bg-orange-500 text-white' : 'bg-gray-700 text-gray-300 cursor-not-allowed'}`}
                      disabled={!TMDB_KEY}
                    >
                      Trailer
                    </button>
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm font-semibold">{movie.title}</h3>
                    <div className="text-xs text-gray-400 mt-1">{movie.year} {movie.runtime ? `• ${movie.runtime}` : ''}</div>
                  </div>
                </article>
              ))}
            </div>
            <button onClick={scrollNext} className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-black/50 p-2 rounded-full hidden md:block">▶</button>
          </div>
        </section>

        <section className="mt-10 grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <h3 className="text-xl font-semibold mb-4">Your Stats</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-800 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-orange-400">127</div>
                <div className="text-sm text-gray-400">Movies Watched</div>
              </div>
              <div className="bg-gray-800 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-teal-300">23</div>
                <div className="text-sm text-gray-400">In Watchlist</div>
              </div>
              <div className="bg-gray-800 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-blue-300">89</div>
                <div className="text-sm text-gray-400">Reviews Written</div>
              </div>
            </div>

            <h3 className="text-xl font-semibold mt-8 mb-4">Continue Watching</h3>
            <div className="flex flex-col gap-3">
              <div className="flex gap-3 items-center bg-gray-800 p-3 rounded-lg">
                <img src={sampleTrending[0].img} alt="opp" className="w-24 h-16 object-cover rounded" />
                <div className="flex-1">
                  <div className="font-semibold">Oppenheimer</div>
                  <div className="h-2 bg-gray-700 rounded mt-2 overflow-hidden"><div className="h-2 bg-gradient-to-r from-orange-500 to-orange-400" style={{ width: '60%' }} /></div>
                </div>
                <button className="bg-orange-500 text-white px-4 py-2 rounded">Continue</button>
              </div>
              <div className="flex gap-3 items-center bg-gray-800 p-3 rounded-lg">
                <div className="w-24 h-16 bg-gray-700 rounded" />
                <div className="flex-1">
                  <div className="font-semibold">Spider-Man: Across the Spider-Verse</div>
                  <div className="h-2 bg-gray-700 rounded mt-2 overflow-hidden"><div className="h-2 bg-gradient-to-r from-orange-500 to-orange-400" style={{ width: '40%' }} /></div>
                </div>
                <button className="bg-orange-500 text-white px-4 py-2 rounded">Continue</button>
              </div>
            </div>
          </div>

          <aside className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold">Friend Activity</h3>
            <ul className="mt-3 space-y-3 text-gray-300 text-sm">
              <li><span className="font-semibold text-white">Sarah Chen</span> rated <em>Dune: Part Two</em> ★★★★★ <div className="text-xs text-gray-500">2 minutes ago</div></li>
              <li><span className="font-semibold text-white">Mike Johnson</span> added to watchlist <em>Oppenheimer</em> <div className="text-xs text-gray-500">15 minutes ago</div></li>
              <li><span className="font-semibold text-white">Emma Davis</span> watched <em>Spider-Man: Across the Spider-Verse</em> <div className="text-xs text-gray-500">1 hour ago</div></li>
            </ul>
            <button className="mt-4 w-full border border-gray-700 rounded py-2">View All Activity</button>
          </aside>
        </section>
      </main>
      {trailerKey && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <div className="bg-black rounded-lg max-w-3xl w-full mx-4">
            <div className="flex justify-between items-center p-3 border-b border-gray-800">
              <div className="text-white font-semibold">{trailerTitle} — Trailer</div>
              <button onClick={closeTrailer} className="text-gray-300">Close ✕</button>
            </div>
            <div className="p-2" style={{ aspectRatio: '16/9' }}>
              <iframe title="trailer" src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`} frameBorder="0" allow="autoplay; encrypted-media" allowFullScreen className="w-full h-full rounded"></iframe>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Landing;
