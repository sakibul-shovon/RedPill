import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

export default function MovieDetails(){
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [videos, setVideos] = useState([]);
  const [images, setImages] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [loading, setLoading] = useState(true);
  const [cast, setCast] = useState([]);
  const TMDB_KEY = import.meta.env.VITE_TMDB_API_KEY;

  useEffect(()=>{
    async function load(){
      if(!TMDB_KEY){ setLoading(false); return; }
      try{
        const [mres,vres,ires,castres] = await Promise.all([
          fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${TMDB_KEY}`),
          fetch(`https://api.themoviedb.org/3/movie/${id}/videos?api_key=${TMDB_KEY}`),
          fetch(`https://api.themoviedb.org/3/movie/${id}/images?api_key=${TMDB_KEY}`),
          fetch(`https://api.themoviedb.org/3/movie/${id}/credits?api_key=${TMDB_KEY}`)
        ]);
        if(mres.ok) setMovie(await mres.json());
        if(vres.ok){ const vd = await vres.json(); setVideos(vd.results || []); }
        if(ires.ok){ const idata = await ires.json();
          const backdrops = (idata.backdrops || []).map(b => ({ file_path: b.file_path, type: 'backdrop' }));
          const posters = (idata.posters || []).map(p => ({ file_path: p.file_path, type: 'poster' }));
          const merged = [...backdrops, ...posters].filter(Boolean).map((it) => ({
            urlSmall: it.file_path ? `https://image.tmdb.org/t/p/w300${it.file_path}` : null,
            urlLarge: it.file_path ? `https://image.tmdb.org/t/p/original${it.file_path}` : null,
            type: it.type
          }));
          setImages(merged);
        }
        if(castres.ok){
          const cdata = await castres.json();
          setCast((cdata.cast || []).slice(0,10)); // top 10 cast
        }
      }catch(err){ console.error(err); }
      setLoading(false);
    }
    load();
  },[id]);

  if(loading) return <div className="p-8 text-white">Loading...</div>;
  if(!movie) return <div className="p-8 text-white">Movie not found or API key missing.</div>;

  const poster = movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : '/redpill-logo.png';
  const trailer = videos.find(v=>v.site==='YouTube' && v.type==='Trailer') || videos.find(v=>v.site==='YouTube');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white p-6">
      <Link to="/" className="text-orange-400 font-semibold">← Back</Link>
  <div className="mt-8 flex flex-col items-center">
        {/* Main Info Row */}
  <div className="flex flex-col md:flex-row items-center w-full max-w-5xl gap-8 bg-gray-900/80 rounded-xl shadow-lg p-6 animate-fade-in-up group">
          <img src={poster} alt={movie.title} className="rounded-xl shadow-lg w-64 h-96 object-cover mb-4 md:mb-0 transition-transform duration-500 group-hover:scale-105 animate-zoom-in" />
          <div className="flex-1">
            <h1 className="text-4xl font-bold mb-2 animate-fade-in">{movie.title} <span className="text-gray-400 text-2xl font-normal">({(movie.release_date||'').slice(0,4)})</span></h1>
            <div className="text-lg text-gray-300 mb-2 animate-fade-in">{movie.runtime ? `${movie.runtime} min • ` : ''}{movie.genres && movie.genres.map(g=>g.name).join(', ')}</div>
            <div className="mt-2 text-gray-200 text-base leading-relaxed animate-fade-in-delay">{movie.overview}</div>
            <div className="mt-6 flex gap-4">
              {trailer && <a className="bg-orange-500 hover:bg-orange-600 transition px-5 py-2 rounded-lg font-semibold animate-pop ripple" href={`https://www.youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noopener noreferrer">Watch Trailer</a>}
              <button className="bg-gray-800 hover:bg-gray-700 transition px-5 py-2 rounded-lg font-semibold animate-pop ripple">Add to Watchlist</button>
            </div>
          </div>
        </div>

        {/* Photos Gallery */}
        <div className="w-full max-w-5xl mt-8 animate-fade-in-up">
          <div className="w-full flex items-center mb-4">
            <div className="flex-1 h-0.5 bg-gradient-to-r from-orange-500 via-gray-700 to-orange-500 animate-divider" />
            <span className="mx-4 text-orange-400 font-bold animate-pop">Photos</span>
            <div className="flex-1 h-0.5 bg-gradient-to-l from-orange-500 via-gray-700 to-orange-500 animate-divider" />
          </div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-2xl font-semibold">Photos</h2>
            {images.length > 0 && <button onClick={() => setSelectedIndex(0)} className="text-orange-400 font-semibold animate-pop">Open gallery</button>}
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {images.slice(0,12).map((img, i) => (
              <button key={i} onClick={() => setSelectedIndex(i)} className="block min-w-[120px] h-[90px] overflow-hidden rounded-lg shadow hover:scale-110 transition duration-300 animate-stagger" style={{animationDelay: `${i * 0.07}s`}}>
                <img src={img.urlSmall} alt={`${movie.title} ${i+1}`} className="w-full h-full object-cover rounded-lg animate-zoom-in" style={{animationDelay: `${i * 0.07 + 0.2}s`}} />
              </button>
            ))}
            {images.length > 12 && (
              <div className="relative rounded-lg overflow-hidden min-w-[120px] h-[90px] animate-stagger" style={{animationDelay: '0.9s'}}>
                <img src={images[12] ? images[12].urlSmall : poster} alt="more" className="w-full h-full object-cover opacity-80 animate-zoom-in" style={{animationDelay: '1.1s'}} />
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white text-lg font-bold">+{images.length - 12}</div>
              </div>
            )}
          </div>
        </div>

        {/* Videos Section */}
        {videos.length > 0 && (
          <div className="w-full max-w-5xl mt-10 bg-gray-900/80 rounded-xl shadow p-6 animate-fade-in-up">
            <div className="w-full flex items-center mb-4">
              <div className="flex-1 h-0.5 bg-gradient-to-r from-orange-500 via-gray-700 to-orange-500 animate-divider" />
              <span className="mx-4 text-orange-400 font-bold animate-pop">Videos</span>
              <div className="flex-1 h-0.5 bg-gradient-to-l from-orange-500 via-gray-700 to-orange-500 animate-divider" />
            </div>
            <h2 className="text-2xl font-semibold mb-4">Videos</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {videos.slice(0,4).map((vid, i) => (
                <div key={vid.id || i} className="bg-gray-800 rounded-lg p-3 shadow hover:shadow-xl transition duration-300 animate-fade-in-up" style={{animationDelay: `${i * 0.1 + 0.2}s`}}>
                  <div className="font-semibold text-orange-400 mb-2">{vid.name}</div>
                  {vid.site === 'YouTube' ? (
                    <iframe
                      width="100%"
                      height="180"
                      src={`https://www.youtube.com/embed/${vid.key}`}
                      title={vid.name}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="rounded-lg"
                    />
                  ) : (
                    <div className="text-gray-400">{vid.site}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cast Section */}
        {cast.length > 0 && (
          <div className="w-full max-w-5xl mt-10 bg-gray-900/80 rounded-xl shadow p-6 animate-fade-in-up">
            <div className="w-full flex items-center mb-4">
              <div className="flex-1 h-0.5 bg-gradient-to-r from-orange-500 via-gray-700 to-orange-500 animate-divider" />
              <span className="mx-4 text-orange-400 font-bold animate-pop">Top Cast</span>
              <div className="flex-1 h-0.5 bg-gradient-to-l from-orange-500 via-gray-700 to-orange-500 animate-divider" />
            </div>
            <h2 className="text-2xl font-semibold mb-4">Top Cast</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
              {cast.map((actor, i) => (
                <div key={actor.id} className="bg-gray-800 rounded-lg p-3 flex flex-col items-center shadow hover:shadow-xl transition duration-300 animate-stagger" style={{animationDelay: `${i * 0.09 + 0.2}s`}}>
                  <img
                    src={actor.profile_path ? `https://image.tmdb.org/t/p/w185${actor.profile_path}` : '/redpill-logo.png'}
                    alt={actor.name}
                    className="w-20 h-20 object-cover rounded-full mb-2 border-2 border-gray-700 hover:border-orange-400 transition duration-300 hover:scale-110 animate-zoom-in" style={{animationDelay: `${i * 0.09 + 0.4}s`}} />
                  <div className="font-semibold text-center text-white text-base">{actor.name}</div>
                  <div className="text-gray-400 text-xs text-center">{actor.character}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox modal for images */}
      {selectedIndex >= 0 && images[selectedIndex] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 animate-fade-in-modal">
          <div className="max-w-5xl w-full animate-zoom-in">
            <div className="flex items-center justify-between mb-2">
              <div className="text-white font-semibold">{movie.title} — Photos ({selectedIndex + 1}/{images.length})</div>
              <div className="flex items-center gap-2">
                <button onClick={() => setSelectedIndex((s) => Math.max(0, s - 1))} className="px-3 py-1 bg-gray-800 rounded hover:bg-gray-700 transition ripple">Prev</button>
                <button onClick={() => setSelectedIndex((s) => Math.min(images.length - 1, s + 1))} className="px-3 py-1 bg-gray-800 rounded hover:bg-gray-700 transition ripple">Next</button>
                <button onClick={() => setSelectedIndex(-1)} className="px-3 py-1 bg-red-600 rounded hover:bg-red-700 transition ripple">Close</button>
              </div>
            </div>
            <div className="bg-black rounded-xl animate-fade-in-modal">
              <img src={images[selectedIndex].urlLarge} alt={`${movie.title} large`} className="w-full h-[60vh] object-contain rounded-xl animate-zoom-in" />
            </div>
          </div>
        </div>
      )}
      {/* Animations CSS */}
      <style>{`
        .animate-fade-in-up {
          animation: fadeInUp 0.7s cubic-bezier(.39,.575,.565,1) both;
        }
        @keyframes fadeInUp {
          0% { opacity: 0; transform: translateY(40px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.7s cubic-bezier(.39,.575,.565,1) both;
        }
        @keyframes fadeIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        .animate-fade-in-delay {
          animation: fadeIn 1.2s 0.3s cubic-bezier(.39,.575,.565,1) both;
        }
        .animate-pop {
          animation: popIn 0.5s cubic-bezier(.39,.575,.565,1) both;
        }
        @keyframes popIn {
          0% { opacity: 0; transform: scale(0.8); }
          100% { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-modal {
          animation: fadeInModal 0.4s cubic-bezier(.39,.575,.565,1) both;
        }
        @keyframes fadeInModal {
          0% { opacity: 0; transform: scale(0.95); }
          100% { opacity: 1; transform: scale(1); }
        }
        .animate-stagger {
          animation: fadeInUp 0.7s cubic-bezier(.39,.575,.565,1) both;
        }
        .animate-zoom-in {
          animation: zoomIn 0.7s cubic-bezier(.39,.575,.565,1) both;
        }
        @keyframes zoomIn {
          0% { opacity: 0; transform: scale(0.7); }
          100% { opacity: 1; transform: scale(1); }
        }
        .animate-divider {
          animation: dividerGrow 1.2s cubic-bezier(.39,.575,.565,1) both;
        }
        @keyframes dividerGrow {
          0% { width: 0; opacity: 0; }
          100% { width: 100%; opacity: 1; }
        }
        /* Ripple effect for buttons */
        .ripple {
          position: relative;
          overflow: hidden;
        }
        .ripple:after {
          content: '';
          display: block;
          position: absolute;
          border-radius: 50%;
          width: 100px;
          height: 100px;
          left: 50%;
          top: 50%;
          pointer-events: none;
          background: rgba(255,140,0,0.2);
          transform: translate(-50%, -50%) scale(0);
          opacity: 0;
          transition: transform 0.4s, opacity 0.8s;
        }
        .ripple:active:after {
          transform: translate(-50%, -50%) scale(1);
          opacity: 1;
          transition: 0s;
        }
      `}</style>
    </div>
  );
}
