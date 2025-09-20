import api from './api';

export const getFilmTrailer = async (filmId) => {
  // Assumes backend returns a video object with a YouTube key
  const res = await api.get(`/films/${filmId}/trailer`);
  return res.data;
};
