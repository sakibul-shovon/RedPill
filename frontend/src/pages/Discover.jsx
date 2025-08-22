import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const GENRES = [
  { id: 28, name: 'Action' },
  { id: 16, name: 'Anime' },
  { id: 10749, name: 'Romantic' },
  { id: 35, name: 'Comedy' },
  { id: 18, name: 'Drama' },
  { id: 27, name: 'Horror' },
  { id: 99, name: 'Documentary' },
  { id: 878, name: 'Sci-Fi' },
  { id: 12, name: 'Adventure' },
  { id: 14, name: 'Fantasy' },
  { id: 53, name: 'Thriller' },
  { id: 10751, name: 'Family' },
  { id: 10402, name: 'Music' },
  { id: 9648, name: 'Mystery' },
  { id: 80, name: 'Crime' },
  { id: 10770, name: 'TV Movie' },
  { id: 878, name: 'Social' }, // Social as Sci-Fi for demo
];

export default function Discover() {
  const TMDB_KEY = import.meta.env.VITE_TMDB_API_KEY;
  const [lists, setLists] = useState({});
  const [loading, setLoading] = useState(false);
  const [trailerKey, setTrailerKey] = useState(null);
  const [trailerTitle, setTrailerTitle] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!TMDB_KEY) return;
    setLoading(true);
    Promise.all(GENRES.map(g =>
      fetch(`https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_KEY}&with_genres=${g.id}&sort_by=popularity.desc&page=1`)
        .then(res => res.ok ? res.json() : Promise.resolve({ results: [] }))
        .then(data => ({ genre: g.name, movies: data.results.slice(0, 8) }))
    )).then(results => {
      const out = {};
      results.forEach(r => { out[r.genre] = r.movies; });
      setLists(out);
      setLoading(false);
    });
  }, [TMDB_KEY]);

  const openTrailer = async (movie) => {
    if (!TMDB_KEY || !movie.id) return;
    try {
      const res = await fetch(`https://api.themoviedb.org/3/movie/${movie.id}/videos?api_key=${TMDB_KEY}`);
      if (!res.ok) throw new Error('videos fetch failed');
      const data = await res.json();
      const video = data.results.find(v => v.site === 'YouTube' && v.type === 'Trailer') || data.results.find(v => v.site === 'YouTube');
      if (video) {
        setTrailerKey(video.key);
        setTrailerTitle(movie.title);
        setModalOpen(true);
      } else {
        alert('No YouTube trailer found.');
      }
    } catch (err) {
      alert('Failed to load trailer.');
    }
  };

  const closeTrailer = () => {
    setModalOpen(false);
    setTrailerKey(null);
    setTrailerTitle('');
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold mb-6">Discover Movies</h1>
      {loading && <div className="text-orange-400">Loading suggestions...</div>}
      {Object.keys(lists).map(genre => (
        <section key={genre} className="mb-10">
          <h2 className="text-2xl font-semibold mb-3">{genre}</h2>
          <div className="flex gap-6 overflow-x-auto pb-2">
            {lists[genre].map(movie => (
              <div key={movie.id} className="min-w-[200px] bg-gray-800 rounded-lg overflow-hidden shadow hover:scale-105 transform transition cursor-pointer">
                <div className="h-[300px] bg-cover bg-center relative" style={{ backgroundImage: `url(${movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : '/redpill-logo.png'})` }} onClick={() => navigate(`/movie/${movie.id}`)}>
                  <div className="absolute left-2 top-2 bg-black/50 text-yellow-300 px-2 py-1 rounded">★ {movie.vote_average}</div>
                  <button
                    onClick={e => { e.stopPropagation(); openTrailer(movie); }}
                    className="absolute right-2 bottom-2 px-2 py-1 rounded bg-orange-500 text-white"
                  >Watch Trailer</button>
                </div>
                <div className="p-3">
                  <h3 className="text-sm font-semibold">{movie.title}</h3>
                  <div className="text-xs text-gray-400 mt-1">{(movie.release_date||'').slice(0,4)}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
      {modalOpen && trailerKey && (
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
