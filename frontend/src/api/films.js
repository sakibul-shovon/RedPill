import api from './api';

export const getTrendingFilms = (params = {}) => {
  return api.get('/films/trending', { params });
};

export const getFilm = (filmId) => {
  return api.get(`/films/${filmId}`);
};

export const getFilmReviews = (filmId) => {
  return api.get(`/films/${filmId}/reviews`);
};

export const getTopRatedFilms = () => {
  return api.get('/films/top-rated');
};

export const getGenres = () => api.get('/genres');

// Search endpoints
export const searchFilms = (query) => {
  // Backend SearchController expects `query` param
  return api.get('/search', { params: { query } });
};

export const getSearchHistory = () => {
  return api.get('/search/history');
};

// User actions
export const markWatched = (filmId) => api.post(`/films/${filmId}/watched`);
export const unmarkWatched = (filmId) => api.delete(`/films/${filmId}/watched`);
export const addToWatchlist = (filmId) => api.post(`/films/${filmId}/watchlist`);
export const removeFromWatchlist = (filmId) => api.delete(`/films/${filmId}/watchlist`);
