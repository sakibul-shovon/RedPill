import React from 'react';

export default function TrailerModal({ open, onClose, trailerUrl }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70">
      <div className="bg-neutral-900 rounded-lg shadow-lg p-4 max-w-2xl w-full relative">
        <button
          className="absolute top-2 right-2 text-white text-xl"
          onClick={onClose}
          aria-label="Close"
        >
          &times;
        </button>
        <div className="aspect-video w-full">
          <iframe
            src={trailerUrl}
            title="Trailer"
            allow="autoplay; encrypted-media"
            allowFullScreen
            className="w-full h-full rounded"
          />
        </div>
      </div>
    </div>
  );
}
