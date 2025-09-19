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

// -----------------------------
// Search endpoints
// -----------------------------
export const searchFilms = (filters = {}) => {
  const params = {};

  if (filters.query != null && filters.query !== '') params.query = filters.query;
  if (filters.genre != null && filters.genre !== '') params.genre = filters.genre;
  if (filters.year_from != null) params.year_from = Number(filters.year_from);
  if (filters.year_to != null) params.year_to = Number(filters.year_to);
  if (filters.rating_from != null) params.rating_from = Number(filters.rating_from);
  if (filters.rating_to != null) params.rating_to = Number(filters.rating_to);
  if (filters.sort_by != null) params.sort_by = filters.sort_by;

  return api.get('/search', { params });
  
};



export const getSearchHistory = () => {
  return api.get('/search/history');
};

// -----------------------------
// User actions
// -----------------------------
export const markAsWatched = (filmId) => {
  console.log('films.js markAsWatched called with filmId:', filmId);
  if (!filmId) {
    console.error('films.js markAsWatched called with invalid filmId:', filmId);
    throw new Error('Invalid film ID');
  }
  
  return api.post(`/films/${filmId}/watched`);
};

export const markAsUnwatched = (filmId) => {
  console.log('films.js markAsUnwatched called with filmId:', filmId);
  if (!filmId) {
    console.error('films.js markAsUnwatched called with invalid filmId:', filmId);
    throw new Error('Invalid film ID');
  }
  
  return api.delete(`/films/${filmId}/watched`);
};

export const addToWatchlist = (filmId) => {
  console.log('films.js addToWatchlist called with filmId:', filmId);
  if (!filmId) {
    console.error('films.js addToWatchlist called with invalid filmId:', filmId);
    throw new Error('Invalid film ID');
  }
  
  return api.post(`/films/${filmId}/watchlist`);
};

export const removeFromWatchlist = (filmId) => {
  console.log('films.js removeFromWatchlist called with filmId:', filmId);
  if (!filmId) {
    console.error('films.js removeFromWatchlist called with invalid filmId:', filmId);
    throw new Error('Invalid film ID');
  }
  
  return api.delete(`/films/${filmId}/watchlist`);
};
